# VerifyFlow MCP Server — Payment Verification for AI Agents

**Accept USDC/USDT payments on 9 networks (8 EVM chains + Solana mainnet) via the x402 protocol — and give your agent financial-identifier superpowers (IBAN · card · email · VAT · sanctions) with honest, machine-readable trust envelopes.**

[![Registry version](https://img.shields.io/github/v/tag/shasanbaglou61-ship-it/verifyflow-mcp?label=registry%20version)](https://registry.modelcontextprotocol.io/v0/servers?search=shasanbaglou)
[![Publish CI](https://img.shields.io/github/actions/workflow/status/shasanbaglou61-ship-it/verifyflow-mcp/publish-mcp.yml?label=publish%20CI)](https://github.com/shasanbaglou61-ship-it/verifyflow-mcp/actions/workflows/publish-mcp.yml)
[![MCP Registry](https://img.shields.io/badge/MCP_Registry-listed-blue)](https://registry.modelcontextprotocol.io/v0/servers?search=shasanbaglou)
[![Endpoint](https://img.shields.io/website?url=https%3A%2F%2Fverifyflow.iransazeherp.ir%2Fapi%2Fhealth&label=endpoint)](https://verifyflow.iransazeherp.ir/api/health)
[![Protocol](https://img.shields.io/badge/protocol-x402-8A2BE2)](https://www.x402.org)
[![License: MIT](https://img.shields.io/github/license/shasanbaglou61-ship-it/verifyflow-mcp)](LICENSE)

> **Live endpoint:** `POST https://verifyflow.iransazeherp.ir/api/mcp` — MCP `2025-06-18` over streamable HTTP.
> **Machine discovery:** `GET https://verifyflow.iransazeherp.ir/.well-known/x402` → 9 networks · 25 accepted routes (24 EVM stablecoin: 12 pins × 2 methods + native Solana SPL) · `payTo` · per-chain cap.
> **SEP-2127 discovery:** MCP Server Card at `https://verifyflow.iransazeherp.ir/api/mcp/server-card` (`application/mcp-server-card+json`) · domain AI Catalog at `https://verifyflow.iransazeherp.ir/.well-known/ai-catalog.json` — static mirror on GitHub Pages: `.well-known/ai-catalog.json` + `server-card.json` (this repo, `/docs`).

---

## Direct x402 Payment (no FluxA needed)

Besides the MCP endpoint above, VerifyFlow exposes a **standalone REST data plane** with a direct
x402 v2 onchain rail on Solana - any x402-capable agent can pay **without any marketplace, account, or API key**:

| Endpoint | Price | What it does |
|---|---|---|
| `GET https://verifyflow.iransazeherp.ir/agentapi/x402/v1/text-stats?text=...` | $0.001 | chars, words, sentences, reading time, Flesch |
| `GET .../x402/v1/hash?text=...&algo=sha256` | $0.001 | SHA-1/256/512 |
| `GET .../x402/v1/jalali?date=2026-12-28` | $0.002 | Jalali <-> Gregorian |
| `GET .../x402/v1/iban?iban=DE89...` | $0.002 | ISO 13616 IBAN validation |

- **Network:** `solana:5eykt4UsFv8P8NJdTREpY1vzqKqZKvdp` (mainnet-beta), native USDC (6 decimals)
- **payTo:** `2N3Rv59sqRD1k9XnGBPpdsTWXtvvAq4CF3juNUVw34V5` (operator's own wallet - the server holds no keys and signs nothing)
- **Facilitator:** `https://facilitator.payai.network` (verify + settle, no API key required)
- **Flow:** unpaid call -> HTTP **402** with `PAYMENT-REQUIRED` (base64 x402 v2 requirements) -> pay via the facilitator -> retry with `PAYMENT-SIGNATURE` -> `200` + `PAYMENT-RESPONSE`
- **Machine discovery:** `GET .../agentapi/.well-known/x402.json` | agent-readable summary: `GET .../agentapi/llms.txt`
- **Full buyer guide:** `GET .../agentapi/docs/x402-direct.md`

## What it does

- **Verifies payments on-chain.** Every x402 payment is matched against a *real* RPC receipt (ERC-20 `Transfer` log → our receiving wallet), summed per token with explicit decimals — USDT on BNB Chain is 18 decimals, every other pinned token is 6. No arithmetic shortcuts, no guessing.
- **Charges for tools.** Each of the 56 paid tools carries a per-call price ($0.001-$0.005). Call `tools/call` without payment and the server answers HTTP **402** with a challenge listing all 25 accepted routes across 9 networks (8 EVM chains + Solana SPL) — the agent signs locally and retries with `X-PAYMENT`.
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

# 2) free catalog — 56 tools, each with per-call price in _meta
curl -X POST https://verifyflow.iransazeherp.ir/api/mcp \
  -H 'content-type: application/json' -H 'accept: application/json, text/event-stream' -H "mcp-session-id: $SID" \
  -d '{"jsonrpc":"2.0","id":2,"method":"tools/list"}'

# 3) paid call without payment → HTTP 402 challenge with all 12 accepted routes + payTo
curl -X POST https://verifyflow.iransazeherp.ir/api/mcp \
  -H 'content-type: application/json' -H 'accept: application/json, text/event-stream' -H "mcp-session-id: $SID" \
  -d '{"jsonrpc":"2.0","id":3,"method":"tools/call","params":{"name":"verify_iban_with_registry","arguments":{"iban":"FI2112345600000785"}}}'
```

**Human docs:** <https://verifyflow.iransazeherp.ir/docs> · **Agent machine card:** <https://verifyflow.iransazeherp.ir/llms.txt>

## Tools (56 — served live by `tools/list`; pricing version 2026-12-31)

Prices are per call, quoted in USD, payable in USDC/USDT via x402 across 9 networks (8 EVM chains + Solana; 25 accepted routes below). Pricing version: **2026-12-31** — single source is the app registry; these tables always mirror `/api/v1/tools` (agents also get 50 free tool calls per month before per-call pricing). Every response carries the honest provenance envelope (`data_source`, `source_note`, `assumptions`, `disclaimer`). Manifest descriptions follow the three-part contract: what it does / when to call / when NOT to call.

### Core verification (13)


| Tool | Tier | Price / call | What it does |
|---|---|---|---|
| `verify_iban_with_registry` | premium | $0.002 | IBAN checksum (mod-97) + bank enrichment from an 86-country registry |
| `validate_card_bin_registry` | premium | $0.002 | Luhn, network detection (Visa/Mastercard/Shetab/…), issuing-bank BIN lookup |
| `verify_email_mx_spf_dmarc` | premium | $0.003 | Real DNS MX + SPF/DMARC + disposable-provider detection |
| `verify_vat_number` | premium | $0.003 | Official format + check-digit per country |
| `search_institutions` | premium | $0.002 | Bank search across the internal registry — offline, zero PII sent |
| `generate_iban_from_bban` | premium | $0.002 | IBAN generation with mod-97 check digit — deterministic, zero external calls |
| `lookup_bank_metadata` | premium | $0.002 | Official bank name + BIC + source classification |
| `screen_sanctions_modular` | premium | $0.002 | Modular sanctions screening (exact match; honest `available:false` when the list isn't configured) |
| `validate_pain001` | premium | $0.002 | Whole-file ISO 20022 pain.001 pre-validation in one call (every transaction IBAN checksum + count/CtrlSum checks) |
| `validate_pacs008` | premium | $0.002 | Whole-file ISO 20022 pacs.008 pre-validation (UETR/amount/currency/side IBANs/BICFI/date + count & settlement-sum checks) |
| `iso20022_error_catalog` | premium | $0.001 | Multilingual ISO 20022 error-code catalog (12 languages) for localizing rejection messages |
| `validate_onboarding_pack` | **bundled** | $0.005 | Full onboarding workflow: IBAN + card + email + VAT in one call, with `requested`/`missing` honesty |
| `prepare_payment_pack` | **bundled** | $0.005 | Full payment-prep workflow: IBAN + bank metadata + sanctions screening → `paymentReady` verdict |

### Financial & market data (5)


| Tool | Tier | Price / call | What it does |
|---|---|---|---|
| `get_crypto_price` | premium | $0.003 | Spot crypto price + 24h change (CoinGecko public API; honest null on outage) |
| `get_forex_rate` | premium | $0.003 | ECB reference FX rate for an ISO 4217 pair (current or historical) |
| `get_stock_quote` | premium | $0.004 | Live stock quote via Alpha Vantage (env key; free tier 25 req/day) |
| `get_sec_filing` | premium | $0.004 | SEC EDGAR filing search with official metadata; optional AI summary (AvalAI, declared `ai_provider`) |
| `calc_financial_metric` | premium | $0.002 | Local ratio math (P/E, EPS, EBITDA, ROE…) on your own financial JSON |

### Security intelligence (5)


| Tool | Tier | Price / call | What it does |
|---|---|---|---|
| `analyze_jwt` | premium | $0.002 | Local JWT analysis: header/payload/times + signature check only with a provided key (no network) |
| `check_domain_security` | premium | $0.003 | SPF/DMARC/DKIM/MX/CAA posture from live DNS |
| `check_ip_reputation` | premium | $0.004 | AbuseIPDB IP verdict (score 0–100 + report counts) via env key, honest fallback |
| `check_email_breach` | premium | $0.004 | Known breaches for an email from official HaveIBeenPwned (env key) |
| `scan_url_risk` | premium | $0.004 | Google Safe Browsing (+ optional PhishTank) malware/phishing scan |

### Compute & utilities (100% local — zero external APIs) (20)


| Tool | Tier | Price / call | What it does |
|---|---|---|---|
| `calculate_mortgage` | premium | $0.001 | Monthly mortgage/loan payment + total interest |
| `calculate_loan_amortization` | premium | $0.002 | Full period-by-period amortization schedule (up to 1200 months) |
| `calculate_option_price` | premium | $0.002 | European option pricing — Black-Scholes with full Greeks (honest "European model" disclaimer) |
| `calculate_tax_vat` | premium | $0.001 | VAT math from the multi-country official rate catalog or an explicit rate |
| `convert_currency` | premium | $0.002 | Currency conversion at current or historical ECB rates |
| `generate_uuid` | premium | $0.001 | UUID v4 / time-ordered UUID v7 / ULID generation |
| `hash_text` | premium | $0.001 | Deterministic hashing: SHA-256/512, MD5, SHA-3, BLAKE2, HMAC-SHA256 |
| `parse_cron_expression` | premium | $0.002 | Cron → human-readable description + next 10 UTC run times |
| `convert_timezone` | premium | $0.002 | Time conversion between two IANA zones with exact DST handling |
| `generate_regex` | premium | $0.005 | Natural-language → regex with test examples (AI via AvalAI, declared `ai_provider`) |

| `calculate_compound_interest` | premium | $0.001 | Compound growth: future value of savings with optional monthly contributions (honest assumption labels) |
| `calculate_debt_payoff` | premium | $0.002 | Multi-debt payoff simulation with avalanche or snowball strategy, month-by-month schedule |
| `calculate_retirement_projection` | premium | $0.001 | Retirement nest-egg projection in nominal and inflation-adjusted terms |
| `calculate_inflation_real_value` | premium | $0.001 | Real (today's-money) value of an amount after multi-year inflation at a provided rate |
| `calculate_break_even` | premium | $0.001 | Break-even units and revenue with an optional profit target |
| `calculate_profit_margin` | premium | $0.001 | Gross margin and markup percentages from revenue and cost inputs |
| `calculate_dti_ratio` | premium | $0.001 | Debt-to-income ratio with common lending thresholds (informational, not a credit decision) |
| `calculate_descriptive_stats` | premium | $0.002 | Full descriptive statistics for a numeric series (interpolated quartiles) |
| `calculate_date_difference` | premium | $0.001 | Date difference in days, weeks and Mon–Fri business days (no local holidays) |
| `calculate_unit_convert` | premium | $0.001 | Unit conversion across eight families with exact fixed factors (not FX or crypto) |
### Compliance & regulation (ISO 20022 core is listed above) (4)


| Tool | Tier | Price / call | What it does |
|---|---|---|---|
| `screen_sanctions_pep` | premium | $0.003 | Fuzzy name matching + PEP screening over admin-local lists with similarity scores |
| `validate_vat_eu` | premium | $0.003 | EU VAT validation with live official VIES verification + inquiry history |
| `check_gdpr_compliance` | premium | $0.005 | GDPR analysis via AvalAI on a recorded 8-principle checklist (AI-labelled, not legal advice) |
| `assess_contract_clauses` | premium | $0.005 | High-risk contract clause detection (damages, termination, IP, exclusivity) via AvalAI (AI-labelled) |

### Structured data extraction (public pages only) (4)


| Tool | Tier | Price / call | What it does |
|---|---|---|---|
| `extract_product_data` | premium | $0.005 | Product name/price/brand from static HTML (JSON-LD/OpenGraph) — honest null on JS-heavy SPA pages |
| `extract_structured_data` | premium | $0.005 | All schema.org data (JSON-LD + microdata) from a URL |
| `extract_contact_info` | premium | $0.005 | Public page contact info: emails/phones/addresses (privacy-respecting, no private-source scraping) |
| `extract_pricing_table` | premium | $0.005 | Plans/pricing table extraction from a public pricing page |

### Action tools (5)


| Tool | Tier | Price / call | What it does |
|---|---|---|---|
| `send_email` | premium | $0.003 | Transactional email with an honest delivery receipt — not bulk marketing |
| `create_invoice` | premium | $0.004 | Minimal PDF invoice + persistent record + optional email (machine receipt, not a statutory tax invoice) |
| `post_webhook` | premium | $0.003 | HMAC-SHA256-signed POST to your URL with retry + attempt log and SSRF guard |
| `schedule_reminder` | premium | $0.004 | Persistent one-shot, cron-backed reminder delivered by email or webhook |
| `trigger_workflow` | premium | $0.004 | Chain up to 10 existing tools in one call with `$N.path` result interpolation |

### Free prompts (no payment)

| Prompt | Workflow |
|---|---|
| `onboard_customer` | Multi-identifier onboarding with the bundle tool + per-identifier fallbacks |
| `prep_wire_transfer` | Payment preparation with sanctions-compliance stop on hits |
| `interpret_data_source` | Teaches agents the honest `official / unofficial / none` data contract |

## Supported Chains (12 pinned assets · 24 accepted routes / 8 networks)

All USDC pins are **native Circle USDC** (never bridged USDC.e), cross-checked against [Circle's official address table](https://developers.circle.com/stablecoins/usdc-contract-addresses); every USDT pin was verified on-chain (`symbol()` / `decimals()` / `name()` on official RPCs). Every pin accepts **two payment methods** — `eip3009` (EIP-712 authorization, `ecrecover`-verified) and `direct-transfer` (ERC-20 `transfer` to `payTo` + on-chain txHash receipt verification) — with one-time nonce/txHash replay protection on the self-hosted facilitator (no third party, no KYC). Prices are quoted in 6-decimal micro-units; **per-call cap: 1,000 USD** (`maxAmountCapMicro` in every accept).

| Network | Chain ID | Asset | Contract | Decimals | Methods |
|---|---|---|---|---|---|
| Base | 8453 | USDC | `0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913` | 6 | EIP-3009 + direct-transfer |
| Celo | 42220 | USDT | `0x48065fbBE25f71C9282ddf5e1cD6D6A887483D5e` | 6 | EIP-3009 + direct-transfer |
| BNB Chain | 56 | USDT | `0x55d398326f99059fF775485246999027B3197955` | **18** | EIP-3009 + direct-transfer |
| Polygon PoS | 137 | USDC | `0x3c499c542cEF5E3811e1192ce70d8cC03d5c3359` | 6 | EIP-3009 + direct-transfer |
| Polygon PoS | 137 | USDT | `0xc2132D05D31c914a87C6611C10748AEb04B58e8F` | 6 | EIP-3009 + direct-transfer |
| Arbitrum One | 42161 | USDC | `0xaf88d065e77c8cC2239327C5EDb3A432268e5831` | 6 | EIP-3009 + direct-transfer |
| Arbitrum One | 42161 | USDT | `0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9` | 6 | EIP-3009 + direct-transfer |
| Optimism | 10 | USDC | `0x0b2C639c533813f4Aa9D7837CAf62653d097Ff85` | 6 | EIP-3009 + direct-transfer |
| Optimism | 10 | USDT | `0x94b008aA00579c1307B0EF2c499aD98a8ce58e58` | 6 | EIP-3009 + direct-transfer |
| Avalanche C-Chain | 43114 | USDC | `0xB97EF9Ef8734C71904D8002F8b6Bc66Dd9c48a6E` | 6 | EIP-3009 + direct-transfer |
| Avalanche C-Chain | 43114 | USDT | `0x9702230A8Ea53601f5cD2dc00fDBc13d4dF4A8c7` | 6 | EIP-3009 + direct-transfer |
| World Chain | 480 | USDC | `0x79A02482A880bCe3F13E09da970dC34dB4cD24D1` | 6 | EIP-3009 + direct-transfer |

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
- The hosted x402 surface (remote streamable-HTTP, 56 tools incl. bundled packs) stays the agent-native path with per-call micropayments; this stdio mirror is the local/self-host path. Both carry the same provenance law.

## Six tool categories (per-call x402 pricing)

| Category | Tools | Examples |
|---|---|---|
| financial | 8 | verify_iban_with_registry, get_stock_quote, get_crypto_price |
| security | 6 | check_ip_reputation, analyze_jwt, check_email_breach |
| computation | 21 | calculate_mortgage, calculate_compound_interest, calculate_descriptive_stats |
| compliance | 12 | verify_vat_number, screen_sanctions_modular, validate_pain001 |
| scraping | 4 | extract_product_data, extract_pricing_table |
| action | 5 | send_email, post_webhook, create_invoice |

Public catalog page (reads the code registry, never hardcoded): `/[locale]/tools/mcp-catalog` on verifyflow.iransazeherp.ir · full table: `docs/TOOLS_CATALOG.md` (sanjesh-baan repo).
