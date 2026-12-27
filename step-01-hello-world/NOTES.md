# Step 01 notes: Hello World: A Minimal Remote MCP Server on Cloudflare

Live server: https://learn-mcp-step-01.khansarwar.workers.dev/mcp
Route: On my own
Hours: in class 0 · at home 2 · total 2

## What I built and how to run it

A minimal stateless remote MCP server on Cloudflare Workers (Worker name `learn-mcp-step-01`), served at `/mcp` over Streamable HTTP. It exposes two tools:

- `greet(name)` — returns a friendly greeting and structured content `{ greeting, name }`.
- `get_time(timezone?)` — returns the current time in an optional IANA time zone (UTC by default); an invalid zone returns a readable tool error.

How the files fit together:

- `src/index.ts` is the Worker entry. It creates Cloudflare's stateless handler `createMcpHandler(createServer)` once at module scope (it holds no request data).
- `src/mcp.ts` exports `createServer()`, a factory that builds a fresh `McpServer` and registers both tools on every request, so concurrent requests share no state.
- `cloudflare.config.ts` names the Worker and sets the compatibility date; `vite.config.ts` uses Cloudflare's Vite plugin, and `vitest.config.ts` uses `@cloudflare/vitest-plugin` (`config: true`) so tests run in the Workers runtime.

Run all commands from `step-01-hello-world/`:

| Command | What it does |
| --- | --- |
| `npm install` | Install dependencies |
| `npm run dev` | Run locally with `cf dev` (Vite dev server, default `http://localhost:5173/mcp`; use the URL it prints) |
| `npm run build` | Build the Worker without deploying (`cf build`) |
| `npm run typecheck` | Regenerate Worker types (`cf workers types`) and run `tsc` |
| `npm test` | Run Vitest in the Workers runtime |
| `npm run deploy` | Build and deploy the Worker with `cf deploy` |

**Test locally.** Start `npm run dev`, open the MCP Inspector, choose Transport **Streamable HTTP** and URL `http://localhost:5173/mcp`, connect, list tools, then:

- `greet` with `{"name": "Stockroom"}` → `Hello, Stockroom! Welcome to the Stockroom MCP server.`
- `get_time` with `{"timezone": "Asia/Karachi"}` → current time in that zone.

**What the test proves.** `test/greet.test.ts` sends 20 concurrent `tools/call` requests to `greet` with different names and checks that every response greets exactly its own name (and that `structuredContent.name` matches). A `McpServer` created once at module scope would fail this: a second concurrent request hits "The factory returned an instance that is still serving another request" and returns 500, or worse, replies get mixed up.

**Deploy.** Run `npx cf auth login` once and approve it in the browser, then `npm run deploy`. The first deploy to an account also needs a one-time `workers.dev` subdomain registered in the Cloudflare dashboard (Workers & Pages). The public endpoint is `https://learn-mcp-step-01.<subdomain>.workers.dev/mcp`.

**Connect clients.** In Claude (Free plan allows one custom connector), go to `https://claude.ai/customize/connectors` or the Plugins page, choose **Add → Add custom connector** (or **Custom → Web**), paste the `/mcp` URL, pick **No sign in**, then enable the connector in a chat via **+ → Connectors**. In ChatGPT, go to `https://chatgpt.com/plugins`, **+ → Add custom MCP server**, paste the same URL, choose **No authentication**, create/install it, then `@`-mention it in a chat. A test prompt that makes either model call `greet`:
`Use the greet tool with the name "Stockroom" and show me the result.`

**Expected surprises.** Opening `https://learn-mcp-step-01.khansarwar.workers.dev/mcp` in a browser shows `{"jsonrpc":"2.0","error":{"code":-32000,"message":"Method not allowed."},"id":null}` (HTTP 405), and `/` shows `Not Found` (404). That is correct: the browser sends `GET`, while the MCP endpoint only accepts `POST` JSON-RPC. Use the Inspector or a client, not the address bar.

## My decisions

- Kept the handler at module scope and built the `McpServer` inside the factory per request, so no request state is shared.
- Fixed the toolchain to match Cloudflare's current packages: `cloudflareTest({ config: true })` in `vitest.config.ts`, `@cloudflare/vitest-plugin/types` in `tsconfig.json` types, and `.cloudflare/types` in its `include`.
- Made the concurrency test read both SSE frames and plain JSON, and compare the greeted name exactly (a `not.toContain` check was wrong because `person-1` is a substring of `person-10`).
- Free Claude plan: removed the old custom connector from another project to free the single custom-connector slot before adding this step's URL.
- Did not rename `server.ts`: this step splits the worker entry (`src/index.ts`) from the server factory (`src/mcp.ts`).

## Practice

Practice: 1 _, 2 _, 3 _, 4 _, 5 _, 6 _, 7 _, 8 _, 9 _, 10 _, 11 _, 12 _, 13 _, 14 _, 15 _   (fill in your own answers before checking the key in the README)

## Reflection

- What I learned: A remote MCP server is just an HTTPS endpoint that answers JSON-RPC POSTs; Cloudflare's stateless handler keeps the handler at module scope while the factory builds a fresh `McpServer` for every request, so nothing leaks between concurrent callers.
- What was hard, and how I got past it: The scaffold's test setup was broken (the old Vitest helper and missing generated types) and the first deploy was blocked by the TLS certificate not being ready and by the missing `workers.dev` subdomain; I read the current Cloudflare and MCP docs, fixed the configs, redeployed, and confirmed the tools over the public URL and in a real client.
- What I will learn next on my own: How to design clearer tool names, descriptions and schemas (and output schemas) so a model picks the right tool in step 02.
