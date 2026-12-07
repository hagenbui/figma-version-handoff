// Starting point for building a "Màn thay đổi" board. Paste into use_figma and fill the CONFIG part.
// It creates the section + board on the first run (BOARD_ID = null) or adds groups to an existing board.
// Variable names below are the design-hagent ones (the app color collection + base spacing). In another file, read its
// collections first and map the same roles: surface, raised surface, border, primary/secondary/muted text, accent.
// Keep each call to a few groups: thumbnails are exported in the same call that attaches them.

// ---------- CONFIG ----------
const PAGE_ID = 'SET_ME';
const NEW_VERSION_SECTION_ID = 'SET_ME';      // the board goes to its right
const BOARD_ID = null;                         // set to the board frame id to add groups to an existing board
const TITLE = 'Màn thay đổi · v1 → v1.1 · cập nhật DD/MM/YY (bấm số màn để mở màn v1.1)';
const SECTION_NAME = 'Màn thay đổi · v1 → v1.1 · DD/MM/YY';
const COLOR_COLLECTION = 'App Color'; // the file's local color collection
const SPACING_KEYS = { // library variable keys; find them by reading boundVariables on an existing screen
  'card-padding': '', 'section-gap': '', 'group-gap': '', 'stack-gap': '', 'text-gap': '',
  'text-gap-tight': '', 'radius-surface': '', 'stroke-default': '', 'space-xsm': ''
};
const STYLES = { title: 'Display/display-sm-semibold', heading: 'Title/title-md-semibold', number: 'Title/title-sm-semibold',
  name: 'Label/label-md-medium', label: 'Label/label-sm-semibold', body: 'Text/text-sm-regular' };
const COLORS = { board: 'bg/bg-secondary', cell: 'bg/bg-tertiary', border: 'border/border-subtle',
  text: 'fg/fg-primary', text2: 'fg/fg-secondary', muted: 'fg/fg-muted', accent: 'accent/accent-gold' };
const ROW_WIDTH = 3016;
// Groups: cells {no, name, a: oldId|null, b: newId|null, note} ; compact cells omit note and use one id.
const GROUPS = [
  { heading: '3 · Hand Analysis – Scan Hand', link: 'NEW_FLOW_SECTION_ID', note: 'Không đổi: …',
    rows: [{ label: null, compact: false, cells: [
      { no: '3.1', name: 'Choose a way', a: 'OLD_ID', b: 'NEW_ID', note: 'Bỏ dòng mô tả dưới tiêu đề …' } ] }] }
];
const OPEN_ITEMS = ['• …'];
// ---------- END CONFIG ----------

const page = await figma.getNodeByIdAsync(PAGE_ID); await figma.setCurrentPageAsync(page);
const g = async id => await figma.getNodeByIdAsync(id);
const col = (await figma.variables.getLocalVariableCollectionsAsync()).find(c => c.name === COLOR_COLLECTION);
const V = {}; for (const id of col.variableIds) { const v = await figma.variables.getVariableByIdAsync(id); V[v.name] = v; }
const S = {}; for (const [k, key] of Object.entries(SPACING_KEYS)) S[k] = await figma.variables.importVariableByKeyAsync(key);
const TS = {}; for (const s of await figma.getLocalTextStylesAsync()) TS[s.name] = s;
for (const st of Object.values(STYLES)) await figma.loadFontAsync(TS[st].fontName);
const paint = (node, vn, prop = 'fills') => { const v = V[vn]; const c = v.resolveForConsumer(node).value;
  node[prop] = [figma.variables.setBoundVariableForPaint({ type: 'SOLID', color: { r: c.r, g: c.g, b: c.b } }, 'color', v)]; };
const pad = (f, v) => { for (const p of ['paddingTop', 'paddingBottom', 'paddingLeft', 'paddingRight']) f.setBoundVariable(p, v); };
const rad = (f, v) => { for (const p of ['topLeftRadius', 'topRightRadius', 'bottomLeftRadius', 'bottomRightRadius']) f.setBoundVariable(p, v); };
const stroke = (f, vn) => { paint(f, vn, 'strokes'); for (const p of ['strokeTopWeight', 'strokeBottomWeight', 'strokeLeftWeight', 'strokeRightWeight']) f.setBoundVariable(p, S['stroke-default']); };
async function text(parent, chars, style, color, o = {}) { const t = figma.createText(); parent.appendChild(t);
  await t.setTextStyleIdAsync(TS[STYLES[style]].id); t.characters = chars; paint(t, COLORS[color]);
  if (o.fill) { t.textAutoResize = 'HEIGHT'; t.layoutSizingHorizontal = 'FILL'; }
  if (o.width) { t.textAutoResize = 'HEIGHT'; t.resize(o.width, t.height); }
  if (o.link) { t.hyperlink = { type: 'NODE', value: o.link }; t.textDecoration = 'UNDERLINE'; }
  t.name = o.name || chars.slice(0, 40); return t; }
