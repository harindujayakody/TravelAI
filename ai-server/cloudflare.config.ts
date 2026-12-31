import { bindings, defineConfig, exports } from "cf/config";
import * as entrypoint from "./src/index.ts" with { type: "cf-worker" };

export default defineConfig(({ mode }) => ({
	worker: {
		name: "travelai-planner",
		compatibilityDate: "2026-12-17",
		entrypoint,
		observability: {
			enabled: true,
			logs: { enabled: true },
			traces: { enabled: true, headSamplingRate: 0.05 },
			issues: { enabled: true },
		},
		exports: {
			Limits: exports.durableObject({ storage: "sqlite" }),
		},
		env: {
			// The real key is typed into Cloudflare, never into a file. This computer uses a made-up one.
			ANTHROPIC_API_KEY: mode === "production" ? bindings.secret() : bindings.text("test-key"),
			// On this computer, "sample" answers without calling the AI or costing anything.
			MODEL: bindings.text(mode === "development" ? "sample" : "claude-haiku-5-5"),
			PLANS_PER_PHONE: bindings.text("3"),
			// Phones on one mobile network often share an address, so this is generous.
			PLANS_PER_ADDRESS: bindings.text("60"),
			// The most the whole app can use in a day.
			PLANS_PER_DAY: bindings.text("300"),
		},
	},
}));
