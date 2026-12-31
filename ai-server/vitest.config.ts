import { cloudflareTest } from "@cloudflare/vitest-plugin";
import { defineConfig } from "vite-plus";

export default defineConfig({
	// The first request starts the whole server, which is slow on a busy computer.
	test: { testTimeout: 30_000 },
	plugins: [cloudflareTest({ config: true })],
});
