# VerifyFlow MCP — Financial & Security Verification for AI Agents

> **65 agent tools** — IBAN with official bank registries, cards/BIN, email deliverability, VAT/tax IDs, sanctions screening, ISO 20022 pre-validation, market data, security hunting, deterministic calculators & devtools, web extraction, agent actions — priced **$0.001–$0.005 per call**, payable in USDC/USDT via [x402](https://www.x402.org) on **9 networks (8 EVM + Solana)**. Private keys never leave the agent. Pricing version: **2027-01-04.2**.

**Machine discovery**

- MCP endpoint (streamable HTTP): `https://verifyflow.iransazeherp.ir/api/mcp` — `initialize`, `tools/list`, `prompts/list` are free; `tools/call` is x402-metered.
- `.well-known/x402`: `https://verifyflow.iransazeherp.ir/.well-known/x402` — 9 networks · 25 accepted stablecoin routes · `payTo` · per-chain caps · explicit decimals.
- SEP-2127 Server Card: `https://verifyflow.iransazeherp.ir/api/mcp/server-card`
- AI Catalog: `https://verifyflow.iransazeherp.ir/.well-known/ai-catalog.json` (this repo mirrors both via GitHub Pages)
- llms.txt: `https://verifyflow.iransazeherp.ir/llms.txt`
- Official MCP Registry: `io.github.shasanbaglou61-ship-it/verifyflow` (v1.9.0, VERIFIED)

## Why

AI agents need real-world APIs — bank data, compliance checks, entity lookups — but human-oriented billing (API keys, dashboards, credit cards) doesn't fit an autonomous agent. VerifyFlow MCP closes that gap end-to-end: the agent *discovers* the catalog for free, *pays per call* from its own wallet via x402, and *receives* a verifiable, provenance-carrying answer it can audit. One JSON-RPC endpoint, zero signup, no OAuth dance.

## Quickstart

```bash
# 1) handshake — free, session id issued
curl -s -X POST https://verifyflow.iransazeherp.ir/api/mcp \
  -H 'content-type: application/json' -H 'accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-06-18","capabilities":{},"clientInfo":{"name":"demo","version":"1.0"}}}' -D -
```

```bash
# 2) free catalog — 65 tools with per-call prices in _meta
curl -s -X POST https://verifyflow.iransazeherp.ir/api/mcp -H 'content-type: application/json' \
  -H 'mcp-session-id: <SESSION_ID>' \
  -d '{"jsonrpc":"2.0","id":2,"method":"tools/list"}'
```

```bash
# 3) free tier — first calls of the month are free (quota envelope is returned honestly)
# 4) after quota: tools/call answers HTTP 402 with a 25-accept x402 challenge — sign locally, retry with X-PAYMENT
```

## Tools (65 — served live by `tools/list`)

Prices are per call, quoted in USD, payable in USDC/USDT via x402 across 8 EVM chains plus Solana (25 accepted routes). Every response carries the honest provenance envelope (`data_source`, `source_note`, assumptions, disclaimer). Tool descriptions are bilingual: English canonical in `description`, Persian in `_meta.descriptionFa` (and `descriptionFa` on the REST surface).

### Financial identifiers & payments (9) — category: `financial`

| Tool | Tier | Price | What it does |
|---|---|---|---|
| `verify_iban_with_registry` | premium | $0.002 | IBAN validation (ISO 13616 mod-97) enriched from a 86-country bank registry with an honest data-source label |
| `validate_card_bin_registry` | premium | $0.002 | Card check: Luhn, network detection, and BIN bank lookup from official/unofficial registries with source_note |
| `generate_iban_from_bban` | premium | $0.002 | Builds an IBAN with a mod-97 checksum from a BBAN — deterministic, zero external calls |
| `lookup_bank_metadata` | premium | $0.002 | Bank metadata (official name + BIC + source class) from the internal registry; missing records answered honestly |
| `get_crypto_price` | premium | $0.003 | Current cryptocurrency price with a 24h change from the public CoinGecko API |
| `get_forex_rate` | premium | $0.003 | ECB reference exchange rate for an ISO 4217 pair |
| `get_stock_quote` | premium | $0.004 | Current stock quote from Alpha Vantage with an env key (free tier capped at 25/day) |
| `get_sec_filing` | premium | $0.004 | Search SEC EDGAR filings with official metadata; optional AI summary via AvalAI |
| `validate_phone_e164` | premium | $0.002 | Parses and normalizes phone numbers to E.164 across 48 national numbering plans with honest verdicts — offline, no HLR |

### Security hunting (8) — category: `security`

| Tool | Tier | Price | What it does |
|---|---|---|---|
| `verify_email_mx_spf_dmarc` | premium | $0.003 | Email deliverability: syntax, disposable detection, and real DNS MX; hasMx:null means a DNS failure, not a bad mailbox |
| `analyze_jwt` | premium | $0.002 | Local JWT analysis: header/payload/times plus signature verification only with a key you provide |
| `check_domain_security` | premium | $0.003 | SPF/DMARC/DKIM/MX/CAA check from a domain's live DNS |
| `check_ip_reputation` | premium | $0.004 | IP reputation verdict from AbuseIPDB (score 0-100 + reports) with an env key |
| `check_email_breach` | premium | $0.004 | Known breaches of an email from the official HaveIBeenPwned API with an env key |
| `scan_url_risk` | premium | $0.004 | URL check against Google Safe Browsing (optional PhishTank) for malware/phishing |
| `hmac_sign_verify` | premium | $0.002 | HMAC-SHA256/SHA384/SHA512 sign and verify for webhook payloads, constant-time, hex/base64 output |
| `check_password_strength` | premium | $0.001 | Offline password strength estimation: charset entropy and pattern penalties, 0-4 score with feedback |

### Deterministic computation & devtools (27) — category: `computation`

| Tool | Tier | Price | What it does |
|---|---|---|---|
| `calc_financial_metric` | premium | $0.002 | Local computation of financial ratios (P/E, EPS, EBITDA, ROE and more) on your input JSON |
| `calculate_mortgage` | premium | $0.001 | Monthly mortgage/loan installment with annual interest and total interest paid |
| `calculate_loan_amortization` | premium | $0.002 | Complete period-by-period amortization schedule (interest/principal/balance up to 1200 months) |
| `calculate_option_price` | premium | $0.002 | European option pricing with Black-Scholes and full Greeks |
| `calculate_tax_vat` | premium | $0.001 | VAT calculation with the official multi-country rate catalog or an explicit rate |
| `convert_currency` | premium | $0.002 | Currency conversion with current or historical ECB rates |
| `generate_uuid` | premium | $0.001 | Unique identifier generation: random UUID v4, time-ordered UUID v7, or ULID; up to 100 in one call |
| `hash_text` | premium | $0.001 | Deterministic one-way hashing of text up to 1 MB with 10 node:crypto algorithms |
| `parse_cron_expression` | premium | $0.002 | Parses a cron expression into a human description plus the next ten runs in UTC |
| `convert_timezone` | premium | $0.002 | Converts a time between two IANA zones with exact DST handling |
| `generate_regex` | premium | $0.005 | Regex generation from a natural-language description with AvalAI plus test examples |
| `calculate_compound_interest` | premium | $0.001 | Future value of capital with compound interest and optional monthly contributions |
| `calculate_debt_payoff` | premium | $0.002 | Multi-debt payoff simulation with interest-first or smallest-balance strategies |
| `calculate_retirement_projection` | premium | $0.001 | Nominal and real retirement wealth projection with inflation |
| `calculate_inflation_real_value` | premium | $0.001 | Today's real value of an amount after multi-year inflation |
| `calculate_break_even` | premium | $0.001 | Unit and revenue break-even point with an optional profit target |
| `calculate_profit_margin` | premium | $0.001 | Gross profit margin and markup percentage from revenue and cost |
| `calculate_dti_ratio` | premium | $0.001 | Monthly debt-to-income ratio with conventional lending thresholds |
| `calculate_descriptive_stats` | premium | $0.002 | Complete descriptive statistics of a numeric array with interpolated quartiles |
| `calculate_date_difference` | premium | $0.001 | Date difference in days, weeks, and Mon-Fri business days |
| `calculate_unit_convert` | premium | $0.001 | Unit conversion across eight families with fixed deterministic factors |
| `validate_json_schema` | premium | $0.002 | Validates a JSON document against a JSON Schema (draft-07 subset) with structured error paths |
| `semver_check` | premium | $0.001 | Semantic Versioning: parse, compare, pick the max, and test npm-style ranges (caret/tilde/x/hyphen/||) with prerelease rules |
| `parse_csv` | premium | $0.002 | RFC 4180 CSV parsing to JSON: quoted fields, custom delimiter, header row, type inference, injection-aware |
| `check_public_holiday` | premium | $0.001 | Public-holiday lookup for an ISO country from the internal reference-data store (31 countries, two rolling years) |
| `get_country_info` | premium | $0.002 | ISO-anchored country metadata (names, codes, currencies, calling codes, region, TLDs) from the internal reference-data store |
| `lookup_tld_registry` | premium | $0.001 | IANA DNS root-zone TLD registry lookup for membership, retirement state, and country-code classification from the internal reference-data store |

### Compliance & legal (12) — category: `compliance`

| Tool | Tier | Price | What it does |
|---|---|---|---|
| `verify_vat_number` | premium | $0.003 | VAT number validation: official country format plus algorithmic checksum; verified=true only for the official pattern |
| `search_institutions` | premium | $0.002 | Search the internal bank registry (name/code/BIC) — offline, no PII leaves the server |
| `screen_sanctions_modular` | premium | $0.002 | Sanctions screening of a name/address against the admin's local SDN list (exact match); PII never leaves |
| `validate_pain001` | premium | $0.002 | Pre-validation of a whole ISO 20022 pain.001 file in one call (mod-97 IBAN checksum of every transaction plus count/CtrlSum consistency) |
| `validate_pacs008` | premium | $0.002 | Pre-validation of a whole ISO 20022 pacs.008 message in one call (UETR/amount/currency/counterparty IBANs/BICFI/date + count and settlement-total consistency) |
| `iso20022_error_catalog` | premium | $0.001 | Multilingual catalog of ISO 20022 error codes in 12 languages for message localization |
| `validate_onboarding_pack` | bundled | $0.005 | Full multi-identifier onboarding validation in one call (IBAN/card/email/VAT through the same official engines + a summary) |
| `prepare_payment_pack` | bundled | $0.005 | Full payment-preparation flow to one IBAN in one call (validation + bank metadata + sanctions screening) |
| `screen_sanctions_pep` | premium | $0.003 | Fuzzy name screening plus PEP check against the admin's local lists with a similarity score |
| `validate_vat_eu` | premium | $0.003 | EU VAT validation with the official live VIES verification + inquiry history |
| `check_gdpr_compliance` | premium | $0.005 | GDPR analysis with AvalAI against a recorded eight-principle checklist |
| `assess_contract_clauses` | premium | $0.005 | Detects high-risk contract clauses (indemnity, termination, IP ownership, exclusivity) with AvalAI |

### Web extraction (4) — category: `scraping`

| Tool | Tier | Price | What it does |
|---|---|---|---|
| `extract_product_data` | premium | $0.005 | Extracts product name/price/brand from a static HTML page (JSON-LD/OpenGraph) |
| `extract_structured_data` | premium | $0.005 | Extracts all schema |
| `extract_contact_info` | premium | $0.005 | Extracts a page's public contact info: email/phone/address |
| `extract_pricing_table` | premium | $0.005 | Extracts pricing/plan tables from a public pricing page |

### Agent actions (5) — category: `action`

| Tool | Tier | Price | What it does |
|---|---|---|---|
| `send_email` | premium | $0.003 | Sends a transactional email from the service with an honest delivery receipt |
| `create_invoice` | premium | $0.004 | Generates a minimal PDF invoice + persistent record + optional email |
| `post_webhook` | premium | $0.003 | HMAC-SHA256 signed POST to your URL with retries and an attempt report |
| `schedule_reminder` | premium | $0.004 | Persistent cron-based reminder with email or webhook delivery at due time |
| `trigger_workflow` | premium | $0.004 | Chains up to 10 existing tools in one call with result interpolation ($N |


## Payment rails

- **8 EVM chains** (Base, Polygon, Arbitrum, Optimism, Avalanche, Celo, BNB Chain, World Chain): USDC/USDT — EIP-3009 authorization or direct-transfer with on-chain receipt verification, 24 dual-method accepts.
- **Solana (mainnet-beta)**: native USDC **SPL transfer** only — Solana is *not* EVM (eip3009/permit2 never settle there); the 25th accept appears wherever the receiving address is configured.
- Self-hosted facilitator (`POST /api/x402/verify`): pure-TS ecrecover + on-chain receipt checks, one-time nonces/txHashes, verify-only settlement. No third-party facilitator, no KYC. Private keys never reach the server.

## Pricing & free quota

- **All 65 paid tools carry per-call prices** on the `$0.001`–`$0.005` ladder (per-tool prices in `tools/list` `_meta` and the tables above); per-call cap $1,000; price version **2027-01-04.2**.
- Free tier: the first 50 tool calls each month are free (honest `dataGate` envelope: `remaining:N`).
- REST surface (human API keys, prepaid USDT credit): `https://verifyflow.iransazeherp.ir` — same engines, Iron Law: one service, two surfaces.

## Honest provenance

Every result carries `data_source`: `official` | `unofficial` | `computed` | `ai` (with `source_note`) and honest nulls — a field is `null` when it cannot be verified, never guessed. AI-verdict tools (GDPR checklist, contract clauses) label themselves as AI output.

## دوزبانه (Persian summary)

**وری‌فلو MCP — 65 ابزار عامل با پرداخت خرد x402.** کشف رایگان با `initialize`/`tools/list`؛ هر فراخوانی `tools/call` یا از سهمیهٔ رایگان ماهانه (۵۰ فراخوان) پرداخت می‌شود یا با چالش ۴۰۲ به امضای محلی عامل و شبکه‌های ۹گانه (۸ EVM + سولانای بومی). هر پاسخ پاکت صداقت دارد: `data_source` + `source_note` و null صادقانه — بدون حدس. توصیف هر ابزار دو‌زبانه است: انگلیسی در `description` و فارسی در `descriptionFa`/`_meta.descriptionFa`. قیمت هر ابزار در `_meta.priceUsd` و نسخهٔ قیمت **2027-01-04.2**. پروداکشن فقط با فرمان دستی کارفرما مستقر می‌شود.

## Links

- Interactive catalog: `https://verifyflow.iransazeherp.ir/tools/mcp-catalog`
- OpenAPI (REST surface): `https://verifyflow.iransazeherp.ir/api/openapi.json`
- Status: `https://verifyflow.iransazeherp.ir/status` — AgentAPI mirror: `https://verifyflow.iransazeherp.ir/agentapi/pricing.json`

## License & disclaimer

MIT. This software validates identifiers and screens names; it is **not** a bank account check, a credit decision, or legal advice. Provenance labels describe the data source; they do not replace regulated verification.
