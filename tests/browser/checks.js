// Browser checks. Each check returns an array of 'PASS ...' / 'FAIL ...' lines.
// A check may end its array with 'NAV:<hash>|<bfa json>|<nextCheckName>' to have the
// runner clear storage, set bfa, load that hash fresh, and run nextCheckName.
(function () {
  const ok = (cond, msg) => (cond ? 'PASS ' : 'FAIL ') + msg;
  const vis = sel => { const el = document.querySelector(sel); return !!el && !el.hidden && el.offsetParent !== null; };
  window.__ok = ok; window.__vis = vis;
  window.checkSmoke = () => [ok(vis('#note') || vis('#scales') || vis('#perc'), 'a main section is visible')];
  window.checkLinks = () => ['NAV:#clarinet-scales||checkLinks2'];
  window.checkLinks2 = () => [ok(vis('#scales'), '#clarinet-scales opens Scales'), 'NAV:#percussion-rhythms||checkLinks3'];
  window.checkLinks3 = () => [ok(vis('#perc'), '#percussion-rhythms opens Percussion')];
})();
