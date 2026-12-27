// Puts the chosen view, or "off", on the page as one attribute, which theme.css looks at. Reads nothing from the page.
const show = async () => {
  const { view = 'lean', on = true } = await chrome.storage.local.get(['view', 'on']);
  document.documentElement.dataset.geass = on ? view : 'off';
};

show();
chrome.storage.local.onChanged.addListener(show);
