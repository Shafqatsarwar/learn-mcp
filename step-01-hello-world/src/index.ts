import { createMcpHandler } from "agents/mcp/server";
import { createServer } from "./mcp.ts";

// The handler is created once at module scope. The factory builds a fresh
// McpServer for every request so nothing about a request is shared across calls.
const handler = createMcpHandler(createServer);

export default {
	fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
		return handler(request, env, ctx);
	},
} satisfies ExportedHandler<Env>;
