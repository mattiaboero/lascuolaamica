// Riepilogo dei progressi (finestra «Progressi» con statistiche e ultime partite).
// subject-quiz-core.js lo carica prima di se' e chiama SA.quizRiepilogo con la
// sua config e i suoi helper: nomi e comportamento sono quelli del core.
(function () {
  'use strict';

  const SA = window.SA = window.SA || {};

  SA.quizRiepilogo = function creaRiepilogo({ cfg, areaLabels, loadStats, loadLB, safeText, $ }) {
    const AREA_LABELS = areaLabels;

    // ---- C1: Progress summary ----

    function showProgressSummary() {
      const stats = loadStats();
      const lb = loadLB();
      const subjectLabel = cfg.subject
        || (cfg.questionsSource && (typeof cfg.questionsSource === 'string' ? cfg.questionsSource : cfg.questionsSource.subject))
        || 'Materia';

      $('progressOverlay')?.remove();
      // <dialog> aperto con showModal(): il Tab resta dentro, Esc chiude e il
      // focus torna a chi l'aveva aperto (fino alla 4.27.26 il Tab usciva dietro
      // il velo, Esc non chiudeva e il focus finiva su BODY). Il velo e' il
      // dialog stesso, il riquadro sta dentro.
      const overlay = document.createElement('dialog');
      overlay.id = 'progressOverlay';
      overlay.className = 'progress-overlay';
      overlay.setAttribute('aria-labelledby', 'progressTitle');

      const inner = document.createElement('div');
      inner.className = 'progress-modal-inner';

      const h2 = document.createElement('h2');
      h2.id = 'progressTitle';
      h2.textContent = `Riepilogo progressi — ${safeText(subjectLabel, 32)}`;
      inner.appendChild(h2);

      const dateP = document.createElement('p');
      dateP.className = 'progress-date';
      dateP.textContent = `Generato il ${new Date().toLocaleDateString('it-IT')}`;
      inner.appendChild(dateP);

      const classKeys = Object.keys(stats.class || {}).sort();
      if (classKeys.length) {
        const h3c = document.createElement('h3');
        h3c.textContent = 'Per classe';
        inner.appendChild(h3c);
        const ul = document.createElement('ul');
        classKeys.forEach((cls) => {
          const s = stats.class[cls];
          const pct = s.asked ? Math.round(100 * s.correct / s.asked) : 0;
          const li = document.createElement('li');
          li.textContent = `Classe ${cls}ª — ${s.correct}/${s.asked} corrette (${pct}%)`;
          ul.appendChild(li);
        });
        inner.appendChild(ul);
      }

      const areaEntries = Object.entries(stats.area || {}).sort(([, a], [, b]) => b.asked - a.asked);
      if (areaEntries.length) {
        const h3a = document.createElement('h3');
        h3a.textContent = 'Per ambito';
        inner.appendChild(h3a);
        const ul = document.createElement('ul');
        areaEntries.forEach(([area, s]) => {
          const label = AREA_LABELS[area] || area;
          const pct = s.asked ? Math.round(100 * s.correct / s.asked) : 0;
          const li = document.createElement('li');
          li.textContent = `${safeText(label, 48)} — ${s.correct}/${s.asked} corrette (${pct}%)`;
          ul.appendChild(li);
        });
        inner.appendChild(ul);
      }

      if (lb.length) {
        const h3g = document.createElement('h3');
        h3g.textContent = 'Ultime partite';
        inner.appendChild(h3g);
        const table = document.createElement('table');
        const caption = document.createElement('caption');
        caption.className = 'sr-only';
        caption.textContent = 'Ultime partite';
        table.appendChild(caption);
        const thead = document.createElement('thead');
        const headerRow = document.createElement('tr');
        // Su telefono «Esatte» ed «Errate» diventano ✓ e ✕ (la parola resta
        // per i lettori di schermo): con le parole la tabella non entrava a 360px.
        [['Data'], ['Ambito'], ['Classe'], ['Punti'], ['Esatte', '✓'], ['Errate', '✕']].forEach(([col, corto]) => {
          const th = document.createElement('th');
          th.scope = 'col';
          if (corto) {
            const lungo = document.createElement('span');
            lungo.className = 'th-lungo';
            lungo.textContent = col;
            const breve = document.createElement('span');
            breve.className = 'th-corto';
            breve.setAttribute('aria-hidden', 'true');
            breve.textContent = corto;
            th.append(lungo, breve);
          } else {
            th.textContent = col;
          }
          headerRow.appendChild(th);
        });
        thead.appendChild(headerRow);
        table.appendChild(thead);
        const tbody = document.createElement('tbody');
        lb.slice(0, 10).forEach((e) => {
          const tr = document.createElement('tr');
          [safeText(e.date, 16), safeText(e.area, 32), safeText(String(e.cls || '').replace(/^Classe\s+/i, ''), 12), e.final, e.correct, e.wrong].forEach((val) => {
            const td = document.createElement('td');
            td.textContent = val;
            tr.appendChild(td);
          });
          tbody.appendChild(tr);
        });
        table.appendChild(tbody);
        // Su telefono sei colonne non entrano: la tabella scorre nel riquadro.
        const tableWrap = document.createElement('div');
        tableWrap.className = 'progress-table-wrap';
        tableWrap.tabIndex = 0;
        tableWrap.setAttribute('role', 'region');
        tableWrap.setAttribute('aria-label', 'Ultime partite');
        tableWrap.appendChild(table);
        inner.appendChild(tableWrap);
      }

      if (!classKeys.length && !areaEntries.length && !lb.length) {
        const p = document.createElement('p');
        p.textContent = 'Nessun dato registrato ancora. Gioca qualche partita!';
        inner.appendChild(p);
      }

      const actions = document.createElement('div');
      actions.className = 'progress-actions';
      const printBtn = document.createElement('button');
      printBtn.type = 'button';
      printBtn.className = 'progress-print-btn';
      printBtn.textContent = 'Stampa';
      printBtn.addEventListener('click', () => window.print());
      actions.appendChild(printBtn);
      const closeBtn = document.createElement('button');
      closeBtn.type = 'button';
      closeBtn.className = 'progress-close-btn';
      closeBtn.id = 'progressCloseBtn';
      closeBtn.textContent = 'Chiudi';
      actions.appendChild(closeBtn);
      inner.appendChild(actions);

      overlay.appendChild(inner);
      // Chiudi, clic sul velo o Esc: il browser chiude e rimette il focus dov'era.
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay || e.target.id === 'progressCloseBtn') overlay.close();
      });
      overlay.addEventListener('close', () => overlay.remove());
      document.body.appendChild(overlay);
      overlay.showModal();
      closeBtn.focus();
    }

    function ensureProgressBtn() {
      if ($('progressBtn')) return;
      const btns = document.querySelector('#screenResult .result-btns');
      if (!btns) return;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'progressBtn';
      btn.className = 'btn-progress';
      btn.dataset.action = 'show-progress';
      btn.textContent = 'Progressi';
      btns.appendChild(btn);
    }

    return {
      showProgressSummary,
      ensureProgressBtn,
    };
  };
})();
