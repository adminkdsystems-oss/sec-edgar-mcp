# SEC EDGAR Public Company Filings Feed (MCP)

Fetches official public U.S. **SEC EDGAR** company filings (`10-K`, `10-Q`, `8-K`, `S-1`, `DEF 14A`, and more) by stock ticker or CIK into clean, structured JSON for FinTech teams, B2B researchers, and AI agents.

## Who It's For
- **FinTech & Equity Research Teams:** Monitor earnings reports (`10-K`/`10-Q`) and material event disclosures (`8-K`) with direct links to primary SEC documents.
- **B2B Sales & Account Intelligence:** Track public-company M&A, leadership changes, and strategic initiatives from official SEC filings.
- **AI Agents (Apify MCP — `mcp.apify.com`):** Zero-hallucination live SEC filing lookup with ISO-8601 dates and `LIMITED_PERMISSIONS`.

## Input Example
```json
{
  "ticker": "AAPL",
  "formTypes": ["10-K", "10-Q", "8-K"],
  "maxItems": 25
}
```

## Pricing & Free Trial
- **Free Plan Trial:** Free-plan Apify users can run trial searches returning up to **25 filings per run**.
- **Paid Plans:** Paid Apify users unlock up to **500 filings per run** at **$2.00 per 1,000 filings** (`sec-filing`).

## Green-Zone Privacy Guarantee
- **100% Official Public SEC Data:** Uses the official public `data.sec.gov` EDGAR JSON API — zero logins, zero cookies, zero personal data (PII).

---
*Disclaimer: This Actor is an independent public-data integration tool accessing public U.S. SEC EDGAR records. It is not affiliated with, endorsed by, or sponsored by the U.S. Securities and Exchange Commission (SEC).*

## More Live MCP Data Tools by KD Systems
All tools below are **100% Green-Zone public data**, **MCP-ready (`LIMITED_PERMISSIONS`)**, and run at **256 MB RAM**:

| Tool | Apify Store | Price / 1,000 |
| :--- | :--- | :--- |
| Public Government Grants Feed | [apify.com/kdsystems/gov-grants-mcp](https://apify.com/kdsystems/gov-grants-mcp) | $1.50 |
| SaaS Pricing & Changelog Tracker | [apify.com/kdsystems/saas-pricing-mcp](https://apify.com/kdsystems/saas-pricing-mcp) | $2.00 |
| SEC EDGAR Company Filings | [apify.com/kdsystems/sec-edgar-mcp](https://apify.com/kdsystems/sec-edgar-mcp) | $2.00 |
| Federal Register Regulatory Alerts | [apify.com/kdsystems/federal-register-mcp](https://apify.com/kdsystems/federal-register-mcp) | $2.00 |
| ClinicalTrials.gov Medical Trials | [apify.com/kdsystems/clinical-trials-mcp](https://apify.com/kdsystems/clinical-trials-mcp) | $2.00 |
| Global KYB & GLEIF LEI Screener | [apify.com/kdsystems/kyb-lei-screener-mcp](https://apify.com/kdsystems/kyb-lei-screener-mcp) | $3.50 |
| openFDA 510(k) & Recalls | [apify.com/kdsystems/openfda-regulatory-mcp](https://apify.com/kdsystems/openfda-regulatory-mcp) | $3.00 |
| USAspending Federal Contracts | [apify.com/kdsystems/usaspending-awards-mcp](https://apify.com/kdsystems/usaspending-awards-mcp) | $2.50 |
| Remote & Tech Jobs Feed | [apify.com/kdsystems/remote-jobs-mcp](https://apify.com/kdsystems/remote-jobs-mcp) | $1.20 |
| Global Real-Time News Feed | [apify.com/kdsystems/global-news-mcp](https://apify.com/kdsystems/global-news-mcp) | $0.90 |
| Fast Website-to-LLM Markdown | [apify.com/kdsystems/web-to-markdown-mcp](https://apify.com/kdsystems/web-to-markdown-mcp) | $1.20 |
