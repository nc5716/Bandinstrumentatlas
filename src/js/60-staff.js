/* ===== Staff ===== */
function svgStaff(m, clef){
  const sp = 8, bottom = 70, nameP = PCN[m%12], letter = nameP[0], acc = nameP[1]||'';
  const d = 'CDEFGAB'.indexOf(letter) + 7*oct(m);
  const bd = clef==='treble' ? 30 : 18, y = dd => bottom - (dd-bd)*sp/2, ny = y(d);
  const vTop = Math.min(14, ny - 14), vBot = Math.max(96, ny + 14);
  let s = `<svg class="staff" viewBox="0 ${vTop} 150 ${vBot - vTop}" role="img" aria-label="${esc(nameP+oct(m)+' on the '+clef+' clef staff')}">`;
  for(let i=0;i<5;i++) s += `<line class="sl" x1="4" x2="146" y1="${bottom-i*sp}" y2="${bottom-i*sp}"/>`;
  const sc = sp/159;
  if(clef==='treble') s += `<path class="glyph" d="${GLYPH.treble}" transform="translate(6 ${y(32)+0.85*sp}) scale(${sc} ${-sc})"/>`;
  else s += `<path class="glyph" d="${GLYPH.bass}" transform="translate(6 ${y(24)+3.5*sp}) scale(${sc} ${-sc})"/>`;
  for(let l=bd-2; l>=d; l-=2) s += `<line class="sl" x1="80" x2="104" y1="${y(l)}" y2="${y(l)}"/>`;
  for(let l=bd+10; l<=d; l+=2) s += `<line class="sl" x1="80" x2="104" y1="${y(l)}" y2="${y(l)}"/>`;
  if(acc){ const a = acc==='♯'?'sharp':'flat', s2 = sc*.5, off = acc==='♯'?175:290; s += `<path class="glyph" d="${GLYPH[a]}" transform="translate(64 ${ny+off*s2}) scale(${s2} ${-s2})"/>`; }
  s += `<ellipse class="head" cx="92" cy="${ny}" rx="6.4" ry="4.4"/><ellipse class="head-in" cx="92" cy="${ny}" rx="3.3" ry="2.1" transform="rotate(-35 92 ${ny})"/>`;
  return s + `</svg>`;
}

