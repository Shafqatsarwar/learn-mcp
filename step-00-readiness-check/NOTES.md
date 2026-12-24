# Step 00: Readiness Check — my notes

I work in this bootcamp with **OpenCode (Claude)** as my coding agent, locally on my own fork, with me reviewing and committing everything in GitHub Desktop. OpenCode never commits or pushes.

Route: On my own
Hours: 1

## Tool versions (setup check)

| Tool | Version seen | Note |
| --- | --- | --- |
| `node --version` | `v24.17.0` | Below the required 24.22.1 (Node 24 LTS) — upgrade before Step 01, then update this line |
| `npm --version` | `11.13.0` | Ran via `npm.cmd`; PowerShell's execution policy blocked `npm.ps1` until changed |
| `git --version` | `2.53.0.windows.2` | OK |
| `npx cf --version` | `1.4.0` | OK — Cloudflare CLI 1.0 (replaces Wrangler); the agent runs it and I approve each command |

## Skills available in this environment

- `build-mcp-server` — deployment model, tool design, auth and references.
- `build-mcp-app` — MCP Apps widgets, iframe sandbox and payload budgeting.
- `build-mcpb` — packaging a local server as an installable bundle.
- `work-checker` — rule-based pre-commit check of files, `NOTES.md`, git, secrets, stack and tenancy rules.
- `practice-questions` — asks practice questions one at a time, checks/scores answers, and runs timed mocks.

**Self-test status on Windows (the bootcamp's own scripts, not my setup):** `work-checker selftest` gave 35 of 38 and `practice-questions selftest` crashed. The causes are Windows-specific bugs in the bootcamp-owned scripts: `npm` invoked without `.cmd`, report files read with the default `cp1252` encoding instead of UTF-8, `"/work/"` path checks on Windows `\` paths, and an emoji written without UTF-8 encoding. Patched temporary copies passed 38 of 38 and 29 of 29. I did not edit the bootcamp-owned `skills/` files; an issue should be opened at https://github.com/panaversity/learn-mcp/issues.

## Seven checks

| Check | Passed? | What I read |
| --- | --- | --- |
| 1. Git and GitHub | Yes | Book sections: How the Panaversity team works (Git and GitHub basics) |
| 2. The terminal | Yes | Book sections: How the Panaversity team works (terminal, environment variables) |
| 3. Reading TypeScript | Yes | Book sections: TypeScript and Workers (reading TypeScript) |
| 4. HTTP, JSON and APIs | Yes | Book sections: HTTP, JSON and APIs overview |
| 5. SQL basics | Yes | Book sections: Relational databases and SQL basics |
| 6. Keeping secrets safe | Yes | Book sections: Secrets and credentials; added a local `.gitignore` template in this folder for future step folders |
| 7. Working with OpenCode (Claude) in an OpenCode (Claude) project | Yes | Book sections: How the Panaversity team works (working with OpenCode (Claude) in a project) |

## Reflection

- What I learned: Nothing special — I was already aware of the Git, terminal, TypeScript, HTTP/JSON, SQL, secrets and project workflow basics.
- What was hard, and how I got past it: Nothing special — I was already aware of how to handle these, and used `npm.cmd` plus the PowerShell execution policy fix on Windows.
- What I will learn next on my own: Building and deploying my first remote MCP server on Cloudflare in Step 01.
