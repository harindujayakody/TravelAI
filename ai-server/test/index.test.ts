import { exports } from "cloudflare:workers";
import { afterEach, expect, it, vi } from "vite-plus/test";

const answers = { days: 2, from: "Colombo", interests: ["beach"], pace: "relaxed", note: "" };
const good = {
	days: [
		{ stops: [{ id: "galle", why: "Walk the walls." }] },
		{ stops: [{ id: "mirissa", why: "Sunset." }] },
	],
};

const post = (path: string, body: unknown, ip = "1.1.1.1") => {
	const text = JSON.stringify(body);
	return exports.default.fetch(`https://ai.test${path}`, {
		method: "POST",
		body: text,
		headers: { "cf-connecting-ip": ip, "content-length": String(text.length) },
	});
};
/** Stands in for the AI service. */
const ai = (reply: unknown, stop = "end_turn", status = 200) =>
	vi.spyOn(globalThis, "fetch").mockImplementation(() =>
		Promise.resolve(
			Response.json(
				{
					id: "m",
					type: "message",
					role: "assistant",
					model: "x",
					stop_reason: stop,
					content: [{ type: "text", text: JSON.stringify(reply) }],
					usage: { input_tokens: 1, output_tokens: 1 },
				},
				{ status },
			),
		),
	);
afterEach(() => vi.restoreAllMocks());

it("returns a plan and sends only the trip answers to the AI", async () => {
	const call = ai(good);
	const reply = await post("/plan", { ...answers, phone: "phone0001", people: ["Amaya"] });
	expect(reply.status).toBe(200);
	expect(await reply.json()).toEqual({
		days: [[{ id: "galle", why: "Walk the walls." }], [{ id: "mirissa", why: "Sunset." }]],
	});
	const sent = String(call.mock.calls[0]?.[1]?.body);
	expect(sent).toContain("Colombo");
	expect(sent).not.toContain("Amaya");
	expect(sent).not.toContain("phone0001");
});

it("refuses bad requests without calling the AI", async () => {
	const call = ai(good);
	const bad = [
		{ days: 8 },
		{ days: 1.5 },
		{ from: "" },
		{ note: "x".repeat(201) },
		{ pace: "fast" },
		{ interests: "beach" },
		{ phone: "../etc" },
	];
	for (const change of bad) {
		expect((await post("/plan", { ...answers, phone: "phone0002", ...change })).status).toBe(400);
	}
	expect(
		(await post("/plan", { ...answers, phone: "phone0002", extra: "x".repeat(9000) })).status,
	).toBe(400);
	expect((await post("/other", {})).status).toBe(404);
	expect(call).not.toHaveBeenCalled();
});

it("stops a phone after 3 plans, and another phone still works", async () => {
	const call = ai(good);
	for (let i = 0; i < 3; i++) {
		expect((await post("/plan", { ...answers, phone: "phone0003" }, "2.2.2.2")).status).toBe(200);
	}
	const fourth = await post("/plan", { ...answers, phone: "phone0003" }, "2.2.2.2");
	expect(fourth.status).toBe(429);
	expect(await fourth.json()).toEqual({ error: "limit-phone" });
	expect((await post("/plan", { ...answers, phone: "phone0004" }, "2.2.2.2")).status).toBe(200);
	expect(call).toHaveBeenCalledTimes(4);
});

const many = async (ip: string, n: number) => {
	const codes = [];
	for (let i = 0; i < n; i++) {
		codes.push(
			(await post("/plan", { ...answers, phone: `fake${ip.replaceAll(".", "")}x${i}xx` }, ip))
				.status,
		);
	}
	return codes;
};

it("stops an address that pretends to be many phones, then the whole app", async () => {
	ai(good);
	const codes = await many("3.3.3.3", 61);
	expect(codes.slice(0, 60).every((c) => c === 200)).toBe(true);
	expect(codes[60]).toBe(429);
	let ok = 0;
	for (const ip of ["4.4.4.4", "5.5.5.5", "6.6.6.6", "7.7.7.7", "8.8.8.8"]) {
		ok += (await many(ip, 60)).filter((c) => c === 200).length;
	}
	expect(ok).toBeGreaterThan(200);
	expect(ok + 60).toBeLessThanOrEqual(300);
});
