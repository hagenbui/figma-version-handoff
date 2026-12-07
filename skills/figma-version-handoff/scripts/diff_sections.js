// Paste into use_figma. Read only: it changes nothing.
// Set PAGE_ID and PAIRS: [label, oldSectionId, newSectionId]. Use one call per few pairs on big flows.
// Output per pair: rows of CHG / NEW / REMOVED, plus the names of unchanged screens.
const PAGE_ID = 'SET_ME';
const PAIRS = [['3', 'OLD_SECTION_ID', 'NEW_SECTION_ID']];
const SKIP = /^(Sticky|Image pack|Notes ·|Jump:)/; // annotation frames, not screens

await figma.setCurrentPageAsync(await figma.getNodeByIdAsync(PAGE_ID));
figma.skipInvisibleInstanceChildren = true;
const g = async id => await figma.getNodeByIdAsync(id);
function screens(sec) {
  const out = [];
  const walk = (n, path) => {
    for (const c of n.children) {
      if (c.type === 'SECTION') walk(c, path + '/' + c.name);
      else if ((c.type === 'FRAME' || c.type === 'INSTANCE') && c.width >= 300 && c.height >= 600 && !SKIP.test(c.name))
        out.push({ node: c, key: path + '|' + c.name });
    }
  };
  walk(sec, '');
  return out;
}
function vis(n) { let p = n; while (p && p.type !== 'PAGE') { if (p.visible === false) return false; p = p.parent; } return true; }
async function sig(f) {
  const texts = f.findAllWithCriteria({ types: ['TEXT'] }).filter(vis)
    .map(t => t.characters.replace(/\s+/g, ' ').slice(0, 90))
    .filter(t => !/^(9|:|41|9:41)$/.test(t)); // status bar time
  const comps = new Set();
  for (const i of f.findAllWithCriteria({ types: ['INSTANCE'] })) {
    if (!vis(i)) continue;
    const mc = await i.getMainComponentAsync();
    if (!mc) continue;
    const nm = mc.parent && mc.parent.type === 'COMPONENT_SET' ? mc.parent.name + '{' + mc.name + '}' : mc.name;
    if (/^[A-Z][A-Za-z]+\//.test(nm) || /Button|Header/.test(nm)) comps.add(nm); // app parts like App/…
  }
  return { texts, comps: [...comps], h: Math.round(f.height) };
}
async function byteDiff(a, b) {
  const ea = await a.exportAsync({ format: 'PNG', constraint: { type: 'SCALE', value: 0.25 } });
  const eb = await b.exportAsync({ format: 'PNG', constraint: { type: 'SCALE', value: 0.25 } });
  if (ea.length !== eb.length) return Math.abs(ea.length - eb.length);
  for (let k = 0; k < ea.length; k++) if (ea[k] !== eb[k]) return 1;
  return 0;
}
const out = {};
for (const [label, a, b] of PAIRS) {
  const A = screens(await g(a)), B = screens(await g(b));
  const used = new Set(), rows = [], same = [];
  for (const sb of B) {
    const i = A.findIndex((sa, j) => !used.has(j) && sa.key === sb.key);
    if (i < 0) { rows.push(['NEW', sb.node.id, sb.key]); continue; }
    used.add(i);
    const d = await byteDiff(A[i].node, sb.node);
    if (!d) { same.push(sb.key); continue; }
    const sA = await sig(A[i].node), sB = await sig(sb.node);
    rows.push(['CHG', A[i].node.id, sb.node.id, sb.key, 'bytes±' + d, sA.h !== sB.h ? sA.h + '->' + sB.h : '',
      sB.texts.filter(t => !sA.texts.includes(t)).slice(0, 10), sA.texts.filter(t => !sB.texts.includes(t)).slice(0, 10),
      sB.comps.filter(t => !sA.comps.includes(t)), sA.comps.filter(t => !sB.comps.includes(t))]);
  }
  A.forEach((sa, i) => { if (!used.has(i)) rows.push(['REMOVED', sa.node.id, sa.key]); });
  out[label] = { rows, same };
}
const s = JSON.stringify(out);
return s.length > 80000 ? s.slice(0, 80000) + ' …TRUNCATED, split the pairs' : out;
