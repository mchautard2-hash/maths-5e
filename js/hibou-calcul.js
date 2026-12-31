// ===== Calcul exact du hibou (5e) : relatifs, puissances, fractions, pourcentages, durées, angles =====
// Tout est calculé en fractions exactes. repondre(t) renvoie { h: réponse HTML, notion, n } ou null si la demande n'est pas reconnue.
const HibouCalcul = (() => {
  const pg = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
  const Rn = (n, d = 1) => { if (d < 0) { n = -n; d = -d; } const g = pg(n, d); if (Math.abs(n) > 1e13 || d > 1e13) throw new Error('grand'); return { n: n / g, d: d / g }; };
  const lire = s => { const neg = /^-/.test(s), [e, f = ''] = s.replace('-', '').split('.'); return Rn((neg ? -1 : 1) * +(e + f), 10 ** f.length); };
  const val = v => v.n / v.d, egal = (a, b) => a.n * b.d === b.n * a.d, fini = d => { while (d % 2 === 0) d /= 2; while (d % 5 === 0) d /= 5; return d === 1; };
  const F = x => U.fr(U.r(x)), sg = n => n < 0 ? '−' : '';
  const fra = (n, d) => (n < 0 ? '− ' : '') + U.frac(Math.abs(n), d);
  const dec = v => fini(v.d) ? F(val(v)) : null;
  const aff = (v, fm) => v.d === 1 ? F(v.n) : (!fm && fini(v.d)) ? F(val(v)) : fra(v.n, v.d);
  const OPS = { '+': (a, b) => Rn(a.n * b.d + b.n * a.d, a.d * b.d), '-': (a, b) => Rn(a.n * b.d - b.n * a.d, a.d * b.d), '*': (a, b) => Rn(a.n * b.n, a.d * b.d), '÷': (a, b) => { if (!b.n) throw new Error('zero'); return Rn(a.n * b.d, a.d * b.n); } };
  const SY = { '+': '+', '-': '−', '*': '×', '÷': '÷' };

  // écriture de l'élève → écriture de calcul
  const norm = t => String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’`]/g, "'").replace(/[−–—]/g, '-').replace(/[\u202f\u00a0]/g, ' ')
    .replace(/(\d) (?=\d{3}(?!\d))/g, '$1').replace(/(\d),(?=\d)/g, '$1.')
    .replace(/\s*au carre\b/g, '²').replace(/\s*au cube\b/g, '³').replace(/(\d)\s*(?:a la )?puissance (?:de )?2(?!\d)/g, '$1²').replace(/(\d)\s*(?:a la )?puissance (?:de )?3(?!\d)/g, '$1³').replace(/\s*(?:\^|\*\*)\s*2(?!\d)/g, '²').replace(/\s*(?:\^|\*\*)\s*3(?!\d)/g, '³')
    .replace(/([\d²³)\]])\s*(?:x|×|·|\*|fois|multiplie par)\s*(?=[-\d([])/g, '$1*').replace(/([\d²³)\]])\s*(?:÷|:|divise par)\s*(?=[-\d([])/g, '$1÷')
    .replace(/([\d²³)\]])\s*plus\s*(?=[-\d([])/g, '$1+').replace(/([\d²³)\]])\s*moins\s*(?=[\d([])/g, '$1-').replace(/\bmoins\s+(?=\d)/g, '-').replace(/\[/g, '(').replace(/\]/g, ')').replace(/(\d)\s*(?=[²³])/g, '$1').replace(/([+*÷(]|^|\s)-\s+(?=\d)/g, '$1-');

  // ---------- expressions, étape par étape
  function jetons(s) {
    s = s.replace(/\s+/g, ''); const T = []; let i = 0;
    while (i < s.length) {
      const c = s[i], p = T[T.length - 1], debut = !p || p.o || p.p === '(';
      let m = s.slice(i).match(debut ? /^-?\d+(?:\.\d+)?/ : /^\d+(?:\.\d+)?/);
      if (m) { if (p && !debut) return null; T.push({ v: lire(m[0]), lit: 1 }); i += m[0].length; continue; }
      if (c === '(') { if (p && !debut) return null; T.push({ p: '(' }); i++; continue; }
      if (c === ')') { if (debut) return null; T.push({ p: ')' }); i++; continue; }
      if (c === '²' || c === '³') { if (debut) return null; T.push({ e: c === '²' ? 2 : 3 }); i++; continue; }
      if (c === '/') { // fraction écrite avec deux entiers, sinon division
        const q = s.slice(i + 1).match(/^\d+(?![\d.²³])/);
        if (p && p.lit && p.v.d === 1 && !p.fr && q && +q[0]) { p.fr = [p.v.n, +q[0]]; p.v = Rn(p.v.n, +q[0]); i += 1 + q[0].length; continue; }
        if (debut) return null; T.push({ o: '÷' }); i++; continue;
      }
      if ('+-*÷'.includes(c)) { if (debut) return null; T.push({ o: c }); i++; continue; }
      return null;
    }
    let n = 0; for (const t of T) { if (t.p === '(') n++; if (t.p === ')' && --n < 0) return null; }
    const f = T[T.length - 1]; return n || !f || f.o || f.p === '(' ? null : T;
  }
  function ecris(T, fm, a, b) {
    const Cr = {}, P = []; T.forEach((t, i) => { if (t.p === '(') { P.forEach(k => { Cr[k] = 1; }); P.push(i); } else if (t.p === ')') Cr[i] = Cr[P.pop()]; }); // une parenthèse qui en contient une autre s'écrit avec des crochets
    let s = ''; T.forEach((t, i) => {
      if (i === a) s += '<u>';
      if (t.v) { const x = t.fr ? fra(t.fr[0], t.fr[1]) : aff(t.v, fm), pr = T[i - 1], seul = pr && pr.p === '(' && T[i + 1] && T[i + 1].p === ')'; s += t.v.n < 0 && ((pr && pr.o) || (t.par && T[i + 1] && T[i + 1].e)) && !seul ? `(${x})` : x; }
      else if (t.o) s += ` ${SY[t.o]} `; else if (t.p) s += Cr[i] ? (t.p === '(' ? '[' : ']') : t.p; else s += t.e === 2 ? '²' : '³';
      if (i === b) s += '</u>';
    }); return s;
  }
  // pourquoi : phrase courte pour une opération avec un nombre négatif ou des fractions
  function pourquoi(a, o, b, fm) {
    const fr = a.d !== 1 && !(fini(a.d) && !fm) || b.d !== 1 && !(fini(b.d) && !fm);
    if (fr && (o === '+' || o === '-')) { const m = a.d * b.d / pg(a.d, b.d), x = a.n * m / a.d, y = b.n * m / b.d, z = o === '+' ? x + y : x - y, r = Rn(z, m); return `Même dénominateur (${m}) : ${fra(x, m)} ${SY[o]} ${y < 0 ? '(' : ''}${fra(y, m)}${y < 0 ? ')' : ''} = ${fra(z, m)}${r.d !== m ? ` = ${aff(r, 1)}` : ''}.`; }
    if (fr && o === '*') return `On multiplie les numérateurs entre eux et les dénominateurs entre eux : ${fra(a.n * b.n, a.d * b.d)}${Rn(a.n * b.n, a.d * b.d).d !== a.d * b.d ? `, puis on simplifie` : ''}.`;
    if (fr && o === '÷') return `Diviser par ${aff(b, 1)}, c’est multiplier par son inverse, ${fra(b.n < 0 ? -b.d : b.d, Math.abs(b.n))} (règle vue en 4e).`;
    if (o === '*' || o === '÷') return a.n < 0 || b.n < 0 ? (a.n * b.n < 0 ? 'Un seul des deux nombres est négatif : le résultat est négatif (règle des signes, vue en 4e).' : a.n * b.n > 0 ? 'Les deux nombres sont négatifs : le résultat est positif (règle des signes, vue en 4e).' : '') : '';
    if (a.n >= 0 && b.n >= 0) return o === '-' && val(b) > val(a) ? `${aff(b)} est plus grand que ${aff(a)} : le résultat est négatif. L’écart est ${aff(OPS['-'](b, a))}.` : '';
    const y = o === '-' ? Rn(-b.n, b.d) : b, intro = o === '-' && b.n < 0 ? `Soustraire ${aff(b)}, c’est ajouter son opposé, ${aff(y)}. ` : '', A = Rn(Math.abs(a.n), a.d), B = Rn(Math.abs(y.n), y.d);
    if (!a.n || !y.n) return intro;
    if ((a.n < 0) === (y.n < 0)) return `${intro}On avance deux fois dans le même sens, du côté ${a.n < 0 ? 'négatif' : 'positif'} : ${aff(A)} + ${aff(B)} = ${aff(OPS['+'](A, B))}${a.n < 0 ? ', et le résultat est négatif' : ''}.`;
    const g = val(A) >= val(B); return `${intro}Les deux nombres sont de signes contraires : on calcule l’écart, ${aff(g ? A : B)} − ${aff(g ? B : A)} = ${aff(OPS['-'](g ? A : B, g ? B : A))}${val(A) === val(B) ? '' : `, et on garde le signe de celui qui est le plus loin de zéro (${aff(g ? a : y)})`}.`;
  }
  function calcul(T, fm) {
    T = T.map(t => ({ ...t })); const L = [], N = []; let g = 0;
    while (T.length > 1 && g++ < 60) {
      let i = 0, j = T.length - 1; const f = T.findIndex(t => t.p === ')'); if (f >= 0) { j = f; i = f; while (T[i].p !== '(') i--; }
      if (f >= 0 && j - i === 2) { T.splice(i, 3, { v: T[i + 1].v, par: 1, fr: T[i + 1].fr }); continue; }
      const a = f >= 0 ? i + 1 : i, b = f >= 0 ? j - 1 : j; let k = -1;
      for (let z = a; z <= b; z++) if (T[z].e) { k = z; break; }
      if (k >= 0) { const x = T[k - 1], n = T[k].e; L.push(ecris(T, fm, k - 1, k)); if (x.v.n < 0 && !x.par) N.push(`Sans parenthèses, l’exposant ne porte que sur ${aff(Rn(-x.v.n, x.v.d))}, pas sur le signe − : c’est l’opposé de ${aff(Rn(-x.v.n, x.v.d))}${n === 2 ? '²' : '³'}.`); const p = Rn(Math.abs(x.v.n) ** n, x.v.d ** n), neg = x.v.n < 0 && (!x.par || n === 3); T.splice(k - 1, 2, { v: neg ? Rn(-p.n, p.d) : p }); continue; }
      for (let z = a; z <= b; z++) if (T[z].o === '*' || T[z].o === '÷') { k = z; break; }
      if (k < 0) for (let z = a; z <= b; z++) if (T[z].o) { k = z; break; }
      const x = T[k - 1].v, y = T[k + 1].v, o = T[k].o; L.push(ecris(T, fm, k - 1, k + 1)); const w = pourquoi(x, o, y, fm); if (w) N.push(w);
      T.splice(k - 1, 3, { v: OPS[o](x, y) });
    }
    return { v: T[0].v, L, N };
  }
  // mots qui peuvent accompagner un calcul sans en changer le sens
  const OUTILS = /^(calcule[rz]?|calcul|combien|font|fait|vaut|valent|ca|c'est|c|est|quoi|quel|quelle|le|la|les|resultat|de|du|egal|egale|egalent|est-ce|que|qu'est-ce|stp|svp|s'il|te|plait|aide|moi|a|pour|faire|je|trouve|j'ai|trouvé|et|juste|vrai|faux|bon|si|on|peut|tu|peux|me|dire|verifie[rz]?|verifier|donne|ce|cette|expression|operation|alors|hibou|bonjour|salut|comment|effectue[rz]?|merci|ou|en|ecris|fraction|fractions|sous|forme|d'une|d'un|corrige)$/;
  function expression(t) {
    const m = t.match(/[-(\d][-\d.()+*÷/²³=\s]*[\d)²³]/g); if (!m) return null; const e = m.sort((a, b) => b.length - a.length)[0].trim();
    const reste = t.replace(e, ' ').replace(/[?!.,;]/g, ' ').trim().split(/\s+/).filter(Boolean); if (reste.some(w => !OUTILS.test(w))) return null;
    return e;
  }
  const spec = e => /[²³/]/.test(e) || /(^|[+*÷(-])\s*-\s*\d/.test(e) || /[-+*÷]\s*\(\s*-/.test(e) || (e.split('=')[0].match(/[+*÷]|[\d)]\s*-/g) || []).length > 1; // calculs que l'ancien module ne savait pas faire
  function faitCalcul(t) {
    const e = expression(t); if (!e || !spec(e)) return null; const S = e.split('='); if (S.length > 2 || S.some(x => !x.trim())) return null;
    const T = S.map(jetons); if (T.some(x => !x)) return null; const fm = /\//.test(e);
    if (T[0].length === 1 && S.length === 1) return T[0][0].fr && T[0][0].fr[0] <= 100 && T[0][0].fr[0] % T[0][0].fr[1] ? fractionSeule(...T[0][0].fr) : null;
    let r; try { r = calcul(T[0], fm); } catch (x) { return x.message === 'zero' ? { h: 'On ne peut pas diviser par 0 : ce calcul n’a pas de résultat.', notion: 'La fraction est un quotient', n: 7 } : null; }
    const res = `<b>${aff(r.v, fm)}</b>${fm && r.v.d > 1 && fini(r.v.d) ? ` (= ${dec(r.v)})` : ''}`, neg = /-/.test(e) && T.flat().some(x => x.v && x.v.n < 0) || r.v.n < 0;
    let h = ''; const fini2 = r.L.length ? `${r.L.map((l, i) => (i ? '= ' : '') + l).join('<br>')}<br>= ${res}` : `${ecris(T[0], fm)} = ${res}`;
    if (S.length === 2) { let q; try { q = calcul(T[1], fm).v; } catch (x) { return null; } h += egal(q, r.v) ? '✅ <b>C’est juste !</b><br>' : `❌ <b>Ce n’est pas égal.</b> Regarde les étapes :<br>`; if (T[1].length > 1 && !egal(q, r.v)) h = `❌ <b>Ce n’est pas égal</b> : à droite, on trouve ${aff(q, fm)}. À gauche :<br>`; }
    h += `<div class="encadre ex">${fini2}</div>`; if (r.L.length > 1) h += `<span class="small">L’opération à faire en premier est soulignée.</span>`;
    if (r.N.length) h += `${r.L.length > 1 ? '<br>' : ''}💡 ${[...new Set(r.N)].slice(0, 3).join('<br>💡 ')}`;
    const pw = /[²³]/.test(e); if (neg && r.N.length && !fm && !/[*÷²³]/.test(e)) h += '<br><span class="small">Les calculs avec des nombres négatifs se travaillent au chapitre 9.</span>';
    return { h, ...(pw ? { notion: 'Priorités avec des puissances', n: 5 } : fm ? { notion: 'La fraction est un quotient', n: 7 } : neg ? { notion: 'Comparer des nombres relatifs', n: 1 } : { notion: 'Quelle opération en premier ?', n: 3 }) };
  }

  // ---------- fractions, décimaux, pourcentages
  function simplifie(n, d) { const g = pg(n, d); return g === 1 ? `${fra(n, d)} est déjà irréductible : aucun nombre, sauf 1, ne divise à la fois ${F(n)} et ${F(d)}.` : `${F(g)} divise à la fois ${F(n)} et ${F(d)} :<br>${fra(n, d)} = ${U.frac(`${F(n)} ÷ ${g}`, `${F(d)} ÷ ${g}`)} = <b>${d / g === 1 ? F(n / g) : fra(n / g, d / g)}</b>${g > 9 ? '<br><span class="small">Tu peux aussi simplifier en plusieurs étapes, par 2, 3, 5…</span>' : ''}`; }
  const enDec = (n, d) => { const v = Rn(n, d); return fini(v.d) ? `${fra(n, d)} = ${F(n)} ÷ ${F(d)} = <b>${dec(v)}</b>` : `${F(n)} ÷ ${F(d)} ne s’arrête pas : ${fra(n, d)} ≈ <b>${F(Math.round(n / d * 100) / 100)}</b> (arrondi au centième). La valeur exacte reste la fraction ${fra(v.n, v.d)}.`; };
  const enPc = (n, d) => { const v = Rn(n * 100, d); return fini(v.d) ? `${fra(n, d)} = ${100 % d === 0 ? U.frac(n * 100 / d, 100) : `${F(n)} ÷ ${F(d)} = ${dec(Rn(n, d))}`} = <b>${dec(v)} %</b>` : `${F(n)} ÷ ${F(d)} ≈ ${F(Math.round(n / d * 1000) / 1000)}, soit environ <b>${F(Math.round(n / d * 1000) / 10)} %</b>`; };
  const fractionSeule = (n, d) => ({ h: `La fraction ${fra(n, d)} :<br>• en écriture décimale : ${enDec(n, d)}<br>• simplifiée : ${simplifie(n, d)}<br>• ${n === d ? 'elle est égale à 1' : n < d ? 'elle est plus petite que 1, car son numérateur est plus petit que son dénominateur' : 'elle est plus grande que 1, car son numérateur est plus grand que son dénominateur'}.`, notion: 'La fraction est un quotient', n: 7 });
  function compFrac([a, b], [c, d]) {
    const s = a * d - c * b, S = s < 0 ? '&lt;' : s > 0 ? '&gt;' : '=', X = `${fra(a, b)} <b>${S}</b> ${fra(c, d)}`; let w;
    if (b === d) w = `Même dénominateur : on compare les numérateurs, ${a} et ${c}.`; else if (a === c) w = `Même numérateur : la plus grande est celle qui a le plus petit dénominateur, car ses parts sont plus grandes.`;
    else if ((a < b && c > d) || (a > b && c < d)) w = `${fra(...(a < b ? [a, b] : [c, d]))} est plus petite que 1 et ${fra(...(a < b ? [c, d] : [a, b]))} est plus grande que 1.`;
    else { const m = b * d / pg(b, d); w = `Même dénominateur, ${m} : ${b === m ? '' : `${fra(a, b)} = `}${fra(a * m / b, m)} et ${d === m ? '' : `${fra(c, d)} = `}${fra(c * m / d, m)}. On compare ${a * m / b} et ${c * m / d}.`; }
    return { h: `${X}<br>💡 ${w}`, notion: 'Comparer des fractions', n: 7 };
  }

  // ---------- durées
  const hm = m => { const h = Math.floor(m / 60), r = U.r(m - 60 * h); return h ? `${F(h)} h${r ? ` ${F(r)} min` : ''}` : `${F(r)} min`; };
  const heure = m => { m = (m % 1440 + 1440) % 1440; return `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}`; };
  function duree(t) {
    const H = /(\d+)\s*h(?:eures?)?\s*(\d{1,2})?(?:\s*(?:min(?:utes?)?|mn))?(?![\w.])/; let m;
    if ((m = t.match(/(?:de|entre)\s*(\d{1,2})\s*h\s*(\d{2})?\s*(?:a|et|jusqu'a)\s*(\d{1,2})\s*h\s*(\d{2})?/))) {
      const a = +m[1] * 60 + +(m[2] || 0); let b = +m[3] * 60 + +(m[4] || 0); const nuit = b < a; if (nuit) b += 1440; const pr = Math.ceil(a / 60) * 60;
      return { h: `De ${heure(a)} à ${heure(b)}${nuit ? ' (le lendemain)' : ''}, il s’écoule <b>${hm(b - a)}</b>.<br>💡 ${pr <= b && pr > a ? `De ${heure(a)} à ${heure(pr)} : ${pr - a} min. Puis de ${heure(pr)} à ${heure(b)} : ${hm(b - pr)}.` : `${b} − ${a} = ${b - a} minutes.`}`, notion: 'Convertir des durées', n: 3 };
    }
    if ((m = t.match(/(\d{1,2})\s*h\s*(\d{2})?\s*([+-])\s*(?:(\d+)\s*h\s*(\d{1,2})?(?:\s*min)?|(\d+)\s*min)/))) {
      const a = +m[1] * 60 + +(m[2] || 0), b = m[6] ? +m[6] : +m[4] * 60 + +(m[5] || 0), r = m[3] === '+' ? a + b : a - b; if (r < 0) return null; const x = (a % 60) + (m[3] === '+' ? b % 60 : -(b % 60));
      return { h: `${hm(a)} ${SY[m[3]]} ${hm(b)} = <b>${hm(r)}</b><br>💡 ${m[3] === '+' && x >= 60 ? `${a % 60} + ${b % 60} = ${x} min, et ${x} min = 1 h ${x - 60} min.` : m[3] === '-' && x < 0 ? `${a % 60} est plus petit que ${b % 60} : j’écris ${hm(a)} = ${Math.floor(a / 60) - 1} h ${a % 60 + 60} min.` : 'On calcule les heures entre elles et les minutes entre elles.'}`, notion: 'Convertir des durées', n: 3 };
    }
    const min = /\ben\s+(min|mn)|combien de min|minutes?\s+(dans|font|fait)|en minute/.test(t), sec = /\ben\s+(s\b|sec)|combien de sec/.test(t), hr = /\ben\s+h(eure)?s?\b|en heures? et|combien d'heure/.test(t);
    if ((m = t.match(/(\d+\.\d+)\s*h(?:eures?)?\b/)) && !sec) { const x = +m[1], e = Math.floor(x), r = U.r((x - e) * 60); return { h: `${F(x)} h = ${F(x)} × 60 min = <b>${F(U.r(x * 60))} min</b>${e ? `, soit ${e} h ${F(r)} min` : ''}.<br>⚠️ ${F(x)} h n’est pas ${e} h ${String(m[1]).split('.')[1]} min : ${F(U.r(x - e))} h = ${F(U.r(x - e))} × 60 = ${F(r)} min.`, notion: 'Convertir des durées', n: 3 }; }
    if ((m = t.match(H)) && min) { const h = +m[1], r = +(m[2] || 0); return { h: `${h} h${r ? ` ${r} min` : ''} = ${h} × 60${r ? ` + ${r}` : ''} = <b>${F(h * 60 + r)} min</b>`, notion: 'Convertir des durées', n: 3 }; }
    if ((m = t.match(H)) && sec) { const h = +m[1], r = +(m[2] || 0), M = h * 60 + r; return { h: `1 h = 3 600 s et 1 min = 60 s :<br>${h} × 3 600${r ? ` + ${r} × 60` : ''} = <b>${F(M * 60)} s</b>`, notion: 'Convertir des durées', n: 3 }; }
    if ((m = t.match(/(\d+)\s*min(?:utes?)?\s*(\d{1,2})?\s*(?:s|sec|secondes?)?\b/)) && sec) { const a = +m[1], r = +(m[2] || 0); return { h: `${a} min${r ? ` ${r} s` : ''} = ${a} × 60${r ? ` + ${r}` : ''} = <b>${F(a * 60 + r)} s</b>`, notion: 'Convertir des durées', n: 3 }; }
    if ((m = t.match(/(\d+)\s*(?:min(?:utes?)?|mn)\b/)) && hr) { const a = +m[1], v = Rn(a, 60); return { h: `${F(a)} = 60 × ${Math.floor(a / 60)} + ${a % 60}, donc ${F(a)} min = <b>${hm(a)}</b>${fini(v.d) ? `<br>En écriture décimale : ${F(a)} ÷ 60 = ${dec(v)}, soit ${dec(v)} h.` : ''}`, notion: 'Convertir des durées', n: 3 }; }
    if ((m = t.match(/(\d+)\s*(?:s|sec|secondes?)\b/)) && min) { const a = +m[1]; return { h: `${F(a)} = 60 × ${Math.floor(a / 60)} + ${a % 60}, donc ${F(a)} s = <b>${Math.floor(a / 60)} min${a % 60 ? ` ${a % 60} s` : ''}</b>`, notion: 'Convertir des durées', n: 3 }; }
    return null;
  }

  // ---------- angles d'un triangle
  function angles(t) {
    if (!/triangle|isocele/.test(t) || !/\bangles?\b|degre|°/.test(t) || /\d\s*cm|\bcotes?\b/.test(t)) return null; const A = (t.replace(/\b[23]\s+(?:autres )?angles?/g, ' ').match(/\d+(?:\.\d+)?/g) || []).map(Number).filter(x => x > 0 && x < 180); const n3 = 'Angles des triangles particuliers', D = x => `${F(U.r(x))}°`;
    if (/equilateral/.test(t) && !A.length) return { h: 'Dans un triangle équilatéral, les trois angles mesurent 180 ÷ 3 = <b>60°</b>.', notion: n3, n: 6 };
    if (/isocele/.test(t) && A.length === 1) {
      const a = A[0], bas = (180 - a) / 2, som = 180 - 2 * a;
      if (/base/.test(t) && !/sommet/.test(t)) return som <= 0 ? { h: `Un angle à la base ne peut pas mesurer ${D(a)} : il y en a deux, et leur somme dépasserait déjà 180°.`, notion: n3, n: 6 } : { h: `Les deux angles à la base sont égaux : ${F(a)}° chacun.<br>2 × ${F(a)} = ${F(2 * a)}<br>180 − ${F(2 * a)} = ${F(som)}<br>L’angle au sommet principal mesure <b>${D(som)}</b>.`, notion: n3, n: 6 };
      if (/sommet/.test(t)) return { h: `Les deux angles à la base sont égaux.<br>180 − ${F(a)} = ${F(180 - a)}<br>${F(180 - a)} ÷ 2 = ${F(bas)}<br>Chaque angle à la base mesure <b>${D(bas)}</b>.`, notion: n3, n: 6 };
      return { h: `Tout dépend de la place de l’angle de ${D(a)} :<br>• si c’est l’angle au <b>sommet principal</b>, les deux autres mesurent (180 − ${F(a)}) ÷ 2 = <b>${D(bas)}</b> ;<br>• ${som > 0 ? `si c’est un angle <b>à la base</b>, l’autre angle à la base mesure aussi ${D(a)}, et le troisième 180 − 2 × ${F(a)} = <b>${D(som)}</b>.` : `ce ne peut pas être un angle à la base : 2 × ${F(a)} dépasse 180.`}`, notion: n3, n: 6 };
    }
    if (/rectangle/.test(t)) { const B = A.filter(x => x !== 90); if (B.length === 1 && B[0] < 90) return { h: `Dans un triangle rectangle, la somme des deux angles aigus est 90°.<br>90 − ${F(B[0])} = ${F(90 - B[0])}<br>L’autre angle aigu mesure <b>${D(90 - B[0])}</b>.`, notion: n3, n: 6 }; }
    if (A.length === 2) { const s = U.r(A[0] + A[1]); return s >= 180 ? { h: `C’est impossible : ${F(A[0])} + ${F(A[1])} = ${F(s)}, et la somme des trois angles d’un triangle est 180°.`, notion: 'La somme des angles d’un triangle', n: 6 } : { h: `Dans un triangle, la somme des mesures des angles est 180°.<br>${F(A[0])} + ${F(A[1])} = ${F(s)}<br>180 − ${F(s)} = ${F(180 - s)}<br>Le troisième angle mesure <b>${D(180 - s)}</b>.`, notion: 'La somme des angles d’un triangle', n: 6 }; }
    if (A.length === 3) { const s = U.r(A[0] + A[1] + A[2]); return { h: `${A.map(F).join(' + ')} = ${F(s)}. ${s === 180 ? 'La somme est 180° : <b>oui</b>, ce triangle existe.' : 'La somme n’est pas 180° : <b>non</b>, ce triangle n’existe pas.'}`, notion: 'La somme des angles d’un triangle', n: 6 }; }
    return null;
  }

  const NB = '(-?\\d+(?:\\.\\d+)?)', FR = '(\\d+)\\s*/\\s*(\\d+)', MOTS = [['la moitie', 1, 2], ['un demi', 1, 2], ['le tiers', 1, 3], ['un tiers', 1, 3], ['(?:les )?deux tiers', 2, 3], ['le quart', 1, 4], ['un quart', 1, 4], ['(?:les )?trois quarts?', 3, 4], ['un cinquieme', 1, 5], ['(?:les )?deux cinquiemes', 2, 5], ['(?:les )?trois cinquiemes', 3, 5]];
  function repondre(brut) {
    const t = norm(brut); let m; const re = s => t.match(new RegExp(s)), R = { notion: 'Valeur absolue et opposé', n: 1 };
    if (/\d/.test(t) === false) return null;
    if (/\d+\/0(?!\d)/.test(t)) return { h: 'Une fraction ne peut pas avoir 0 pour dénominateur : on ne peut pas diviser par 0.', notion: 'La fraction est un quotient', n: 7 };
    if ((m = re('oppose[es]* (?:de |du nombre |a )?(?:de )?' + NB)) || (m = re('l\'oposee? (?:de )?' + NB))) return { h: `L’opposé de ${F(+m[1])} est <b>${F(-m[1])}</b> : même distance à zéro, signe contraire.`, ...R };
    if ((m = re('(?:valeurs?|valeure?) absolue? (?:de |du nombre )?(?:de )?' + NB)) || (m = re('distance a zero (?:de )?' + NB))) return { h: `La valeur absolue de ${F(+m[1])} est <b>${F(Math.abs(m[1]))}</b> : c’est sa distance à zéro.`, ...R };
    if ((m = re('(?:le )?(carre|cube) (?:de |du nombre )(?:de )?' + NB))) { const x = lire(m[2]), k = m[1] === 'cube' ? 3 : 2, v = Rn(x.n ** k, x.d ** k), X = x.n < 0 ? `(${aff(x)})` : aff(x); return { h: `Le ${k === 3 ? 'cube' : 'carré'} de ${aff(x)} : ${Array(k).fill(X).join(' × ')} = <b>${aff(v)}</b>`, notion: 'Carré et cube d’un nombre', n: 5 }; }
    if (/premier/.test(t) && !/en premier|premiere|chapitre|d'abord/.test(t) && (m = t.match(/\d+/g)) && m.length === 1 && !/combien|quels|liste|inferieur/.test(t)) {
      const n = +m[0]; if (n > 1e7) return null; let d = 2; while (d * d <= n && n % d) d++; const P = { notion: 'Trouver tous les diviseurs', n: 5 };
      if (n < 2) return { h: `<b>Non</b> : ${n} n’est pas premier. ${n ? 'Il n’a qu’un seul diviseur, lui-même.' : 'Il a une infinité de diviseurs.'}`, ...P };
      return n % d || d === n || d * d > n ? { h: `✅ <b>Oui</b> : ${F(n)} est un nombre premier. Ses seuls diviseurs sont 1 et ${F(n)}.${n > 8 ? `<br>💡 J’ai testé les nombres premiers dont le carré ne dépasse pas ${F(n)} : aucun ne divise ${F(n)}.` : ''}`, ...P } : { h: `❌ <b>Non</b> : ${F(n)} n’est pas premier, car ${F(n)} = ${d} × ${F(n / d)}.`, ...P };
    }
    if (/pgcd|plus grand diviseur commun|diviseurs? communs?|divise a la fois/.test(t) && (m = t.match(/\d+/g)) && m.length === 2) { const [a, b] = m.map(Number); if (!a || !b || a > 5000 || b > 5000) return null; const C = []; for (let i = 1; i <= Math.min(a, b); i++) if (a % i === 0 && b % i === 0) C.push(i); return { h: `Diviseurs communs à ${F(a)} et ${F(b)} : ${C.join(' ; ')}.<br>Le plus grand est <b>${pg(a, b)}</b> : ${F(a)} = ${pg(a, b)} × ${a / pg(a, b)} et ${F(b)} = ${pg(a, b)} × ${b / pg(a, b)}.`, notion: 'Trouver tous les diviseurs', n: 5 }; }
    // rangement et comparaison
    const lit = (t.match(/-?\d+(?:\.\d+)?(?:\s*\/\s*\d+)?/g) || []).map(x => { const [a, b] = x.split('/').map(z => z.trim()); return { v: b ? Rn(+a, +b) : lire(a), fr: b ? [+a, +b] : null }; }), special = lit.some(x => x.fr || x.v.n < 0), W = x => x.fr ? fra(...x.fr) : aff(x.v);
    if (/\b(range[rsz]?|classe[rsz]?|ordre|croissant|decroissant)\b/.test(t) && lit.length > 2 && special) { const cr = !/decroissant/.test(t), L = [...lit].sort((a, b) => cr ? val(a.v) - val(b.v) : val(b.v) - val(a.v)); return { h: `Dans l’ordre ${cr ? 'croissant (du plus petit au plus grand)' : 'décroissant (du plus grand au plus petit)'} :<br><b>${L.map((x, i) => (i ? (egal(L[i - 1].v, x.v) ? ' = ' : cr ? ' &lt; ' : ' &gt; ') : '') + W(x)).join('')}</b>${lit.some(x => x.v.n < 0) ? '<br>💡 Parmi les négatifs, le plus petit est le plus éloigné de zéro.' : ''}`, ...(lit.some(x => x.fr) ? { notion: 'Comparer des fractions', n: 7 } : { notion: 'Comparer des nombres relatifs', n: 1 }) }; }
    if (/temperature|altitude|ecart|passe de|monte|descend|de combien|distance entre|difference entre/.test(t) && lit.length === 2 && !lit.some(x => x.fr) && special && !/%/.test(t)) {
      const [a, b] = lit.map(x => x.v), g = val(a) <= val(b) ? [a, b] : [b, a], e = OPS['-'](g[1], g[0]), z = g[0].n < 0 && g[1].n > 0, p = Rn(Math.abs(g[0].n), g[0].d), r = Rn(Math.abs(g[1].n), g[1].d);
      return { h: `Entre ${aff(a)} et ${aff(b)}, l’écart est <b>${aff(e)}</b>.<br>💡 ${z ? `De ${aff(g[0])} à 0 : ${aff(p)}. De 0 à ${aff(g[1])} : ${aff(g[1])}. ${aff(p)} + ${aff(g[1])} = ${aff(e)}.` : g[1].n <= 0 ? `Les distances à zéro sont ${aff(p)} et ${aff(r)} : ${aff(p)} − ${aff(r)} = ${aff(e)}.` : ''}${/passe de|monte|descend|augment|baiss/.test(t) ? `<br>On passe de ${aff(a)} à ${aff(b)} : c’est une ${val(b) > val(a) ? 'hausse' : 'baisse'}.` : ''}`, notion: 'Comparer des nombres relatifs', n: 1 };
    }
    if (/compar|plus grand|plus petit|plus gros|inferieur|superieur|laquelle|lequel|\bentre\b.*\bet\b/.test(t) && lit.length === 2 && special && !/\d\s*[+*÷]/.test(t)) {
      const [a, b] = lit; if (a.fr && b.fr) return compFrac(a.fr, b.fr);
      const x = val(a.v), y = val(b.v), S = x < y ? '&lt;' : x > y ? '&gt;' : '=', w = a.fr || b.fr ? `En écriture décimale : ${[a, b].filter(z => z.fr).map(z => `${W(z)} ${fini(z.v.d) ? '=' : '≈'} ${F(Math.round(val(z.v) * 1000) / 1000)}`).join(' et ')}.` : x < 0 && y < 0 ? `Ces deux nombres sont négatifs : le plus grand est le plus proche de zéro, ${F(Math.max(x, y))}.` : 'Un nombre négatif est toujours inférieur à un nombre positif.';
      return { h: `${W(a)} <b>${S}</b> ${W(b)}${x === y ? '' : `. Le plus grand est <b>${W(x > y ? a : b)}</b>.`}<br>💡 ${w}`, ...(a.fr || b.fr ? { notion: 'Comparer des fractions', n: 7 } : { notion: 'Comparer des nombres relatifs', n: 1 }) };
    }
    // fractions et pourcentages
    if (/simplif|irreductible|reduire/.test(t) && (m = re(FR))) return { h: simplifie(+m[1], +m[2]), notion: 'Fractions égales et simplification', n: 7 };
    if (/pourcent|%|pour cent/.test(t) && (m = re(FR) || re('(\\d+)\\s*(?:\\w+\\s+)?sur\\s+(\\d+)')) && +m[2]) return { h: enPc(+m[1], +m[2]), notion: 'Proportion et pourcentage', n: 7 };
    if (/decimal|virgule/.test(t) && (m = re(FR))) return { h: enDec(+m[1], +m[2]), notion: 'La fraction est un quotient', n: 7 };
    if ((m = re('(\\d+(?:\\.\\d+)?)\\s*(?:%|pour ?cents?)')) && /fraction|decimal/.test(t) && !/\bde\s+\d/.test(t)) { const v = lire(m[1]), q = Rn(v.n, v.d * 100); return { h: `${aff(v)} % = ${v.d === 1 ? U.frac(v.n, 100) : `${aff(v)} ÷ 100`} = <b>${fra(q.n, q.d)}</b> = <b>${dec(q)}</b>`, notion: 'Proportion et pourcentage', n: 7 }; }
    if (/en fraction|fraction de|sous forme de fraction|en pourcentage|en %/.test(t) && lit.length === 1 && !lit[0].fr && lit[0].v.d > 1 && !/%\s*(de|en)/.test(t)) { const x = lire(t.match(/-?\d+\.\d+/)[0]), k = t.match(/\d+\.(\d+)/)[1].length, D = 10 ** k; if (/pourcentage|%/.test(t)) { const v = Rn(x.n * 100, x.d); return { h: `${aff(x)} = ${aff(x)} × 100 % = <b>${aff(v)} %</b>`, notion: 'Proportion et pourcentage', n: 7 }; } const n = Math.round(val(x) * D); return { h: `${aff(x)}, c’est ${F(n)} ${['', 'dixièmes', 'centièmes', 'millièmes'][k] || 'parts sur ' + F(D)} : ${fra(n, D)}${x.d !== D ? ` = <b>${fra(x.n, x.d)}</b> après simplification` : ''}.`, notion: 'La fraction est un quotient', n: 7 }; }
    if ((m = re('(\\d+(?:\\.\\d+)?)\\s*(?:%|pour ?cents?)\\s*(?:de remise |de reduction |de baisse |d\'augmentation |de hausse )?(?:de|sur|des?)\\s*(?:un \\w+ (?:a|de) )?(\\d+(?:\\.\\d+)?)')) || (m = (t.match(/remise|reduction|solde|baisse|augment|hausse|coute/) && lit.length === 2 && re('(\\d+(?:\\.\\d+)?)\\s*%') && (z => z ? [0, z[1], String(val(lit.find(x => !egal(x.v, lire(z[1]))) ? lit.find(x => !egal(x.v, lire(z[1]))).v : lit[0].v))] : null)(re('(\\d+(?:\\.\\d+)?)\\s*%'))))) {
      const p = lire(m[1]), q = lire(m[2]), v = Rn(p.n * q.n, p.d * q.d * 100), bs = /remise|reduction|solde|baisse/.test(t), hs = /augment|hausse/.test(t);
      return { h: `${aff(p)} % de ${aff(q)} = ${p.d === 1 ? U.frac(p.n, 100) : `${aff(p)} ÷ 100`} × ${aff(q)} = <b>${aff(v)}</b>${bs ? `<br>C’est la réduction. Nouveau prix : ${aff(q)} − ${aff(v)} = <b>${aff(OPS['-'](q, v))}</b>.` : hs ? `<br>C’est l’augmentation. Nouvelle valeur : ${aff(q)} + ${aff(v)} = <b>${aff(OPS['+'](q, v))}</b>.` : ''}`, notion: 'Proportion et pourcentage', n: 7 }; }
    { let f = null; if ((m = re(FR + '\\s*(?:de|des|d\'|du)\\s*(?:un |une )?(\\d+(?:\\.\\d+)?)')) && +m[2]) f = [+m[1], +m[2], m[3]]; else for (const [w, a, b] of MOTS) if ((m = re(w + ' (?:de|des|d\') ?(\\d+(?:\\.\\d+)?)'))) { f = [a, b, m[1]]; break; }
      if (f && !/h\b|heure/.test(t)) { const [a, b, q0] = f, q = lire(q0), u = Rn(q.n, q.d * b), v = Rn(q.n * a, q.d * b); return { h: `${fra(a, b)} de ${aff(q)} :<br>${dec(u) ? (a === 1 ? `${aff(q)} ÷ ${b} = <b>${aff(v)}</b>` : `(${aff(q)} ÷ ${b}) × ${a} = ${aff(u)} × ${a} = <b>${aff(v)}</b>`) : `(${aff(q)} × ${a}) ÷ ${b} = ${aff(Rn(q.n * a, q.d))} ÷ ${b} = <b>${aff(v)}</b>${dec(v) ? '' : ` ≈ ${F(Math.round(val(v) * 100) / 100)}`}`}`, notion: 'Fraction d’une quantité', n: 7 }; } }
    const g = angles(t); if (g) return g; const du = duree(t); if (du) return du;
    // petites équations
    const eq = t.replace(/\s+/g, ' ').replace(/^(?:resou(?:dre|s)|trouve|calcule|combien vaut|quel est|l'equation|equation|x si)\s*:?\s*(?:l'equation )?/, '').replace(/\?/g, '').trim(), QN = { h: '' };
    const sol = (x, s) => ({ h: `${s}<br><b>x = ${aff(x)}</b><br><span class="small">Les équations se travaillent plus tard dans l’année, avec le calcul littéral.</span>` });
    if ((m = eq.match(/^x ?([+-]) ?(\d+(?:\.\d+)?) ?= ?(-?\d+(?:\.\d+)?)$/))) { const b = lire(m[2]), c = lire(m[3]), o = m[1] === '+' ? '-' : '+'; return sol(OPS[o](c, b), `On cherche le nombre x. On fait l’opération réciproque : x = ${aff(c)} ${SY[o]} ${aff(b)}.`); }
    if ((m = eq.match(/^(\d+(?:\.\d+)?) ?\+ ?x ?= ?(-?\d+(?:\.\d+)?)$/))) { const b = lire(m[1]), c = lire(m[2]); return sol(OPS['-'](c, b), `On cherche le nombre x. On fait l’opération réciproque : x = ${aff(c)} − ${aff(b)}.`); }
    if ((m = eq.match(/^(\d+(?:\.\d+)?) ?(?:\*|fois|x)? ?x ?= ?(-?\d+(?:\.\d+)?)$/)) && +m[1]) { const a = lire(m[1]), c = lire(m[2]); return sol(OPS['÷'](c, a), `On cherche le nombre qui, multiplié par ${aff(a)}, donne ${aff(c)} : x = ${aff(c)} ÷ ${aff(a)}.`); }
    try { return faitCalcul(t); } catch (e) { return null; }
  }

  // ---------- si un élève écrit qu'il va mal ou qu'on lui fait du mal
  function securite(nt) {
    const fin = '<br><br>Je suis un programme de maths : je ne peux pas t’aider moi-même, et <b>personne ne lit ce que tu m’écris</b>.';
    if (/suicid|me tuer|me foutre en l air|envie de mourir|veux mourir|voudrais mourir|plus envie de vivre|marre de vivre|me faire du mal|me fais du mal|me scarif|en finir|disparaitre pour toujours/.test(nt))
      return `Ce que tu écris est important, et tu n’as pas à rester seul(e) avec ça.${fin} Parle <b>maintenant</b> à un adulte en qui tu as confiance : un parent, l’infirmière, le CPE, un professeur.<br>• <b>3114</b> : des professionnels t’écoutent, gratuitement, 24 h sur 24 et 7 jours sur 7.<br>• En danger tout de suite : <b>15</b> ou <b>112</b>.`;
    if (/\b(harcel\w*|cyberharcel\w*)\b|\b(quelqu un|on|il|elle|ils|elles|eleves?|filles?|garcons?|copains?|copines?|classe|pere|mere|beau pere|frere|soeur|adulte|prof) (?:\w+ ){0,4}?(m embete\w*|m insulte\w*|me frapp\w*|me tap\w*|me menac\w*|me fait du mal|me font du mal|me fait peur|me font peur|se moque\w* de moi|me touch\w*|me pouss\w*|me rackett\w*|me bat|me battent)\b|peur (de rentrer|d aller) (chez moi|a la maison|au college|a l ecole)/.test(nt) && !/\b(maths?|exercices?|devoirs?|fractions?|calculs?)\b/.test(nt))
      return `Je suis désolé que tu vives ça. Ce n’est pas normal, et ce n’est pas ta faute.${fin} Parles-en vite à un adulte en qui tu as confiance : un parent, le CPE, l’infirmière, un professeur.<br>• <b>3018</b> (harcèlement, y compris sur internet) : gratuit, anonyme et confidentiel, 7 jours sur 7, de 9 h à 23 h.<br>• <b>119</b> (enfant en danger ou victime de violences) : gratuit, 24 h sur 24.<br>• En danger tout de suite : <b>17</b> ou <b>112</b>.`;
    if (/\bje (suis|me sens) (tres |trop |vraiment |tellement |si )?(triste|deprimee?|seule?|mal|malheureu\w+|desespere\w*)\b|\bje (deprime|pleure|vais mal|vais pas bien|ne vais pas bien)\b|personne ne m aime|mal dans ma peau/.test(nt))
      return `Je suis désolé que tu te sentes comme ça.${fin} Parler fait du bien : va voir un adulte en qui tu as confiance (un parent, l’infirmière, le CPE, un professeur) ou un ami.<br>• <b>119</b> : gratuit, 24 h sur 24, si quelque chose ne va pas chez toi ou au collège.<br>• <b>3114</b> : gratuit, 24 h sur 24, si tu as des idées noires.<br><br>Les maths peuvent attendre.`;
    return null;
  }
  return { repondre, securite, norm, _calcul: s => { const T = jetons(norm(s)); return T ? calcul(T, /\//.test(s)) : null; } };
})();
