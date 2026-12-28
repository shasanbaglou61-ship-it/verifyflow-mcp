# DEV Community — article draft (ready to submit; needs employer's DEV account)

**Title:** Accept x402 payments directly on Solana: a no-marketplace REST rail for AI agent tools
**Tags:** `ai`, `web3`, `api`, `tutorial`
**Cover idea:** terminal showing `HTTP/1.1 402 Payment Required` + `PAYMENT-REQUIRED` header

---

## The problem

Marketplaces are great for discovery but add onboarding friction: accounts, API keys, approvals.
For an autonomous agent, every extra signup step is a chance to fail. The x402 protocol
(https://x402.org) revives **HTTP 402 Payment Required** so an agent can pay for an API call with
stablecoins in the same HTTP exchange — no account, no key.

This post shows how I exposed my VerifyFlow tool catalog (text stats, hashing, Jalali↔Gregorian dates,
IBAN validation) as a **direct x402 v2 rail on Solana mainnet**, settling USDC straight to my own wallet.

## The setup

- Public base: `https://verifyflow.iransazeherp.ir/agentapi`
- 4 priced endpoints, $0.001–$0.002 per call (native USDC, 6 decimals)
- Facilitator: PayAI (`https://facilitator.payai.network`) — verifies and settles, **no API key**
- payTo: my own Solana wallet; the server holds no keys and signs nothing — it only relays payloads

## The flow (with real curl)

```bash
# 1) unpaid call -> 402 + PAYMENT-REQUIRED header (base64 requirements)
curl -i "https://verifyflow.iransazeherp.ir/agentapi/x402/v1/jalali?date=2026-12-28"

# 2) decode the challenge
curl -s -D - -o /dev/null "https://verifyflow.iransazeherp.ir/agentapi/x402/v1/jalali?date=2026-12-28" \
  | grep -i payment-required | sed 's/^[^ ]* //' | tr -d '\r' | base64 -d
# {"x402Version":2,"accepts":[{"scheme":"exact","network":"solana:5eykt...","asset":"EPjFW...USDC",
#   "amount":"2000","payTo":"2N3Rv..."}],...}

# 3) pay with any x402 v2 client, retry with PAYMENT-SIGNATURE
curl "https://verifyflow.iransazeherp.ir/agentapi/x402/v1/jalali?date=2026-12-28" \
  -H "PAYMENT-SIGNATURE: <base64(JSON PaymentPayload)>"
# -> 200 + PAYMENT-RESPONSE, body has _x402 {settled, payer, transaction}
```

## Implementation notes

- Raw Node.js `http` server, zero dependencies; fee payer auto-refreshed from facilitator `/supported` every 10 min
- The server relays to facilitator `POST /verify` then `POST /settle` (`{ x402Version, paymentPayload, paymentRequirements }`)
- Unpaid requests are free (the challenge itself costs nothing); discovery is free:
  `/.well-known/x402.json`, `/llms.txt`, `/discovery`, `/docs/x402-direct.md`

## Machine-readable discovery for agents

Agents find paid endpoints through `/.well-known/x402.json` and `llms.txt` — publish both for your own
server so buyers can self-serve without reading docs.

## Honest status

Live and proven against the real facilitator (verify relay returns `isValid:false` for bogus payloads —
the full round-trip works), but **zero buyers so far**. If you build x402 clients, try the rail above and
tell me what breaks. Repo: https://github.com/shasanbaglou61-ship-it/verifyflow-mcp
