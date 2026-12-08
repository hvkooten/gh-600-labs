// GH-600 Agent Lab: navigatie, voortgang (localStorage), kopieerknoppen.
(() => {
  const OPSLAG = 'gh600-lab-v1';
  const LABS = [
    { id: 'index', href: 'index.html', titel: 'Start', num: '★' },
    { id: 'labgids', href: 'gh600-lab-guide.html', titel: 'Labgids: Agentic Software Factory', num: 'G', geenPager: true },
    { id: 'lab-0', href: 'lab-0.html', titel: 'Voorbereiding', num: '0' },
    { id: 'lab-1', href: 'lab-1.html', titel: 'Van melding naar agenttaak', num: '1' },
    { id: 'lab-2', href: 'lab-2.html', titel: 'Instructies, agents en tools', num: '2' },
    { id: 'lab-3', href: 'lab-3.html', titel: 'Plan, state en sessies', num: '3' },
    { id: 'lab-4', href: 'lab-4.html', titel: 'Evalueren en bijsturen', num: '4' },
    { id: 'lab-5', href: 'lab-5.html', titel: 'Meerdere agents', num: '5' },
    { id: 'lab-6', href: 'lab-6.html', titel: 'Guardrails en bewijs', num: '6' },
    { id: 'lab-7', href: 'lab-7.html', titel: 'Eindopdracht', num: '7' },
    { id: 'lab-eigen', href: 'lab-eigenwerk.html', titel: 'Naar je eigen werk', num: 'J' },
    { id: 'lab-mcp', href: 'lab-mcp.html', titel: 'Bonus: MCP in de praktijk', num: 'M' },
    { id: 'lab-aw', href: 'lab-aw.html', titel: 'Bonus: Agentic Workflows', num: 'W' },
    { id: 'lab-sf', href: 'lab-sf.html', titel: 'Bonus: Software factory', num: 'F' },
    { id: 'mini-1', href: '01%20-%20Mini-lab%20Custom%20Agent.html', titel: 'Mini-lab: Custom Agent', num: 'm1', geenPager: true },
    { id: 'mini-2', href: '02%20-%20Mini-lab%20Azure%20DevOps%20MCP.html', titel: 'Mini-lab: Azure DevOps MCP', num: 'm2', geenPager: true },
    { id: 'mini-3', href: '03%20-%20Mini-lab%20Persistent%20Memory.html', titel: 'Mini-lab: Persistent Memory', num: 'm3', geenPager: true },
    { id: 'mini-4', href: '04%20-%20Mini-lab%20Self-correcting%20Agent.html', titel: 'Mini-lab: Self-correcting Agent', num: 'm4', geenPager: true },
    { id: 'mini-5', href: '05%20-%20Mini-lab%20Agentic%20Software%20Factory.html', titel: 'Mini-lab: Agentic Software Factory', num: 'm5', geenPager: true },
    { id: 'mini-6', href: '06%20-%20Mini-lab%20Break%20Your%20Agent.html', titel: 'Mini-lab: Break Your Agent', num: 'm6', geenPager: true },
    { id: 'mini-7', href: '07%20-%20Mini-lab%20Spec-Driven%20Development.html', titel: 'Mini-lab (bonus): Spec-Driven Development', num: 'm7', geenPager: true },
    { id: 'examen', href: 'examen.html', titel: 'Examenvoorbereiding', num: 'E' },
    { id: 'oud-examen', href: 'oud-examen.html', titel: 'Eerdere examenvoorbereiding', num: 'E', geenPager: true },
    { id: 'oefenexamen', href: 'oefenexamen.html', titel: 'Mini-oefenexamen GH-600', num: 'O', geenPager: true },
    { id: 'naslag-frontend', href: './github-copilot-customization.html', titel: 'Naslag: Copilot customization (frontend)', num: 'N', geenPager: true },
    { id: 'naslag-backend', href: './github-copilot-customization-backend.html', titel: 'Naslag: Copilot customization (backend)', num: 'N', geenPager: true },
  ];

  const MINI_PAGES = {
    '01 - Mini-lab Custom Agent.html': 'mini-1',
    '02 - Mini-lab Azure DevOps MCP.html': 'mini-2',
    '03 - Mini-lab Persistent Memory.html': 'mini-3',
    '04 - Mini-lab Self-correcting Agent.html': 'mini-4',
    '05 - Mini-lab Agentic Software Factory.html': 'mini-5',
    '06 - Mini-lab Break Your Agent.html': 'mini-6',
    '07 - Mini-lab Spec-Driven Development.html': 'mini-7',
  };
  const MINI_TOTALS = {
    'mini-1': 7,
    'mini-2': 7,
    'mini-3': 6,
    'mini-4': 6,
    'mini-5': 6,
    'mini-6': 6,
    'mini-7': 8,
  };
  const MINI_TASK_TITLES_STORAGE = 'gh600-mini-task-titles-v1';
  const pagina = document.body.dataset.lab;
  const miniLab = Object.values(MINI_PAGES).includes(pagina);
  const staat = lees();
  const miniTaskTitles = leesMiniTaskTitels();

  if (pagina === 'lab-eigen') {
    document.querySelectorAll('.step[id^="stap-"]').forEach((stap, index) => {
      stap.dataset.step = String(index + 1);
    });
  }
  if (miniLab) {
    document.querySelectorAll('.step#vooraf, .step[id^="stap-"]').forEach((stap, index) => {
      stap.dataset.step = String(index + 1);
    });
    document.querySelector('.step#handmatig')?.setAttribute('data-step', 'v1');
    miniTaskTitles[pagina] = Object.fromEntries(
      [...document.querySelectorAll('.step[data-step]')].map((stap) => [
        stap.dataset.step,
        {
          title: stap.querySelector('header h2, header h3, h2, h3')?.textContent?.trim() || 'Stap',
          anchor: stap.id,
        },
      ]),
    );
    bewaarMiniTaskTitels();

    const menu = document.querySelector('.labnav');
    if (menu) {
      menu.querySelectorAll('a[href]').forEach((link) => {
        const bestand = decodeURIComponent(link.pathname.split('/').pop());
        const id = MINI_PAGES[bestand];
        if (!id) return;
        link.dataset.nav = id;
        link.dataset.menuLabel = link.textContent.trim();
        const status = document.createElement('span');
        status.className = 'mini-status';
        status.setAttribute('aria-hidden', 'true');
        status.textContent = '✓';
        link.append(status);
      });
    }
  }

  function lees() {
    try { return JSON.parse(localStorage.getItem(OPSLAG)) || {}; } catch { return {}; }
  }
  function leesMiniTaskTitels() {
    try {
      const titels = JSON.parse(localStorage.getItem(MINI_TASK_TITLES_STORAGE));
      return titels && typeof titels === 'object' && !Array.isArray(titels) ? titels : {};
    } catch { return {}; }
  }
  function bewaarMiniTaskTitels() {
    try { localStorage.setItem(MINI_TASK_TITLES_STORAGE, JSON.stringify(miniTaskTitles)); } catch { /* privémodus */ }
  }
  function bewaar() {
    try { localStorage.setItem(OPSLAG, JSON.stringify(staat)); } catch { /* privémodus */ }
  }

  // Zijbalk
  const sidebar = document.querySelector('.sidebar');
  if (sidebar) {
    const items = LABS.map((l) => {
      const huidig = l.id === pagina ? ' aria-current="page"' : '';
      return `<li data-nav="${l.id}"><a href="${l.href}"${huidig}><span class="num"><span>${l.num}</span></span>${l.titel}</a></li>`;
    }).join('');
    sidebar.innerHTML = `
      <button class="menu-toggle" type="button" aria-expanded="false">Menu</button>
      <a class="brand" href="./index.html">GH-600 Agent Lab</a>
      <div class="brand-sub">Van user story naar gecontroleerde PR</div>
      <div class="progress" aria-hidden="true"><i></i></div>
      <div class="brand-sub" data-voortgang></div>
      <ul class="nav">${items}</ul>
      <div class="sidebar-foot">
        Starter-repo: <a href="https://github.com/RemseyMailjard/gh-600-agent-lab" target="_blank" rel="noopener">gh-600-agent-lab</a><br>
        Trainer: Remsey Mailjard, <a href="https://www.skills4-it.nl/" target="_blank" rel="noopener">Skills4-IT</a>
      </div>`;
    const miniMenu = sidebar.querySelector('.nav');
    for (const lab of LABS.filter(({ id }) => MINI_TOTALS[id])) {
      const menuItem = miniMenu.querySelector(`[data-nav="${lab.id}"]`);
      if (!menuItem) continue;

      const details = document.createElement('details');
      details.className = 'mini-task-progress';
      details.dataset.miniProgress = lab.id;
      const summary = document.createElement('summary');
      const taskList = document.createElement('ul');
      taskList.className = 'mini-task-list';
      details.append(summary, taskList);

      const tasks = miniTaskTitles[lab.id] || {};
      function voegTaakToe(step, title, anchor) {
        const key = `${lab.id}:${step}`;
        const item = document.createElement('li');
        item.dataset.miniTaskKey = key;
        const link = document.createElement('a');
        link.href = `${lab.href}#${encodeURIComponent(anchor)}`;
        const status = document.createElement('span');
        status.className = 'mini-task-status';
        status.setAttribute('aria-hidden', 'true');
        link.append(status, document.createTextNode(title));
        item.append(link);
        taskList.append(item);
      }

      for (let step = 1; step <= MINI_TOTALS[lab.id]; step += 1) {
        const task = tasks[String(step)] || {};
        voegTaakToe(step, task.title || (step === 1 ? 'Vooraf' : `Stap ${step - 1}`), task.anchor || (step === 1 ? 'vooraf' : `stap-${step - 1}`));
      }
      for (const [step, task] of Object.entries(tasks).filter(([step]) => step.startsWith('v'))) {
        voegTaakToe(step, task.title || 'Optionele taak', task.anchor || 'handmatig');
      }

      menuItem.append(details);
    }

    const knop = sidebar.querySelector('.menu-toggle');
    knop.addEventListener('click', () => {
      const open = sidebar.classList.toggle('open');
      knop.setAttribute('aria-expanded', String(open));
    });
  }

  // Stappen afvinken
  document.querySelectorAll('.step[data-step]').forEach((stap) => {
    const sleutel = `${pagina}:${stap.dataset.step}`;
    let vak = stap.querySelector(':scope > input.check');
    if (!vak) {
      vak = document.createElement('input');
      stap.prepend(vak);
    }
    vak.type = 'checkbox';
    vak.className = 'check';
    const titel = stap.querySelector('header h2, header h3, h2, h3')?.textContent?.trim() || 'Stap';
    vak.setAttribute('aria-label', `Afgerond: ${titel}`);
    vak.checked = Boolean(staat[sleutel]);
    stap.classList.toggle('is-done', vak.checked);
    vak.addEventListener('change', () => {
      if (vak.checked) staat[sleutel] = Date.now(); else delete staat[sleutel];
      stap.classList.toggle('is-done', vak.checked);
      bewaar();
      werkVoortgangBij();
    });
  });

  function werkVoortgangBij() {
    // Per lab: afgerond als alle basisstappen (niet-verdieping) zijn afgevinkt.
    // Het aantal stappen per lab staat in TOTAAL, zodat de zijbalk ook klopt op andere pagina's.
    const TOTAAL = { 'lab-0': 4, 'lab-1': 4, 'lab-2': 6, 'lab-3': 4, 'lab-4': 4, 'lab-5': 5, 'lab-6': 4, 'lab-7': 5 };
    let klaar = 0;
    let alle = 0;
    for (const [lab, aantal] of Object.entries(TOTAAL)) {
      const gedaan = Object.keys(staat).filter((k) => k.startsWith(`${lab}:`) && !k.includes(':v') && k !== 'lab-6:5').length;
      klaar += Math.min(gedaan, aantal);
      alle += aantal;
      const li = document.querySelector(`[data-nav="${lab}"]`);
      if (li) li.classList.toggle('done', gedaan >= aantal);
    }
    for (const [lab, aantal] of Object.entries(MINI_TOTALS)) {
      const gedaan = Object.keys(staat).filter((k) => k.startsWith(`${lab}:`) && !k.includes(':v')).length;
      const link = document.querySelector(`[data-nav="${lab}"]`);
      if (link) {
        const voltooid = gedaan >= aantal;
        link.classList.toggle('done', voltooid);
        const label = link.dataset.menuLabel || LABS.find(item => item.id === lab)?.titel || lab;
        link.setAttribute('aria-label', `${label}${voltooid ? ', voltooid' : ''}`);
      }
    }
    const balk = document.querySelector('.progress > i');
    if (balk) balk.className = `site-percent-${Math.round((klaar / alle) * 100)}`;
    const tekst = document.querySelector('[data-voortgang]');
    if (tekst) tekst.textContent = `${klaar} van ${alle} stappen afgerond`;
    document.querySelectorAll('.toc a[href^="#"]').forEach((link) => {
      const step = document.getElementById(decodeURIComponent(link.hash.slice(1)));
      if (!step?.dataset.step) return;
      const done = Boolean(staat[`${pagina}:${step.dataset.step}`]);
      link.classList.toggle('site-task-done', done);
      if (!link.dataset.taskLabel) link.dataset.taskLabel = link.textContent.trim();
      link.setAttribute('aria-label', `${link.dataset.taskLabel}, ${done ? 'afgevinkt' : 'niet afgevinkt'}`);
    });
    werkMiniTakenBij();
  }
  function werkMiniTakenBij() {
    document.querySelectorAll('[data-mini-task-key]').forEach((item) => {
      const gedaan = Boolean(staat[item.dataset.miniTaskKey]);
      item.classList.toggle('done', gedaan);
      const status = item.querySelector('.mini-task-status');
      if (status) status.textContent = gedaan ? '✓' : '□';
      const link = item.querySelector('a');
      if (link) {
        const titel = link.textContent.replace(/^[✓□]/, '').trim();
        link.setAttribute('aria-label', `${titel}, ${gedaan ? 'afgevinkt' : 'niet afgevinkt'}`);
      }
    });
    document.querySelectorAll('[data-mini-progress]').forEach((details) => {
      const lab = details.dataset.miniProgress;
      const totaal = MINI_TOTALS[lab];
      const gedaan = Object.keys(staat).filter((key) => key.startsWith(`${lab}:`) && !key.includes(':v')).length;
      const summary = details.querySelector('summary');
      if (summary) summary.textContent = `${Math.min(gedaan, totaal)}/${totaal} taken afgevinkt`;
    });
  }
  werkVoortgangBij();

  // Kopieerknoppen
  document.querySelectorAll('.code pre').forEach((pre) => {
    const knop = document.createElement('button');
    knop.type = 'button';
    knop.className = 'copy';
    knop.textContent = 'Kopieer';
    knop.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(pre.innerText.replace(/\n$/, ''));
        knop.textContent = 'Gekopieerd';
        knop.classList.add('copied');
        setTimeout(() => { knop.textContent = 'Kopieer'; knop.classList.remove('copied'); }, 1600);
      } catch {
        knop.textContent = 'Selecteer en kopieer';
      }
    });
    pre.parentElement.append(knop);
  });

  // Pager
  // De labgids staat in de zijbalk, maar hoort niet in de Vorige/Volgende-reeks van het lab.
  const REEKS = LABS.filter((l) => !l.geenPager);
  const i = REEKS.findIndex((l) => l.id === pagina);
  const pager = document.querySelector('.pager');
  if (pager && i >= 0) {
    const vorige = REEKS[i - 1];
    const volgende = REEKS[i + 1];
    pager.innerHTML = `${vorige ? `<a href="${vorige.href}">← ${vorige.titel}</a>` : '<span></span>'}${volgende ? `<a href="${volgende.href}">${volgende.titel} →</a>` : ''}`;
  }

  if (document.querySelector('.step[data-step], ul.ok > li')) {
    const labPager = document.querySelector('.pager');
    if (!document.querySelector('.complete-all-button')) {
      const knop = document.createElement('button');
      knop.type = 'button';
      knop.className = 'complete-all-button';
      knop.textContent = '✓ Alles als voltooid zetten';
      if (labPager) labPager.before(knop);
      else (document.querySelector('main') || document.body).append(knop);
    }
  }

  // Reset (alleen op de startpagina)
  document.querySelector('[data-reset]')?.addEventListener('click', () => {
    if (confirm('Alle afgevinkte stappen wissen?')) {
      localStorage.removeItem(OPSLAG);
      localStorage.removeItem('gh600-checklists-v1');
      location.reload();
    }
  });

  // Gegevens-overlay: naam, zakelijk e-mailadres en leervraag naar de trainer, voordat de gids zichtbaar wordt.
  // Zelfde Power Automate-flow en payload als het contactformulier (js/components/webhook-form.js).
  // Het inline script in de <head> zet de class 'gate' als er nog niets verstuurd is.
  if (document.documentElement.classList.contains('gate')) toonGegevensOverlay();

  function toonGegevensOverlay() {
    document.documentElement.classList.remove('gate');
    document.querySelector('main h1')?.setAttribute('tabindex', '-1');
    document.querySelector('main h1')?.focus();
    return; //disabled
    const SLEUTEL = 'gh600-gegevens-verstuurd';
    const MAIL = 'info@nodorumsolutio.nl';
    const VRIJE_DOMEINEN = ['gmail.com', 'hotmail.com', 'hotmail.nl', 'outlook.com', 'outlook.nl', 'live.com', 'live.nl', 'icloud.com', 'yahoo.com', 'ziggo.nl', 'kpnmail.nl', 'skills4-it.nl'];
    const groep = (new URLSearchParams(location.search).get('groep') || '').match(/^[a-z0-9-]{1,40}$/i)?.[0] || '';
    const layout = document.querySelector('.layout');

    const overlay = document.createElement('div');
    overlay.className = 'gate-overlay';
    overlay.innerHTML = `
      <div class="gate-dialog" role="dialog" aria-modal="true" aria-labelledby="gate-titel" aria-describedby="gate-lead">
        <div class="eyebrow">GH-600 Agent Lab · Skills4-IT</div>
        <h2 id="gate-titel">Welkom bij het GH-600 Agent Lab</h2>
        <div class="gate-accent" aria-hidden="true"></div>
        <p id="gate-lead">Vul je gegevens in om de training te starten. Ze gaan alleen naar je trainer Remsey Mailjard, zodat de training aansluit op wat jij wilt leren.</p>
        <form novalidate>
          <div class="veld">
            <label for="gate-naam">Voor- en achternaam *</label>
            <input id="gate-naam" name="naam" type="text" autocomplete="name" required maxlength="100" placeholder="Jouw naam">
          </div>
          <div class="veld">
            <label for="gate-email">E-mailadres *</label>
            <span class="hint" id="gate-email-hint">Het adres van je werkgever, niet je <code>cursistNN@skills4-it.nl</code>-account.</span>
            <input id="gate-email" name="email" type="email" autocomplete="email" inputmode="email" required maxlength="200" placeholder="naam@werkgever.nl" aria-describedby="gate-email-hint">
          </div>
          <div class="veld">
            <label for="gate-leren">Wat wil je leren in deze training? *</label>
            <span class="hint" id="gate-leren-hint">Een paar woorden is genoeg. De trainer stemt de training erop af.</span>
            <textarea id="gate-leren" name="leren" rows="3" required maxlength="1000" aria-describedby="gate-leren-hint" placeholder="Bijvoorbeeld: Copilot-agents veilig inzetten, of slagen voor het GH-600-examen."></textarea>
          </div>
          <div class="honing" aria-hidden="true"><label for="gate-website">Website</label><input id="gate-website" name="website" type="text" tabindex="-1" autocomplete="off"></div>
          <button class="gate-knop" type="submit">Start de training →</button>
          <div class="gate-status" role="status" aria-live="polite"></div>
        </form>
        <p class="gate-privacy">Lees in de <a href="https://www.skills4-it.nl/privacy.html" target="_blank" rel="noopener">privacyverklaring</a> hoe Skills4-IT met je gegevens omgaat.</p>
      </div>`;
    document.body.append(overlay);
    if (layout) layout.inert = true;

    const form = overlay.querySelector('form');
    const knop = form.querySelector('.gate-knop');
    const status = form.querySelector('.gate-status');
    const email = form.elements.email;
    form.elements.naam.focus();

    email.addEventListener('input', () => {
      const domein = email.value.trim().toLowerCase().split('@')[1] || '';
      email.setCustomValidity(
        domein === 'skills4-it.nl' ? 'Vul het adres van je werkgever in, niet je cursist-account.'
          : VRIJE_DOMEINEN.includes(domein) ? 'Vul je zakelijke e-mailadres in, niet een privéadres.' : '',
      );
    });

    const zet = (inhoud, soort) => {
      status.className = `gate-status callout ${soort}`;
      status.replaceChildren(...[].concat(inhoud));
    };
    const sluit = () => {
      try { localStorage.setItem(SLEUTEL, new Date().toISOString()); } catch { /* privémodus */ }
      document.documentElement.classList.remove('gate');
      if (layout) layout.inert = false;
      overlay.remove();
      document.querySelector('h1')?.setAttribute('tabindex', '-1');
      document.querySelector('h1')?.focus();
    };

    let bezig = false;
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (bezig) return;
      email.dispatchEvent(new Event('input'));
      if (!form.reportValidity()) return;
      if (form.elements.website.value) { sluit(); return; }

      const naam = form.elements.naam.value.trim();
      const adres = email.value.trim();
      const leren = form.elements.leren.value.trim();
      const payload = {
        naam,
        email: adres,
        organisatie: '',
        telefoon: '',
        onderwerp: `Deelnemersgegevens GH-600${groep ? ` (${groep})` : ''}: ${naam}`,
        bericht: [`Naam: ${naam}`, `Zakelijk e-mailadres: ${adres}`, `Wat wil je leren: ${leren}`, groep ? `Groep: ${groep}` : null].filter(Boolean).join('\n'),
        pagina: location.href,
        verzondenOp: new Date().toISOString(),
      };

      bezig = true; knop.disabled = true; zet('Bezig met versturen…', 'info');
      try {
        const cfg = await fetch('../../data/site.json', { headers: { Accept: 'application/json' } });
        const url = cfg.ok ? (await cfg.json())?.contact?.formWebhookUrl : '';
        if (!url) throw new Error('geen flow');
        const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        sluit();
      } catch {
        // Versturen mislukt: niemand mag vastlopen. Bied mail aan en laat de deelnemer daarna door.
        const mail = document.createElement('a');
        mail.href = `mailto:${MAIL}?subject=${encodeURIComponent(payload.onderwerp)}&body=${encodeURIComponent(payload.bericht)}`;
        mail.textContent = 'stuur ze per e-mail';
        mail.addEventListener('click', () => setTimeout(sluit, 300));
        const door = document.createElement('button');
        door.type = 'button';
        door.className = 'gate-door';
        door.textContent = 'Ga verder naar de lab-gids';
        door.addEventListener('click', sluit);
        zet(['Versturen is niet gelukt. Probeer het opnieuw of ', mail, '. ', door], 'warn');
      } finally {
        bezig = false; knop.disabled = false;
      }
    });
  }

  if (pagina === 'lab-4') {
    document.querySelectorAll('table').forEach(table => {
      const headings = [...table.querySelectorAll('thead th')].map(cell => cell.textContent.trim());
      if (headings.length !== 3 || !headings[1].startsWith('Bewijs') || !headings[2].includes('✓')) return;
      table.classList.add('evaluation-table');
      table.querySelectorAll('tbody tr').forEach(row => {
        const [question, evidence, status] = row.cells;
        if (!evidence.querySelector('input')) {
          const input = document.createElement('input');
          input.type = 'text';
          input.className = 'evidence-input';
          input.setAttribute('aria-label', `Bewijs: ${question.textContent.trim()}`);
          evidence.append(input);
        }
        status.classList.add('status-cell');
        status.dataset.status ||= '';
        status.textContent ||= '—';
        status.tabIndex = 0;
        status.setAttribute('role', 'button');
        status.setAttribute('aria-label', `Beoordeling: ${question.textContent.trim()}`);
        status.addEventListener('keydown', event => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            status.click();
          }
        });
      });
    });
  }

  // Evaluation table interactivity
  const statusCells = document.querySelectorAll('.evaluation-table .status-cell');
  statusCells.forEach(cell => {
    cell.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const current = cell.dataset.status || '';
      const states = ['', 'pass', 'fail'];
      const nextState = states[(states.indexOf(current) + 1) % states.length];
      cell.dataset.status = nextState;
      
      if (nextState === '') {
        cell.textContent = '—';
      } else if (nextState === 'pass') {
        cell.textContent = '✓';
      } else if (nextState === 'fail') {
        cell.textContent = '✗';
      }
    });
  });

  // Complete all button functionality
  const completeAllButton = document.querySelector('.complete-all-button');
  if (completeAllButton) {
    completeAllButton.addEventListener('click', () => {
      // Check if all checkboxes are already checked
      const allCheckboxes = document.querySelectorAll('input.check, input.checklist-check');
      const allChecked = Array.from(allCheckboxes).every(checkbox => checkbox.checked);
      
      // Toggle: if all checked, uncheck all; otherwise check all
      allCheckboxes.forEach(checkbox => {
        checkbox.checked = !allChecked;
        // Trigger change event so other listeners update state and UI
        checkbox.dispatchEvent(new Event('change', { bubbles: true }));
      });
      
      // Toggle all status cells
      document.querySelectorAll('.status-cell').forEach(cell => {
        if (!allChecked) {
          cell.dataset.status = 'pass';
          cell.textContent = '✓';
        } else {
          cell.dataset.status = '';
          cell.textContent = '—';
        }
      });
      
      completeAllButton.textContent = allChecked ? 'Alles aanvinken' : 'Alle vinkjes wissen';
    });
  }
})();
