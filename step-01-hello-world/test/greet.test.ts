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

	// Streamable HTTP may answer with either plain JSON or a Server-Sent
	// Events frame; the test accepts both, like a real MCP client.
	const contentType = response.headers.get("content-type") ?? "";
	if (contentType.includes("text/event-stream")) {
		const body = await response.text();
		const dataLine = body
			.split("\n")
			.find((line) => line.startsWith("data: "));
		expect(dataLine).toBeDefined();
		return JSON.parse(dataLine!.slice("data: ".length)) as JsonRpcResponse;
	}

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

			// The response must greet exactly this request's person. A shared
			// McpServer would have mixed another concurrent name into it.
			const greeted = text.match(/^Hello, (.+)! Welcome/);
			expect(greeted?.[1]).toBe(name);

			expect(result.result?.structuredContent).toMatchObject({ name });
		});
	});
});
