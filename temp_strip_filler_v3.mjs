// 娓呯悊妯℃澘濂楄瘽 v3锛氭寜銆屾渶鍚庝竴涓姩浣溿€嶅尮閰嶅瑙傝鐐硅ˉ璇紝閬垮厤璇箟閿欓厤涓庡悓鑿滈噸澶?// 鐢ㄦ硶锛歯ode temp_strip_filler_v3.mjs [--apply] [--show <id>]
import fs from 'node:fs';
import path from 'node:path';

const APPLY = process.argv.includes('--apply');
const SHOW = process.argv.includes('--show') ? process.argv[process.argv.indexOf('--show') + 1] : '';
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
    const core = t.replace(/^[锛?銆傦紱;]/, '');
    const idx = out.lastIndexOf(core);
    if (idx > 0 && idx + core.length >= out.length - 1) {
      let cut = idx;
      while (cut > 0 && /[锛?銆傦紱;銆乗s]/.test(out[cut - 1])) cut--;
      out = out.slice(0, cut);
      if (!/[銆傦紒锛焆$/.test(out)) out += '銆?;
      break;
    }
  }
  return out.replace(/銆傦紝/g, '锛?).replace(/锛岋紝+/g, '锛?).replace(/锛屻€?g, '銆?).replace(/銆?$/, '銆?);
};

