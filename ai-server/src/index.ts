import Anthropic from "@anthropic-ai/sdk";
import { askAI, readAnswers, samplePlan } from "./plan.ts";

export { Limits } from "./limits.ts";

const MAX_BODY = 8000;
// Phones don't need this. It lets the browser version on this computer call the server.
const headers = {
	"Access-Control-Allow-Origin": "http://localhost:8081",
	"Access-Control-Allow-Headers": "content-type",
};
const send = (body: unknown, status = 200) => Response.json(body, { status, headers });

/** IPv6 gives each home a whole block of addresses, so only the block counts. */
const network = (ip: string) => (ip.includes(":") ? ip.split(":").slice(0, 4).join(":") : ip);

async function readBody(request: Request): Promise<Record<string, unknown> | null> {
	if (Number(request.headers.get("content-length") ?? Infinity) > MAX_BODY) {
		return null;
	}
	try {
		const body: unknown = await request.json();
		return typeof body === "object" && body !== null ? { ...body } : null;
	} catch {
		return null;
	}
}

export default {
	async fetch(request, env, ctx): Promise<Response> {
		if (request.method === "OPTIONS") {
			return new Response(null, { headers });
		}
		const { pathname } = new URL(request.url);
		if (request.method !== "POST" || (pathname !== "/plan" && pathname !== "/report")) {
			return send({ error: "not-found" }, 404);
		}

		const body = await readBody(request);
		const phone = body?.phone;
		if (!body || typeof phone !== "string" || !/^[a-z0-9]{8,40}$/.test(phone)) {
			return send({ error: "bad-request" }, 400);
		}
		const limits = ctx.exports.Limits.getByName("app");
		const address = network(request.headers.get("cf-connecting-ip") ?? "unknown");

		if (pathname === "/report") {
			const { reason, plan } = body;
			const days =
				typeof plan === "object" && plan !== null && "days" in plan && Array.isArray(plan.days)
					? plan.days
					: [];
			if (typeof reason !== "string" || reason.length > 500 || !days.length) {
				return send({ error: "bad-request" }, 400);
			}
			const out = await limits.take([
				{ key: `report phone ${phone}`, most: 10 },
				{ key: `report address ${address}`, most: 60 },
			]);
			if (out) {
				return send({ error: "limit-phone" }, 429);
			}
			await limits.report(reason, JSON.stringify(plan));
			console.log(JSON.stringify({ message: "plan reported" }));
			return send({ ok: true });
		}

		const answers = readAnswers(body);
		if (!answers) {
			return send({ error: "bad-request" }, 400);
		}
		const phoneKey = `phone ${phone}`;
		const out = await limits.take([
			{ key: phoneKey, most: Number(env.PLANS_PER_PHONE) },
			{ key: `address ${address}`, most: Number(env.PLANS_PER_ADDRESS) },
			{ key: "app", most: Number(env.PLANS_PER_DAY) },
		]);
		if (out) {
			return send({ error: out === phoneKey ? "limit-phone" : "limit-app" }, 429);
		}

		if (env.MODEL === "sample") {
			return send(samplePlan(answers));
		}
		try {
			const client = new Anthropic({
				apiKey: env.ANTHROPIC_API_KEY,
				timeout: 30_000,
				maxRetries: 1,
			});
			const { plan, stop, usage } = await askAI(client, env.MODEL, answers);
			// Never log the answers themselves.
			console.log(
				JSON.stringify({
					message: "plan",
					ok: !!plan,
					stop,
					input: usage.input_tokens,
					output: usage.output_tokens,
				}),
			);
			if (plan) {
				return send(plan);
			}
		} catch (error) {
			console.error(
				JSON.stringify({
					message: "AI call failed",
					status: error instanceof Anthropic.APIError ? Number(error.status) : null,
					name: error instanceof Error ? error.name : "unknown",
				}),
			);
		}
		await limits.giveBack(phoneKey);
		return send({ error: "no-plan" }, 502);
	},
} satisfies ExportedHandler<Env>;
