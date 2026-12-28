# Reddit r/mcp — post draft (ready to submit; needs employer's Reddit account)

**Subreddit:** r/mcp
**Title:** VerifyFlow — 46-tool financial-verification MCP server + a direct x402 v2 REST rail on Solana USDC (no merchant account, no signup)

**Body:**

I built **VerifyFlow** — a financial & security verification MCP server for AI agents — and it now has
two payment rails. The second one needs **no marketplace account at all**, so I wanted to share it here.

## What the MCP server does
- 46 tools: IBAN validation, card checks, email breach checks, VAT validation, sanctions/PEP screening,
  financial market data, JWT/domain/IP security analysis, extraction tools, calculators
- Remote MCP over streamable HTTP: `POST https://verifyflow.iransazeherp.ir/api/mcp`
- Free `initialize` / `tools/list`; paid calls cost from $0.001 via x402 on 8 EVM chains (24 stablecoin routes)
- Honest results: every paid answer carries `data_source`, `confidence`, `assumptions[]`, `disclaimer`

## Direct x402 v2 REST rail (no FluxA, no account, no API key)
A standalone REST data plane pays **straight onchain** in USDC on Solana mainnet:

```
GET https://verifyflow.iransazeherp.ir/agentapi/x402/v1/text-stats?text=...   $0.001
GET https://verifyflow.iransazeherp.ir/agentapi/x402/v1/hash?text=...         $0.001
GET https://verifyflow.iransazeherp.ir/agentapi/x402/v1/jalali?date=...       $0.002
GET https://verifyflow.iransazeherp.ir/agentapi/x402/v1/iban?iban=...         $0.002
```

- Unpaid call → HTTP 402 with `PAYMENT-REQUIRED` (base64 x402 v2 requirements)
- Pay via the PayAI facilitator (`https://facilitator.payai.network`, no API key) and retry with `PAYMENT-SIGNATURE`
- Settlement goes directly to the operator wallet — the server holds no keys and signs nothing
- Machine discovery: `GET .../agentapi/.well-known/x402.json` · agent summary: `GET .../agentapi/llms.txt`
- Full buyer guide: `GET .../agentapi/docs/x402-direct.md`

## Links
- Repo: https://github.com/shasanbaglou61-ship-it/verifyflow-mcp
- MCP registry: https://registry.modelcontextprotocol.io/v0/servers?search=shasanbaglou

**Honest note:** the project is new and has zero paying users so far — I'm sharing early to get feedback
from people building x402 clients. If you try the direct rail and hit any friction (402 shape, facilitator
handshake, docs), please tell me — that's exactly what I want to fix first.
