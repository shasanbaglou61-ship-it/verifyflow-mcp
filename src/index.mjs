#!/usr/bin/env node
// VerifyFlow MCP — self-contained stdio server mirroring the VerifyFlow REST API.
// Same engines, same honest provenance envelopes (data_source / confidence / assumptions /
// disclaimer — null means not known, never a guess). BYOK: VERIFYFLOW_API_KEY (optional).
// The agent-native x402 surface stays remote: https://verifyflow.iransazeherp.ir/api/mcp
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

const BASE = (process.env.VERIFYFLOW_BASE_URL || "https://verifyflow.iransazeherp.ir").replace(/\/$/, "");
const KEY = (process.env.VERIFYFLOW_API_KEY || "").trim();

function textResult(obj) {
  return { content: [{ type: "text", text: JSON.stringify(obj, null, 2) }] };
}
function authHeader() {
  const h = { accept: "application/json" };
  if (KEY) h.authorization = `Bearer ${KEY}`;
  return h;
}
async function getJson(path) {
  try {
    const res = await fetch(BASE + path, { headers: authHeader() });
    const body = await res.json().catch(() => null);
    return { _http: res.status, ...(body ?? { error: "invalid-json", note: "the API returned a non-JSON response" }) };
  } catch (e) {
    return { _http: null, ok: false, error: "network-failed", note: String(e?.message ?? e) };
  }
}
async function postXml(path, xml) {
  try {
    const fd = new FormData();
    fd.append("file", new Blob([xml], { type: "application/xml" }), "message.xml");
    const res = await fetch(BASE + path, { method: "POST", headers: authHeader(), body: fd });
    const body = await res.json().catch(() => null);
    return { _http: res.status, ...(body ?? { error: "invalid-json", note: "the API returned a non-JSON response" }) };
  } catch (e) {
    return { _http: null, ok: false, error: "network-failed", note: String(e?.message ?? e) };
  }
}

const server = new McpServer({ name: "verifyflow", version: "1.2.0" });

server.registerTool("validate_iban", {
  title: "Validate IBAN",
  description: "Validate an IBAN: mod-97 check digits, country length standard, bank enrichment when the registry knows it — honest provenance (data_source) in every result; missing data is null, never a guess.",
  inputSchema: { iban: z.string().describe("IBAN — spaces/dashes allowed") },
}, async ({ iban }) => textResult(await getJson(`/api/v1/iban?iban=${encodeURIComponent(iban)}`)));

server.registerTool("validate_card", {
  title: "Validate card",
  description: "Validate a payment card number: Luhn check, BIN issuer/network identification and known-test-number detection — honest provenance in every result.",
  inputSchema: { card: z.string().describe("Card number, 12-19 digits, spaces allowed") },
}, async ({ card }) => textResult(await getJson(`/api/v1/card?card=${encodeURIComponent(card)}`)));

server.registerTool("validate_email", {
  title: "Validate email",
  description: "Validate an email address: syntax, disposable/role-mailbox classification and deliverability signals when the MX layer answers — honest provenance in every result.",
  inputSchema: { email: z.string().describe("Email address") },
}, async ({ email }) => textResult(await getJson(`/api/v1/email?email=${encodeURIComponent(email)}`)));

server.registerTool("validate_vat", {
  title: "Validate VAT/tax ID",
  description: "Validate a VAT/tax identifier: country format rules and structure checks; a two-letter country hint disambiguates — honest provenance in every result.",
  inputSchema: {
    vat: z.string().describe("VAT/tax number"),
    country: z.string().optional().describe("Two-letter country hint (optional)"),
  },
}, async ({ vat, country }) => {
  const q = `/api/v1/vat?vat=${encodeURIComponent(vat)}` + (country ? `&country=${encodeURIComponent(country)}` : "");
  return textResult(await getJson(q));
});

server.registerTool("search_institutions", {
  title: "Search bank institutions",
  description: "Search the bank registry (86-country dataset) by name/BIC/city fragment for onboarding and payment-prep flows — honest provenance in every result.",
  inputSchema: { q: z.string().describe("Search fragment: bank name, BIC or city") },
}, async ({ q }) => textResult(await getJson(`/api/v1/institutions?q=${encodeURIComponent(q)}`)));

server.registerTool("validate_pain001", {
  title: "Pre-validate pain.001",
  description: "Pre-validate a whole ISO 20022 pain.001 customer credit-transfer file before it goes to the bank: per-transaction IBAN mod-97, declared count and control-sum mismatches reported honestly (API key required).",
  inputSchema: { xml: z.string().describe("Full pain.001 XML document (max 2MB, max 1000 transactions)") },
}, async ({ xml }) => textResult(await postXml("/api/v1/iso20022/pain001/validate", xml)));

server.registerTool("validate_pacs008", {
  title: "Pre-validate pacs.008",
  description: "Pre-validate a whole ISO 20022 pacs.008 bank-to-bank credit transfer: UETR pattern, settlement amount/currency, both IBANs via mod-97, BICFI format, settlement date, declared count and total mismatches reported honestly (API key required).",
  inputSchema: { xml: z.string().describe("Full pacs.008 XML document (max 2MB, max 1000 transactions)") },
}, async ({ xml }) => textResult(await postXml("/api/v1/iso20022/pacs008/validate", xml)));

server.registerTool("iso20022_error_catalog", {
  title: "ISO 20022 error catalog",
  description: "Multilingual catalog (12 languages) of the ISO 20022 validator error codes for localizing messages to end users — static reference data, no API key needed.",
  inputSchema: { lang: z.string().optional().describe("Language: fa,en,ar,tr,ur,de,fr,es,it,ru,zh,ja — unknown falls back to en") },
}, async ({ lang }) => textResult(await getJson(`/api/v1/iso20022/catalog${lang ? `?lang=${encodeURIComponent(lang)}` : ""}`)));

await server.connect(new StdioServerTransport());