function al(dir, name, gap) { const f = figma.createAutoLayout(dir, { name }); f.fills = []; f.clipsContent = false; if (gap) f.setBoundVariable('itemSpacing', S[gap]); return f; }
async function thumb(parent, id, label) { const c = al('VERTICAL', 'Thumbnail column', 'text-gap-tight'); parent.appendChild(c);
  const src = await g(id); const img = figma.createImage(await src.exportAsync({ format: 'PNG', constraint: { type: 'SCALE', value: 0.5 } }));
  const r = figma.createRectangle(); r.name = 'Thumbnail ' + (label || ''); r.resize(160, Math.round(160 * src.height / src.width));
  r.fills = [{ type: 'IMAGE', imageHash: img.hash, scaleMode: 'FIT' }]; stroke(r, COLORS.border); c.appendChild(r);
  if (label) await text(c, label, 'label', 'muted'); }
async function cell(row, c, compact) { const f = al('VERTICAL', c.no + ' ' + c.name.slice(0, 40), 'text-gap'); row.appendChild(f);
  paint(f, COLORS.cell); pad(f, S['card-padding']); rad(f, S['radius-surface']); stroke(f, COLORS.border);
  const pair = al('HORIZONTAL', 'Before after', 'space-xsm'); pair.counterAxisAlignItems = 'MIN'; f.appendChild(pair);
  if (c.a) await thumb(pair, c.a, compact ? '' : 'v1'); if (c.b) await thumb(pair, c.b, compact ? '' : 'v1.1');
  const w = compact ? 160 : 320 + pair.itemSpacing; f.resize(w + f.paddingLeft + f.paddingRight, f.height);
  f.counterAxisSizingMode = 'FIXED'; f.primaryAxisSizingMode = 'AUTO';
  await text(f, c.no, 'number', 'accent', { link: c.b || c.a, name: 'Screen number' });
  await text(f, c.name, 'name', 'text2', { fill: true, name: 'Screen name' });
  if (c.note) await text(f, c.note, 'body', 'text', { fill: true, name: 'Change note' }); }

let board;
if (BOARD_ID) board = await g(BOARD_ID);
else {
  const anchor = await g(NEW_VERSION_SECTION_ID);
  const sec = figma.createSection(); sec.name = SECTION_NAME; page.appendChild(sec);
  sec.x = anchor.x + anchor.width + 200; sec.y = anchor.y;
  board = al('VERTICAL', SECTION_NAME, 'section-gap'); sec.appendChild(board); board.x = 100; board.y = 100;
  paint(board, COLORS.board); pad(board, S['card-padding']); rad(board, S['radius-surface']); stroke(board, COLORS.border);
  await text(board, TITLE, 'title', 'text', { name: 'Title' });
}
const openIdx = board.children.findIndex(c => c.name === 'Cần chốt');
let at = openIdx < 0 ? board.children.length : openIdx;
const made = [];
for (const gr of GROUPS) {
  const gf = al('VERTICAL', gr.heading, 'group-gap'); board.insertChild(at++, gf); made.push(gf.id);
  await text(gf, gr.heading, 'heading', 'text', { link: gr.link, name: 'Heading' });
  if (gr.note) await text(gf, gr.note, 'body', 'text2', { width: 1400, name: 'Group note' });
  for (const r of gr.rows) {
    if (r.label) await text(gf, r.label, 'name', 'muted', { name: 'Row label' });
    const row = al('HORIZONTAL', 'Row', 'stack-gap'); gf.appendChild(row); row.layoutWrap = 'WRAP';
    row.setBoundVariable('counterAxisSpacing', S['stack-gap']); row.counterAxisAlignItems = 'MIN';
    row.resize(ROW_WIDTH, row.height); row.primaryAxisSizingMode = 'FIXED'; row.counterAxisSizingMode = 'AUTO';
    for (const c of r.cells) await cell(row, c, r.compact);
  }
}
if (OPEN_ITEMS.length) {
  let op = board.children.find(c => c.name === 'Cần chốt');
  if (!op) { op = al('VERTICAL', 'Cần chốt', 'group-gap'); board.appendChild(op);
    await text(op, 'Cần chốt và ghi chú cho dev', 'heading', 'text', { name: 'Heading' });
    const n = al('VERTICAL', 'Notes', 'text-gap'); op.appendChild(n); op.layoutSizingHorizontal = 'FILL'; n.layoutSizingHorizontal = 'FILL'; }
  const notes = op.children.find(c => c.name === 'Notes'); for (const c of [...notes.children]) c.remove();
  for (const s of OPEN_ITEMS) await text(notes, s, 'body', 'text2', { fill: true, name: 'Note' });
}
board.parent.resizeWithoutConstraints(board.width + 200, board.height + 200);
return { board: board.id, section: board.parent.id, groups: made, w: board.width, h: board.height };
