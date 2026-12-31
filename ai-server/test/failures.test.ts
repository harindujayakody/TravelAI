import { exports } from "cloudflare:workers";
import { afterEach, expect, it, vi } from "vite-plus/test";
import { catalogue } from "../../src/data/catalogue.ts";
import { dayNow } from "../src/limits.ts";
import { samplePlan } from "../src/plan.ts";

const answers = { days: 1, from: "Kandy", interests: [], pace: "full", note: "" };
const post = (path: string, body: unknown) => {
	const text = JSON.stringify(body);
	return exports.default.fetch(`https://ai.test${path}`, {
		method: "POST",
		body: text,
		headers: { "content-length": String(text.length) },
	});
};
const ai = (reply: unknown, stop: string, status = 200) =>
	vi.spyOn(globalThis, "fetch").mockImplementation(() =>
		Promise.resolve(
			Response.json(
				{
					stop_reason: stop,
					content: [{ type: "text", text: JSON.stringify(reply) }],
					usage: { input_tokens: 1, output_tokens: 1 },
				},
				{ status },
			),
		),
	);
afterEach(() => vi.restoreAllMocks());

it("gives the turn back when the AI fails, refuses or invents a place", async () => {
	const kandy = { days: [{ stops: [{ id: "kandy", why: "Lake." }] }] };
	const failures: Array<[unknown, string, number?]> = [
		[kandy, "refusal"],
		[kandy, "max_tokens"],
		[{ days: [{ stops: [{ id: "atlantis", why: "Nice." }] }] }, "end_turn"],
		[{}, "end_turn", 400],
	];
	for (const [reply, stop, status] of failures) {
		ai(reply, stop, status);
		const answer = await post("/plan", { ...answers, phone: "failing01" });
		expect(answer.status).toBe(502);
		expect(await answer.json()).toEqual({ error: "no-plan" });
	}
	ai(kandy, "end_turn");
	expect((await post("/plan", { ...answers, phone: "failing01" })).status).toBe(200);
});

it("takes reports, up to 10 a day", async () => {
	const report = {
		phone: "reporter1",
		reason: "Odd",
		plan: { days: [[{ id: "kandy", why: "?" }]] },
	};
	expect((await post("/report", { ...report, plan: {} })).status).toBe(400);
	for (let i = 0; i < 10; i++) {
		expect((await post("/report", report)).status).toBe(200);
	}
	expect((await post("/report", report)).status).toBe(429);
});

it("makes a full sample plan for the longest trip", () => {
	expect(new Set(catalogue.map((p) => p.id)).size).toBe(catalogue.length);
	const { days } = samplePlan({
		days: 7,
		from: "x",
		interests: ["wildlife"],
		pace: "full",
		note: "",
	});
	expect(days.every((d) => d.length === 3)).toBe(true);
});

it("starts a new day at midnight in Sri Lanka", () => {
	expect(dayNow(Date.parse("2026-12-31T18:29:00Z"))).toBe("2026-12-31");
	expect(dayNow(Date.parse("2026-12-31T18:31:00Z"))).toBe("2027-01-01");
});
