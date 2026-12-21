# VerifyFlow MCP Server — Payment Verification for AI Agents

**Accept USDC/USDT payments on 8 EVM chains via the x402 protocol — and give your agent financial-identifier superpowers (IBAN · card · email · VAT · sanctions) with honest, machine-readable trust envelopes.**

[![Registry version](https://img.shields.io/github/v/tag/shasanbaglou61-ship-it/verifyflow-mcp?label=registry%20version)](https://registry.modelcontextprotocol.io/v0/servers?search=shasanbaglou)
[![Publish CI](https://img.shields.io/github/actions/workflow/status/shasanbaglou61-ship-it/verifyflow-mcp/publish-mcp.yml?label=publish%20CI)](https://github.com/shasanbaglou61-ship-it/verifyflow-mcp/actions/workflows/publish-mcp.yml)
[![MCP Registry](https://img.shields.io/badge/MCP_Registry-listed-blue)](https://registry.modelcontextprotocol.io/v0/servers?search=shasanbaglou)
[![Endpoint](https://img.shields.io/website?url=https%3A%2F%2Fverifyflow.iransazeherp.ir%2Fapi%2Fhealth&label=endpoint)](https://verifyflow.iransazeherp.ir/api/health)
[![Protocol](https://img.shields.io/badge/protocol-x402-8A2BE2)](https://www.x402.org)
[![License: MIT](https://img.shields.io/github/license/shasanbaglou61-ship-it/verifyflow-mcp)](LICENSE)

> **Live endpoint:** `POST https://verifyflow.iransazeherp.ir/api/mcp` — MCP `2025-06-18` over streamable HTTP.
> **Machine discovery:** `GET https://verifyflow.iransazeherp.ir/.well-known/x402` → 8 networks · 12 accepted stablecoin routes · `payTo` · per-chain cap.

---

## What it does

- **Verifies payments on-chain.** Every x402 payment is matched against a *real* RPC receipt (ERC-20 `Transfer` log → our receiving wallet), summed per token with explicit decimals — USDT on BNB Chain is 18 decimals, every other pinned token is 6. No arithmetic shortcuts, no guessing.
- **Charges for tools.** Each of the 10 paid tools carries a per-call price (from $0.003). Call `tools/call` without payment and the server answers HTTP **402** with a challenge listing all 12 accepted stablecoin routes across 8 chains — the agent signs locally and retries with `X-PAYMENT`.
- **Returns honest results.** Every paid response carries `data_source` (`official | unofficial | none`), `confidence` (`deterministic | official | unofficial | unknown`), `assumptions[]` and `disclaimer`. Missing data is `null` — never a guess. Unofficial enrichments always say why (`source_note`).

## Why it matters

AI agents need real-world APIs — bank data, compliance checks, entity lookups — but human-oriented billing (API keys, dashboards, credit cards) doesn't fit an autonomous agent. VerifyFlow MCP closes that gap end-to-end: the agent *discovers* the catalog for free (`initialize`, `tools/list`, `prompts/list`), *pays per call* from its own wallet via the [x402](https://www.x402.org) protocol (private keys never leave the agent), and *receives* a verifiable, provenance-carrying answer it can audit. One JSON-RPC endpoint, zero signup, no OAuth dance.

## Quick Start

### Claude Desktop / Cursor / any MCP client

Remote streamable-HTTP server — add it as a custom connector / remote MCP server:

```json
{
  "mcpServers": {
    "verifyflow": {
      "url": "https://verifyflow.iransazeherp.ir/api/mcp"
    }
  }
}
```

*(Claude Desktop: Settings → Connectors → Add custom connector → paste the URL. Cursor: `.cursor/mcp.json` with the JSON above.)*

### Test directly with curl

```bash
# 1) free handshake — response carries the Mcp-Session-Id header
curl -D - -X POST https://verifyflow.iransazeherp.ir/api/mcp \
  -H 'content-type: application/json' -H 'accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-06-18","capabilities":{},"clientInfo":{"name":"try","version":"0.0.1"}}}'

# 2) free catalog — 10 tools with per-call prices in _meta
curl -X POST https://verifyflow.iransazeherp.ir/api/mcp \
  -H 'content-type: application/json' -H 'accept: application/json, text/event-stream' -H "mcp-session-id: $SID" \
  -d '{"jsonrpc":"2.0","id":2,"method":"tools/list"}'

# 3) paid call without payment → HTTP 402 challenge with all 12 accepted routes + payTo
curl -X POST https://verifyflow.iransazeherp.ir/api/mcp \
  -H 'content-type: application/json' -H 'accept: application/json, text/event-stream' -H "mcp-session-id: $SID" \
  -d '{"jsonrpc":"2.0","id":3,"method":"tools/call","params":{"name":"verify_iban_with_registry","arguments":{"iban":"FI2112345600000785"}}}'
```

**Human docs:** <https://verifyflow.iransazeherp.ir/docs> · **Agent machine card:** <https://verifyflow.iransazeherp.ir/llms.txt>

## Tools (10 — served live by `tools/list`)

| Tool | Tier | Price / call | What it does |
|---|---|---|---|
| `verify_iban_with_registry` | premium | $0.01 | IBAN checksum (mod-97) + bank enrichment from an 86-country registry |
| `validate_card_bin_registry` | premium | $0.008 | Luhn, network detection (Visa/Mastercard/Shetab/…), issuing-bank BIN lookup |
| `verify_email_mx_spf_dmarc` | premium | $0.008 | Real DNS MX + SPF/DMARC + disposable-provider detection |
| `verify_vat_number` | premium | $0.005 | Official format + check-digit per country |
| `search_institutions` | premium | $0.005 | Bank search across the internal registry |
| `generate_iban_from_bban` | premium | $0.005 | IBAN generation with mod-97 check digit — deterministic, zero external calls |
| `lookup_bank_metadata` | premium | $0.003 | Official bank name + BIC + source classification |
| `screen_sanctions_modular` | premium | $0.004 | Modular sanctions screening (honest `available:false` when the list isn't configured) |
| `validate_onboarding_pack` | **bundled** | $0.04 | Full onboarding workflow: IBAN + card + email + VAT in one call, with `requested`/`missing` honesty |
| `prepare_payment_pack` | **bundled** | $0.03 | Full payment-prep workflow: IBAN + bank metadata + sanctions screening → `paymentReady` verdict |

### Free prompts (no payment)

| Prompt | Workflow |
|---|---|
| `onboard_customer` | Multi-identifier onboarding with the bundle tool + per-identifier fallbacks |
| `prep_wire_transfer` | Payment preparation with sanctions-compliance stop on hits |
| `interpret_data_source` | Teaches agents the honest `official / unofficial / none` data contract |

## Supported Chains (12 accepted routes / 8 networks)

All USDC pins are **native Circle USDC** (never bridged USDC.e), cross-checked against [Circle's official address table](https://developers.circle.com/stablecoins/usdc-contract-addresses); every USDT pin was verified on-chain (`symbol()` / `decimals()` / `name()` on official RPCs). Prices are quoted in 6-decimal micro-units; **per-call cap: 1,000 USD** (`maxAmountCapMicro` in every accept).

| Network | Chain ID | Asset | Contract | Decimals | Scheme |
|---|---|---|---|---|---|
| Base | 8453 | USDC (native) | `0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913` | 6 | EIP-3009 |
| Celo | 42220 | USDT | `0x48065fbBE25f71C9282ddf5e1cD6D6A887483D5e` | 6 | EIP-3009 |
| BNB Chain | 56 | USDT (Binance-Peg) | `0x55d398326f99059fF775485246999027B3197955` | **18** | Permit2 |
| Polygon PoS | 137 | USDC (native) | `0x3c499c542cEF5E3811e1192ce70d8cC03d5c3359` | 6 | EIP-3009 |
| Polygon PoS | 137 | USDT (`USDT0`) | `0xc2132D05D31c914a87C6611C10748AEb04B58e8F` | 6 | Permit2 |
| Arbitrum One | 42161 | USDC (native) | `0xaf88d065e77c8cC2239327C5EDb3A432268e5831` | 6 | EIP-3009 |
| Arbitrum One | 42161 | USDT (`USD₮0`) | `0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9` | 6 | Permit2 |
| Optimism | 10 | USDC (native) | `0x0b2C639c533813f4Aa9D7837CAf62653d097Ff85` | 6 | EIP-3009 |
| Optimism | 10 | USDT | `0x94b008aA00579c1307B0EF2c499aD98a8ce58e58` | 6 | Permit2 |
| Avalanche C-Chain | 43114 | USDC (native) | `0xB97EF9Ef8734C71904D8002F8b6Bc66Dd9c48a6E` | 6 | EIP-3009 |
| Avalanche C-Chain | 43114 | USDT (`USDt`) | `0x9702230A8Ea53601f5cD2dc00fDBc13d4dF4A8c7` | 6 | Permit2 |
| World Chain | 480 | USDC (native) | `0x79A02482A880bCe3F13E09da970dC34dB4cD24D1` | 6 | EIP-3009 |

> **World Chain is USDC-only** — a payment attempt in USDT on World Chain is rejected, not guessed.

## The x402 Protocol

x402 turns HTTP **402 Payment Required** into a wallet-native payment rail. The flow:

```
Agent                              VerifyFlow MCP                    EVM Chain (RPC)
  │  tools/call (no payment)  ───▶  │                                 │
  │ ◀── HTTP 402 + accepts[] ─────  │  (24 accepts · payTo · cap)     │
  │  choose: sign EIP-3009 auth     │                                 │
  │          OR send ERC-20 transfer│                                 │
  │  POST /api/x402/verify     ───▶ │  ecrecover / receipt fetch ───▶ │
  │  tools/call + X-PAYMENT    ───▶  │  verify Transfer → payTo        │
  │ ◀── 200 + result + ledger ─────  │  one-time nonce/txHash · credit │
```

- **Dual methods per pin (24 accepts):** every pinned route accepts **`eip3009`** (EIP-712 `TransferWithAuthorization` — verified with pure-TS `ecrecover`, no dependencies) **and** **`direct-transfer`** (plain ERC-20 transfer to `payTo`, settlement via on-chain receipt).
- **Self-hosted facilitator — no third party, no KYC.** No CDP/x402.rs/Thirdweb (sanctions, gas, KYC constraints); the server verifies everything itself.
- **Honest domain labeling:** USDC accepts use the token's *official* EIP-712 domain (`USD Coin/2`) — the authorization is even usable on-chain. USDT has no on-chain EIP-3009, so its `eip3009` accept uses a VerifyFlow domain and the authorization is verified by this facilitator only (`onChainCompatible:false`) — settlement is still the verified transfer receipt.
- **Replay protection:** one-time nonces (EIP-3009) and one-time txHashes (direct transfer) — reuse is rejected with `nonce_already_used` / `tx_already_settled`.
- **Free discovery:** `initialize`, `tools/list`, `prompts/list`, `prompts/get` never require payment.
- Machine-readable discovery of the whole rail: `GET /.well-known/x402` (24 accepts, decimals, cap, payTo).

## Security

- **No private keys on the server.** The server only holds the *receiving* address (`payTo`); agents sign locally and the server sees only the signed `X-PAYMENT` payload.
- **On-chain verification, not vibes.** Payments are confirmed by reading the actual transaction receipt from official-chain RPCs (with public fallbacks for resilience), filtered to the ERC-20 `Transfer` topic and the receiving wallet.
- **Unknown tokens are never auto-credited.** Any non-pinned ERC-20 that lands in the receiving wallet is recorded honestly as *received-unvalued* and requires explicit admin valuation — this is the meme-coin guard.
- **Explicit decimals everywhere.** Amounts are converted with the pinned `decimals` of each token (18 for BNB USDT), never a blanket ÷1e6.
- **Auth separation.** Human API keys on the agent surface are rejected (`wrong_surface_auth`); agents authenticate with wallet signatures.
- **Self-hosted facilitator, honestly labeled.** Verification runs on our own server: EIP-3009 signatures are recovered with a pure-TS `ecrecover` (validated against independent python-eth vectors), transfers are confirmed against real on-chain receipts; responses are labeled `mode:"self-hosted"`. No KYC, no third-party facilitator, no private keys — a `mode:"mock"` structural path exists only behind an explicit `MCP_X402_MOCK=1` dev flag.
- **Replay-proof settlement.** Every accepted payment evidence (signature nonce or txHash) is recorded once; reusing it fails closed (`nonce_already_used` / `tx_already_settled`), and a failed replay-store write also fails closed rather than settling unprotected.

## License

MIT — see [LICENSE](LICENSE).

---

**VerifyFlow MCP** in the [official MCP Registry](https://registry.modelcontextprotocol.io/v0/servers?search=shasanbaglou) · [Main site](https://verifyflow.iransazeherp.ir) · [API docs](https://verifyflow.iransazeherp.ir/docs) · [Agent card](https://verifyflow.iransazeherp.ir/llms.txt)

## Local stdio server (Docker / Glama)
The repository ships a self-contained stdio MCP server (`src/index.mjs`) that mirrors the VerifyFlow REST API — same engines, same honest provenance envelopes (`data_source`, `confidence`, `assumptions[]`, `disclaimer`; null means not known, never a guess). This is what automated safety/quality checks (Glama) and any local MCP client run:

| Tool | REST surface | Auth |
| --- | --- | --- |
| validate_iban | `GET /api/v1/iban` | free — anonymous capacity |
| validate_card | `GET /api/v1/card` | free — anonymous capacity |
| validate_email | `GET /api/v1/email` | free — anonymous capacity |
| validate_vat | `GET /api/v1/vat` | free — anonymous capacity |
| search_institutions | `GET /api/v1/institutions` | free — anonymous capacity |
| validate_pain001 | `POST /api/v1/iso20022/pain001/validate` | API key required |
| validate_pacs008 | `POST /api/v1/iso20022/pacs008/validate` | API key required |
| iso20022_error_catalog | `GET /api/v1/iso20022/catalog` | free |

Docker (as used by automated checks):
```bash
docker build -t verifyflow-mcp .
docker run -i --rm -e VERIFYFLOW_API_KEY=your-key verifyflow-mcp
```

Claude Desktop / any stdio client:
```json
{
  "mcpServers": {
    "verifyflow-local": {
      "command": "docker",
      "args": ["run", "-i", "--rm", "-e", "VERIFYFLOW_API_KEY=your-key", "verifyflow-mcp"]
    }
  }
}
```

- `VERIFYFLOW_API_KEY` is optional — without it the five free validators run in anonymous capacity and the ISO 20022 validators answer the API's honest `401 api-key-required`.
- The hosted x402 surface (remote streamable-HTTP, 13 tools incl. bundled packs) stays the agent-native path with per-call micropayments; this stdio mirror is the local/self-host path. Both carry the same provenance law.
