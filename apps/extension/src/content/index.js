// Content script — Milestone 4 scaffold
// Detects ATS type and fills fields after user triggers via popup.

function detectATS() {
  const host = window.location.hostname;
  if (host.includes('greenhouse.io')) return 'greenhouse';
  if (host.includes('lever.co')) return 'lever';
  if (host.includes('ashbyhq.com')) return 'ashby';
  if (host.includes('myworkdayjobs.com')) return 'workday';
  return 'unknown';
}

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.type !== 'FILL_PAGE') return;

  const ats = detectATS();
  const fields = document.querySelectorAll('input, textarea, select').length;

  // TODO Milestone 4: load profile from storage, map fields, fill with user confirmation
  sendResponse({
    message: `Detected ${ats} — ${fields} fields found. Autofill coming in Milestone 4.`,
  });
});
