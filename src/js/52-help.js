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
    if(refocus) openBtn.focus();
    openBtn = null;
  }
  function open(b){
    const p = pop(); p.textContent = b.dataset.help; p.hidden = false;
    const r = b.getBoundingClientRect(), w = Math.min(300, innerWidth - 16);
    p.style.width = w + 'px';
    p.style.left = Math.max(8, Math.min(r.left + r.width / 2 - w / 2, innerWidth - w - 8)) + scrollX + 'px';
    p.style.top = r.bottom + 6 + scrollY + 'px';
    b.setAttribute('aria-expanded', 'true'); openBtn = b;
  }
  document.addEventListener('click', e => {
    const t = e.target instanceof Element ? e.target : e.target.parentElement; if(!t) return;
    const b = t.closest('.help-btn');
    if(b){ const same = b === openBtn; close(false); if(!same) open(b); return; }
    if(openBtn && !t.closest('#help-pop')) close(false);
  });
  document.addEventListener('keydown', e => { if(e.key === 'Escape' && openBtn) close(true); });
})();
