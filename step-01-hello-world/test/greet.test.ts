import { describe, expect, it } from "vitest";
import { SELF } from "cloudflare:test";

type JsonRpcResponse = {
	jsonrpc: "2.0";
	id: number;
	result?: {
		content?: Array<{ type: string; text?: string }>;
		structuredContent?: Record<string, unknown>;
		isError?: boolean;
	};
	error?: { message: string };
};

async function callGreet(name: string, id: number): Promise<JsonRpcResponse> {
	const response = await SELF.fetch("https://example.com/mcp", {
		method: "POST",
		headers: {
			"content-type": "application/json",
			accept: "application/json, text/event-stream",
		},
		body: JSON.stringify({
			jsonrpc: "2.0",
			id,
			method: "tools/call",
			params: {
				name: "greet",
				arguments: { name },
			},
		}),
	});

	expect(response.status).toBe(200);
	return (await response.json()) as JsonRpcResponse;
}

describe("greet tool", () => {
	it("keeps concurrent requests isolated (no shared request state)", async () => {
		const names = Array.from({ length: 20 }, (_, i) => `person-${i + 1}`);

		const results = await Promise.all(
			names.map((name, index) => callGreet(name, index + 1)),
		);

		results.forEach((result, index) => {
			const name = names[index];
			expect(result.error).toBeUndefined();
			const text = result.result?.content?.[0]?.text ?? "";
			expect(text).toContain(name);

			// The response must belong to this request, not another concurrent one.
			for (const other of names) {
				if (other !== name) {
					expect(text).not.toContain(other);
				}
			}

			expect(result.result?.structuredContent).toMatchObject({ name });
		});
	});
});
