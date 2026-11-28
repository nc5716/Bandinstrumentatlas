// Browser checks. Each check returns an array of 'PASS ...' / 'FAIL ...' lines.
// A check may end its array with 'NAV:<hash>|<bfa json>|<nextCheckName>' to have the
// runner clear storage, set bfa, load that hash fresh, and run nextCheckName.
(function () {
  const ok = (cond, msg) => (cond ? 'PASS ' : 'FAIL ') + msg;
  const vis = sel => { const el = document.querySelector(sel); return !!el && !el.hidden && el.offsetParent !== null; };
  window.__ok = ok; window.__vis = vis;
  window.checkSmoke = () => [ok(vis('#note') || vis('#scales') || vis('#perc'), 'a main section is visible')];
  const HOME_TITLES = ['Note','Range chart','Scales','Explore','Quiz','Tools','Learn','Percussion'];
  window.checkHome = () => {
    const titles = [...document.querySelectorAll('.home-card .hc-t')].map(e => e.textContent);
    const r = [ok(vis('#home'), 'first visit shows #home'), ok(document.querySelectorAll('.home-card').length === 8, '8 .home-card elements'),
      ok(JSON.stringify(titles) === JSON.stringify(HOME_TITLES), 'card titles match Appendix A in order'),
      ok(!vis('.strip-wrap'), 'piano strip hidden on Home'),
      ok(localStorage.getItem('bfa') === null, 'first visit does not write bfa')];
    const cards = [...document.querySelectorAll('.home-card')];
    cards.find(c => c.querySelector('.hc-t').textContent === 'Scales').click();
    r.push(ok(vis('#scales') && !vis('#home'), 'Scales card shows #scales'));
    r.push(ok(JSON.parse(localStorage.getItem('bfa') || '{}').seen === true, 'card click saves seen:true'));
    r.push('NAV:|{"ins":"flute"}|checkHome2');
    return r;
  };
  window.checkHome2 = () => [ok(!vis('#home'), 'saved bfa {ins:flute} does not show Home'), ok(vis('#note'), 'saved visit restores Note'), 'NAV:|{"ins":"flute"}|checkHome3'];
  window.checkHome3 = () => {
    window.goHome();
    const r = [ok(vis('#home'), 'goHome() shows #home'), ok(JSON.parse(localStorage.getItem('bfa')).view !== 'home', 'Home never saved as view')];
    [...document.querySelectorAll('.home-card')].find(c => c.querySelector('.hc-t').textContent === 'Percussion').click();
    r.push(ok(vis('#perc') && !vis('#home'), 'Percussion card shows #perc'));
    return r;
  };
  // Pinned bar. Runs from a saved flute session so the Note tab is open.
  const frames = async n => { for (let i = 0; i < n; i++) await new Promise(r => requestAnimationFrame(r)); await new Promise(r => setTimeout(r, 80)); };
  window.checkPinned = () => ['NAV:#flute-note|{"ins":"flute"}|checkPinned2'];
  window.checkPinned2 = async () => {
    const bar = () => document.querySelector('.pin-bar').getBoundingClientRect();
    const r = [ok(vis('#note') && vis('.strip-wrap'), 'Note tab shows the strip'), ok(!document.body.classList.contains('is-compact'), 'not compact at top')];
    const fullH = document.querySelector('#strip').getBoundingClientRect().height;
    window.scrollTo(0, 1500); await frames(3);
    r.push(ok(bar().top === 0, '.pin-bar top is 0 after scrolling 1500px (got ' + bar().top + ')'));
    r.push(ok(document.getElementById('pin-note').textContent === nm(S.note) && nm(S.note) !== '', 'readout equals note name: ' + document.getElementById('pin-note').textContent));
    r.push(ok(document.body.classList.contains('is-compact'), 'body.is-compact set after scroll'));
    const cH = document.querySelector('#strip').getBoundingClientRect().height;
    r.push(ok(Math.round(cH) === 26 && cH < fullH, 'compact strip is 26px (full ' + fullH + ', compact ' + cH + ')'));
    const sb = document.querySelector('#strip .nk:not(:disabled):not(.is-on)'); const before = S.note; sb.click(); await frames(2);
    r.push(ok(S.note === +sb.dataset.n && S.note !== before, 'compact strip key click changes note'));
    r.push(ok(document.getElementById('pin-note').textContent === nm(S.note), 'readout follows the key click'));
    window.scrollTo(0, 0); await frames(3);
    r.push(ok(!document.body.classList.contains('is-compact'), 'expands again at top'));
    // keys shown on every instrument view, hidden on Home
    setView('scale'); await frames(1);
    r.push(ok(vis('#scales') && vis('.strip-wrap') && vis('#pin-note'), 'strip and readout stay on Scales'));
    const k = document.querySelector('#strip .nk:not(:disabled):not(.is-on)'); const b2 = S.note; k.click(); await frames(2);
    r.push(ok(S.note !== b2 && vis('#note') && document.getElementById('pin-note').textContent === nm(S.note), 'strip key on Scales changes readout and switches to Note'));
    const names = ['#logo-btn', '#inst-sel', '#prev', '#next', '#q', '#set-btn', '#strip .nk:not(:disabled)'];
    const wide = innerWidth >= 720, order = [...document.querySelectorAll('#logo-btn,#inst-sel,#prev,#next,#search-btn,#q,#set-btn,#strip .nk:not(:disabled)')].filter(e => e.offsetParent !== null);
    const ids = order.map(e => e.id || 'key');
    const want = wide ? ['logo-btn', 'inst-sel', 'prev', 'next', 'q', 'set-btn', 'key'] : ['logo-btn', 'inst-sel', 'prev', 'next', 'search-btn', 'set-btn', 'key'];
    const seen = []; ids.forEach(i => { if (seen[seen.length - 1] !== i) seen.push(i); });
    r.push(ok(JSON.stringify(seen) === JSON.stringify(want), 'DOM tab order ' + seen.join(' > ')));
    if (!wide) {
      const tgt = ['#logo-btn', '#inst-sel', '#prev', '#next', '#search-btn', '#set-btn'].map(s => document.querySelector(s).getBoundingClientRect());
      r.push(ok(tgt.every(t => t.width >= 44 && t.height >= 44), 'phone bar touch targets are 44px: ' + tgt.map(t => Math.round(t.width) + 'x' + Math.round(t.height)).join(' ')));
      document.getElementById('search-btn').click();
      r.push(ok(vis('#q'), 'phone search button reveals the search field'));
      document.getElementById('search-btn').click();
    }
    if (!wide) {
      // chip must name the instrument unambiguously for every instrument: label not clipped, bar not overflowing
      const bad = [];
      for (const ins of INSTRUMENTS.filter(i => !i.variantOf || true)) {
        selectInst(ins.id); await frames(1);
        const t = document.getElementById('chip-txt'), lab = t.parentElement, bar = document.querySelector('.top-in');
        const tw = t.scrollWidth, lw = lab.getBoundingClientRect().width;
        const sw = bar.scrollWidth, cw = bar.clientWidth;
        const btns = ['#logo-btn', '#prev', '#next', '#search-btn', '#set-btn'].map(x => document.querySelector(x).getBoundingClientRect());
        const inView = btns.every(b => b.right <= innerWidth + 0.5 && b.left >= 0);
        if (t.textContent !== (ins.short || ins.name) || tw > lw + 0.5 || sw > cw + 0.5 || !inView) bad.push(ins.id + '(' + t.textContent + ' ' + Math.round(tw) + '/' + Math.round(lw) + ', bar ' + sw + '/' + cw + ')');
      }
      r.push(ok(bad.length === 0, 'chip shows unclipped short name for all ' + INSTRUMENTS.length + ' instruments' + (bad.length ? ': ' + bad.join(', ') : '')));
    }
    // Home: logo goes Home; readout, prev/next, strip hidden
    document.getElementById('logo-btn').click(); await frames(1);
    r.push(ok(vis('#home') && !vis('.strip-wrap') && !vis('#pin-note') && !vis('#prev') && !vis('#next'), 'logo opens Home; strip, readout and prev/next hidden'));
    r.push(ok(document.querySelectorAll('.home-bar').length === 0, 'temporary home logo bar removed'));
    const card = document.querySelector('.home-card');
    r.push(ok(/^Note, How to play/.test(card.getAttribute('aria-label')), 'home card accessible name is "Note, How to play..."'));
    card.click(); await frames(1);
    r.push(ok(vis('.strip-wrap') && vis('#note'), 'strip returns when a Home card opens Note'));
    r.push(ok(document.activeElement && document.activeElement.closest('#note, main') && !document.activeElement.classList.contains('home-card'), 'focus moved off the Home card to ' + (document.activeElement && (document.activeElement.id || document.activeElement.tagName))));
    // search result while on Home
    goHome(); await frames(1);
    const q = document.getElementById('q'); q.value = 'clarinet'; q.dispatchEvent(new Event('input')); await frames(1);
    const res = document.querySelector('#results .res'); res && res.click(); await frames(2);
    r.push(ok(!vis('#home') && vis('#note') && S.ins.id.startsWith('clarinet'), 'search result on Home leaves Home to that instrument Note (ins ' + S.ins.id + ')'));
    goHome(); await frames(1);
    q.value = 'rudiment'; q.dispatchEvent(new Event('input')); await frames(1);
    const pr = document.querySelector('#results .res'); pr && pr.click(); await frames(2);
    r.push(ok(vis('#perc') && !vis('#home') && !vis('.strip-wrap'), 'Percussion result on Home opens Percussion without strip'));
    return r;
  };
  window.checkLinks = () => ['NAV:#clarinet-scales||checkLinks2'];
  window.checkLinks2 = () => [ok(vis('#scales'), '#clarinet-scales opens Scales'), 'NAV:#percussion-rhythms||checkLinks3'];
  window.checkLinks3 = () => [ok(vis('#perc'), '#percussion-rhythms opens Percussion')];
  // Tab bar. Starts from a saved flute session so the Note tab is open (on a first visit Home has no active tab).
  window.checkTabbar = () => ['NAV:#flute-note|{"ins":"flute"}|checkTabbar2'];
  window.checkTabbar2 = () => {
    const w = innerWidth, bar = document.querySelector('.vtabs'), pos = getComputedStyle(bar).position;
    const all = [...document.querySelectorAll('.vt')];
    const shown = all.filter(b => b.offsetParent !== null);
    const r = [ok(all.every(b => (b.getAttribute('aria-label') || '').trim() !== ''), 'every .vt has a non-empty aria-label')];
    if (w < 720) {
      r.push(ok(shown.length === 7, 'phone shows 7 tabs (got ' + shown.length + ')'));
      const inside = shown.every(b => { const x = b.getBoundingClientRect(); return x.left >= 0 && x.right <= w + 0.5; });
      r.push(ok(inside && bar.scrollWidth <= bar.clientWidth + 0.5, 'all tabs inside ' + w + 'px, .vtabs no overflow (' + bar.scrollWidth + '/' + bar.clientWidth + ')'));
      const short = shown.filter(b => b.getBoundingClientRect().height < 44);
      r.push(ok(short.length === 0, 'every tab at least 44px tall' + (short.length ? ': ' + short.length + ' short' : '')));
      const labels = [...document.querySelectorAll('.vt-label')].filter(l => l.offsetParent !== null);
      r.push(ok(labels.length === 1 && labels[0].closest('.vt').classList.contains('is-on'), 'exactly one visible .vt-label, on the active tab (got ' + labels.length + ')'));
      const br = bar.getBoundingClientRect();
      r.push(ok(pos === 'fixed' && Math.round(br.bottom) === innerHeight, 'tab bar fixed to the bottom edge (position ' + pos + ', bottom ' + Math.round(br.bottom) + ')'));
      const pb = parseFloat(getComputedStyle(document.querySelector('main')).paddingBottom);
      r.push(ok(pb >= 64, 'main bottom padding ' + pb + 'px clears the bar'));
    } else {
      r.push(ok(shown.length === 8, 'desktop shows 8 tabs including Home (got ' + shown.length + ')'));
      r.push(ok(shown.every(b => { const l = b.querySelector('.vt-label'); return l && l.offsetParent !== null; }), 'desktop: every tab shows its text label'));
      r.push(ok([...document.querySelectorAll('.vt-ico')].every(i => getComputedStyle(i).display === 'none'), 'desktop: icons hidden'));
      r.push(ok(pos !== 'fixed' && bar.getBoundingClientRect().top < innerHeight / 2, 'desktop: tab row is not pinned to the bottom (position ' + pos + ')'));
    }
    return r;
  };
})();
