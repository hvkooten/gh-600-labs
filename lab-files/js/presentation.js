(() => {
  const root = document.documentElement;
  const styles = [
    ['brown', 'Bruin (officieel)'],
    ['blue', 'Blauw'],
    ['forest', 'Bosgroen'],
    ['aubergine', 'Aubergine'],
  ];
  const key = 'gh600-site-style-v1';
  const checklistKey = 'gh600-checklists-v1';
  const page = root.dataset.sitePage;
  const bar = document.createElement('div');
  bar.className = 'site-appearance';
  bar.setAttribute('role', 'group');
  bar.setAttribute('aria-label', 'Vormgeving');
  const label = document.createElement('label');
  label.htmlFor = 'site-style';
  label.textContent = 'Stijl';
  const select = document.createElement('select');
  select.id = 'site-style';
  for (const [value, text] of styles) select.add(new Option(text, value));
  const status = document.createElement('span');
  status.className = 'site-storage-status';
  status.setAttribute('role', 'status');
  bar.append(label, select, status);
  document.body.prepend(bar);

  function storageError(error) {
    console.warn('Browseropslag voor vormgeving/checklists is niet beschikbaar:', error);
    status.textContent = 'Deze browser kan je keuze niet bewaren.';
  }
  function readStorage(storageKey) {
    try { return localStorage.getItem(storageKey); }
    catch (error) { storageError(error); return null; }
  }
  function store(storageKey, value) {
    try { localStorage.setItem(storageKey, value); }
    catch (error) { storageError(error); }
  }
  const saved = readStorage(key);
  const legacy = saved === null ? readStorage('gh600-index-layout') : null;
  select.value = styles.some(([value]) => value === saved) ? saved : legacy === 'new' ? 'blue' : 'brown';
  root.dataset.siteStyle = select.value;
  select.addEventListener('change', () => {
    root.dataset.siteStyle = select.value;
    store(key, select.value);
  });
  window.addEventListener('storage', event => {
    if (event.key === key && styles.some(([value]) => value === event.newValue)) {
      select.value = event.newValue;
      root.dataset.siteStyle = select.value;
    }
  });

  let checklistState = {};
  const savedChecklist = readStorage(checklistKey);
  if (savedChecklist) {
    try {
      const parsed = JSON.parse(savedChecklist);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('Ongeldige checklistopslag');
      checklistState = parsed;
    } catch (error) {
      console.warn('Checklist kon niet worden hersteld:', error);
      status.textContent = 'Opgeslagen checklist is ongeldig; nieuwe vinkjes worden apart bewaard.';
    }
  }
  document.querySelectorAll('ul.ok > li').forEach((item, index) => {
    if (item.querySelector('input, button, label')) return;
    const section = item.closest('[id]');
    const list = item.parentElement;
    const siblings = [...(section || document).querySelectorAll('ul.ok')];
    const itemIndex = [...list.children].indexOf(item);
    const id = `${page}:${section?.id || 'page'}:${siblings.indexOf(list)}:${itemIndex}`;
    const label = document.createElement('label');
    label.className = 'site-checklist-label';
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.className = 'checklist-check';
    input.id = `site-checklist-${index}`;
    input.checked = Boolean(checklistState[id]);
    const content = document.createElement('span');
    content.append(...item.childNodes);
    label.append(input, content);
    item.classList.add('site-checklist-item');
    item.append(label);
    input.addEventListener('change', () => {
      if (input.checked) checklistState[id] = true;
      else delete checklistState[id];
      store(checklistKey, JSON.stringify(checklistState));
      updateButton();
    });
  });

  const appScript = document.querySelector('script[src="./lab-files/js/app.js"]');
  const guide = root.dataset.siteFamily === 'guide';
  let button = document.querySelector('.complete-all-button');
  if (!button && !guide && document.querySelector('input.check, input.checklist-check')) {
    button = document.createElement('button');
    button.type = 'button';
    button.className = 'complete-all-button';
    (document.querySelector('main') || document.body).append(button);
  }
  function updateButton() {
    if (!button || guide) return;
    const boxes = [...document.querySelectorAll('input.check, input.checklist-check')];
    button.textContent = boxes.length && boxes.every(box => box.checked)
      ? 'Alle vinkjes wissen' : 'Alles aanvinken';
  }
  if (button && !appScript && !guide) {
    button.addEventListener('click', () => {
      const boxes = [...document.querySelectorAll('input.check, input.checklist-check')];
      const checked = !boxes.every(box => box.checked);
      for (const box of boxes) {
        box.checked = checked;
        box.dispatchEvent(new Event('change', { bubbles: true }));
      }
      updateButton();
    });
  }
  document.addEventListener('change', event => {
    if (event.target.matches('input.check, input.checklist-check')) updateButton();
  });
  updateButton();
})();
