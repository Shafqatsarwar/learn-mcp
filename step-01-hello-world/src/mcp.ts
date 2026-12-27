import { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";

const greetInputSchema = z.object({
	name: z.string().min(1).max(100).describe("The name of the person to greet."),
});

const getTimeInputSchema = z.object({
	timezone: z
		.string()
		.min(1)
		.describe(
			"Optional IANA time zone name, for example \"UTC\" or \"Asia/Karachi\". Defaults to UTC.",
		)
		.optional(),
});

/**
 * Builds a fresh MCP server for one request. Registering tools inside this
 * factory (not at module scope) keeps request handling stateless.
 */
export function createServer(): McpServer {
	const server = new McpServer({
		name: "learn-mcp-step-01",
		version: "0.1.0",
	});

	server.registerTool(
		"greet",
		{
			description:
				"Return a friendly greeting for a person. Use this when the user asks to greet someone by name.",
			inputSchema: greetInputSchema,
			annotations: {
				readOnlyHint: true,
				idempotentHint: true,
			},
		},
		async ({ name }) => {
			const message = `Hello, ${name}! Welcome to the Stockroom MCP server.`;
			return {
				content: [{ type: "text", text: message }],
				structuredContent: { greeting: message, name },
			};
		},
	);

	server.registerTool(
		"get_time",
		{
			description:
				"Return the current time. Use this when the user asks what time it is, optionally in a specific IANA time zone.",
			inputSchema: getTimeInputSchema,
			annotations: {
				readOnlyHint: true,
			},
		},
		async ({ timezone }) => {
			const tz = timezone ?? "UTC";
			const now = new Date();

			let iso: string;
			try {
				iso = new Intl.DateTimeFormat("en-CA", {
					timeZone: tz,
					year: "numeric",
					month: "2-digit",
					day: "2-digit",
					hour: "2-digit",
					minute: "2-digit",
					second: "2-digit",
					hourCycle: "h23",
					timeZoneName: "shortOffset",
				}).format(now);
			} catch {
				return {
					isError: true,
					content: [
						{
							type: "text",
							text: `Invalid IANA time zone: "${tz}". Use a name like "UTC" or "Asia/Karachi".`,
						},
					],
				};
			}

			const summary = `Current time in ${tz}: ${iso}`;
			return {
				content: [{ type: "text", text: summary }],
				structuredContent: {
					timezone: tz,
					iso,
					unixMs: now.getTime(),
				},
			};
		},
	);

	return server;
}
