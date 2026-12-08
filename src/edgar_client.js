const SEC_USER_AGENT = 'KDSystems Research research@kdsystems.io';
const TICKERS_URL = 'https://www.sec.gov/files/company_tickers.json';
const MAX_RESPONSE_BYTES = 10 * 1024 * 1024;
const RETRY_STATUSES = new Set([408, 429, 500, 502, 503, 504]);
const RETRY_DELAYS_MS = [600, 1800, 4000];

async function fetchSecJson(url) {
  let lastErr;
  for (let attempt = 0; attempt <= RETRY_DELAYS_MS.length; attempt++) {
    try {
      const res = await fetch(url, {
        headers: {
          'User-Agent': SEC_USER_AGENT,
          Accept: 'application/json'
        },
        signal: AbortSignal.timeout(20_000)
      });

      if (!res.ok) {
        if (RETRY_STATUSES.has(res.status) && attempt < RETRY_DELAYS_MS.length) {
          await new Promise((r) => setTimeout(r, RETRY_DELAYS_MS[attempt]));
          continue;
        }
        throw new Error(`SEC EDGAR returned HTTP ${res.status}`);
      }

      const text = await res.text();
      if (Buffer.byteLength(text, 'utf8') > MAX_RESPONSE_BYTES) {
        throw new Error('SEC EDGAR response exceeded 10 MB limit');
      }
      return JSON.parse(text);
    } catch (err) {
      lastErr = err;
      const isTransient = err?.name === 'TimeoutError' || err?.name === 'AbortError' || err?.code === 'ECONNRESET';
      if (isTransient && attempt < RETRY_DELAYS_MS.length) {
        await new Promise((r) => setTimeout(r, RETRY_DELAYS_MS[attempt]));
        continue;
      }
      if (attempt >= RETRY_DELAYS_MS.length || !isTransient) throw err;
    }
  }
  throw lastErr;
}

export function padCik(rawCik) {
  const digits = String(rawCik ?? '').replace(/\D/g, '');
  if (!digits || digits.length > 10) {
    throw new Error(`Invalid SEC CIK: ${rawCik}`);
  }
  return digits.padStart(10, '0');
}

export function normalizeSecFilings(submissionsJson, { formTypes = [], maxItems = 25, tickerHint = '' } = {}) {
  const cik10 = padCik(submissionsJson?.cik);
  const cikInt = String(Number(cik10));
  const companyName = String(submissionsJson?.name || '').trim();
  const tickers = Array.isArray(submissionsJson?.tickers) ? submissionsJson.tickers : [];
  const ticker = String(tickers[0] || tickerHint || '').trim().toUpperCase();

  const recent = submissionsJson?.filings?.recent || {};
  const forms = Array.isArray(recent.form) ? recent.form : [];
  const filingDates = Array.isArray(recent.filingDate) ? recent.filingDate : [];
  const reportDates = Array.isArray(recent.reportDate) ? recent.reportDate : [];
  const accessionNumbers = Array.isArray(recent.accessionNumber) ? recent.accessionNumber : [];
  const primaryDocuments = Array.isArray(recent.primaryDocument) ? recent.primaryDocument : [];
  const primaryDocDescs = Array.isArray(recent.primaryDocDescription) ? recent.primaryDocDescription : [];

  const allowedForms = new Set(
    (Array.isArray(formTypes) ? formTypes : [])
      .filter((f) => typeof f === 'string' && f.trim())
      .map((f) => f.trim().toUpperCase())
  );

  const fetchedAt = new Date().toISOString();
  const records = [];

  for (let i = 0; i < forms.length && records.length < maxItems; i++) {
    const form = String(forms[i] || '').trim().toUpperCase();
    if (!form) continue;
    if (allowedForms.size > 0 && !allowedForms.has(form)) continue;

    const acc = String(accessionNumbers[i] || '').trim();
    const accNoDash = acc.replace(/-/g, '');
    const primaryDoc = String(primaryDocuments[i] || '').trim();
    const documentUrl = accNoDash && primaryDoc
      ? `https://www.sec.gov/Archives/edgar/data/${encodeURIComponent(cikInt)}/${encodeURIComponent(accNoDash)}/${encodeURIComponent(primaryDoc)}`
      : '';

    records.push({
      cik: cik10,
      companyName,
      ticker,
      form,
      filingDate: String(filingDates[i] || '').trim(),
      reportDate: String(reportDates[i] || '').trim() || null,
      accessionNumber: acc,
      primaryDocDescription: String(primaryDocDescs[i] || '').trim(),
      documentUrl,
      source: 'sec.gov/edgar',
      fetchedAt
    });
  }

  return records;
}

export async function resolveTickerToCik(rawTicker) {
  const ticker = String(rawTicker || '').trim().toUpperCase();
  if (!/^[A-Z0-9.-]{1,10}$/.test(ticker)) {
    throw new Error(`Invalid stock ticker: ${rawTicker}`);
  }
  const map = await fetchSecJson(TICKERS_URL);
  for (const entry of Object.values(map || {})) {
    if (String(entry?.ticker || '').toUpperCase() === ticker) {
      return padCik(entry.cik_str);
    }
  }
  throw new Error(`Ticker "${ticker}" not found in SEC EDGAR directory`);
}

export async function fetchSecFilings({
  ticker = 'AAPL',
  cik = '',
  formTypes = ['10-K', '10-Q', '8-K'],
  maxItems = 25
} = {}) {
  const cap = Math.min(Math.max(Number(maxItems) || 25, 1), 500);
  const cik10 = typeof cik === 'string' && cik.trim()
    ? padCik(cik.trim())
    : await resolveTickerToCik(typeof ticker === 'string' && ticker.trim() ? ticker : 'AAPL');

  const submissions = await fetchSecJson(`https://data.sec.gov/submissions/CIK${cik10}.json`);
  return normalizeSecFilings(submissions, {
    formTypes,
    maxItems: cap,
    tickerHint: typeof ticker === 'string' ? ticker : ''
  });
}