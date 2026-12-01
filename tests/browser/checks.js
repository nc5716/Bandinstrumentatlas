// Browser checks. Each check returns an array of 'PASS ...' / 'FAIL ...' lines.
// A check may end its array with 'NAV:<hash>|<bfa json>|<nextCheckName>' to have the
// runner clear storage, set bfa, load that hash fresh, and run nextCheckName.
(function () {
  const ok = (cond, msg) => (cond ? 'PASS ' : 'FAIL ') + msg;
  const vis = sel => { const el = document.querySelector(sel); return !!el && !el.hidden && el.offsetParent !== null; };
  window.__ok = ok; window.__vis = vis;
  window.checkSmoke = () => [ok(vis('#home') || vis('#note') || vis('#scales') || vis('#perc'), 'a main section is visible (Home on a first visit)')];
  const HOME_TITLES = ['Note','Range chart','Explore','Scales','Tools','Quiz','Learn','Percussion'];
  window.checkHome = () => {
    const titles = [...document.querySelectorAll('.home-card .hc-t, .home-tile .hc-t')].map(e => e.textContent);
    const r = [ok(vis('#home'), 'first visit shows #home'), ok(document.querySelectorAll('.home-card, .home-tile').length === 8, '8 Home destinations'),
      ok(JSON.stringify(titles) === JSON.stringify(HOME_TITLES), 'card titles in band order Play / Practice / Learn'),
      ok(!vis('.strip-wrap'), 'piano strip hidden on Home'),
      ok(localStorage.getItem('bfa') === null, 'first visit does not write bfa')];
    const cards = [...document.querySelectorAll('.home-card, .home-tile')];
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
    [...document.querySelectorAll('.home-card, .home-tile')].find(c => c.querySelector('.hc-t').textContent === 'Percussion').click();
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
      const narrow = shown.filter(b => b.getBoundingClientRect().width < 44);
      r.push(ok(narrow.length === 0, 'every tab at least 44px wide at ' + w + 'px (min ' + Math.min(...shown.map(b => b.getBoundingClientRect().width)).toFixed(1) + ')'));
      const short = shown.filter(b => b.getBoundingClientRect().height < 44);
      r.push(ok(short.length === 0, 'every tab at least 44px tall' + (short.length ? ': ' + short.length + ' short' : '')));
      const labels = [...document.querySelectorAll('.vt-label')].filter(l => l.offsetParent !== null);
      r.push(ok(labels.length === 1 && labels[0].closest('.vt').classList.contains('is-on'), 'exactly one visible .vt-label, on the active tab (got ' + labels.length + ')'));
      const lab = labels[0], pill = lab.closest('.vt').getBoundingClientRect(), lr = lab.getBoundingClientRect();
      r.push(ok(lab.scrollWidth <= lab.clientWidth + 0.5 && lr.left >= pill.left - 0.5 && lr.right <= pill.right + 0.5, 'active label fits inside its pill (label ' + Math.round(lr.width) + 'px, pill ' + Math.round(pill.width) + 'px)'));
      document.querySelector('.vt[data-v="range"]').click();
      const rl = document.querySelector('.vt[data-v="range"] .vt-label'), rp = document.querySelector('.vt[data-v="range"]').getBoundingClientRect(), rr = rl.getBoundingClientRect();
      r.push(ok(rl.textContent.trim().startsWith('Range') && rl.scrollWidth <= rl.clientWidth + 0.5 && rr.left >= rp.left - 0.5 && rr.right <= rp.right + 0.5, 'Range tab label fits its pill (' + Math.round(rr.width) + 'px in ' + Math.round(rp.width) + 'px)'));
      document.querySelector('.vt[data-v="note"]').click();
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
  // Sub-tabs. Flute is an All-Virginia instrument; alto flute is not (VA table).
  const tabs = sec => [...document.querySelectorAll(sec + ' [role=tablist] [role=tab]')];
  const labelsOf = sec => tabs(sec).map(b => b.textContent.trim());
  const selected = sec => tabs(sec).filter(b => b.getAttribute('aria-selected') === 'true').map(b => b.dataset.id);
  window.checkSubtabs = () => ['NAV:#flute-scales|{"ins":"flute","seen":true}|checkSubtabs2'];
  window.checkSubtabs2 = async () => {
    const r = [], wide = innerWidth >= 720;
    const one = (sec, name) => {
      const lists = [...document.querySelectorAll(sec + ' [role=tablist]')].filter(e => e.offsetParent !== null);
      const title = document.querySelector(sec + ' .view-title, ' + sec + ' .pc-title');
      r.push(ok(lists.length === 1, name + ' shows exactly one tablist (got ' + lists.length + ')'));
      r.push(ok(title && title.offsetParent !== null && (title.compareDocumentPosition(lists[0]) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0, name + ' has a title above its tablist (' + (title && title.textContent) + ')'));
    };
    // Scales on a VA instrument
    one('#scales', 'Scales'); r.push(ok(JSON.stringify(labelsOf('#scales')) === JSON.stringify(['Scale practice', 'Audition drill', 'Audition checklist']), 'Scales labels on flute: ' + labelsOf('#scales').join(' | ')));
    tabs('#scales').find(b => b.dataset.id === 'drill').click(); await frames(2);
    r.push(ok(vis('#drill') && selected('#scales')[0] === 'drill', 'Scales: Audition drill tab opens the drill'));
    r.push(ok(document.activeElement && document.activeElement.dataset.id === 'drill', 'focus stays on the picked tab after re-render'));
    r.push(ok((JSON.parse(localStorage.getItem('bfa')).sub || {}).scale === 'drill', 'drill saved in bfa.sub.scale'));
    // arrow keys move focus only (manual activation); Enter/Space (a click on the button) activates
    const key = k => document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true }));
    key('ArrowRight'); await frames(2);
    r.push(ok(selected('#scales')[0] === 'drill' && document.activeElement.dataset.id === 'list' && vis('#drill') && !vis('#sc-checklist'), 'ArrowRight moves focus to checklist without activating it'));
    document.activeElement.click(); await frames(2);
    r.push(ok(selected('#scales')[0] === 'list' && document.activeElement.dataset.id === 'list' && vis('#sc-checklist'), 'Enter/Space on the focused tab activates it and keeps focus'));
    key('Home'); await frames(1);
    r.push(ok(selected('#scales')[0] === 'list' && document.activeElement.dataset.id === 'practice', 'Home moves focus to the first tab only'));
    document.activeElement.click(); await frames(2);
    r.push(ok(selected('#scales')[0] === 'practice', 'activating Practice with Enter/Space'));
    tabs('#scales').find(b => b.dataset.id === 'drill').click(); await frames(2);
    // Non-VA instrument: one tab, Practice panel shown
    selectInst('altoflute'); await frames(2);
    r.push(ok(tabs('#scales').length === 1 && selected('#scales')[0] === 'practice', 'non-VA Scales shows 1 tab (' + labelsOf('#scales').join('|') + ')'));
    r.push(ok(vis('#sc-body') && !vis('#drill') && !vis('#sc-checklist'), 'non-VA with saved drill shows the Practice panel'));
    r.push(ok((JSON.parse(localStorage.getItem('bfa')).sub || {}).scale === 'drill', 'fallback does not overwrite the saved drill'));
    selectInst('flute'); await frames(1);
    // Quiz
    setView('quiz'); await frames(2); one('#quiz', 'Quiz');
    r.push(ok(JSON.stringify(labelsOf('#quiz')) === JSON.stringify(['Build the fingering', 'Name the note', 'Flashcards']), 'Quiz labels on flute: ' + labelsOf('#quiz').join(' | ')));
    r.push(ok(document.querySelectorAll('.qz-m').length === 0, 'old .qz-m buttons are gone'));
    tabs('#quiz').find(b => b.dataset.id === 'cards').click(); await frames(2);
    r.push(ok(selected('#quiz')[0] === 'cards' && vis('#qz-card'), 'Quiz: Flashcards tab shows the card'));
    { const pn = document.querySelector('#qz-panel'), act = tabs('#quiz').find(b => b.getAttribute('aria-selected') === 'true');
      r.push(ok(pn && pn.getAttribute('role') === 'tabpanel' && pn.getAttribute('aria-labelledby') === act.id && act.getAttribute('aria-controls') === 'qz-panel', 'Quiz tab panel is wired to the active tab (aria-controls / aria-labelledby)'));
      const q0 = QZ.q.m; act.focus(); act.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true })); await frames(1);
      r.push(ok(QZ.q.m === q0 && QZ.mode === 'cards' && document.activeElement.dataset.id === 'choose', 'arrowing across Quiz tabs keeps the question and the mode')); }
    selectInst('trumpet'); await frames(2);
    r.push(ok(labelsOf('#quiz')[1] === 'Pick the fingering', 'Quiz middle label on a brass instrument: ' + labelsOf('#quiz')[1]));
    selectInst('flute'); await frames(1);
    // Learn
    setView('learn'); await frames(2); one('#learn', 'Learn');
    r.push(ok(labelsOf('#learn').length === 2 && labelsOf('#learn')[1] === 'Rhythms', 'Learn labels: ' + labelsOf('#learn').join(' | ')));
    tabs('#learn').find(b => b.dataset.id === 'rhythm').click(); await frames(2);
    r.push(ok(selected('#learn')[0] === 'rhythm' && !!document.querySelector('#learn .rh-card, #learn .rh-list, #learn [data-r]'), 'Learn: Rhythms tab shows rhythms'));
    // Tools
    setView('tools'); await frames(2); one('#tools', 'Tools');
    r.push(ok(JSON.stringify(labelsOf('#tools')) === JSON.stringify(['Tuner', 'Drone', 'Metronome', 'Transpose']), 'Tools labels: ' + labelsOf('#tools').join(' | ')));
    const panelsShown = () => [...document.querySelectorAll('#tools .tl-grid > .panel')].filter(p => p.offsetParent !== null).map(p => p.dataset.tp);
    r.push(ok(JSON.stringify(panelsShown()) === '["tuner"]', 'Tools opens on Tuner only (' + panelsShown() + ')'));
    for (const [id, want] of [['drone', 'drone'], ['metro', 'metro'], ['transpose', 'transpose'], ['tuner', 'tuner']]) {
      tabs('#tools').find(b => b.dataset.id === id).click(); await frames(1);
      r.push(ok(JSON.stringify(panelsShown()) === JSON.stringify([want]), 'Tools -> ' + id + ' shows only that panel (' + panelsShown() + ')'));
    }
    { const pn = document.querySelector('#tl-panel'), act = tabs('#tools').find(b => b.getAttribute('aria-selected') === 'true');
      r.push(ok(pn.getAttribute('role') === 'tabpanel' && pn.getAttribute('aria-labelledby') === act.id, 'Tools tab panel is wired to the active tab')); }
    tabs('#tools').find(b => b.dataset.id === 'drone').click(); await frames(1);
    try { document.getElementById('dr-go').click(); } catch (e) {}
    const started = !!TL.drone;
    { const act = tabs('#tools').find(b => b.getAttribute('aria-selected') === 'true'); act.focus(); act.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true })); await frames(1);
      r.push(ok((!started || !!TL.drone) && TL.tab === 'drone', 'arrowing across Tools tabs does not stop the drone')); }
    tabs('#tools').find(b => b.dataset.id === 'metro').click(); await frames(1);
    r.push(ok(!started || !TL.drone, 'leaving Drone stops the drone' + (started ? '' : ' (audio did not start in this browser; not exercised)')));
    try { document.getElementById('mt-go').click(); } catch (e) {}
    const mstart = !!TL.met;
    tabs('#tools').find(b => b.dataset.id === 'tuner').click(); await frames(1);
    r.push(ok(!mstart || !TL.met, 'leaving Metronome stops it' + (mstart ? '' : ' (audio did not start; not exercised)')));
    tabs('#tools').find(b => b.dataset.id === 'drone').click(); await frames(1);
    // Percussion
    showPerc(); await frames(2); one('#perc', 'Percussion');
    r.push(ok(JSON.stringify(labelsOf('#perc')) === JSON.stringify(['Rudiments', 'Rhythms', 'Mallets & timpani']), 'Percussion labels: ' + labelsOf('#perc').join(' | ')));
    tabs('#perc').find(b => b.dataset.id === 'mallets').click(); await frames(2);
    r.push(ok(location.hash === '#percussion-mallets' && selected('#perc')[0] === 'mallets', 'Percussion sub-tab sets the hash ' + location.hash));
    if (!wide) {
      setView('tools'); await frames(1);
      const tl = document.querySelector('#tools .subtabs');
      r.push(ok(tl.scrollWidth <= tl.clientWidth + 0.5 && [...tl.children].every(b => b.scrollWidth <= b.clientWidth + 0.5), 'Tools sub-tabs fit at ' + innerWidth + 'px without clipping'));
      showPerc(); await frames(1);
      const small = [...document.querySelectorAll('.subtab')].filter(b => b.offsetParent !== null && b.getBoundingClientRect().height < 44);
      r.push(ok(small.length === 0, 'phone sub-tabs are at least 44px tall'));
      r.push(ok(document.documentElement.scrollWidth <= innerWidth + 0.5, 'Percussion page does not overflow sideways'));
    }
    // reload: last sub per view restored (saved view is Scales)
    r.push('NAV:|{"ins":"flute","seen":true,"view":"scale","sub":{"scale":"drill","quiz":"cards","learn":"rhythm","tools":"drone"}}|checkSubtabs3');
    return r;
  };
  window.checkSubtabs3 = async () => {
    const r = [ok(vis('#scales') && selected('#scales')[0] === 'drill' && vis('#drill'), 'reload restores Scales -> Audition drill (' + selected('#scales') + ')')];
    setView('quiz'); await frames(2); r.push(ok(selected('#quiz')[0] === 'cards', 'reload restores Quiz -> Flashcards'));
    setView('learn'); await frames(2); r.push(ok(selected('#learn')[0] === 'rhythm', 'reload restores Learn -> Rhythms'));
    setView('tools'); await frames(2); r.push(ok(selected('#tools')[0] === 'drone', 'reload restores Tools -> Drone'));
    return r;
  };
  // Stand-ins for the axe findings (axe itself runs later on the Firebase preview): no focusable control inside role=img/button, labelled complementary region
  window.checkA11y = async () => {
    const r = [], bad = () => [...document.querySelectorAll('[role=img],svg[role=img],[role=button],button,[role=tab]')].filter(e => e.querySelector('[tabindex]:not([tabindex="-1"]),button,a[href],input,select,textarea')).length;
    for (const v of ['explore', 'quiz']) for (const ins of ['clarinet', 'trumpet', 'trombone']) { selectInst(ins); if (v === 'quiz') { QZ.mode = 'build'; QZ.q = null; } setView(v); await frames(1); r.push(ok(bad() === 0, v + ' / ' + ins + ': no interactive element nested in role=img/button/tab')); }
    QZ.mode = 'cards'; QZ.q = null; selectInst('clarinet'); setView('quiz'); await frames(1); r.push(ok(bad() === 0, 'quiz flashcards: no nested interactive element'));
    setView('note'); const a = document.querySelector('#note aside'); r.push(ok(a.getAttribute('role') === 'region' && !!a.getAttribute('aria-label'), 'Note aside is a labelled region'));
    return r;
  };
  // Percussion back button. Sets Clarinet / Scales / Bb4 through the app (a hash cannot carry both view and note), opens Percussion from the instrument select.
  window.checkPerc = async () => {
    selectInst('clarinet', 70); setView('scale'); await frames(2);
    const want = INSTRUMENTS.find(i => i.id === 'clarinet').name, note0 = S.note;
    const r = [ok(S.ins.id === 'clarinet' && S.view === 'scale' && nm(S.note) === 'B\u266D4', 'start state Clarinet / Scales / ' + nm(S.note))];
    const sel = document.querySelector('#inst-sel'); sel.value = 'percussion'; sel.dispatchEvent(new Event('change')); await frames(2);
    const back = document.querySelector('#perc-back'), bt = back.textContent.trim();
    r.push(ok(vis('#perc') && vis('#perc-back'), 'Percussion open with a visible Back button'));
    r.push(ok(bt === 'Back to ' + want, 'button reads "' + bt + '"'));
    r.push(ok(back.getBoundingClientRect().height >= 44, 'Back button is at least 44px tall'));
    r.push(ok(!vis('.vtabs') && !vis('.strip-wrap') && !vis('#pin-note') && !vis('#prev') && !vis('#next'), '.vtabs, strip, note readout and prev/next hidden in Percussion'));
    r.push(ok(vis('#logo-btn') && vis('#set-btn') && (vis('#q') || vis('#search-btn')) && vis('#inst-sel'), 'logo, instrument chip, search and gear stay visible'));
    r.push(ok(back.getBoundingClientRect().left < document.querySelector('.inst-pick').getBoundingClientRect().left && back.getBoundingClientRect().left > document.querySelector('#logo-btn').getBoundingClientRect().left, 'Back sits after the logo, before the chip'));
    const bar = document.querySelector('.pin-bar'); r.push(ok(bar.scrollWidth <= bar.clientWidth + 0.5 && back.getBoundingClientRect().right <= innerWidth, 'pinned bar does not overflow at ' + innerWidth + 'px'));
    // longest instrument display name must not ellipsize in the Back label
    const lt = document.querySelector('#perc-back-t'), sv0 = localStorage.getItem('bfa');
    const longest = INSTRUMENTS.map(i => i.name).sort((a, b) => b.length - a.length)[0], longId = INSTRUMENTS.find(i => i.name === longest).id;
    store.set({lastIns: longId}); syncPinned(); await frames(1);
    r.push(ok(lt.scrollWidth <= lt.clientWidth && lt.scrollHeight <= lt.clientHeight + 0.5 && back.getBoundingClientRect().height <= 48, 'Back label not clipped for "' + longest + '" at ' + innerWidth + 'px (' + lt.scrollWidth + '/' + lt.clientWidth + ', "' + lt.textContent + '")'));
    r.push(ok(back.getAttribute('aria-label') === 'Back to ' + longest, 'aria-label keeps the full display name'));
    localStorage.setItem('bfa', sv0); syncPinned();
    r.push(ok(back.getAttribute('aria-label') === 'Back to ' + want && back.title === 'Back to ' + want, 'Back has full aria-label and title'));
    { const is = document.querySelector('#inst-sel'), cs = getComputedStyle(is), rc = is.getBoundingClientRect(); r.push(ok(!is.hidden && cs.display !== 'none' && cs.visibility !== 'hidden' && rc.width > 0 && rc.height > 0 && rc.right <= innerWidth && !is.disabled, 'instrument select is rendered, enabled and on screen in Percussion (' + Math.round(rc.width) + 'x' + Math.round(rc.height) + ')')); }
    const sv = JSON.parse(localStorage.getItem('bfa'));
    r.push(ok(sv.lastIns === 'clarinet' && sv.lastView === 'scale' && sv.lastNote === note0, 'saved lastIns/lastView/lastNote'));
    // Home -> Percussion keeps the earlier return point
    window.goHome(); [...document.querySelectorAll('.home-card, .home-tile')].find(c => c.querySelector('.hc-t').textContent === 'Percussion').click(); await frames(2);
    const sv2 = JSON.parse(localStorage.getItem('bfa'));
    r.push(ok(sv2.lastIns === 'clarinet' && sv2.lastView === 'scale' && sv2.lastNote === note0, 'Home -> Percussion keeps saved return point'));
    r.push(ok(sv2.lastView !== 'home', 'lastView is never home'));
    // Home -> search -> Percussion also keeps it
    window.goHome(); goResult({kind:'perc', sub:'rudiments'}); await frames(2);
    const sv3 = JSON.parse(localStorage.getItem('bfa'));
    r.push(ok(S.perc && sv3.lastIns === 'clarinet' && sv3.lastView === 'scale' && sv3.lastNote === note0, 'Home -> search Percussion keeps saved return point'));
    window.goHome(); goResult({kind:'rud', i:0}); await frames(2);
    const sv4 = JSON.parse(localStorage.getItem('bfa'));
    r.push(ok(S.perc && sv4.lastIns === 'clarinet' && sv4.lastView === 'scale' && sv4.lastNote === note0, 'Home -> search rudiment keeps saved return point'));
    { const rc = document.querySelector('#inst-sel').getBoundingClientRect(), pk = document.querySelector('.inst-pick').getBoundingClientRect(); r.push(ok(rc.width >= 44 && (innerWidth >= 720 || rc.height >= 44) && pk.width >= 44, 'instrument chip/select hit area at least 44px (select ' + Math.round(rc.width) + 'x' + Math.round(rc.height) + ', chip ' + Math.round(pk.width) + 'px wide)')); }
    r.push('NAV:#percussion-rhythms|{"ins":"percussion","seen":true,"lastIns":"clarinet","lastView":"scale","lastNote":' + note0 + '}|checkPerc3');
    return r;
  };
  window.checkPerc3 = async () => {
    const r = [ok(vis('#perc') && S.perc, 'reload on #percussion-rhythms opens Percussion'), ok(document.querySelector('#perc-back').textContent.trim() === 'Back to ' + INSTRUMENTS.find(i => i.id === 'clarinet').name, 'reloaded button reads Back to Clarinet')];
    const sv = JSON.parse(localStorage.getItem('bfa'));
    r.push(ok(sv.lastIns === 'clarinet' && sv.lastView === 'scale', 'reload did not overwrite the return point'));
    document.querySelector('#perc-back').click(); await frames(3);
    r.push(ok(!S.perc && vis('#scales') && !vis('#perc'), 'Back shows Scales'));
    r.push(ok(S.ins.id === 'clarinet' && S.view === 'scale' && nm(S.note) === 'B\u266D4', 'Back lands on ' + S.ins.id + ' / ' + S.view + ' / ' + nm(S.note)));
    r.push(ok(vis('.strip-wrap') && !document.querySelector('.vtabs').hidden && !vis('#perc-back'), 'tab bar and strip return, Back hides'));
    r.push('NAV:#percussion-rudiments|{"ins":"percussion","seen":true}|checkPerc4');
    return r;
  };
  window.checkPerc4 = async () => {
    // the runner's same-page hash change may have saved a return point; clear it to test the fallback
    const b = JSON.parse(localStorage.getItem('bfa')); delete b.lastIns; delete b.lastView; delete b.lastNote; localStorage.setItem('bfa', JSON.stringify(b)); syncPinned();
    const r = [ok(document.querySelector('#perc-back').textContent.trim() === 'Back to ' + selectInstDefault().name, 'no saved return point: falls back to the selectInst default (button "' + document.querySelector('#perc-back').textContent.trim() + '")')];
    document.querySelector('#perc-back').click(); await frames(3);
    r.push(ok(S.ins.id === selectInstDefault().id && S.view === 'note' && vis('#note'), 'fallback lands on the default instrument Note view'));
    return r;
  };
  // Back/Forward and Home (final-review fixes). back()/fwd() wait for the popstate the app also handles.
  const selectInstDefault = () => { const keep = S.ins, was = S.view; selectInst('__none__'); const d = S.ins; selectInst(keep.id, S.note); return d; };
  const hist = dir => new Promise(res => { addEventListener('popstate', () => setTimeout(res, 60), { once: true }); history[dir](); });
  const tab = v => document.querySelector('.vt[data-v="' + v + '"]');
  const card = t => [...document.querySelectorAll('.home-card, .home-tile')].find(c => c.querySelector('.hc-t').textContent === t);
  window.checkBack = () => ['NAV:#flute-note|{"ins":"flute","seen":true}|checkBack2'];
  window.checkBack2 = async () => {
    const r = [ok(vis('#note'), 'start on Note')];
    tab('scale').click(); await frames(2);
    r.push(ok(vis('#scales') && location.hash.indexOf('scales') > 0, 'Scales tab opened, hash ' + location.hash));
    tab('home').click(); await frames(2);
    r.push(ok(vis('#home') && location.hash === '', 'Home tab shows Home and clears the hash (hash "' + location.hash + '")'));
    await hist('back'); await frames(2);
    r.push(ok(vis('#scales') && !vis('#home'), 'Back from Home tab returns to Scales'));
    await hist('forward'); await frames(2);
    r.push(ok(vis('#home') && location.hash === '', 'Forward onto the Home entry shows Home'));
    await hist('back'); await hist('back'); await frames(2);
    r.push(ok(vis('#note') && !vis('#home'), 'Back twice returns to Note'));
    const nIns = S.ins.id; tab('home').click(); await frames(2); card('Percussion').click(); await frames(2);
    r.push(ok(vis('#perc'), 'Home -> Percussion card opens Percussion'));
    await hist('back'); await frames(2);
    r.push(ok(vis('#home') && !vis('#perc') && !S.perc, 'Back from Percussion returns to Home'));
    await hist('forward'); await frames(2);
    r.push(ok(vis('#perc') && S.perc, 'Forward returns to Percussion'));
    r.push('NAV:||checkBack3');
    return r;
  };
  window.checkBack3 = async () => {
    const r = [ok(vis('#home'), 'first visit shows Home')];
    card('Scales').click(); await frames(2);
    r.push(ok(vis('#scales'), 'first visit -> Scales card'));
    await hist('back'); await frames(2);
    r.push(ok(vis('#home') && !vis('#scales'), 'Back from the first card returns to Home'));
    r.push('NAV:#percussion-rhythms|{"ins":"percussion","seen":true,"lastIns":"trumpet"}|checkBack4');
    return r;
  };
  window.checkBack4 = async () => {
    const r = [ok(vis('#perc'), 'reload on #percussion-rhythms opens Percussion')];
    document.querySelector('#logo-btn').click(); await frames(2);
    r.push(ok(vis('#home'), 'logo shows Home'));
    tab('note').click(); await frames(2);
    r.push(ok(vis('#note') && S.ins.id === 'trumpet' && document.querySelector('#inst-sel').value === 'trumpet', 'Note tab shows Trumpet (got ' + S.ins.id + ', note ' + vis('#note') + ', sel ' + document.querySelector('#inst-sel').value + ')'));
    return r;
  };
  // ===== UI cleanup (2026-11-29) =====
  const tick = () => new Promise(r => setTimeout(r, 30));
  window.checkHelp = async () => {
    const host = document.createElement('div'); host.innerHTML = helpBtn('Test text');
    document.querySelector('#note').prepend(host); document.querySelector('#note').hidden = false;
    const b = host.querySelector('.help-btn'), pop = () => document.getElementById('help-pop');
    const r = [ok(icon('play').startsWith('<svg') && icon('play').includes('aria-hidden="true"'), 'icon() returns hidden svg')];
    b.click(); await tick();
    r.push(ok(pop() && !pop().hidden && pop().textContent === 'Test text', 'click opens #help-pop with the text'));
    r.push(ok(b.getAttribute('aria-expanded') === 'true', 'aria-expanded true when open'));
    b.focus(); b.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); await tick();
    r.push(ok(pop().hidden, 'Esc closes'), ok(document.activeElement === b, 'focus returns to the button'), ok(b.getAttribute('aria-expanded') === 'false', 'aria-expanded false after close'));
    b.click(); await tick(); document.body.click(); await tick();
    r.push(ok(pop().hidden, 'outside click closes'));
    b.click(); await tick(); b.click(); await tick();
    r.push(ok(pop().hidden, 'second click on the button closes'));
    const hb = b.getBoundingClientRect(); r.push(ok(hb.width >= 44 && hb.height >= 44, 'help button hit area >= 44px (' + hb.width + 'x' + hb.height + ')'));
    return r;
  };
  const txt = sel => { const el = document.querySelector(sel); return el ? el.innerText : ''; };
  const helps = () => [...document.querySelectorAll('[data-help]')].map(b => b.dataset.help).join(' | ');
  window.checkCopyA = () => ['NAV:#trumpet-note|{"ins":"trumpet"}|checkCopyA2'];
  window.checkCopyA2 = async () => {
    const r = [ok(vis('#inst-meta'), '#inst-meta visible on Note')];
    setView('range'); await tick();
    r.push(ok(txt('#overview').includes('Select a note for alternates and trills.'), 'Range caption rewritten'));
    r.push(ok(!txt('#overview').includes('Standard fingering for every written note'), 'old Range caption gone'));
    setView('scale'); await tick();
    r.push(ok(!vis('#inst-meta') && vis('[aria-label="Instrument info"]'), 'Scales: meta hidden, Instrument info button shown'));
    r.push(ok((document.querySelector('#ih-more') || {}).textContent.includes(document.querySelector('#inst-meta').textContent), 'meta text copied into #ih-more'));
    const sub = txt('#sc-sub');
    r.push(ok(/oct ↑↓/.test(sub) || /audition range/.test(sub), 'Scales sub is the chip (or VA text): ' + sub.slice(0, 40)));
    r.push(ok(!/octaves?, up and back down/.test(sub), 'no "1 octave, up and back down." sentence'));
    r.push(ok(!vis('#scales .sc-note') && helps().includes('Cards light up going up'), '"Cards light up" moved behind ?'));
    r.push(ok(helps().includes('melodic minor lowers the 6th and 7th'), 'melodic minor caption behind ?'));
    selectInst('flute'); setView('explore'); await tick();
    const how = document.querySelector('#explore details.xp-how');
    r.push(ok(how && how.open && how.querySelector('summary').textContent.trim() === 'How to use', 'Explore "How to use" open by default'));
    r.push(ok(!txt('#explore').includes('Click keys on the diagram'), 'Explore drops "Click keys on the diagram"'));
    r.push(ok(helps().includes('Results come from the same standard'), '"Results come from" behind ?'));
    selectInst('trumpet'); QZ.mode = 'build'; setView('note'); setView('quiz'); await tick();
    r.push(ok(txt('#quiz').includes('Press the valves.') && !txt('#quiz').includes('for this note, then check'), 'Quiz says "Press the valves."'));
    setView('tools'); await tick();
    r.push(ok(!txt('#tools').includes('Shows concert pitch') && !txt('#tools').includes('Shows written pitch for'), 'tuner pitch sentence gone'));
    r.push(ok(txt('#tools').includes('Written pitch'), 'trumpet tuner shows Written pitch badge'));
    r.push(ok(txt('#tools').includes('Mic stays on this device') && helps().includes('Nothing is recorded or sent anywhere'), 'privacy line beside Start tuner with full text behind ⓘ'));
    r.push(ok(helps().includes('a steady reference pitch') && helps().includes('what each section reads'), 'drone and transposition captions behind ?'));
    setView('note'); await tick();
    r.push(ok(txt('#note').includes('½ / whole step') || !vis('#tr-from-h'), 'Trills badge'), ok(helps().includes('for tuning, tone and smoother technique') || !vis('#alt-h'), 'Alternates caption behind ?'));
    setView('learn'); await tick();
    r.push(ok(txt('#learn').includes('Written pitch') && !txt('#learn').includes('common problem spots'), 'Learn Written pitch badge'));
    r.push(ok(document.querySelectorAll('.sec-h .ct:not(.keep), .panel-h .ct:not(.keep)').length === 0 || [...document.querySelectorAll('.sec-h .ct:not(.keep), .panel-h .ct:not(.keep)')].every(e => !e.offsetParent), 'no visible grey .ct captions left'));
    return r;
  };
  window.checkIcons = () => ['NAV:#flute-note|{"ins":"flute"}|checkIcons2'];
  window.checkIcons2 = async () => {
    const EMO = /[🎤▶↺✓🖨🔗]/u, bad = [], noName = [];
    const scan = where => {
      if (EMO.test(document.querySelector('main').innerText)) bad.push(where);
      document.querySelectorAll('main button').forEach(b => { if (b.offsetParent && !(b.getAttribute('aria-label') || b.textContent).trim()) noName.push(where + ':' + (b.id || b.className)); });
    };
    for (const v of ['note', 'range', 'scale', 'explore', 'quiz', 'tools', 'learn']) { setView(v); await tick(); scan(v); }
    QZ.mode = 'build'; setView('note'); setView('quiz'); await tick(); scan('quiz-build');
    selectInst('trumpet'); setView('learn'); await tick(); scan('learn-trumpet');
    for (const s of ['rudiments', 'rhythms', 'mallets']) { showPerc(s); await tick(); scan('perc-' + s); }
    hidePerc(); await tick();
    const r = [ok(!bad.length, 'no emoji left in buttons/text (' + bad.join(',') + ')'), ok(!noName.length, 'every visible button has a name (' + noName.slice(0, 5).join(',') + ')')];
    setView('tools'); await tick();
    const th = [...document.querySelectorAll('#tools .panel-h h3')].find(h => h.textContent.trim() === 'Tuner' && h.closest('.panel') && h.closest('.panel').offsetParent);
    r.push(ok(th && th.classList.contains('sr-only'), 'Tools > Tuner heading is screen-reader-only'));
    selectInst('flute'); setView('explore'); await tick();
    const xk = document.querySelector('.xp-k'); r.push(ok(xk && getComputedStyle(xk).textTransform === 'none', '.xp-k not uppercase (' + (xk ? xk.outerHTML.slice(0, 60) + ' ' + getComputedStyle(xk).textTransform : 'none found') + ')'));
    const press = document.querySelector('.fc-press'); setView('note'); await tick();
    const fp = document.querySelector('#note .fc-press'); r.push(ok(fp && /JetBrains Mono/.test(getComputedStyle(fp).fontFamily), 'PRESS sequence in JetBrains Mono'));
    const scIco = document.querySelector('.vt[data-v="scale"] svg'), lnIco = document.querySelector('.vt[data-v="learn"] svg');
    r.push(ok(scIco && scIco.querySelectorAll('circle').length === 3, 'Scales tab icon = three rising notes'), ok(lnIco && /m2 9/.test(lnIco.innerHTML), 'Learn tab icon = graduation cap'));
    return r;
  };
  window.checkLessBoxy = () => ['NAV:#flute-note|{"ins":"flute"}|checkLessBoxy2'];
  window.checkLessBoxy2 = async () => {
    const cs = el => getComputedStyle(el), r = [];
    const brass = getComputedStyle(document.documentElement).getPropertyValue('--brass').trim();
    const tmp = document.createElement('i'); tmp.style.color = brass; document.body.append(tmp); const brassRgb = cs(tmp).color; tmp.remove();
    const filled = () => [...document.querySelectorAll('main button, main .btn')].filter(b => b.offsetParent && cs(b).backgroundColor === brassRgb);
    for (const v of ['note', 'range', 'scale', 'explore', 'quiz', 'tools', 'learn']) {
      setView(v); await tick();
      const f = filled(); r.push(ok(f.length <= 1, v + ': at most one brass-filled button (' + f.map(b => b.id || b.textContent.trim()).join(', ') + ')'));
      const outlined = [...document.querySelectorAll('main .btn:not(.primary)')].filter(b => b.offsetParent && cs(b).borderTopColor !== 'rgba(0, 0, 0, 0)' && cs(b).borderTopColor !== cs(b).backgroundColor);
      r.push(ok(!outlined.length, v + ': non-primary .btn have no outline (' + outlined.slice(0, 3).map(b => b.id || b.textContent.trim()).join(', ') + ')'));
      const vt = document.querySelector(VIEWS[v].sec + ' .view-title');
      if (vt && vt.offsetParent) r.push(ok(cs(vt).fontSize === '32px' && cs(vt).textTransform === 'none', v + ': view title 32px sentence case'));
      const sh = [...document.querySelectorAll(VIEWS[v].sec + ' .sec-h h3, ' + VIEWS[v].sec + ' .panel-h h3')].find(h => h.offsetParent && !h.classList.contains('sr-only'));
      if (sh) r.push(ok(cs(sh).fontSize === '22px' && cs(sh).textTransform === 'none', v + ': section heading 22px sentence case'));
    }
    setView('tools'); await tick();
    const panels = [...document.querySelectorAll('#tools .panel')].filter(p => p.offsetParent);
    r.push(ok(panels.length && panels.every(p => cs(p).borderTopWidth === '0px' || p.previousElementSibling), 'Tools panels have no card box'));
    r.push(ok(panels.every(p => cs(p).backgroundColor === 'rgba(0, 0, 0, 0)'), 'Tools panels have no fill'));
    setView('learn'); await tick();
    r.push(ok([...document.querySelectorAll('#learn .panel')].filter(p => p.offsetParent).every(p => cs(p).backgroundColor === 'rgba(0, 0, 0, 0)'), 'Learn panels have no fill'));
    setView('scale'); await tick();
    const scc = document.querySelector('.sc-controls'); r.push(ok(scc && cs(scc).backgroundColor === 'rgba(0, 0, 0, 0)' && cs(scc).borderBottomWidth === '1px', 'Scales settings: no box, hairline below'));
    const icoBtns = [...document.querySelectorAll('main [aria-label="Print"], main [aria-label="Copy link"], main [aria-label="Print chart"], main [aria-label="Print checklist"]')].filter(b => b.offsetParent);
    r.push(ok(icoBtns.length >= 2, 'Print and Copy link buttons found on Scales (' + icoBtns.length + ')'));
    r.push(ok(icoBtns.every(b => { const q = b.getBoundingClientRect(); return q.width >= 44 && q.height >= 44 && !b.textContent.trim() && b.querySelector('svg') && b.title === b.getAttribute('aria-label'); }), 'they are 44px icon-only with matching title'));
    const scn = document.querySelector('#sc-grid .ov-n'); r.push(ok(scn && cs(scn).fontSize === '28px', 'Scales card note names 28px'));
    setView('range'); await tick();
    const rn = document.querySelector('#ov-grid .ov-n'); r.push(ok(rn && cs(rn).fontSize === '28px', 'Range card note names 28px'));
    return r;
  };
  window.checkPiano = () => ['NAV:#flute-note|{"ins":"flute"}|checkPiano2'];
  window.checkPiano2 = async () => {
    const r = [], cs = el => getComputedStyle(el);
    for (const theme of ['light', 'dark']) {
      document.documentElement.dataset.theme = theme; window.scrollTo(0, 0); await frames(3); await new Promise(res => setTimeout(res, 300));
      const w = document.querySelector('#strip .nk:not(.blk):not(.is-on)'), k = document.querySelector('#strip .nk.blk:not(.is-on)');
      r.push(ok(Math.round(w.getBoundingClientRect().height) === 100, theme + ': white key 100px (' + w.getBoundingClientRect().height + ')'));
      r.push(ok(Math.round(k.getBoundingClientRect().height) === 62, theme + ': black key 62px'));
      r.push(ok(cs(k).backgroundColor === 'rgb(22, 32, 47)', theme + ': black key #16202F (' + cs(k).backgroundColor + ')'));
      r.push(ok(cs(w).backgroundColor === 'rgb(248, 249, 251)', theme + ': white key stays light (' + cs(w).backgroundColor + ')'));
      const prev = k.previousElementSibling.getBoundingClientRect(), kb = k.getBoundingClientRect();
      r.push(ok(kb.left < prev.right, theme + ': black key overlaps the white key before it'));
      r.push(ok(cs(w).borderTopLeftRadius === '0px' && parseFloat(cs(w).borderBottomLeftRadius) > 0, theme + ': flat top, rounded bottom'));
      const on = document.querySelector('#strip .nk.is-on'); r.push(ok(on && cs(on).backgroundColor === 'rgb(154, 106, 18)', theme + ': selected key gold #9A6A12'));
      window.scrollTo(0, 1500); await frames(3);
      r.push(ok(Math.round(document.querySelector('#strip').getBoundingClientRect().height) === 26, theme + ': compact strip still 26px'));
    }
    window.scrollTo(0, 0); return r;
  };
  // Overview Home (spec B1, mockup C)
  window.checkHomeOverview = async () => {
    const cs = el => getComputedStyle(el), home = document.querySelector('#home');
    const hero = home.querySelector('.hm-hero'), img = hero && hero.querySelector('img');
    const r = [ok(vis('#home'), 'first visit shows Home'),
      ok(hero && cs(hero).backgroundColor === 'rgb(31, 78, 140)', 'hero is blueprint blue #1F4E8C'),
      ok(img && img.getAttribute('alt') === '' && cs(img).opacity === '0.5', 'patent drawing: alt="" and opacity .5'),
      ok(hero && hero.querySelector('h2') && hero.querySelector('h2').textContent.trim() === 'Welcome to Band Atlas', 'h2 "Welcome to Band Atlas"')];
    const pick = [...home.querySelectorAll('button')].find(b => b.textContent.trim() === 'Pick your instrument');
    if (pick) { pick.click(); await tick(); }
    r.push(ok(pick && document.activeElement === document.getElementById('inst-sel'), '"Pick your instrument" focuses #inst-sel'));
    const card = home.querySelector('.hm-inst');
    r.push(ok(card && card.innerText.includes(S.ins.name), 'Your instrument card shows ' + S.ins.name));
    const open = card && card.querySelector('button');
    const full = S.ins.name.replace(/\s*\(.*\)\s*$/, '');
    r.push(ok(open && open.textContent.trim() === 'Open ' + full + ' page', 'card button "Open ' + full + ' page" (' + (open && open.textContent.trim()) + ')'));
    const bands = [...home.querySelectorAll('.hm-band')].map(b => [b.querySelector('h3').textContent.trim(), [...b.querySelectorAll('.home-card .hc-t')].map(t => t.textContent)]);
    r.push(ok(JSON.stringify(bands) === JSON.stringify([['Play', ['Note','Range chart','Explore']], ['Practice', ['Scales','Tools']], ['Learn', ['Quiz','Learn','Percussion']]]), 'bands Play / Practice / Learn hold the right cards: ' + JSON.stringify(bands)));
    const cards = [...home.querySelectorAll('.home-card')];
    r.push(ok(cards.length === 8 && cards.every(c => c.querySelector('.hc-t').textContent && c.querySelector('.hc-d') && c.querySelector('.hc-d').textContent && c.querySelector('svg')), 'every card has icon, title and description'));
    const ico = t => { const c = cards.find(x => x.querySelector('.hc-t').textContent === t); return c ? c.querySelector('svg').innerHTML : ''; };
    r.push(ok(ico('Range chart') && ico('Range chart') !== ico('Scales'), 'Range chart and Scales icons differ'));
    const primaries = [...home.querySelectorAll('.btn.primary')].filter(b => b.offsetParent);
    r.push(ok(primaries.length === 1 && primaries[0] === open, 'one brass primary: the Open page button'));
    r.push(ok(document.querySelector('footer').innerText.includes('U.S. Patent 901,913'), 'footer credits U.S. Patent 901,913'));
    if (innerWidth < 720) {
      r.push(ok(document.documentElement.scrollWidth <= 390, 'phone: nothing wider than 390 (' + document.documentElement.scrollWidth + ')'));
      r.push(ok(img && img.getBoundingClientRect().bottom <= hero.querySelector('h2').getBoundingClientRect().top + 0.5, 'phone: drawing sits above the words'));
    }
    if (innerWidth >= 720 && img) {
      // drawn image area (object-fit: contain, right-aligned) must start right of every line of hero text
      const b = img.getBoundingClientRect(), drawnLeft = b.right - Math.min(b.width, b.height * img.naturalWidth / img.naturalHeight);
      const textRight = Math.max(...[...hero.querySelectorAll('.hm-words h2, .hm-words p, .hm-words button')].map(el => { const rg = document.createRange(); rg.selectNodeContents(el); return Math.max(...[...rg.getClientRects()].map(q => q.right)); }));
      r.push(ok(drawnLeft >= textRight + 8, 'drawing starts right of the hero words (drawing ' + Math.round(drawnLeft) + ', words ' + Math.round(textRight) + ')'));
    }
    if (img) { img.src = 'missing-file.webp'; await new Promise(res => setTimeout(res, 300)); }
    r.push(ok(img && img.naturalWidth === 0 && (img.hidden || cs(img).display === 'none' || cs(img).visibility === 'hidden'), 'missing drawing is hidden, no broken image'));
    r.push(ok(localStorage.getItem('bfa') === null, 'first visit still writes nothing'));
    return r;
  };
  // Instrument page (spec B2)
  window.checkAbout = () => ['NAV:#trumpet-about|{"ins":"trumpet"}|checkAbout2'];
  const aboutRows = () => Object.fromEntries([...document.querySelectorAll('#about .ab-facts > div')].map(d => [d.querySelector('dt').textContent.trim(), d.querySelector('dd').textContent.trim()]));
  const aboutCheck = (id, label) => {
    const i = infoFor(id), rows = aboutRows(), ab = document.querySelector('#about') || document.createElement('div');
    return [ok(vis('#about') && !vis('#home') && !vis('#note'), label + ': #about visible alone'),
      ok(ab.querySelector('h2') && ab.querySelector('h2').textContent.trim() === S.ins.name, label + ': h2 is ' + S.ins.name),
      ok(JSON.stringify(Object.keys(rows)) === JSON.stringify(['Family','Pitch','Written range','Clef','Made of','Section role']), label + ': fact rows ' + JSON.stringify(Object.keys(rows))),
      ok(rows['Made of'] === i.made && rows['Section role'] === i.role, label + ': Made of / Section role from infoFor'),
      ok(ab.querySelector('.ab-history p') && ab.querySelector('.ab-history p').textContent === i.history, label + ': history text'),
      ok(ab.querySelectorAll('.ab-care li').length === i.care.length, label + ': ' + i.care.length + ' care tips'),
      ok(ab.querySelector('.ab-dg svg') && ab.querySelector('.ab-dg svg').getBoundingClientRect().width > 0, label + ': diagram visible'),
      ok(ab.innerText.includes('Shown: ' + nm(S.note)), label + ': caption "Shown: ' + nm(S.note) + '"'),
      ok(!vis('.strip-wrap'), label + ': piano strip hidden')];
  };
  window.checkAbout2 = async () => {
    const r = [ok(S.ins.id === 'trumpet' && S.view === 'about', 'deep link #trumpet-about opens the trumpet page'), ...aboutCheck('trumpet', 'trumpet')];
    const ab = document.querySelector('#about') || document.createElement('div'), cols = new Set([...ab.querySelectorAll('.ab-grid > *')].map(e => Math.round(e.getBoundingClientRect().left)));
    if (innerWidth < 720) r.push(ok(cols.size === 1, 'phone: one column'), ok(document.documentElement.scrollWidth <= 390, 'phone: nothing wider than 390 (' + document.documentElement.scrollWidth + ')'));
    else r.push(ok(cols.size === 2, 'desktop: two columns (' + cols.size + ')'));
    const ch = [...ab.querySelectorAll('button')].find(b => b.textContent.trim() === 'Change instrument');
    if (ch) { ch.click(); await tick(); }
    r.push(ok(ch && document.activeElement === document.getElementById('inst-sel'), '"Change instrument" focuses #inst-sel'));
    selectInst('flute'); await tick();
    r.push(ok(S.view === 'about' && location.hash === '#flute-about', 'switching to flute stays on the page, hash #flute-about (' + location.hash + ')'), ...aboutCheck('flute', 'flute'));
    r.push('NAV:#flute-about|{"ins":"flute"}|checkAbout3');
    return r;
  };
  window.checkAbout3 = async () => {
    const r = [ok(S.view === 'about' && S.ins.id === 'flute', 'refresh keeps #flute-about')];
    goHome(); await tick();
    document.getElementById('home-about').click(); await tick();
    r.push(ok(vis('#about') && location.hash === '#flute-about', 'Home "Open Fl page" opens #flute-about'));
    r.push(ok(document.activeElement && document.activeElement.closest('#about'), 'focus moves into the page'));
    history.back(); await new Promise(res => setTimeout(res, 300));
    r.push(ok(vis('#home') && !location.hash, 'Back returns to Home (' + location.hash + ')'));
    return r;
  };
  // Saved instrument info (Firestore info_<id>) over the drafts
  window.checkInfoOverride = () => ['NAV:#flute-about|{"ins":"flute"}|checkInfoOverride2'];
  window.checkInfoOverride2 = async () => {
    const made = infoFor('flute').made, trumpetHist = infoFor('trumpet').history;
    ovrApply({info_flute: JSON.stringify({history:'<b>x</b> & y', care:[]})}); await tick();
    const ab = document.querySelector('#about'), h = ab.querySelector('.ab-history p');
    const r = [ok(h && h.textContent === '<b>x</b> & y', 'saved history shows as literal text'),
      ok(!ab.querySelector('.ab-history b'), 'no <b> element from saved text'),
      ok(!ab.querySelector('.ab-care'), 'empty care list hides Care tips'),
      ok([...ab.querySelectorAll('.ab-facts dd')].some(d => d.textContent === made), 'Made of keeps the draft'),
      ok(infoFor('trumpet').history === trumpetHist, 'trumpet unaffected')];
    ovrApply({info_flute: JSON.stringify({history:'', care:['One','Two']})}); await tick();
    r.push(ok(!document.querySelector('#about .ab-history') && document.querySelectorAll('#about .ab-care li').length === 2, 'empty history hidden, 2 saved tips shown'));
    ovrApply({info_flute: 'not json'}); await tick();
    r.push(ok(vis('#about') && infoFor('flute').made === made, 'bad saved JSON is ignored'));
    ovrApply({}); await tick();
    r.push(ok(document.querySelector('#about .ab-history p').textContent === infoFor('flute').history && infoFor('flute').history.length > 20, 'ovrApply({}) restores the draft'));
    goHome(); await tick(); ovrApply({info_flute: JSON.stringify({made:'Glass'})}); await tick();
    r.push(ok(vis('#home'), 'Home still shows after an info change')); ovrApply({});
    return r;
  };
  // Teacher editor "Home info" tab (signed out)
  window.checkEditorInfo = () => ['NAV:#editor|{"ins":"trumpet"}|checkEditorInfo2'];
  window.checkEditorInfo2 = async () => {
    await tick();
    const ed = document.querySelector('#editor'), tab = ed && [...ed.querySelectorAll('button')].find(b => b.textContent.trim() === 'Home info');
    const r = [ok(ed && !ed.hidden, '#editor opens'), ok(!!tab, '"Home info" tab button')];
    if (tab) { tab.click(); await tick(); }
    const i = infoFor('trumpet'), val = id => { const el = document.getElementById(id); return el ? el.value : null; };
    r.push(ok(val('ed-info-made') === i.made && val('ed-info-role') === i.role, 'Made of and Section role prefilled'));
    r.push(ok(val('ed-info-history') === i.history, 'History prefilled'));
    r.push(ok(val('ed-info-care') === i.care.join('\n'), 'Care tips prefilled, one per line'));
    ovrApply({info_trumpet: JSON.stringify({history:'Saved by teacher'})}); await tick();
    r.push(ok(val('ed-info-history') === 'Saved by teacher', 'saved info arriving later refreshes untouched fields'));
    const h0 = document.getElementById('ed-info-history'); if (h0) { h0.value = 'Typing'; h0.dispatchEvent(new Event('input', {bubbles:true})); }
    ovrApply({info_trumpet: JSON.stringify({history:'Second save'})}); await tick();
    r.push(ok(val('ed-info-history') === 'Typing', 'saved info arriving later never overwrites unsaved typing'));
    ovrApply({}); await tick(); const dc = document.getElementById('ed-info-discard'); if (dc) { dc.click(); await tick(); }
    const sel = document.getElementById('ed-info-inst');
    r.push(ok(sel && sel.options.length === INSTRUMENTS.length && sel.value === 'trumpet', 'instrument select lists all ' + INSTRUMENTS.length + ' (' + (sel && sel.options.length) + ')'));
    const save = document.getElementById('ed-info-save'), rest = document.getElementById('ed-info-restore');
    r.push(ok(save && save.disabled && save.textContent.trim() === 'Sign in to save', 'Save disabled with "Sign in to save"'));
    r.push(ok(rest && rest.disabled, 'Restore disabled when signed out'));
    if (sel) { sel.value = 'flute'; sel.dispatchEvent(new Event('change', {bubbles:true})); await tick(); }
    r.push(ok(val('ed-info-history') === infoFor('flute').history, 'switching to Flute loads flute info'));
    const hist = document.getElementById('ed-info-history');
    if (hist) { hist.value = 'Draft change'; hist.dispatchEvent(new Event('input', {bubbles:true})); }
    const fing = [...ed.querySelectorAll('button')].find(b => b.textContent.trim() === 'Fingerings');
    if (fing) { fing.click(); await tick(); } const back = [...ed.querySelectorAll('button')].find(b => b.textContent.trim() === 'Home info'); if (back) { back.click(); await tick(); }
    r.push(ok(fing && val('ed-info-history') === 'Draft change', 'unsaved text survives switching tabs'));
    return r;
  };
  // Polish pass (Nov 29 deferred minors)
  window.checkPolish = () => ['NAV:#trumpet-about|{"ins":"trumpet"}|checkPolish2'];
  window.checkPolish2 = async () => {
    const r = [];
    // instrument page: no big empty gap between the name row and the drawn diagram (any brass layout)
    for (const id of ['trumpet','euphonium','tuba','trombone','horn']) {
      selectInst(id); await tick();
      const top = document.querySelector('#about .ab-top').getBoundingClientRect().bottom;
      const parts = [...document.querySelectorAll('#about .ab-dg svg *')].map(e => e.getBoundingClientRect()).filter(q => q.width && q.height);
      const gap = Math.round(Math.min(...parts.map(q => q.top)) - top);
      r.push(ok(gap <= 48, id + ': gap above diagram ' + gap + 'px (<= 48)'));
    }
    selectInst('trumpet'); await tick();
    // a background info refresh keeps keyboard focus where it was
    document.getElementById('ab-change').focus();
    ovrApply({info_trumpet: JSON.stringify({history:'Refreshed'})}); await tick();
    r.push(ok(document.activeElement && document.activeElement.id === 'ab-change', 'instrument page: focus stays on Change instrument after refresh'));
    goHome(); await tick();
    const card = () => document.querySelector('#home .home-card[data-go="scale"]');
    card().focus(); ovrApply({}); await tick();
    r.push(ok(document.activeElement === card(), 'Home: focus stays on the Scales card after refresh'));
    // Home cards keep room for their descriptions at tablet widths
    if (innerWidth >= 720) {
      const w = Math.min(...[...document.querySelectorAll('#home .hc-d')].map(d => d.getBoundingClientRect().width));
      r.push(ok(w >= 150, 'card descriptions at least 150px wide (' + Math.round(w) + ')'));
    }
    r.push('NAV:#trumpet-scales|{"ins":"trumpet"}|checkPolish3');
    return r;
  };
  window.checkPolish3 = async () => {
    const r = [];
    // Scales sub-line: practice shows the octave chip as an element; never raw markup
    const sub = document.getElementById('sc-sub');
    r.push(ok(!sub.textContent.includes('<span'), 'Scales sub-line never shows raw markup'));
    // Stop state of Play scale uses the stop icon
    const play = document.getElementById('sc-play'); play.click(); await tick();
    r.push(ok(play.querySelector('svg') && /Stop/.test(play.textContent) && !play.textContent.includes('■'), 'Play scale Stop state has an icon (' + play.textContent.trim() + ')'));
    play.click(); await tick();
    // compact strip: black keys have no light top border
    scrollTo(0, 600); await new Promise(res => setTimeout(res, 400));
    const blk = document.querySelector('.pin-bar .nk.blk');
    r.push(ok(document.body.classList.contains('is-compact') && blk && getComputedStyle(blk).borderTopColor === 'rgb(22, 32, 47)', 'compact black key top border is #16202F (' + (blk && getComputedStyle(blk).borderTopColor) + ')'));
    scrollTo(0, 0); await new Promise(res => setTimeout(res, 300));
    r.push('NAV:#flute-explore|{"ins":"flute"}|checkPolish4');
    return r;
  };
  window.checkPolish4 = async () => {
    // help popover survives Explore re-rendering underneath it
    XP.keys = {}; renderExplore(); await tick();
    const b0 = document.querySelector('#explore .help-btn');
    if (!b0) return [ok(false, 'Explore has a help button')];
    const label = b0.getAttribute('aria-label');
    b0.click(); await tick(); renderExplore(); await tick();
    (document.activeElement || document.body).dispatchEvent(new KeyboardEvent('keydown', {key: 'Escape', bubbles: true})); await tick();
    const a = document.activeElement, pop = document.getElementById('help-pop');
    return [ok(a && a.classList.contains('help-btn') && a.getAttribute('aria-label') === label && a.isConnected, 'Esc after a re-render returns focus to the new "' + label + '" button (' + (a && (a.id || a.tagName)) + ')'),
      ok(!pop || pop.hidden, 'popover closed')];
  };
  window.checkReviewFixes = () => ['NAV:#trumpet-note|{"ins":"trumpet"}|checkReviewFixes2'];
  window.checkReviewFixes2 = async () => {
    const r = [];
    // 1. the "i" button keeps its icon after toggling
    setView('tools'); await tick();
    const info = document.getElementById('ih-info'); info.click(); await tick(); info.click(); await tick();
    r.push(ok(info.querySelector('.ih-info-i') && info.querySelector('.ih-info-t'), '#ih-info keeps its icon and label after toggling'));
    // 2. lowest piano key fully reachable on trumpet (range starts on a black key)
    setView('note'); window.scrollTo(0, 0); await frames(3); await new Promise(res => setTimeout(res, 300));
    const st = document.getElementById('strip'); st.scrollLeft = 0; await tick();
    const k0 = st.querySelector('.nk').getBoundingClientRect(), sr = st.getBoundingClientRect();
    r.push(ok(k0.left >= sr.left - 0.5, 'first piano key not cut off (key ' + k0.left + ', strip ' + sr.left + ')'));
    st.scrollLeft = st.scrollWidth; await tick();
    const kn = [...st.querySelectorAll('.nk')].pop().getBoundingClientRect();
    r.push(ok(kn.right <= sr.right + 0.5, 'last piano key not cut off'));
    // 3 + 4. popover sits right after its button, is linked to it, and closes on scroll
    setView('tools'); window.scrollTo(0, 0); await tick();
    const b = [...document.querySelectorAll('#tools .help-btn')].find(x => x.offsetParent);
    b.click(); await tick();
    const pop = document.getElementById('help-pop');
    r.push(ok(b.nextElementSibling === pop, 'popover is inserted right after its button'));
    r.push(ok(b.getAttribute('aria-controls') === 'help-pop', 'button has aria-controls="help-pop"'));
    window.scrollTo(0, 120); await frames(3);
    r.push(ok(pop.hidden && b.getAttribute('aria-expanded') === 'false', 'scrolling closes the popover'));
    window.scrollTo(0, 0);
    return r;
  };
  window.checkTapWording = async () => {
    const want = innerWidth < 720 ? 'Tap' : 'Click';
    const r = [ok(tapWord() === want, 'tapWord() = ' + want)];
    setView('explore'); await tick();
    const t = txt('#explore');
    r.push(ok(!new RegExp('\\b' + (want === 'Tap' ? 'Click' : 'Tap') + '\\b', 'i').test(t), 'Explore uses only "' + want + '"'));
    return r;
  };
  // Every key on the Explore diagram is at least 24x24 CSS px to tap (WCAG 2.5.8).
  // Woodwind keys in Explore: (1) a tap anywhere on a key's visible shape reaches that key (not a neighbour's
  // tap circle); (2) WCAG 2.5.8: the tap area (key + its tap circle) is 24x24 px, or nothing else is within 12 px.
  window.checkHitAreas = async () => {
    const r = [];
    for (const id of ['clarinet', 'altosax', 'barisax', 'flute', 'altoflute', 'piccolo', 'oboe', 'englishhorn', 'bassoon', 'contrabassoon']) {
      selectInst(id); setView('explore'); await new Promise(res => setTimeout(res, 30));
      const svg = document.querySelector('#explore .xp-dg svg');
      const gs = [...svg.querySelectorAll('[data-k]')];
      const wrong = new Set();
      for (const g of gs) {
        g.scrollIntoView({ block: 'center' });
        for (const sh of g.querySelectorAll('.kshape')) {
          const b = sh.getBoundingClientRect(), m = sh.getScreenCTM().inverse();
          for (let i = 1; i < 6; i++) for (let j = 1; j < 6; j++) {
            const x = b.left + b.width * i / 6, y = b.top + b.height * j / 6;
            const pt = new DOMPoint(x, y).matrixTransform(m);
            if (!sh.isPointInFill(pt)) continue;
            const got = keyAt(document.elementFromPoint(x, y), '#xp-dg');
            if (got !== g.dataset.k) wrong.add(g.dataset.k + '>' + got);
          }
        }
      }
      r.push(ok(wrong.size === 0, id + ': taps on each key reach that key' + (wrong.size ? ' (' + [...wrong].join(' ') + ')' : '')));
      const shapes = gs.map(g => [...g.querySelectorAll('.kshape')].map(e => e.getBoundingClientRect()));
      const small = gs.filter((g, i) => {
        const a = g.getBoundingClientRect(), c = svg.querySelector('[data-hk="' + g.dataset.k + '"]'), h = c ? c.getBoundingClientRect() : a;
        const L = Math.min(a.left, h.left), R = Math.max(a.right, h.right), T = Math.min(a.top, h.top), B = Math.max(a.bottom, h.bottom);
        if (R - L >= 24 && B - T >= 24) return false;
        const cx = (a.left + a.right) / 2, cy = (a.top + a.bottom) / 2;
        return shapes.some((sh, j) => j !== i && sh.some(o => Math.hypot(Math.max(o.left - cx, 0, cx - o.right), Math.max(o.top - cy, 0, cy - o.bottom)) < 12));
      }).map(g => g.dataset.k);
      r.push(ok(small.length === 0, id + ': every key >= 24px' + (small.length ? ' (small: ' + small.join(' ') + ')' : '')));
    }
    return r;
  };
})();
