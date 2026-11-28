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
  window.checkLinks = () => ['NAV:#clarinet-scales||checkLinks2'];
  window.checkLinks2 = () => [ok(vis('#scales'), '#clarinet-scales opens Scales'), 'NAV:#percussion-rhythms||checkLinks3'];
  window.checkLinks3 = () => [ok(vis('#perc'), '#percussion-rhythms opens Percussion')];
})();
