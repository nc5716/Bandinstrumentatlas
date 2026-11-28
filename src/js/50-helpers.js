/* ===== Helpers ===== */
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let CLIP = 0;
const store = {
  get(){ try{ return JSON.parse(localStorage.getItem('bfa')||'{}'); }catch(e){ return {}; } },
  set(v){ try{ localStorage.setItem('bfa', JSON.stringify(Object.assign(store.get(), v))); }catch(e){} }
};
const S = { ins:null, note:null, labels:true, anim:true, acc:'mixed', view:'note' };

