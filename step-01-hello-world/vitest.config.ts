import { cloudflareTest } from "@cloudflare/vitest-plugin";
import { defineConfig } from "vitest/config";

// Tests run in the Workers runtime against the Worker configured in
// cloudflare.config.ts (`config: true` reads that file).
export default defineConfig({
	plugins: [cloudflareTest({ config: true })],
});
