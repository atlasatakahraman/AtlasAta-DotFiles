const views = document.querySelector('fieldset'), theme = document.querySelector('[name=on]'), note = document.querySelector('#note');

const show = () => {
  views.disabled = !theme.checked;
  note.textContent = theme.checked ? 'Changes every open chess.com tab at once.' : 'Turn the theme on to choose a view.';
};

const { view = 'lean', on = true } = await chrome.storage.local.get(['view', 'on']);
document.querySelector(`[value=${view}]`).checked = true;
theme.checked = on;
show();
requestAnimationFrame(() => document.body.classList.add('ready'));

document.addEventListener('change', ({ target }) => {
  chrome.storage.local.set(target === theme ? { on: theme.checked } : { view: target.value });
  show();
});
