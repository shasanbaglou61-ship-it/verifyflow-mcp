# awesome-mcp-servers — PR draft (ready to submit; needs employer's GitHub account)

**Upstream target:** https://github.com/punkpeye/awesome-mcp-servers (the canonical list; FluxA's fork
`FluxA-Agent-Payment/awesome-mcp-servers` mirrors it).

**PR title:** `Add VerifyFlow — financial verification MCP server with x402 micropayments + direct Solana x402 v2 REST rail`

**Entry to add** (place under the Finance section, matching the list's current one-line format —
re-check `CONTRIBUTING.md` before opening the PR; if VerifyFlow is already listed, this becomes an
update of the description instead of an addition):

```markdown
- [VerifyFlow](https://github.com/shasanbaglou61-ship-it/verifyflow-mcp) — Financial & security verification for AI agents: IBAN/card/VAT/sanctions checks and calculators via remote MCP; 46 tools with per-call x402 micropayments on 8 EVM chains, plus a standalone direct x402 v2 REST rail on Solana USDC (no marketplace account needed) at https://verifyflow.iransazeherp.ir/agentapi
```

**PR body (short):**

> Adds VerifyFlow to Finance. Remote streamable-HTTP MCP server (`POST https://verifyflow.iransazeherp.ir/api/mcp`),
> free tools/list, paid calls from $0.001 via x402 (8 EVM chains, 24 stablecoin routes). Listed in the
> official MCP registry (search `shasanbaglou`). Also exposes a direct x402 v2 REST rail on Solana USDC
> (`/agentapi/x402/v1/*`, PayAI facilitator, settles to operator wallet) for agents that prefer plain HTTP
> over MCP. Docs: `/agentapi/docs/x402-direct.md` · discovery: `/agentapi/.well-known/x402.json`.

**Checklist before submitting:**
1. Confirm the entry is not already present (search the repo for `verifyflow`).
2. Follow the exact current format of neighboring entries (star badge, dash style, bold name).
3. One PR = one entry; keep the description to 1–2 sentences if the list style is terse.
