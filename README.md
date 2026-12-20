# VerifyFlow MCP

**API-first validation of financial identifiers for AI agents** — IBAN (86-country bank
registry), card/BIN, email deliverability (MX/SPF/DMARC), VAT/tax IDs, sanctions screening,
and two complete-workflow **bundle tools** — with honest data provenance
(`official` / `unofficial` / `null`) and **x402 micropayment** authentication on the MCP surface.

> **Live endpoint:** `POST https://verifyflow.iransazeherp.ir/api/mcp` · Protocol: MCP `2025-06-18` (streamable HTTP)

## Why agents care

- **Free discovery layer**: `initialize`, `tools/list`, `prompts/list`, `prompts/get` — no payment required.
- **Paid execution**: `tools/call` via x402 — three approved chains: **USDC@Base (EIP-3009) · USDT@Celo (EIP-3009) · USDT@BNB (Permit2)**.
- **Honest data contract**: every enrichment carries `data_source`; missing data is `null`, never a guess. Unofficial sources always carry `source_note`.
- **Machine-readable trust envelope**: `source` / `confidence` (`deterministic|official|unofficial|unknown`) / `assumptions` / `disclaimer` on every paid response.
- **Strict auth separation**: human API keys on the agent surface are rejected with `wrong_surface_auth`; agents pay with their own wallet signature (private keys never touch the server).
- **Rate limit**: 5 tool calls/min.

## Tools (10 — catalog served by `tools/list`)

| Tool | Tier | Default price | What it does |
|---|---|---|---|
| `verify_iban_with_registry` | premium | $0.01 | IBAN checksum (mod-97) + bank enrichment from an 86-country registry |
| `validate_card_bin_registry` | premium | $0.008 | Luhn, network, issuing-bank BIN lookup |
| `verify_email_mx_spf_dmarc` | premium | $0.008 | Real DNS MX + SPF/DMARC + disposable detection |
| `verify_vat_number` | premium | $0.005 | Official format + check-digit per country |
| `search_institutions` | premium | $0.005 | Bank search across the internal registry |
| `generate_iban_from_bban` | premium | $0.005 | IBAN generation with mod-97 check digit — zero-dependency deterministic core |
| `lookup_bank_metadata` | premium | $0.003 | Official bank name + BIC + source classification |
| `screen_sanctions_modular` | premium | $0.004 | Modular sanctions screening on a local SDN list (honestly `available:false` when not configured) |
| `validate_onboarding_pack` | **bundled** | $0.04 | Complete onboarding workflow: IBAN + card + email + VAT in one call, with `requested`/`missing` honesty |
| `prepare_payment_pack` | **bundled** | $0.03 | Complete payment-prep workflow: IBAN + bank metadata + sanctions screening, `paymentReady` verdict |

Bundle tools run complete workflows in a single call and are priced above the sum of their standalone parts.

## Prompts (free, served by `prompts/list`)

| Prompt | Workflow |
|---|---|
| `onboard_customer` | Multi-identifier onboarding with the bundle tool + per-identifier fallbacks |
| `prep_wire_transfer` | Payment preparation with sanctions-compliance stop on hits |
| `interpret_data_source` | Teaches agents the honest `official`/`unofficial`/`none` data contract |

## Quickstart (curl)

```bash
# 1) handshake — get Mcp-Session-Id header
curl -D - -X POST https://verifyflow.iransazeherp.ir/api/mcp \
  -H 'content-type: application/json' \
  -d '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-06-18"}}'

# 2) free catalog (with the session header)
curl -X POST https://verifyflow.iransazeherp.ir/api/mcp \
  -H 'content-type: application/json' -H "mcp-session-id: $SID" \
  -d '{"jsonrpc":"2.0","id":2,"method":"tools/list"}'

# 3) paid call → HTTP 402 challenge with the three chains + payTo
curl -X POST https://verifyflow.iransazeherp.ir/api/mcp \
  -H 'content-type: application/json' -H "mcp-session-id: $SID" \
  -d '{"jsonrpc":"2.0","id":3,"method":"tools/call","params":{"name":"verify_iban_with_registry","arguments":{"iban":"FI2112345600000785"}}}'

# 4) sign the challenge in YOUR wallet (private key never leaves you),
#    replay the same call with header: X-PAYMENT: <base64url payload>
```

## MCP client configuration

**Claude Desktop / Cursor / Windsurf** (via the standard remote bridge):

```json
{
  "mcpServers": {
    "verifyflow": {
      "command": "npx",
      "args": ["-y", "mcp-remote@latest", "https://verifyflow.iransazeherp.ir/api/mcp"]
    }
  }
}
```

## Pricing

- **Discovery is free** — handshake, catalogs, prompts.
- **Execution is x402 per-call micropayments** in USDC@Base, USDT@Celo or USDT@BNB — amounts are declared in every 402 challenge (`maxAmountRequired`, 6-decimal units) and echoed in the payment receipt.
- Human/subscription access lives on the REST API of the same host (`/api/v1/*`) with classic API keys — the two auth models are never mixed.

## License & disclaimer

MIT for the contents of this repository (documentation and registry manifests only — the service itself is proprietary). The service is provided as-is; results are data-validation verdicts, **not** financial advice. Sanctions screening honestly reports `available:false` when no local list is configured — it never claims a "clean" result without data.

## فارسی — خلاصه

سنجش‌بان دو-سطحی: سطح REST انسانی با کلید API و سطح عامل‌محور MCP با پرداخت خرد x402 روی سه زنجیرهٔ مصوب. قرارداد صداقت داده: هر غنی‌سازی برچسب منبع دارد، نبود داده یعنی «نمی‌دانیم» نه «نامعتبر». پیکربندی برای Claude Desktop / Cursor / Windsurf بالا آمده؛ ابزارهای باندل جریان کامل را در یک فراخوانی می‌دهند.
