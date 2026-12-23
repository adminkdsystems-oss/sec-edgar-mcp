# SEC EDGAR Public Company Filings Feed (MCP)

Fetch official public U.S. SEC EDGAR filings (`10-K`, `10-Q`, `8-K`) by ticker or CIK into clean, non-PII JSON for FinTech teams, equity analysts, and AI agents (MCP-ready).

## Key Use Cases
- **FinTech & Equity Research:** Pull structured filing metadata, accession numbers, and direct SEC document URLs by ticker.
- **AI Financial Agents:** Give Claude, Cursor, or trading/research agents instant access to official SEC filings.
- **Compliance Monitoring:** Track `8-K` material event filings and quarterly/annual reports automatically.

## Connect via Apify MCP Server (Claude Desktop / Cursor / AI Agents)
Add this Actor to your MCP client using Apify's hosted MCP endpoint:

```json
{
  "mcpServers": {
    "apify-sec-edgar": {
      "url": "https://mcp.apify.com/?actors=kdsystems/sec-edgar-mcp",
      "headers": {
        "Authorization": "Bearer YOUR_APIFY_TOKEN"
      }
    }
  }
}
```

## Sample JSON Output
```json
{
  "ticker": "AAPL",
  "cik": "0000320193",
  "form": "10-K",
  "filingDate": "2026-11-01",
  "accessionNumber": "0000320193-26-000106",
  "documentUrl": "https://www.sec.gov/Archives/edgar/data/320193/...",
  "source": "sec.gov",
  "fetchedAt": "2026-12-16T15:00:00.000Z"
}
```

## Pricing & Free Trial
- **Pay-Per-Event:** `$0.45` per 1,000 filings returned (`$0.00045` per filing).
- **Free Trial:** Up to 25 filings per run on Apify's free plan.
