/* Crible d'Ératosthène interactif (5e, fiche Divisibilité).
   Usage : <div class="crible-jeu"></div>. Mêmes étapes que la méthode du cours : barrer 1, entourer le premier nombre
   libre, barrer ses multiples… L'élève fait les gestes ; un nombre qui n'est pas un multiple est refusé avec la
   division et son reste. Après 4 multiples barrés à la main, « Barrer la suite » finit en comptant de p en p. */
(function () {
  const COUL = { 2: '#3b6fd8', 3: '#d64545', 5: '#2f9e5b', 7: '#b06a00' };
  const VERT = '#8a4fd0';
  const css = `
.crible-jeu { margin: 14px 0; border: 1px solid var(--line); border-radius: 14px; background: var(--surface); padding: 12px; }
.crible-jeu .cr-top, .crible-jeu .cr-bar { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
.crible-jeu .cr-top b { margin-right: auto; }
.crible-jeu .cr-msg { min-height: 3.2em; margin: 8px 0; }
.crible-jeu .cr-msg.non { color: var(--ko); }
.crible-jeu .cr-grid { display: grid; grid-template-columns: repeat(10, 1fr); gap: 4px; max-width: 520px; }
.crible-jeu .cr-n { position: relative; min-width: 0; height: 44px; padding: 0; border: 1px solid var(--line); border-radius: 8px; background: var(--surface-2); color: var(--ink); font: 700 1.05rem 'Atkinson Hyperlegible', sans-serif; cursor: pointer; touch-action: manipulation; }
.crible-jeu .cr-n.barre { color: var(--muted); font-weight: 400; background: color-mix(in srgb, var(--c) 14%, var(--surface)); }
.crible-jeu .cr-n.barre::after { content: ''; position: absolute; left: 15%; right: 15%; top: 50%; border-top: 3px solid var(--c); transform: rotate(-32deg); }
.crible-jeu .cr-n.rond { border: 3px solid var(--c); border-radius: 50%; background: var(--surface); }
.crible-jeu .cr-n.faux { animation: cr-non .3s; border-color: var(--ko); }
@keyframes cr-non { 25% { transform: translateX(-4px); } 75% { transform: translateX(4px); } }
.crible-jeu .cr-bar { margin-top: 10px; min-height: 44px; }
@media (max-width: 480px) { .crible-jeu { padding: 8px; } .crible-jeu .cr-grid { gap: 2px; } .crible-jeu .cr-n { height: 38px; font-size: .95rem; } }
@media (prefers-reduced-motion: reduce) { .crible-jeu .cr-n.faux { animation: none; } }
@media print { .crible-jeu { display: none; } }`;

  function monter(box) {
    if (box.dataset.pret) return;
    box.dataset.pret = '1';
    box.innerHTML = `<div class="cr-top"><b>À toi : le crible d’Ératosthène</b>
      <button type="button" class="btn small-btn" data-max="50">1 à 50</button><button type="button" class="btn small-btn" data-max="100">1 à 100</button></div>
      <p class="cr-msg" aria-live="polite"></p><div class="cr-grid"></div><div class="cr-bar"></div>`;
    const $ = (s) => box.querySelector(s);
    const grid = $('.cr-grid'), msg = $('.cr-msg'), bar = $('.cr-bar');
    let N = 50, etat, par, phase, p, faits, timer = null;

    const dire = (h, non) => { msg.innerHTML = h; msg.classList.toggle('non', !!non); };
    const cell = (n) => grid.children[n - 1];
    const libre = () => { for (let n = 2; n <= N; n++) if (!etat[n]) return n; return 0; };
    const restants = () => { const r = []; for (let n = 2 * p; n <= N; n += p) if (!etat[n]) r.push(n); return r; };
    function marquer(n, e, q) {
      etat[n] = e; par[n] = q;
      const b = cell(n);
      b.className = 'cr-n ' + e;
      b.style.setProperty('--c', q === 1 ? '#7b8190' : COUL[q] || VERT);
      b.setAttribute('aria-label', n + (e === 'rond' ? ', entouré : premier' : ', barré'));
    }
    function bouton(txt, f) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'btn small-btn'; b.textContent = txt; b.onclick = f; bar.appendChild(b);
    }
    function outils() {
      bar.innerHTML = '';
      if (phase === 'barre' && faits >= 4 && !timer) bouton(`Barrer la suite, de ${p} en ${p}`, suite);
      if (phase === 'reste') bouton('Entourer tous les nombres restants', finir);
      if (phase !== 'un') bouton('↺ Recommencer', () => debut(N));
    }
    function debut(max) {
      clearInterval(timer); timer = null;
      N = max; etat = {}; par = {}; phase = 'un'; p = 0; faits = 0;
      grid.innerHTML = '';
      for (let n = 1; n <= N; n++) {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'cr-n'; b.textContent = n; b.onclick = () => toucher(n);
        grid.appendChild(b);
      }
      box.querySelectorAll('[data-max]').forEach((b) => b.setAttribute('aria-pressed', +b.dataset.max === N));
      box.querySelectorAll('[data-max]').forEach((b) => b.classList.toggle('primary', +b.dataset.max === N));
      dire('<b>1</b> n’a qu’un seul diviseur : il n’est pas premier. Touche-le pour le <b>barrer</b>.');
      outils();
    }
    function refuser(n, h) {
      dire(h, true);
      const b = cell(n); b.classList.remove('faux'); void b.offsetWidth; b.classList.add('faux');
    }
    function etapeFinie() {
      phase = 'choix';
      dire(`Tous les multiples de ${p} sont barrés. Touche le <b>premier nombre libre</b> pour l’entourer.`);
      outils();
    }
    function suite() {
      timer = setInterval(() => {
        const r = restants();
        if (r.length) marquer(r[0], 'barre', p);
        if (r.length <= 1) { clearInterval(timer); timer = null; etapeFinie(); }
      }, 90);
      outils();
    }
    function finir() {
      const l = [];
      for (let n = 2; n <= N; n++) { if (!etat[n]) marquer(n, 'rond', n); if (etat[n] === 'rond') l.push(n); }
      phase = 'fin';
      dire(`Bravo ! Les <b>${l.length} nombres premiers</b> jusqu’à ${N} : ${l.join(' ; ')}.<br>Touche un nombre barré pour voir pourquoi il n’est pas premier.`);
      outils();
    }
    function pourquoi(n) {
      if (n === 1) return '<b>1</b> n’a qu’un seul diviseur : il n’est pas premier.';
      if (etat[n] === 'rond') return `<b>${n}</b> est premier : ses seuls diviseurs sont 1 et ${n}.`;
      return `<b>${n}</b> est barré : ${n} = ${par[n]} × ${n / par[n]}.`;
    }
    function toucher(n) {
      if (timer) return;
      if (etat[n]) return dire(pourquoi(n));
      if (phase === 'un') {
        if (n !== 1) return refuser(n, 'Commence par barrer <b>1</b>.');
        marquer(1, 'barre', 1); phase = 'choix';
        dire('Touche le <b>premier nombre libre</b> pour l’entourer : il est premier.');
      } else if (phase === 'choix') {
        const f = libre();
        if (n !== f) return refuser(n, `Il y a un nombre libre plus petit que ${n}. Cherche le premier.`);
        p = n; faits = 0; marquer(n, 'rond', n);
        if (restants().length) {
          phase = 'barre';
          dire(`<b>${p}</b> est premier. Barre maintenant ses <b>multiples</b> : ${2 * p}, ${3 * p}…`);
        } else {
          phase = 'reste';
          dire(`<b>${p}</b> est premier, et tous ses autres multiples jusqu’à ${N} sont <b>déjà barrés</b>. C’est pareil pour les nombres libres suivants : ils sont tous premiers.`);
        }
      } else if (phase === 'barre') {
        if (n % p) return refuser(n, n < p ? `${n} n’est pas un multiple de ${p}.` : `${n} = ${p} × ${Math.floor(n / p)} + ${n % p} : le reste n’est pas 0, ${n} n’est pas un multiple de ${p}.`);
        marquer(n, 'barre', p); faits++;
        const r = restants().length;
        if (!r) return etapeFinie();
        dire(`<b>${n} = ${p} × ${n / p}</b>. Encore ${r} multiple${r > 1 ? 's' : ''} de ${p} à barrer.`);
      } else if (phase === 'reste') {
        dire(`<b>${n}</b> est libre : il n’est multiple d’aucun nombre premier plus petit. Il est premier.`);
      }
      outils();
    }
    box.querySelectorAll('[data-max]').forEach((b) => { b.onclick = () => debut(+b.dataset.max); });
    debut(50);
  }

  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  const tout = () => document.querySelectorAll('.crible-jeu').forEach(monter);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', tout); else tout();
})();
