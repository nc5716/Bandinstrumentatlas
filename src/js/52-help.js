/* ===== "?" help buttons: one shared popover keeps instruction text off the page until asked for ===== */
function helpBtn(text, label = 'More info'){
  return `<button class="help-btn" type="button" aria-expanded="false" aria-label="${esc(label)}" data-help="${esc(text)}">${icon('help', 16)}</button>`;
}
(function(){
  let openBtn = null;
  const pop = () => {
    let p = document.getElementById('help-pop');
    if(!p){ p = document.createElement('div'); p.id = 'help-pop'; p.setAttribute('role', 'note'); p.hidden = true; document.body.appendChild(p); }
    return p;
  };
  function close(refocus){
    if(!openBtn) return;
    pop().hidden = true; openBtn.setAttribute('aria-expanded', 'false');
    if(refocus){
      const b = openBtn.isConnected ? openBtn : [...document.querySelectorAll('.help-btn')].find(x => x.dataset.help === openBtn.dataset.help && x.getAttribute('aria-label') === openBtn.getAttribute('aria-label'));
      if(b) b.focus();
    }
    openBtn = null;
  }
  function open(b){
    // Right after its button in the DOM, so screen readers reach the text next; drawn fixed under the button.
    const p = pop(); p.textContent = b.dataset.help; b.after(p); p.hidden = false;
    const r = b.getBoundingClientRect(), w = Math.min(300, innerWidth - 16);
    p.style.width = w + 'px';
    p.style.left = Math.max(8, Math.min(r.left + r.width / 2 - w / 2, innerWidth - w - 8)) + 'px';
    const below = r.bottom + 6, h = p.offsetHeight;
    p.style.top = (below + h > innerHeight - 8 && r.top - 6 - h > 8 ? r.top - 6 - h : below) + 'px';
    b.setAttribute('aria-controls', 'help-pop'); b.setAttribute('aria-expanded', 'true'); openBtn = b;
  }
  document.addEventListener('click', e => {
    const t = e.target instanceof Element ? e.target : e.target.parentElement; if(!t) return;
    const b = t.closest('.help-btn');
    if(b){ const same = b === openBtn; close(false); if(!same) open(b); return; }
    if(openBtn && !t.closest('#help-pop')) close(false);
  });
  document.addEventListener('keydown', e => { if(e.key === 'Escape' && openBtn) close(true); });
  // The page moves under a fixed box (and the pinned bar shrinks on scroll), so close instead of drifting.
  addEventListener('scroll', () => close(false), { passive: true });
  addEventListener('resize', () => close(false));
})();
// "Tap" on phones and touch screens, "Click" with a mouse.
function tapWord(){ return (matchMedia('(pointer:coarse)').matches || innerWidth < 720) ? 'Tap' : 'Click'; }
// Grey heading captions (.sec-h .ct / .panel-h .ct) move behind a "?" next to the heading.
// Captions marked .keep stay visible (live values, badges, status lines).
function upgradeCaptions(root = document){
  root.querySelectorAll('.sec-h .ct:not(.keep), .panel-h .ct:not(.keep)').forEach(ct => {
    const t = ct.textContent.trim(); if(!t) return;
    const h = ct.parentElement.querySelector('h3') || ct;
    h.insertAdjacentHTML('afterend', helpBtn(t)); ct.remove();
  });
}
const HELP = {
  close: "Results come from the same standard and alternate charts used everywhere else on the site. A combination that isn't in them may still squeak out a pitch on a real instrument, but it isn't one players use.",
  cards: 'Cards light up going up, then in reverse coming down. Select any card for alternates and trills.',
  mic: 'The tuner only listens while it is on. Nothing is recorded or sent anywhere.'
};
// Static page: captions behind "?", plus the helpers that sit beside controls.
(function initHelpText(){
  upgradeCaptions();
  const play = document.getElementById('sc-play'); if(play) play.insertAdjacentHTML('afterend', helpBtn(HELP.cards, 'About Play scale'));
  const mic = document.getElementById('tn-priv-help'); if(mic) mic.outerHTML = helpBtn(HELP.mic, 'Mic privacy');
  const more = document.getElementById('ih-more'); if(more) more.insertAdjacentHTML('afterbegin', '<p class="ih-meta-copy" id="ih-meta-copy"></p>');
})();
// A panel heading that just repeats the active sub-tab ("Tools > Tuner" over a "Tuner" heading) stays for screen readers only.
function quietHeadings(){
  const on = [...document.querySelectorAll('.subtab.is-on')].map(b => b.textContent.trim().toLowerCase());
  document.querySelectorAll('.panel-h h3, .sec-h h3').forEach(h => h.classList.toggle('sr-only', on.includes(h.textContent.trim().toLowerCase())));
}