// 鎸夊姩浣滃彇鏈€鍚庝竴涓尮閰嶏紝琛ヨ涓鸿鍔ㄤ綔鐨勫瑙傝鐐癸紙涓嶅惈椋熸潗鍚嶏級锛涚 3 椤逛负閬胯瀛楋紝base 宸插惈璇ュ瓧鍒欐崲澶囬€夛紝閬垮厤璇箟璧樹綑
const RULES = [
  [/鍐锋按涓嬮攨/, ['锛岄殢姘存俯鍗囬珮鎱㈡參閫煎嚭琛€娌?, '锛屾按娌稿墠鎶婃诞娌拠鎺?], ['閿?, '姘?]],
  [/鍐插噣|鍐叉礂|鍐蹭竴涓媩鍐插幓/, ['锛屽啿鑷宠〃闈笉鍐嶆湁娴搏', '锛岃竟鍐茶竟杞绘悡琛ㄩ潰'], ['鍐?]],
  [/娴告场|娉¤蒋|娉″彂|娉″紑/, ['锛屼腑閫旀崲姘翠竴涓ゆ', '锛屾场鍒颁腑蹇冩病鏈夌‖鑺?], ['娉?]],
  [/娌ュ共|鎺у共|娌ュ幓|娌ュ噣/, ['锛屾憡寮€鏅惧埌琛ㄩ潰涓嶈姘村厜', '锛岄潤缃墖鍒昏姘村垎璧版帀'], ['娌?, '鏅?]],
  [/鐒瘄姹?, ['锛屾按寮€鍚庢拠鍑€娴搏鍐嶆崬鍑?, '锛屾柇鐢熺珛鍒绘崬鍑鸿繃鍑?], ['鐒?, '鎹?]],
  [/鑵寍涓婃祮|鐮佸懗|鎶撳寑/, ['锛岃璋冨懗娓楄繘椋熸潗鍐呴儴', '锛屾姄鍒版墜鎰熷彂榛忓啀闈欑疆'], ['鎶?]],
  [/鍒噟鍓亅鐗噟鏀瑰垁|鎺?, ['锛屽ぇ灏忓帤钖勫敖閲忎竴鑷?, '锛屾寜绾圭悊涓嬪垁鏇寸渷鍔?], ['鍒?, '鍘?]],
  [/鐓巪鐑檤鎽?, ['锛屼竴闈㈠畾鍨嬪啀缈诲彟涓€闈?, '锛岄攨搴曞埛钖勬补闃茬矘'], ['鐓?, '缈?]],
  [/鐐?, ['锛屽垎鎵逛笅閿呬繚鎸佹补娓?, '锛屼笅閿呭悗鍏堝埆鎬ョ潃缈诲姩'], ['鐐?, '缈?]],
  [/鐐抾鐓竱鐖嗛|缈荤倰/, ['锛屼笉鏂炕鍔ㄨ棣欐皵鍧囧寑鏁ｅ嚭', '锛岀伀鍒お鏃轰互鍏嶈〃闈㈠厛鐒?, '锛岀倰鍒拌竟缂樺井寰€忔槑'], ['鐐?, '缈?]],
  [/鐐東鐒東鐓▅鐓?, ['锛屽姞鐩栦繚鎸佸皬鐏參鐓?, '锛屾堡姹佷繚鎸佸井婊氫笉缈绘粴'], []],
  [/鐓畖鐑у紑|鐓哺|鐓紑/, ['锛屼繚鎸佸井娌镐笉瑕佸ぇ婊?, '锛屾拠鍑€琛ㄩ潰娴搏鍐嶇户缁?], ['鐓?]],
  [/钂?, ['锛屾按寮€鍚庝笂閿呭啀璁℃椂', '锛屼腑閫斾笉瑕侀绻佸紑鐩?], ['钂?]],
  [/鎷寍璋冩垚|璋冨拰|鎼呭寑/, ['锛岄『鍚屼竴涓柟鍚戞媽鍖€', '锛屽垎娆″姞鍏ユ洿瀹规槗鍖栧紑'], ['鎷?]],
  [/娣媩娴噟鍕捐姟/, ['锛屾部閿呰竟娣嬪叆骞跺揩閫熺炕鍖€', '锛岃竟娣嬭竟鎼呴伩鍏嶇粨鍧?], ['娣?]],
  [/鎻墊鎼?, ['锛屾弶鍒拌〃闈㈠厜婊戜笉绮樻墜', '锛屽姏閬撳潎鍖€鎱㈡參鏁村舰'], ['鎻?]],
  [/鍐疯棌|闈欑疆|閱掑彂|鏉惧紱/, ['锛岃椋熸潗鍏呭垎鏉惧紱', '锛岀洊濂介伩鍏嶈〃闈㈤骞?], ['闈欑疆']],
  [/鐑鐑?, ['锛屼腑閫旇浆鍔ㄧ儰鐩樹娇涓婅壊鍧囧寑', '锛岃瀵熻〃闈笂鑹插嵆鍙栧嚭'], ['鐑?]],
  [/璋冨懗|鍔犵洂|琛ョ洂/, ['锛屽皾鍛冲悗鎸夐渶琛ヨ冻鍜告贰', '锛屽皯閲忓娆¤皟鏁存洿绋冲Ε'], ['璋?]],
  [/鍏崇伀|鍑洪攨|璧烽攨|鐩涘嚭|瑁呯洏|鎾掍笂|鐐圭紑/, ['锛岃秮鐑鐩樹笂妗?, '锛屽嚭閿呭墠鍐嶆牳瀵逛竴娆″捀娣?], ['瑁呯洏']],
  [/娲梶鎷?, ['锛岄€愮墖鍐叉礂鎺夋偿娌?, '锛屾礂鍑€鍚庢播鍘诲浣欐按鍒?], ['娲?]],
  [/鎼呮媽|鎵撴暎/, ['锛屾悈鍒拌川鍦板畬鍏ㄥ潎鍖€', '锛岄€熷害鏀炬參閬垮厤璧锋场'], ['鎼?]],
  [/鍒畖鍓妡鍘荤毊/, ['锛屽埉鍒拌〃闈㈣鐧?, '锛屽墛鎺夌殑鍘氬害灏介噺鍧囧寑'], ['鍒?, '鍓?]],
  [/鎶箌鍒?, ['锛屾姽鍖€涓嶇暀姝昏', '锛岃杽钖勪竴灞傚嵆鍙?], ['鎶?, '鍒?]],
  [/鎿€|鍘嬫墎|鍘嬫垚|鎸夋墎/, ['锛屽帤钖勬帹鍒板潎鍖€', '锛岃竟缂樹笉瑕佺暀澶帤'], ['鎿€', '鍘?]],
  [/鍖厊鏀跺彛|灏佸彛/, ['锛屾敹鍙ｆ崗绱у厤寰楁紡棣?, '锛岃竟涓婁笉瑕佹簿鍒版补姘?], ['鍖?, '鏀跺彛']],
  [/缈绘澗|缈绘媽|鎽婂紑/, ['锛屼粠搴曢儴缈昏捣鍏嶅緱鍘嬬', '锛屽姩浣滄斁杞讳繚鎸佸舰鐘?], ['缈?]],
  [/鏀舵眮|鏀舵祿|鏀跺共/, ['锛屾敹鍒版堡姹佹寕鍦ㄩ鏉愪笂', '锛屼腑閫旂炕鍔ㄥ厤寰楃硦搴?], ['鏀?]],
  [/杩囩瓫|绛?, ['锛岀瓫鍒版病鏈夌粨鍧?, '锛岃竟绛涜竟鎷屽寑'], ['绛?]],
  [/鏅緗鍚瑰共|椋庡共/, ['锛屾櫨鍒拌〃闈笉绮樻墜', '锛岀炕闈㈣姘村垎璧板寑'], ['鏅?, '缈?]],
  [/鎸鏀鍘嬪嚭/, ['锛屾尋鍒颁笉鍐嶆淮姘?, '锛屽姏閬撳潎鍖€鍒尋鏁?], ['鎸?, '鍘?]],
  [/閾簗鎽婂钩|鐮佹斁|鐮佸叆/, ['锛岄摵骞宠鍙楃儹涓€鑷?, '锛岀暀鍑虹紳闅欎笉瑕佸彔鍘?], ['閾?]],
  [/鍊掕繘|杞叆|绉诲叆/, ['锛屽埉鍑€閿呭簳鐨勬堡姹佷竴璧峰€?, '锛屾部鐫€瀹瑰櫒杈规參鎱㈠€?], ['鍊?]],
];

const stat = { docs: 0, stepFixed: 0, byRule: 0, keptOld: 0, cueFixed: 0, cueKept: 0, tipsFixed: 0, originFixed: 0 };
const keptList = [];
const showDoc = [];

for (const f of files) {
  const raw = fs.readFileSync(f, 'utf8');
  const d = JSON.parse(raw.replace(/^\uFEFF/, ''));
  let changed = false;
  const used = new Map();
  const log = [];

  for (const s of d.steps || []) {
    if (typeof s.text === 'string') {
      const ns = strip(s.text);
      if (ns !== s.text) {
        changed = true;
        stat.stepFixed++;
        let final = ns;
        if (ns.length < 20) {
          const base = ns.replace(/銆?/, '').replace(/[锛?]$/, '');
          // 鍙栨渶闈犲悗鐨勫姩浣滃尮閰?          let best = null;
          for (const [re, opts, avoid] of RULES) {
            const m = [...base.matchAll(new RegExp(re.source, 'g'))];
            if (m.length) {
              const pos = m[m.length - 1].index;
              if (!best || pos > best.pos) best = { pos, opts, avoid };
            }
          }
          let opts = [];
          if (best) {
            // 閬垮紑 base 宸插惈鐨勫姩璇嶏紝閬垮厤銆屼粠搴曠炕鏉撅紝浠庡簳閮ㄧ炕璧枫€嶈繖绫昏禈浣?            const safe = best.opts.filter((o) => !(best.avoid || []).some((ch) => base.includes(ch) && o.includes(ch)));
            opts = (safe.length ? safe : []).slice().sort((a, b) => (used.get(a) || 0) - (used.get(b) || 0));
          }
          if (opts.length) {
            final = `${base}${opts[0]}銆俙;
            used.set(opts[0], (used.get(opts[0]) || 0) + 1);
            stat.byRule++;
          } else {
            stat.keptOld++;
            final = s.text; // 鏃犳硶瀹夊叏琛ヨ冻鍒欎繚鐣欏師鍙ワ紝鍙﹁浜哄伐澶勭悊
            if (keptList.length < 400) keptList.push({ id: d.id, n: s.n, text: ns });
          }
        }
        if (SHOW && d.id === SHOW) log.push({ before: s.text, after: final });
        s.text = final;
      }
    }
    if (typeof s.visual_cue === 'string') {
      const nc = strip(s.visual_cue);
      if (nc !== s.visual_cue) {
        changed = true;
        if (nc.length >= 8) {
          s.visual_cue = nc;
          stat.cueFixed++;
        } else {
          stat.cueKept++;
        }
      }
    }
    if (typeof s.tip === 'string') {
      const nt = strip(s.tip);
      if (nt !== s.tip && nt.length >= 5) {
        changed = true;
        stat.tipsFixed++;
        s.tip = nt;
      }
    }
  }
  for (const key of ['tips', 'common_mistakes']) {
    if (Array.isArray(d[key])) {
      d[key] = d[key].map((x) => {
        if (typeof x !== 'string') return x;
        const nx = strip(x);
        if (nx !== x && nx.length >= 15) {
          changed = true;
          stat.tipsFixed++;
          return nx;
        }
        return x;
      });
    }
  }
  if (typeof d.origin_note === 'string') {
    const no = strip(d.origin_note);
    if (no !== d.origin_note && no.length >= 40) {
      changed = true;
      stat.originFixed++;
      d.origin_note = no;
    }
  }
  if (SHOW && d.id === SHOW) showDoc.push({ id: d.id, log });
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

console.log(JSON.stringify({ apply: APPLY, stat, kept: keptList, show: showDoc }, null, 1));

