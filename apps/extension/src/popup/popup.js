// Milestone 4 — autofill implementation goes here
// For now this is a scaffold that demonstrates the intended UX.

document.getElementById('fill-btn').addEventListener('click', async () => {
  const status = document.getElementById('status');
  status.textContent = 'Connecting…';

  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id) {
    status.textContent = 'No active tab found.';
    return;
  }

  chrome.tabs.sendMessage(tab.id, { type: 'FILL_PAGE' }, (response) => {
    if (chrome.runtime.lastError) {
      status.textContent = 'Content script not active on this page.';
      return;
    }
    status.textContent = response?.message ?? 'Done.';
  });
});
