// 安全剥离模板套话：仅当剥离后仍满足 schema 下限才改，否则保留原句并登记精修
// 用法：node temp_strip_safe.mjs [--apply]
import fs from 'node:fs';
import path from 'node:path';
const APPLY = process.argv.includes('--apply');
const ROOT = process.cwd();
const files = [];
function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (e.name.endsWith('.json')) files.push(p);
  }
}
walk(path.join(ROOT, 'data', 'recipes'));
const tails = JSON.parse(fs.readFileSync(path.join(ROOT, 'temp_tails.json'), 'utf8'));

const strip = (s) => {
  let out = s;
  for (const t of tails) {
    const core = t.replace(/^[，,。；;]/, '');
    const idx = out.lastIndexOf(core);
    if (idx > 0 && idx + core.length >= out.length - 1) {
      let cut = idx;
      while (cut > 0 && /[，,。；;、\s]/.test(out[cut - 1])) cut--;
      out = out.slice(0, cut);
      if (!/[。！？]$/.test(out)) out += '。';
      break;
    }
  }
  return out.replace(/。，/g, '，').replace(/，，+/g, '，').replace(/，。/g, '。').replace(/。+$/, '。');
};

const stat = { docs: 0, step: 0, stepPending: 0, cue: 0, cuePending: 0, tip: 0, tipPending: 0, list: 0, listPending: 0, origin: 0, originPending: 0 };
const pending = [];
const LIM = { step: 20, cue: 8, tip: 5, list: 15, origin: 40 };

for (const f of files) {
  const raw = fs.readFileSync(f, 'utf8');
  const d = JSON.parse(raw.replace(/^\uFEFF/, ''));
  let changed = false;
  const reg = (type, where, orig, min, setter) => {
    const ns = strip(orig);
    if (ns === orig) return;
    if (ns.length >= min) {
      stat[type]++;
      changed = true;
      setter(ns);
    } else {
      stat[type + 'Pending']++;
      if (pending.length < 6000) pending.push({ type, id: d.id, where, orig });
    }
  };
  (d.steps || []).forEach((s, i) => {
    if (typeof s.text === 'string') reg('step', `steps[${i}].text`, s.text, LIM.step, (v) => { s.text = v; });
    if (typeof s.visual_cue === 'string') reg('cue', `steps[${i}].visual_cue`, s.visual_cue, LIM.cue, (v) => { s.visual_cue = v; });
    if (typeof s.tip === 'string') reg('tip', `steps[${i}].tip`, s.tip, LIM.tip, (v) => { s.tip = v; });
  });
  ['tips', 'common_mistakes', 'variations', 'substitutions'].forEach((key) => {
    if (!Array.isArray(d[key])) return;
    d[key].forEach((x, i) => {
      if (typeof x !== 'string') return;
      reg('list', `${key}[${i}]`, x, LIM.list, (v) => { d[key][i] = v; });
    });
  });
  if (typeof d.origin_note === 'string') reg('origin', 'origin_note', d.origin_note, LIM.origin, (v) => { d.origin_note = v; });

  if (changed && APPLY) {
    stat.docs++;
    const crlf = raw.includes('\r\n');
    const trailing = raw.endsWith('\n');
    let out = JSON.stringify(d, null, 2);
    if (crlf) out = out.replace(/\n/g, '\r\n');
    if (trailing) out += crlf ? '\r\n' : '\n';
    fs.writeFileSync(f, out, 'utf8');
  }
}
fs.writeFileSync(path.join(ROOT, 'temp_pending.json'), JSON.stringify(pending, null, 1), 'utf8');
console.log(JSON.stringify({ apply: APPLY, stat, pendingTotal: pending.length }, null, 1));
