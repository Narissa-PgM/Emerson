/* Emerson Advancement Services hub · em-ops.js
   What a working platform needs on top of the hub's views:
   1. Who sees what on a donor record (Advancement Services, gift officers, Finance, School partners, the donor)
   2. Team messages kept with the gift or donor; email only when a receipt, close or year-end date is at risk
   3. Automatic backup coverage when someone is out
   4. Donor changes through a lifecycle: Received, In review, Validated, Approval required, Processed, Confirmed, Closed
   5. Record health issues that close only with a correction, a re-check and evidence
   6. A demo donor portal (index.html?donor=ID), with Ask questions for the donor's kind of giving
   7. Ask Advancement Services · Staff, scoped to the viewer's role and assignment
   8. A guard against real data, and one Reset demo data
   Work sample by Narissara Khomkhai. Synthetic data, saved in this browser only. */
(() => {
  const H = window.__EMD; if (!H || window.EMOPS) return;
  const {DN, DX, COV, COV_COLS, PLG, RECON, BATCH, SOP, PIPE} = H;
  const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
  const TODAY = '2026-12-14';   // the hub's scenario date
  const P = d => new Date(d + 'T12:00:00');
  const ISO = x => x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0');
  const addD = (d, n) => { const x = P(d); x.setDate(x.getDate() + n); return ISO(x); };
  const WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], MO = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const nice = d => { if (!d) return ''; const x = P(d); return `${WD[x.getDay()]}, ${MO[x.getMonth()]} ${x.getDate()}`; };
  /* working days: weekends and federal holidays do not count. Emerson's own winter closure dates are to confirm. */
  const HOL = ['2026-12-25', '2027-01-01', '2027-01-18', '2027-02-15'];
  const workVal = d => { const w = P(d).getDay(); return w === 0 || w === 6 || HOL.includes(d) ? 0 : 1; };
  const workBetween = (a, b) => { let n = 0, d = a; while (d < b) { d = addD(d, 1); n += workVal(d); } return n; };
  const nthWorkday = (first, n) => { let d = addD(first, -1), k = 0; while (k < n) { d = addD(d, 1); k += workVal(d); } return d; };
  const LS = {get: (k, f) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? f : v; } catch (x) { return f; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (x) {} }};
  const DNI = id => DN.findIndex(p => p.id === id), DNP = id => DN[DNI(id)];
  const fire = () => { try { dispatchEvent(new CustomEvent('em-ops')); } catch (x) {} };

  /* ---------- people and roles ---------- */
  const WHO = {sys: 'Hub (automatic)', dir: 'Director, Advancement Services', sav: 'Senior Associate VP', c: 'Gifts & Data Coordinators', go: 'Gift officers and Annual Giving', fin: 'Finance', sp: 'School partners', don: 'Donor'};
  const ADDR = {dir: 'as-director@example.edu', sav: 'ia-savp@example.edu', c: 'gifts-data@example.edu', go: 'gift-officers@example.edu', fin: 'finance-close@example.edu', sp: 'school-partners@example.edu'};
  const COORDS = ['Coordinator A', 'Coordinator B', 'Coordinator C'];
  const OFFICERS = [...new Set(DN.map(p => p.fr))];
  const SCHOOLS = ['School of the Arts', 'School of Communication', 'Emerson Prison Initiative'];
  const fundOf = g => g[3] || '';
  const KIND = {ask: 'Question', handoff: 'Handoff', approve: 'Approval', confirm: 'Confirmation', note: 'Message', doc: 'Document', addr: 'New address', emp: 'Employer for matching', anon: 'Honor roll listing', name: 'Name or salutation', pref: 'Contact preference', rcpt: 'Receipt copy'};

  /* ---------- the lifecycle for what donors send ---------- */
  const LIFE = ['received', 'review', 'validated', 'approval', 'processed', 'confirmed', 'closed'];
  const LIFE_T = {received: 'Received', review: 'In review', validated: 'Validated', approval: 'Approval required', processed: 'Processed', confirmed: 'Confirmed', closed: 'Closed'};
  const LIFE_W = {received: 'Submission acknowledged', review: 'Completeness and document checks', validated: 'Verified against the record and the source', approval: 'Routed to the person who decides', processed: 'The record is updated, with a change ID', confirmed: 'The donor is told the outcome', closed: 'Evidence kept, audit history complete'};
  const SRC = 'The request came from the donor’s own portal or the email on record';
  const FLOW = {
    doc: {complete: 'A file is attached, and it is the document asked for', source: 'Names, amounts and dates match the gift or pledge record', approve: '', rec: 'Document filed to the gift record', field: 'doc', value: m => `${m.doc}: ${m.file}`, tell: m => `Thank you. We filed your ${String(m.doc).toLowerCase()} with your gift record. Nothing more is needed for it.`},
    addr: {complete: 'Street, city, state and ZIP are all there', source: 'USPS format checked. ' + SRC, approve: '', rec: 'Preferred address updated; the old address is kept as previous', field: 'addr', value: m => m.addr, tell: m => `Your new address is on your record: ${m.addr}. Thank you for letting us know.`},
    emp: {complete: 'An employer is named', source: 'Employer checked in the matching-gift database (synthetic)', approve: '', rec: 'Employer added; Annual Giving is told the gift may be matched', field: 'emp', value: m => m.emp, tell: () => 'Thank you. Your employer is on your record. If your company matches gifts, submit the match request through its portal and we will confirm it when it arrives.'},
    anon: {complete: 'The request says which listings it covers', source: SRC, approve: 'The Director approves anonymity, because it changes every report, list and honor roll', rec: 'Anonymous flag set: hidden in every report, list and honor roll', field: 'anon', value: () => 'Anonymous in honor rolls and lists', tell: () => 'Your gifts will be listed as anonymous in the honor roll and in every list we share. Thank you.'},
    name: {complete: 'The new name or salutation is spelled out', source: SRC, approve: 'The Director approves changes to the name or credit on gift records', rec: 'Name and salutation updated for future gifts and letters; past receipts stay as issued', field: 'name', value: m => m.newName, tell: m => `We updated your record to “${m.newName}” for future letters and receipts.`},
    pref: {complete: 'The preference is clear', source: SRC, approve: '', rec: 'Contact preference updated and solicit codes applied', field: 'pref', value: m => m.pref, tell: m => `Done: ${String(m.pref).toLowerCase()}. Your solicit codes are updated.`},
    rcpt: {complete: 'The gift is identified', source: 'The gift is posted and its receipt was issued', approve: '', rec: 'Receipt copy issued and logged', field: 'rcptCopy', value: m => `Copy of the receipt for ${m.gift}`, tell: m => `A copy of the receipt for your gift of ${m.gift} is on its way to the email on your record.`}};
  const AUTH = ['dir'];   // approvals that change credit, names or anonymity

  /* ---------- seed messages (synthetic) ---------- */
  const SEED = [
    {id: 'E-101', from: 'c', ow: 'Coordinator A', to: 'fin', kind: 'ask', subj: 'Deposit variance on lockbox batch B-1214-01', sent: '2026-12-14', due: '2026-12-16', need: 1, st: 'open', thread: [{by: 'c', at: '2026-12-14', t: 'Lockbox batch B-1214-01 is $350 over the bank deposit. One check may have been scanned twice. Can you confirm the deposit detail so we can post it?'}]},
    {id: 'E-102', from: 'go', fr: 'Annual Giving', to: 'c', ow: 'Coordinator B', kind: 'handoff', subj: 'Card update list: monthly donors whose cards expire in January', sent: '2026-12-11', due: '2026-12-15', need: 1, st: 'open', thread: [{by: 'go', at: '2026-12-11', t: 'We email the card update link on 12/15. Please send the list of monthly donors whose cards expire 1/27, with solicit codes applied.'}]},
    {id: 'E-103', from: 'go', fr: 'MGO 1', to: 'dir', dn: '10-21877', kind: 'ask', subj: 'Morgan Ellis: how to count the DAF grant against the media lab proposal', sent: '2026-12-10', due: '2026-12-18', need: 1, st: 'open', thread: [{by: 'go', at: '2026-12-10', t: 'The $25,000 grant came from Morgan’s donor-advised fund. If the $100,000 proposal is accepted in January, how do we report the grant against it?'}]},
    {id: 'E-104', from: 'dir', to: 'sav', kind: 'approve', subj: 'Approve year-end temporary help (option B)', sent: '2026-12-09', due: '2026-12-16', need: 2, st: 'open', thread: [{by: 'dir', at: '2026-12-09', t: 'Option B keeps receipts within 2 business days through the year-end surge. The costed options are under Team → Budget and year-end staffing. I need your approval to book the help for Dec 18.'}]},
    {id: 'E-105', from: 'sp', sch: 'School of the Arts', to: 'c', ow: 'Coordinator C', kind: 'ask', subj: 'Scholarship donors for the spring luncheon invitations', sent: '2026-12-10', due: '2026-12-23', need: 3, st: 'open', thread: [{by: 'sp', at: '2026-12-10', t: 'Could you send the list of current scholarship donors, with anonymous donors left out, by Dec 23? Invitations go out Jan 11.'}]},
    {id: 'E-106', from: 'fin', to: 'dir', kind: 'confirm', subj: 'November close: sign the tie-out', sent: '2026-12-07', due: '2026-12-08', need: 0, st: 'answered', read: true, thread: [{by: 'fin', at: '2026-12-07', t: 'November ties out with three reconciling items. Please sign by business day 6.'}, {by: 'dir', at: '2026-12-08', t: 'Signed. All three items are explained in the close note.'}]},
    {id: 'E-107', from: 'c', ow: 'Coordinator A', to: 'go', fr: 'Gift planning', dn: '10-03391', kind: 'note', subj: 'Evelyn Shaw: December statement returned from her old address', sent: '2026-12-09', due: '2026-12-17', need: 1, st: 'open', thread: [{by: 'c', at: '2026-12-09', t: 'Her December statement came back. She also sent a new address through her portal (E-111). Please hold any mailing until we update the record.'}]},
    {id: 'E-111', from: 'don', dn: '10-03391', to: 'c', ow: 'Coordinator A', kind: 'addr', addr: '200 Example Lane, Apt 4B, Lexington, MA 02421', moved: '2026-12-01', subj: 'New mailing address', sent: '2026-12-11', due: '2026-12-18', need: 1, st: 'received', thread: [{by: 'don', at: '2026-12-11', t: 'I moved on December 1. Please send my mail to 200 Example Lane, Apt 4B, Lexington, MA 02421.'}, {by: 'sys', at: '2026-12-11', t: 'Received Fri, Dec 11. Advancement Services checks it and replies here.'}]},
    {id: 'E-112', from: 'don', dn: '10-21877', to: 'go', fr: 'MGO 1', kind: 'ask', subj: 'Can my donor-advised fund grant pay a pledge?', sent: '2026-12-11', due: '2026-12-17', need: 0, st: 'received', thread: [{by: 'don', at: '2026-12-11', t: 'If I make a pledge next year, can a grant from my donor-advised fund pay it?'}, {by: 'sys', at: '2026-12-11', t: 'Received Fri, Dec 11. Your gift officer replies here.'}, {by: 'go', at: '2026-12-11', int: true, t: 'Staff note: he is weighing the $100,000 media lab proposal. Leave it out of the reply; I will raise it at the January meeting.'}]},
    {id: 'E-113', from: 'don', dn: '40-02215', to: 'c', ow: 'Coordinator B', kind: 'doc', doc: 'Grant award letter', file: 'award-letter.pdf', subj: 'Award letter for the first pledge payment', sent: '2026-12-10', due: '2026-12-17', need: 2, st: 'received', thread: [{by: 'don', at: '2026-12-10', t: 'Attached is the foundation’s award letter for the first $50,000 payment.'}, {by: 'sys', at: '2026-12-10', t: 'Received Thu, Dec 10. Advancement Services checks it and replies here.'}]},
    {id: 'E-114', from: 'don', dn: '20-77104', to: 'c', ow: 'Coordinator C', kind: 'emp', emp: 'Northshore Health (synthetic)', subj: 'My employer, for matching gifts', sent: '2026-12-14', due: '2026-12-18', need: 1, st: 'received', thread: [{by: 'don', at: '2026-12-14', t: 'You asked about my employer. I work at Northshore Health, and I think they match gifts.'}, {by: 'sys', at: '2026-12-14', t: 'Received Mon, Dec 14. Advancement Services checks it and replies here.'}]},
    {id: 'E-115', from: 'don', dn: '10-48213', to: 'c', ow: 'Coordinator B', kind: 'anon', subj: 'Please list my gifts anonymously in the honor roll', sent: '2026-12-14', due: '2027-01-08', need: 2, st: 'received', thread: [{by: 'don', at: '2026-12-14', t: 'Please list my gifts, and the employer match, as anonymous in the honor roll and any lists.'}, {by: 'sys', at: '2026-12-14', t: 'Received Mon, Dec 14. Advancement Services checks it and replies here.'}]}];

  /* ---------- message store ---------- */
  const MK = 'em-msgs-v1';
  const mload = () => LS.get(MK, {add: [], upd: {}});
  let CACHE = null;
  const mfire = () => { CACHE = null; fire(); };
  function all() { if (CACHE) return CACHE; const s = mload(); return (CACHE = SEED.concat(s.add).map(m => { const u = s.upd[m.id] || {}; return Object.assign({}, m, u, {thread: (m.thread || []).concat(u.more || [])}); })); }
  const get = id => all().find(m => m.id === id);
  function patch(id, p) { const s = mload(); s.upd[id] = Object.assign(s.upd[id] || {}, p); LS.set(MK, s); mfire(); }
  function reply(id, by, text, extra, int) { const s = mload(), u = s.upd[id] || (s.upd[id] = {}); (u.more = u.more || []).push(Object.assign({by, at: TODAY, t: text}, int ? {int: true} : {})); Object.assign(u, extra || {}); LS.set(MK, s); mfire(); }
  function add(m) {
    const s = mload(), n = SEED.length + s.add.length + 1;
    const msg = Object.assign({id: 'E-' + (500 + n), sent: TODAY, st: m.from === 'don' ? 'received' : 'open', thread: [{by: m.from, at: TODAY, t: m.body || ''}]}, m);
    if (msg.from === 'don') msg.thread.push({by: 'sys', at: TODAY, t: `Received ${nice(TODAY)}. Advancement Services checks it and replies here.`});
    delete msg.body; s.add.push(msg); LS.set(MK, s); mfire(); return msg;
  }
  const isClient = m => m.from === 'don' || m.to === 'don';
  const lifeOf = m => !FLOW[m.kind] ? null : m.st === 'open' ? 'received' : LIFE.includes(m.st) ? m.st : null;
  const DONE = ['answered', 'closed', 'held'];

  /* ---------- the risk rule: email unlocks only when the timeline says a date will slip ---------- */
  function risk(m) {
    if (DONE.includes(m.st)) return {k: 'done', t: m.st === 'held' ? 'Held' : m.st === 'closed' ? 'Closed' : 'Answered', email: false, why: ''};
    if (m.st === 'processed' || m.st === 'confirmed') return {k: 'done', t: LIFE_T[m.st], email: false, why: ''};
    if (!m.due) return {k: 'ok', t: 'On track', email: false, why: 'No due date. Stays in the hub.'};
    if (m.due < TODAY) { const n = workBetween(m.due, TODAY); return {k: 'late', t: 'Too late', email: true, why: `Due <b>${nice(m.due)}</b>, ${n} working day${n === 1 ? '' : 's'} ago. <b>Email now</b> and tell the Director.`}; }
    const left = workBetween(TODAY, m.due), need = m.need || 0, slack = left - need, base = `<b>${left} working day${left === 1 ? '' : 's'}</b> to ${nice(m.due)}; the steps after the answer need <b>${need}</b>.`;
    if (slack < 0) return {k: 'delay', t: 'Will be late', email: true, why: `${base} Even an answer today finishes <b>${-slack} working day${slack === -1 ? '' : 's'} late</b>. <b>Email unlocked.</b>`};
    if (slack === 0) return {k: 'delay', t: 'Answer today', email: true, why: `${base} No spare day: <b>without an answer today the date slips</b>. <b>Email unlocked.</b>`};
    if (slack <= 2) return {k: 'tight', t: 'Tight', email: false, why: `${base} ${slack} spare working day${slack === 1 ? '' : 's'}. A reminder shows here. Email stays off.`};
    return {k: 'ok', t: 'On track', email: false, why: `${base} ${slack} spare working days. Email stays off.`};
  }
  const chip = r => `<span class="eo-r eo-${r.k}">${E(r.t)}</span>`;

  /* ---------- backup coverage ---------- */
  const OK_ = 'em-ooo-v1', BK_ = 'em-backup-v1';
  const OOO0 = [{who: 'Coordinator C', from: '2026-12-14', to: '2026-12-15', why: 'Raiser’s Edge training (synthetic)'}, {who: 'Coordinator B', from: '2026-12-21', to: '2027-01-01', why: 'Holiday leave (synthetic)'}];
  const BK0 = {'Director': 'Coordinator A', 'Coordinator A': 'Coordinator B', 'Coordinator B': 'Coordinator A', 'Coordinator C': 'Coordinator A'};
  const ooo = () => LS.get(OK_, OOO0), backup = () => Object.assign({}, BK0, LS.get(BK_, {}));
  const outOn = (who, d) => ooo().find(o => o.who === who && d >= o.from && d <= o.to) || null;
  const owNow = (who, d = TODAY) => { if (!who || !outOn(who, d)) return who; const b = backup()[who]; return b && !outOn(b, d) ? b : 'Director'; };
  function taskCover(d) {
    return COV.map(r => { const codes = r[1].split(' '), ppl = COV_COLS.map((c, i) => [c, codes[i]]);
      const prim = ppl.filter(x => x[1] === 'P' && !outOn(x[0], d)).map(x => x[0]), back = ppl.filter(x => x[1] === 'B' && !outOn(x[0], d)).map(x => x[0]), away = ppl.filter(x => x[1] === 'P' && outOn(x[0], d)).map(x => x[0]);
      return {t: r[0], prim, back, away, by: prim.length ? prim : back.slice(0, 1), state: prim.length ? (away.length ? 'shared' : 'ok') : back.length ? 'backup' : 'gap'}; });
  }

  /* ---------- the record: what processed changes and record-health fixes write, with history ---------- */
  const RK = 'em-rec-v1';
  const rload = () => LS.get(RK, {pers: {}, log: [], n: 0});
  const PF = {addr: 'Preferred address', emp: 'Employer', anon: 'Honor roll listing', name: 'Name and salutation', pref: 'Contact preference', doc: 'Document on file', email: 'Email', rcptCopy: 'Receipt copy'};
  const person = dn => rload().pers[dn] || {};
  function recUpdate(dn, f, v, meta = {}) {
    const s = rload(), r = s.pers[dn] || (s.pers[dn] = {}); s.n = (s.n || 0) + 1;
    const id = 'R-' + s.n, prev = r[f] && !Array.isArray(r[f]) ? r[f].v : '', e = {id, v, on: TODAY, src: meta.src || '', by: meta.by || 'Advancement Services'};
    if (f === 'doc' || f === 'rcptCopy') (r[f] = Array.isArray(r[f]) ? r[f] : []).unshift(e); else r[f] = e;
    s.log.unshift({id, dn, f, from: prev, to: v, on: TODAY, src: e.src, by: e.by}); s.log = s.log.slice(0, 300);
    LS.set(RK, s); fire(); return id;
  }
  function logEvent(what, ev, by) { const s = rload(); s.log.unshift({id: '', dn: '', f: 'event', to: what, ev, on: TODAY, by: by || 'Advancement Services'}); LS.set(RK, s); }

  /* ---------- record health: extra synthetic issues, and how each one is resolved ---------- */
  const EXTRA = {'10-03391': [['Address', 'warn', 'December statement returned 12/9 from the old address', 'addr']], '40-02215': [['Trustee email', 'warn', 'Email to the trustee bounced 12/9', 'email']]};
  const CHK_TYPE = {'Employer': 'emp', 'Address': 'addr', 'Trustee email': 'email', 'Email': 'email'};
  const ResK = 'em-res-v1';
  const resAll = () => LS.get(ResK, {});
  const valid = {addr: v => /\b\d{5}(-\d{4})?\b/.test(v) && /,/.test(v), email: v => /^[^@\s]+@example(-[a-z]+)?\.(edu|org|com)$/i.test(v), emp: v => v.trim().length > 1};
  function checksFor(p) {
    const ex = EXTRA[p.id] || [], pr = person(p.id), res = resAll();
    const base = p.checks.filter(c => !ex.some(x => x[0] === c[0])).map(c => [c[0], c[1], c[2], c[1] !== 'ok' ? CHK_TYPE[c[0]] || '' : '']).concat(ex);
    return base.map(c => { const key = p.id + '|' + c[0], r = res[key], f = c[3], upd = f && pr[f] && !Array.isArray(pr[f]) ? pr[f] : null;
      if (c[1] === 'ok' && !r) return {n: c[0], st: 'ok', d: c[2]};
      if (!f) return {n: c[0], st: 'info', d: c[2] + ' (a fundraising flag, not a data error)'};
      const pass = !!(upd && valid[f] && valid[f](upd.v));
      if (r && r.stage === 'closed') return {n: c[0], st: 'ok', d: `${upd ? upd.v : ''} · closed with evidence ${nice(r.closedOn)}`, key, r};
      if (pass) return {n: c[0], st: 'validated', d: `${upd.v} (${upd.id}${upd.src ? ' from ' + upd.src : ''}). Re-check passed.`, key, f, r};
      return {n: c[0], st: r ? 'failed' : 'open', d: c[2] + (r ? ' · corrected, but the re-check still fails' : ''), key, f}; });
  }

  /* ---------- styles ---------- */
  const st = document.createElement('style'); st.textContent = `
.eo-r{display:inline-block;font-size:12px;font-weight:700;border-radius:10px;padding:1px 8px;white-space:nowrap;border:1px solid transparent}
.eo-ok{background:var(--green-pale);color:var(--green)}.eo-tight{background:var(--amber-pale);color:var(--amber)}.eo-delay{background:#f8e6ea;color:#9b1d3a;border-color:#e7b9c4}.eo-late{background:#9b1d3a;color:#fff}.eo-done{background:var(--soft);color:var(--muted)}
.eo-bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;background:var(--paper);border:1px solid var(--line);border-left:5px solid var(--accent);padding:10px 14px;margin:0 0 14px}
.eo-bar b.lab{font-size:13px;color:var(--muted);margin-right:2px}.eo-seg{display:inline-flex;flex-wrap:wrap;border:1px solid var(--line);border-radius:18px;overflow:hidden}
.eo-seg button{font:inherit;font-size:13.5px;border:0;background:var(--paper);color:var(--ink);padding:5px 12px;cursor:pointer;border-right:1px solid var(--line)}.eo-seg button:last-child{border-right:0}.eo-seg button[aria-pressed=true]{background:var(--accent);color:#fff;font-weight:700}
.eo-bar select,.eo-f select,.eo-f input,.eo-f textarea{font:inherit;font-size:14.5px;padding:6px 8px;border:1px solid var(--line);border-radius:6px;background:#fff;color:var(--ink)}
.eo-note{font-size:13px;color:var(--muted)}.eo-btn{font:inherit;font-size:14px;border:1px solid var(--accent);background:var(--accent);color:#fff;border-radius:7px;padding:6px 13px;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;gap:6px}
.eo-btn.ghost{background:#fff;color:var(--accent)}.eo-btn.red{background:#9b1d3a;border-color:#9b1d3a}.eo-btn[disabled]{opacity:.45;cursor:not-allowed}
.eo-acts{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:10px 0}
.eo-lock{display:flex;gap:10px;align-items:flex-start;background:var(--soft);border:1px dashed var(--line);padding:10px 14px;font-size:14px;color:var(--muted)}.eo-lock b{color:var(--ink)}
.eo-tiles{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:10px 0 14px}.eo-tiles>div{border:1px solid var(--line);background:#fff;padding:9px 12px}.eo-tiles b{display:block;font-size:24px;color:var(--ink)}.eo-tiles span{font-size:13px;color:var(--muted)}.eo-tiles .hot b{color:#9b1d3a}
.eo-list{display:flex;flex-direction:column;gap:8px;margin:6px 0 14px}
.eo-row{display:grid;grid-template-columns:110px 1fr auto;gap:12px;align-items:center;text-align:left;width:100%;font:inherit;background:#fff;border:1px solid var(--line);border-left:4px solid var(--line);padding:9px 12px;cursor:pointer;color:var(--ink)}
.eo-row:hover{border-color:var(--accent)}.eo-row.k-delay,.eo-row.k-late{border-left-color:#9b1d3a}.eo-row.k-tight{border-left-color:var(--amber)}.eo-row.k-ok{border-left-color:var(--green)}
.eo-row b{display:block}.eo-row small{display:block;color:var(--muted);font-size:13px}.eo-row .when{text-align:right;font-size:13px;color:var(--muted);white-space:nowrap}
.eo-why{background:var(--soft);border:1px solid var(--line);padding:8px 11px;font-size:14px;margin:8px 0}.eo-why.k-delay,.eo-why.k-late{background:#f8e6ea;border-color:#e7b9c4}.eo-why.k-tight{background:var(--amber-pale)}
.eo-th{display:flex;flex-direction:column;gap:8px;margin:10px 0}.eo-m{border:1px solid var(--line);padding:8px 11px;max-width:88%;background:#fff}.eo-m.me{align-self:flex-end;background:var(--pale)}.eo-m.sys{align-self:center;background:var(--soft);font-size:13.5px;color:var(--muted)}
.eo-m.int{background:#fffaf0;border:1px dashed var(--gold)}.eo-m small{display:block;font-size:12px;color:var(--muted);margin-bottom:2px}.eo-m.int small b{color:var(--gold)}
.eo-aud{display:inline-block;font-size:12px;font-weight:700;border-radius:10px;padding:1px 8px;margin-left:6px}.eo-aud.int{background:var(--gold-pale);color:var(--gold)}.eo-aud.cli{background:var(--slate-pale);color:var(--slate)}
.eo-life{display:flex;flex-wrap:wrap;gap:4px;margin:8px 0;padding:0;list-style:none}.eo-life li{font-size:12.5px;padding:3px 8px;border-radius:12px;background:var(--soft);color:var(--muted);border:1px solid var(--line)}.eo-life li.d{background:var(--green-pale);color:var(--green)}.eo-life li.c{background:var(--accent);color:#fff;font-weight:700}.eo-life li.s{text-decoration:line-through;opacity:.7}
.eo-step{background:var(--soft);border:1px solid var(--line);border-left:5px solid var(--accent);padding:9px 12px;margin:8px 0;font-size:14.5px}.eo-step label{display:flex;gap:8px;align-items:flex-start;margin:4px 0;font-size:14px}
.eo-f{display:grid;gap:8px}.eo-f label{display:grid;gap:3px;font-size:13.5px;color:var(--muted)}.eo-2{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.eo-tbl{width:100%;border-collapse:collapse;font-size:14px}.eo-tbl th,.eo-tbl td{text-align:left;padding:7px 8px;border-bottom:1px solid var(--line);vertical-align:top}.eo-tbl th{font-size:12.5px;color:var(--muted)}
.eo-pill{display:inline-block;font-size:12px;font-weight:700;padding:2px 8px;border-radius:10px;background:var(--soft);color:var(--muted)}.eo-pill.ok{background:var(--green-pale);color:var(--green)}.eo-pill.warn{background:var(--amber-pale);color:var(--amber)}.eo-pill.bad{background:#f8e6ea;color:#9b1d3a}
.eo-chk{list-style:none;padding:0;margin:0;display:grid;gap:6px}.eo-chk li{display:grid;grid-template-columns:22px 1fr auto;gap:6px;align-items:start;font-size:14px}.eo-chk li i{font-style:normal;font-weight:700}.eo-chk .ok i{color:var(--green)}.eo-chk .open i,.eo-chk .failed i{color:var(--amber)}.eo-chk .validated i{color:var(--slate)}.eo-chk span b{display:block}
.eo-res{background:var(--soft);border:1px solid var(--line);border-left:5px solid var(--accent);padding:10px 12px;margin:6px 0}
#eoAx{position:fixed;right:18px;bottom:18px;z-index:80;display:flex;align-items:center;gap:8px;background:var(--accent);color:#fff;border:0;border-radius:999px;padding:11px 18px;font:700 15px/1 var(--serif);box-shadow:0 8px 24px rgba(0,0,0,.2);cursor:pointer}
#eoPane{position:fixed;top:0;right:0;bottom:0;z-index:90;width:min(480px,100vw);background:#fff;border-left:1px solid var(--line);box-shadow:-12px 0 32px rgba(0,0,0,.14);display:flex;flex-direction:column;font:15px/1.5 var(--serif);color:var(--ink);transform:translateX(105%);transition:transform .18s ease;visibility:hidden}
#eoPane.on{transform:none;visibility:visible}#eoPane .h{padding:14px 16px 10px;border-bottom:1px solid var(--line)}#eoPane .h>b{font-size:18px}#eoPane .h small{display:block;color:var(--muted);font-size:12.5px}
#eoPane form{display:flex;gap:6px;margin-top:10px}#eoPane input{flex:1;font:inherit;font-size:16px;border:2px solid var(--accent);border-radius:10px;padding:8px 12px}#eoPane .go{background:var(--accent);color:#fff;border:0;border-radius:10px;padding:0 14px;font:inherit;font-weight:700;cursor:pointer}
#eoPane .chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}#eoPane .chips button{font:inherit;font-size:13px;border:0;background:var(--pale);color:var(--accent);border-radius:14px;padding:4px 10px;cursor:pointer}
#eoPane .r{flex:1;overflow:auto;padding:12px 16px}#eoPane .r h4{color:var(--accent);margin:12px 0 6px;font-size:16px}#eoPane .r .cd{border:1px solid var(--line);border-radius:10px;padding:9px 12px;margin:0 0 8px}#eoPane .x{float:right;background:#fff;border:1px solid var(--line);border-radius:8px;padding:4px 10px;cursor:pointer;font:inherit;font-size:14px}
#eoPane .foot{border-top:1px solid var(--line);padding:10px 16px;font-size:12.5px;color:var(--muted)}
.eo-warn{display:block;color:#9b1d3a;font-size:13px;font-weight:700;margin-top:3px}[data-guard-bad]{outline:2px solid #9b1d3a!important}
#eoAlert{position:fixed;left:50%;bottom:22px;transform:translate(-50%,20px);z-index:2147483000;max-width:min(560px,calc(100% - 24px));background:#9b1d3a;color:#fff;font:700 14.5px/1.4 var(--serif);border-radius:10px;padding:10px 14px;opacity:0;pointer-events:none;transition:opacity .2s,transform .2s}#eoAlert.on{opacity:1;transform:translate(-50%,0)}
body:not(.eo-portal){padding-bottom:76px}
body.eo-portal>*:not(#eoPortal):not(dialog):not(script):not(style):not(#eoAlert){display:none!important}
#eoPortal{min-height:100vh;background:var(--bg)}#eoPortal .top{background:var(--accent-dk);color:#fff;padding:12px 20px;display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center}#eoPortal .top b{font-size:18px}#eoPortal .top span{font-size:13px;opacity:.85}#eoPortal .top .who{margin-left:auto;font-size:13.5px}
#eoPortal .top button{font:inherit;font-size:13px;background:transparent;color:#fff;border:1px solid rgba(255,255,255,.6);border-radius:6px;padding:2px 10px;margin-left:8px;cursor:pointer}
#eoPortal main{max-width:880px;margin:0 auto;padding:20px 16px 40px}#eoPortal .tabs2{display:flex;flex-wrap:wrap;gap:4px;border-bottom:2px solid var(--line);margin:14px 0}#eoPortal .tabs2 button{font:inherit;font-size:15px;border:0;background:none;padding:8px 12px;cursor:pointer;color:var(--muted);border-bottom:3px solid transparent;margin-bottom:-2px}#eoPortal .tabs2 button[aria-selected=true]{color:var(--accent);border-bottom-color:var(--accent);font-weight:700}
#eoPortal .cardp{background:#fff;border:1px solid var(--line);padding:14px 16px;margin:0 0 12px}#eoPortal .sign{max-width:540px;margin:30px auto}#eoPortal h1{font-size:26px;margin:0 0 6px}
.eo-q{display:flex;flex-wrap:wrap;gap:6px}.eo-q button{font:inherit;font-size:14px;border:1px solid var(--line);background:#fff;border-radius:8px;padding:7px 11px;cursor:pointer;text-align:left}.eo-q button:hover{border-color:var(--accent)}
.eo-ans{border:1px solid var(--line);border-left:5px solid var(--accent);background:#fff;padding:10px 14px;margin:10px 0}.eo-ans.no{border-left-color:var(--muted)}.eo-ans small{display:block;color:var(--muted);font-size:12.5px;font-weight:700;text-transform:none}
@media(max-width:700px){.eo-tiles{grid-template-columns:1fr 1fr}.eo-row{grid-template-columns:1fr;gap:4px}.eo-row .when{text-align:left}.eo-2{grid-template-columns:1fr}.eo-m{max-width:100%}}`;
  document.head.appendChild(st);
  const SYN = '<p class="eo-note"><b>Synthetic demonstration only.</b> Do not enter real donor, gift, payment or confidential institutional information.</p>';

  /* ---------- one dialog: the hub's own ---------- */
  let CUR = {id: '', v: '', who: ''};
  const say = (t, id = 'eoMsg') => { const el = document.getElementById(id); if (el) el.innerHTML = t; };
  const lab = (b, m, viewer) => b === 'sys' ? 'Hub' : b === 'don' ? (DNP(m.dn) || {}).name || 'Donor' : b === 'c' && m.ow ? owNow(m.ow) : b === 'go' && m.fr ? m.fr : b === 'sp' && m.sch ? m.sch : WHO[b] || b;
  const meta = m => [m.dn ? `<b>${E((DNP(m.dn) || {}).name || m.dn)}</b> · record ${E(m.dn)}` : '', m.ow ? `assigned to ${E(owNow(m.ow))}${owNow(m.ow) !== m.ow ? ` (covering for ${E(m.ow)})` : ''}` : '', m.fr ? E(m.fr) : '', m.sch ? E(m.sch) : ''].filter(Boolean).join(' · ');
  const evidence = m => [m.kind === 'doc' && m.file ? `File ${m.file}` : '', m.chk ? `checked by ${m.chk.by} on ${nice(m.chk.on)}` : '', m.appr ? `approved by ${m.appr.by} on ${nice(m.appr.on)}` : '', m.recChg ? `record change ${m.recChg}` : '', m.procOn ? `processed ${nice(m.procOn)}` : ''].filter(Boolean).join('; ');
  function lifeHTML(m, viewer) {
    const L = lifeOf(m), F = FLOW[m.kind]; if (!L || m.st === 'held') return '';
    const at = LIFE.indexOf(L), skip = k => k === 'approval' && !F.approve;
    const bar = `<ol class="eo-life">${LIFE.map((k, i) => `<li class="${skip(k) ? 's' : i < at || L === 'closed' ? 'd' : i === at ? 'c' : ''}" title="${E(LIFE_W[k])}${skip(k) ? ': not required for this kind' : ''}">${E(LIFE_T[k])}</li>`).join('')}</ol>`;
    if (viewer === 'don') return bar;
    const ck = (id, t, dis, note) => `<label><input type="checkbox" id="${id}"${dis ? ' disabled' : ''}><span>${E(t)}${note ? `<br><b style="color:#9b1d3a">${E(note)}</b>` : ''}</span></label>`;
    let s = '';
    if (L === 'received') s = `<b>Received</b> ${nice(m.sent)}: acknowledged on the donor’s page.<div class="eo-acts"><button type="button" class="eo-btn" data-eo-life="review">Start review</button>${m.kind === 'doc' ? '<button type="button" class="eo-btn ghost" data-eo-life="hold">Hold as a repeat</button>' : ''}</div>`;
    else if (L === 'review') { const nf = m.kind === 'doc' && !m.file;
      s = `<b>In review:</b> both checks are needed before the record can change.${ck('eoC1', F.complete, nf, nf ? 'No file is attached. Ask for it first.' : '')}${ck('eoC2', F.source, nf)}<div class="eo-acts"><button type="button" class="eo-btn" data-eo-life="validated"${nf ? ' disabled' : ''}>Mark validated</button>${nf ? '<button type="button" class="eo-btn ghost" data-eo-life="askfile">Ask them for the file</button>' : ''}</div>`; }
    else if (L === 'validated') s = F.approve ? `<b>Validated</b>${m.chk ? ` by ${E(m.chk.by)}` : ''}. This needs a decision: ${E(F.approve)}.<div class="eo-acts"><button type="button" class="eo-btn" data-eo-life="approval">Send to the Director for approval</button></div>`
      : `<b>Validated</b>${m.chk ? ` by ${E(m.chk.by)}` : ''}. No approval needed for this kind.<div class="eo-acts"><button type="button" class="eo-btn" data-eo-life="processed">Update the record</button></div><p class="eo-note">Writes to the synthetic record: ${E(F.rec)}. Logged with a change ID.</p>`;
    else if (L === 'approval') s = AUTH.includes(viewer) ? `<b>Approval required.</b>${ck('eoC3', F.approve)}<div class="eo-acts"><button type="button" class="eo-btn" data-eo-life="processed">Approve and update the record</button></div>` : `<b>Waiting for the Director.</b> ${E(F.approve)}. ${E(WHO[viewer] || 'This role')} can follow it here but cannot approve it.`;
    else if (L === 'processed') s = `<b>Processed</b> ${nice(m.procOn)}: ${E(F.rec)}${m.recChg ? ` (change <b>${E(m.recChg)}</b>)` : ''}.${m.appr ? ` Approved by ${E(m.appr.by)}.` : ''}<div class="eo-acts"><button type="button" class="eo-btn" data-eo-life="confirmed">Tell the donor</button></div><p class="eo-note">They see: “${E(F.tell(m))}”</p>`;
    else if (L === 'confirmed') s = `<b>Confirmed:</b> the donor was told. Close it with the evidence kept.<div class="eo-f"><label>Evidence note (required)<textarea id="eoEv" rows="2">${E(evidence(m))}</textarea></label></div><div class="eo-acts"><button type="button" class="eo-btn" data-eo-life="closed">Close with evidence</button></div>`;
    else s = `<b>Closed</b>${m.closedBy ? ` by ${E(m.closedBy)}` : ''}. Evidence kept: ${E(m.ev || evidence(m))}`;
    return bar + `<div class="eo-step">${s}</div>`;
  }
  function threadHTML(m, viewer) {
    const staff = viewer !== 'don', cli = isClient(m), life = !!lifeOf(m);
    if (!staff) { if (!cli) return '<p class="eo-note">This message is not available on your page.</p>'; m = Object.assign({}, m, {thread: m.thread.filter(t => !t.int)}); }
    const r = risk(m), canAct = staff && !DONE.includes(m.st);
    const stuSt = () => { const L = lifeOf(m); return m.st === 'held' ? 'Already received' : m.st === 'answered' ? 'Answered' : !L || L === 'received' ? 'Received' : ['review', 'validated', 'approval'].includes(L) ? 'Being checked' : L === 'processed' ? 'Updated on your record' : 'Done'; };
    const waiting = m.from === viewer || m.ext || m.from === 'don';
    const em = r.email && staff && waiting ? emailFor(m, viewer) : null;
    return `<p class="eyebrow">${E(KIND[m.kind] || 'Message')} · ${E(m.id)}</p><h3 id="dlg-title">${E(m.subj)}</h3>
      ${staff ? `<p style="margin:0 0 6px">${chip(r)} <span class="eo-note">${E(lab(m.from, m))} → ${E(lab(m.to, m))} · sent ${nice(m.sent)}${m.due ? ` · <b>due ${nice(m.due)}</b>` : ''}</span>${cli ? '<span class="eo-aud cli">Donor correspondence</span>' : '<span class="eo-aud int">Internal: staff only</span>'}</p>` : `<p><span class="eo-r eo-ok">${E(stuSt())}</span> <span class="eo-note">sent ${nice(m.sent)}</span></p>`}
      ${staff && meta(m) ? `<p class="eo-note" style="margin:0 0 6px">${meta(m)}</p>` : ''}
      ${staff && r.why && !['processed', 'confirmed', 'closed'].includes(lifeOf(m)) ? `<div class="eo-why k-${r.k}">${r.why}</div>` : ''}
      ${m.kind === 'doc' ? `<p class="eo-note">Document: <b>${E(m.doc)}</b>${m.file ? ` · file <b>${E(m.file)}</b>` : ' · <b style="color:#9b1d3a">no file attached</b>'}</p>` : ''}
      ${m.kind === 'addr' ? `<p class="eo-note">New address from <b>${nice(m.moved)}</b>: ${E(m.addr)}</p>` : ''}
      ${m.kind === 'emp' ? `<p class="eo-note">Employer: <b>${E(m.emp)}</b></p>` : ''}
      ${lifeHTML(m, viewer)}
      <div class="eo-th">${m.thread.map(t => `<div class="eo-m ${t.by === 'sys' && !t.int ? 'sys' : t.int ? 'int' : t.by === viewer ? 'me' : ''}"><small>${t.int ? '<b>Staff only</b> · ' : ''}${E(lab(t.by, m))} · ${nice(t.at)}</small>${E(t.t)}</div>`).join('')}</div>
      ${DONE.includes(m.st) && !(staff && cli) ? '' : `${SYN}<div class="eo-f"><label>${staff && cli ? 'Write a reply or a staff-only note' : 'Reply here'}<textarea id="eoReply" rows="3" placeholder="${staff && cli ? 'A reply goes to the donor’s page. A staff note stays internal.' : 'Your reply stays with this message'}"></textarea></label></div>
      <div class="eo-acts">${staff && cli ? `<button type="button" class="eo-btn" data-eo-send>Reply to the donor</button><button type="button" class="eo-btn ghost" data-eo-note>Add a staff-only note</button>` : '<button type="button" class="eo-btn" data-eo-send>Send in the hub</button>'}
      ${canAct && !life && m.to === viewer ? '<button type="button" class="eo-btn ghost" data-eo-done>Mark answered</button>' : ''}
      ${canAct ? `<label class="eo-note">Hand off to <select data-eo-to><option value="">Choose</option>${['dir', 'sav', 'c', 'go', 'fin', 'sp'].filter(k => k !== m.to).map(k => `<option value="${k}">${WHO[k]}</option>`).join('')}</select></label>` : ''}</div>
      ${!staff ? '' : em ? `<div class="eo-acts"><a class="eo-btn red" href="${mailto(em)}">✉ ${m.from === 'don' ? 'Email them a notice' : 'Email now'} (${E(r.t)})</a><span class="eo-note">${m.from === 'don' ? 'The notice says a reply is waiting on their page, with no gift details.' : 'The email only points to the hub, with no donor details.'} Keep the answer here.</span></div>` : r.email ? `<p class="eo-note">⚠ <b>${E(r.t)}</b>: please answer here now. The sender may follow up by email.</p>` : r.k === 'done' ? '' : '<p class="eo-note">✉ Email is off: the timeline still has room. It unlocks by itself at <b>Answer today</b>.</p>'}`}
      <p class="eo-note" role="status" id="eoMsg"></p>`;
  }
  function emailFor(m, viewer) {
    const other = m.from === viewer ? m.to : m.from, r = risk(m);
    if (other === 'don') return {to: `donor-${m.dn}@example.org`, subj: 'Emerson Advancement: a reply is waiting on your donor page', body: 'Hello,\n\nThere is a reply for you on your Emerson donor page. For your privacy this email has no gift details.\n\nAdvancement Services, Emerson College (demo)'};
    return {to: ADDR[other] || '', subj: `Answer needed by ${nice(m.due)}: ${m.id}`, body: `Hello,\n\nA message in the Advancement Services hub needs your answer by ${nice(m.due)}.\nRisk: ${r.t}. ${r.why.replace(/<[^>]+>/g, '')}\n\nPlease reply in the hub so the answer stays with the gift or donor. This email has no donor details by design.\n\n${WHO[viewer] || ''}`};
  }
  const mailto = e => `mailto:${encodeURIComponent(e.to)}?subject=${encodeURIComponent(e.subj)}&body=${encodeURIComponent(e.body)}`;
  function openThread(id, viewer, who) {
    const m = get(id); if (!m) return;
    if (viewer === 'don' && (!isClient(m) || m.dn !== PORTAL_DN)) return;
    CUR = {id, v: viewer, who: who || ''};
    if (viewer === 'don') patch(id, {donRead: true}); else if (m.to === viewer && !m.read) patch(id, {read: true});
    H.openDlg(`<div class="eo-wrap">${threadHTML(get(id), viewer)}</div>`);
  }
  const reopen = () => openThread(CUR.id, CUR.v, CUR.who);

  /* ---------- 2. Team messages ---------- */
  const VK = 'em-view-v1';
  const VIEWERS = [['dir', 'Director, Advancement Services', ''], ['sav', 'Senior Associate VP', '']].concat(COORDS.map(c => ['c', c, c]), OFFICERS.map(o => ['go', 'Gift officer: ' + o, o]), [['fin', 'Finance', '']], SCHOOLS.map(s => ['sp', 'School partner: ' + s, s]));
  let VIEW = LS.get(VK, {k: 'dir', who: ''});
  const sees = (m, v = VIEW) => {
    if (v.k === 'dir' || v.k === 'sav') return true;
    if (v.k === 'c') return (m.to === 'c' || m.from === 'c') && (!m.ow || owNow(m.ow) === v.who);
    if (v.k === 'go') return (m.to === 'go' || m.from === 'go') && (!m.fr || m.fr === v.who);
    if (v.k === 'fin') return m.to === 'fin' || m.from === 'fin';
    if (v.k === 'sp') return (m.to === 'sp' || m.from === 'sp') && (!m.sch || m.sch === v.who);
    return false;
  };
  const order = (a, b) => { const R = {late: 0, delay: 1, tight: 2, ok: 3, done: 4}; return R[risk(a).k] - R[risk(b).k] || String(a.due || '9').localeCompare(String(b.due || '9')); };
  const row = m => { const r = risk(m), last = m.thread.filter(t => VIEW.k !== 'don' || !t.int).slice(-1)[0] || {}; return `<button type="button" class="eo-row k-${r.k}" data-eo-open="${m.id}">${chip(r)}<span><b>${E(m.subj)}</b><small>${E(lab(m.from, m))} → ${E(lab(m.to, m))}${m.dn ? ' · ' + E((DNP(m.dn) || {}).name) : ''}${isClient(m) ? ' · donor correspondence' : ''}</small><small>“${E((last.t || '').slice(0, 110))}${(last.t || '').length > 110 ? '…' : ''}”${last.int ? ' (staff note)' : ''}</small></span><span class="when">${m.due ? `due <b>${nice(m.due)}</b>` : `sent ${nice(m.sent)}`}<br>${E(m.id)}</span></button>`; };
  function renderMsgs() {
    const el = document.getElementById('em-msgs'); if (!el) return;
    const k = VIEW.k, L = all().filter(m => sees(m)).sort(order), open = m => !DONE.includes(m.st) && !['processed', 'confirmed'].includes(m.st);
    const mine = L.filter(m => m.to === k && open(m)), sent = L.filter(m => m.from === k && m.to !== k && open(m)), done = L.filter(m => !open(m) && (m.to === k || m.from === k));
    const hot = L.filter(m => open(m) && risk(m).email), over = (k === 'dir' || k === 'sav') ? all().filter(m => m.to !== k && m.from !== k).sort(order) : [];
    el.innerHTML = `<div class="eo-bar"><b class="lab">Viewing as</b><select id="eoViewer" aria-label="Viewing as">${VIEWERS.map((x, i) => `<option value="${i}"${x[0] === k && x[2] === (VIEW.who || '') ? ' selected' : ''}>${E(x[1])}</option>`).join('')}</select>
      <span class="eo-note">${k === 'dir' || k === 'sav' ? '🔒 Sees <b>every message</b>, for oversight.' : `🔒 Sees only messages on <b>${E(VIEW.who || WHO[k])}</b>’s own assignments${k === 'c' ? ', plus any they cover for an absent colleague' : ''}.`}</span>
      <span style="margin-left:auto"></span><button type="button" class="eo-btn ghost" data-eo-rules>When we email</button><button type="button" class="eo-btn" data-eo-new>＋ New message</button></div>
      <div class="eo-tiles"><div><b>${mine.length}</b><span>for you</span></div><div><b>${mine.filter(m => !m.read).length}</b><span>not opened yet</span></div><div><b>${sent.length}</b><span>you sent, waiting</span></div><div class="${hot.length ? 'hot' : ''}"><b>${hot.length}</b><span>at risk: email unlocked</span></div></div>
      <h4 class="h4">For ${E(VIEW.who || WHO[k])}</h4>${mine.length ? `<div class="eo-list">${mine.map(row).join('')}</div>` : '<p class="eo-note">Nothing waiting.</p>'}
      <h4 class="h4">Sent, waiting for an answer</h4>${sent.length ? `<div class="eo-list">${sent.map(row).join('')}</div>` : '<p class="eo-note">Nothing waiting on others.</p>'}
      ${done.length ? `<details><summary>Answered, processed and closed (${done.length})</summary><div class="eo-list">${done.map(row).join('')}</div></details>` : ''}
      ${over.length ? `<details style="margin-top:8px"><summary><b>Every other message (${over.length})</b>: oversight for the Director and the Senior Associate VP</summary><div class="eo-list">${over.map(row).join('')}</div></details>` : ''}
      <p class="eo-note">Donor submissions (addresses, documents, employers, honor roll listings) move through <b>Received, In review, Validated, Approval when needed, Processed, Confirmed, Closed</b>. Only Processed changes the record, and it is logged. Staff-only notes never reach the donor. <button type="button" class="linkbtn" data-eo-reset>Reset demo data</button></p>`;
  }
  const RULES = `<p class="eyebrow">Messages</p><h3 id="dlg-title">When Advancement Services uses email</h3><table class="eo-tbl"><thead><tr><th>Level</th><th>What it means</th><th>Email?</th></tr></thead><tbody>
    <tr><td>${chip({k: 'ok', t: 'On track'})}</td><td>3 or more spare working days after the steps that follow the answer.</td><td>No. Stays in the hub.</td></tr>
    <tr><td>${chip({k: 'tight', t: 'Tight'})}</td><td>1 or 2 spare working days.</td><td>No. A reminder in the hub.</td></tr>
    <tr><td>${chip({k: 'delay', t: 'Answer today'})} ${chip({k: 'delay', t: 'Will be late'})}</td><td>Without an answer today the date slips: a receipt past 2 business days, a close past business day 6, a year-end deadline.</td><td><b>Yes, unlocked.</b> The email only points to the hub.</td></tr>
    <tr><td>${chip({k: 'late', t: 'Too late'})}</td><td>The due date has passed.</td><td><b>Yes</b>, and tell the Director.</td></tr></tbody></table>
    <p class="eo-note">Working days skip weekends and federal holidays (Dec 25, Jan 1, Jan 18). Emerson’s own winter closure dates are to confirm. December business day 6 for the close: <b>${nice(nthWorkday('2026-12-01', 6))}</b>. January: <b>${nice(nthWorkday('2027-01-01', 6))}</b>.</p>`;
  function newForm() {
    H.openDlg(`<div class="eo-wrap"><p class="eyebrow">Messages</p><h3 id="dlg-title">New message</h3><p class="eo-note">Stays with the gift or donor in the hub. Email only if the risk indicator unlocks it.</p>${SYN}<div class="eo-f">
      <div class="eo-2"><label>To<select id="eoNTo">${['dir', 'sav', 'c', 'go', 'fin', 'sp'].filter(k => k !== VIEW.k).map(k => `<option value="${k}">${WHO[k]}</option>`).join('')}</select></label><label>About a donor (optional)<select id="eoNDn"><option value="">None</option>${DN.map(p => `<option value="${p.id}">${E(p.name)}</option>`).join('')}</select></label></div>
      <label>Subject<input id="eoNSubj" autocomplete="off"></label><label>Message<textarea id="eoNBody" rows="4"></textarea></label>
      <div class="eo-2"><label>Answer needed by<input id="eoNDue" type="date" value="${addD(TODAY, 7)}"></label><label>Working days the next steps need after the answer<input id="eoNNeed" type="number" min="0" max="20" value="2"></label></div>
      <div class="eo-why" id="eoNRisk"></div><div class="eo-acts"><button type="button" class="eo-btn" data-eo-post>Send in the hub</button><span class="eo-note" id="eoMsg" role="status"></span></div></div></div>`);
    const upd = () => { const r = risk({due: $('#eoNDue').value, need: +$('#eoNNeed').value || 0, st: 'open'}); $('#eoNRisk').className = 'eo-why k-' + r.k; $('#eoNRisk').innerHTML = chip(r) + ' ' + r.why; };
    ['#eoNDue', '#eoNNeed'].forEach(q => $(q).addEventListener('input', upd)); upd();
  }

  /* ---------- 3. Automatic backup coverage ---------- */
  let CD = TODAY;
  function renderCover() {
    const el = document.getElementById('em-cover'); if (!el) return;
    const T = taskCover(CD), B = backup(), O = ooo(), now = O.filter(o => CD >= o.from && CD <= o.to);
    const moved = all().filter(m => m.ow && !DONE.includes(m.st) && outOn(m.ow, CD));
    el.innerHTML = `<div class="eo-bar"><b class="lab">Show coverage on</b><span class="eo-seg">${[[TODAY, 'Today, Dec 14'], ['2026-12-22', 'Dec 22'], ['2026-12-29', 'Dec 29'], ['2027-01-04', 'Jan 4']].map(([d, t]) => `<button type="button" data-eo-cd="${d}" aria-pressed="${CD === d}">${t}</button>`).join('')}</span><input type="date" id="eoCD" value="${CD}" aria-label="Choose a date"></div>
      <p>${now.length ? now.map(o => `<b>${E(o.who)}</b> is out ${nice(o.from)} to ${nice(o.to)}${o.why ? ` (${E(o.why)})` : ''}. Their tasks go to their backup, <b>${E(B[o.who])}</b>.`).join(' ') : `Nobody is out on ${nice(CD)}. Every task is with its primary.`}${moved.length ? ` <b>${moved.length} open message${moved.length > 1 ? 's' : ''}</b> follow${moved.length > 1 ? '' : 's'} the work to the backup.` : ''}</p>
      <div class="scroll"><table class="eo-tbl"><thead><tr><th>Task</th><th>Done by on ${nice(CD)}</th><th>Status</th></tr></thead><tbody>${T.map(t => `<tr><td>${E(t.t)}</td><td>${E(t.by.join(', ') || 'Nobody')}${t.away.length ? `<br><span class="eo-note">${E(t.away.join(', '))} out</span>` : ''}</td><td>${t.state === 'ok' ? '<span class="eo-pill ok">Primary</span>' : t.state === 'shared' ? '<span class="eo-pill ok">Other primary covers</span>' : t.state === 'backup' ? '<span class="eo-pill warn">Backup covers</span>' : '<span class="eo-pill bad">Gap: Director assigns</span>'}</td></tr>`).join('')}</tbody></table></div>
      <h4 class="h4">Days out and named backups</h4><div class="scroll"><table class="eo-tbl"><thead><tr><th>Person</th><th>Backup</th><th>Out</th></tr></thead><tbody>${COV_COLS.map(w => { const o = O.filter(x => x.who === w); return `<tr><td><b>${E(w)}</b></td><td><select data-eo-bk="${E(w)}">${COV_COLS.filter(x => x !== w).map(x => `<option${x === B[w] ? ' selected' : ''}>${E(x)}</option>`).join('')}</select></td><td>${o.length ? o.map(x => `${nice(x.from)} to ${nice(x.to)} <button type="button" class="linkbtn" data-eo-off="${E(w)}|${x.from}">Remove</button>`).join('<br>') : '<span class="eo-note">Not out</span>'}</td></tr>`; }).join('')}</tbody></table></div>
      <div class="eo-f" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr));align-items:end"><label>Who is out<select id="eoOW">${COV_COLS.map(w => `<option>${E(w)}</option>`).join('')}</select></label><label>From<input type="date" id="eoOF" value="${addD(TODAY, 7)}"></label><label>To<input type="date" id="eoOT" value="${addD(TODAY, 9)}"></label><label>Why (optional)<input id="eoOY" placeholder="e.g. Leave, training"></label><button type="button" class="eo-btn" data-eo-oadd>Add days out</button></div>
      <p class="eo-note" id="eoCovMsg" role="status">Would run each morning in production, from the staff calendar. Here it runs on the scenario date. Changes are logged in the change log.</p>`;
  }

  /* ---------- 4. Access by role and assignment ---------- */
  const ROLES = ['Director and Senior Associate VP', 'Gifts & Data Coordinators', 'Gift officers and Annual Giving', 'Finance', 'School partners', 'The donor'];
  const MATRIX = [
    ['Executive reporting', '<b>✓</b> All', 'Their queue', 'Their portfolio', 'Close and revenue', 'Own School’s funds', '—'],
    ['Gift processing and receipts', 'Oversight', 'Assigned batches', '—', 'Deposits and tie-out', '—', 'Own receipts'],
    ['Donor record: name, address, contact', '<b>✓</b>', 'Update through the lifecycle', 'Read', '—', 'Summary', 'Own record: request changes'],
    ['Wealth ratings and contact reports', 'Read', '—', 'Own portfolio only', '—', '—', '<b>Never</b>'],
    ['Internal messages', 'Every message, for oversight', 'On assigned work', 'On their portfolio', 'With Finance', 'With their School', '<b>Never</b>'],
    ['Donor correspondence', '<b>✓</b>', 'Assigned', 'Their portfolio', '—', '—', 'Own messages'],
    ['Approvals: anonymity, name or credit, write-offs', 'The Director', '—', 'Recommend', 'Write-offs, with the Director', '—', '—'],
    ['Record changes', 'Logged, with a reason', 'Through the lifecycle', 'Request', '—', 'Request', 'Request'],
    ['Change log and audit', '<b>✓</b>', 'Own entries', '—', 'Close evidence', '—', '—']];
  function preview(i) {
    const v = VIEWERS[i]; if (!v) return '';
    const n = all().filter(m => sees(m, {k: v[0], who: v[2]})).length;
    const donors = v[0] === 'go' ? DN.filter(p => p.fr === v[2]) : v[0] === 'sp' ? DN.filter(p => p.gifts.some(g => fundOf(g).includes(v[2]))) : DN;
    return `<b>${E(v[1])}</b> sees <b>${n} message${n === 1 ? '' : 's'}</b> and ${v[0] === 'go' ? `full detail on <b>${donors.length}</b> donor${donors.length === 1 ? '' : 's'} in their portfolio (${E(donors.map(p => p.name).join(', ') || 'none')}), giving only for the rest` : v[0] === 'sp' ? `gift summaries for <b>${donors.length}</b> donor${donors.length === 1 ? '' : 's'} to ${E(v[2])}` : v[0] === 'fin' ? 'gift, pledge and receipt detail for reconciliation, never ratings or contact reports' : `every donor record${v[0] === 'c' ? ' they process, without wealth ratings' : ''}`}.`;
  }
  function renderAccess() {
    const el = document.getElementById('em-access'); if (!el) return;
    const log = rload().log;
    el.innerHTML = `<div class="scroll"><table class="eo-tbl"><thead><tr><th>Function</th>${ROLES.map(r => `<th>${r}</th>`).join('')}</tr></thead><tbody>${MATRIX.map(r => `<tr><td><b>${r[0]}</b></td>${r.slice(1).map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
      <p class="eo-note"><b>Role permissions and assignment permissions are separate.</b> The role sets <b>what kind of work</b> someone does; the assignment sets <b>which records</b>. A gift officer sees ratings and contact reports only for donors in their own portfolio. A coordinator sees messages on the batches and requests assigned to them, plus those they cover while a colleague is out. When work is reassigned, access moves with it and the change log keeps who held it. <b>Simulated here:</b> you choose the role on screen. In production, Emerson’s sign-in and Raiser’s Edge security groups would enforce each row.</p>
      <div class="eo-bar"><b class="lab">Preview what one person sees</b><select id="eoPrev"><option value="">Choose a person</option>${VIEWERS.map((x, i) => `<option value="${i}">${E(x[1])}</option>`).join('')}</select><span id="eoPrevOut" class="eo-note"></span></div>
      <h4 class="h4">Change log: record updates and closed items</h4>${log.length ? `<div class="scroll"><table class="eo-tbl"><thead><tr><th>Change</th><th>Donor</th><th>What changed</th><th>From</th><th>By</th><th>On</th></tr></thead><tbody>${log.slice(0, 60).map(h => `<tr><td><b>${E(h.id || 'Event')}</b></td><td>${E(h.dn ? (DNP(h.dn) || {}).name || h.dn : '—')}</td><td>${h.f === 'event' ? E(h.to) + (h.ev ? `<br><span class="eo-note">Evidence: ${E(h.ev)}</span>` : '') : `${E(PF[h.f] || h.f)}: ${E(h.to)}${h.from ? `<br><span class="eo-note">was ${E(h.from)}</span>` : ''}`}</td><td>${E(h.src || '—')}</td><td>${E(h.by)}</td><td>${nice(h.on)}</td></tr>`).join('')}</tbody></table></div>` : '<p class="eo-note">No record changes yet. Process a donor request in Messages, or resolve a record check on a Donor profile, and it appears here.</p>'}`;
  }

  /* ---------- 1. Donor profile: who sees what ---------- */
  const DRK = 'em-drole-v1';
  let DR = LS.get(DRK, {k: 'as', go: 'MGO 1', sp: 'School of the Arts'});
  const DRL = {as: 'Advancement Services', go: 'Gift officer', fin: 'Finance', sp: 'School partner', don: 'The donor'};
  const curDonor = () => { const b = $('#dplist [data-dn][aria-selected="true"]'); return b ? +b.dataset.dn : 0; };
  function renderRoleBar() {
    const el = document.getElementById('dpRole'); if (!el) return;
    el.innerHTML = `<div class="eo-bar"><b class="lab">Viewing as</b><span class="eo-seg" role="group" aria-label="Viewing as">${Object.entries(DRL).map(([k, t]) => `<button type="button" data-eo-dr="${k}" aria-pressed="${DR.k === k}">${t}</button>`).join('')}</span>
      ${DR.k === 'go' ? `<select id="eoDrGo" aria-label="Gift officer">${OFFICERS.map(o => `<option${o === DR.go ? ' selected' : ''}>${E(o)}</option>`).join('')}</select>` : ''}${DR.k === 'sp' ? `<select id="eoDrSp" aria-label="School">${SCHOOLS.map(o => `<option${o === DR.sp ? ' selected' : ''}>${E(o)}</option>`).join('')}</select>` : ''}
      <span class="eo-note">${{as: 'The full record, with record checks, internal notes and the change history.', go: 'Full detail for donors in their own portfolio; giving only for others.', fin: 'Gifts, pledges and receipts for reconciliation. No ratings or contact reports.', sp: 'Gifts to their own School’s funds only.', don: 'What the donor sees: their giving, receipts and pledges. No ratings, staff notes or record checks.'}[DR.k]} <b>Simulated</b>: chosen on screen.</span></div>`;
  }
  const SEE = {as: 'as', go: 'go', fin: 'fin', sp: 'sp', don: 'don'};
  function afterDonor(i) {
    renderRoleBar();
    const p = DN[i], dp = document.getElementById('dp'); if (!p || !dp) return;
    $$('.eo-added', dp).forEach(x => x.remove());
    const k = DR.k, own = k !== 'go' || p.fr === DR.go, hidden = [];
    $$('[data-see]', dp).forEach(c => { let ok = c.dataset.see.split(' ').includes(SEE[k]); if (k === 'go' && !own && /^as go$/.test(c.dataset.see)) ok = false; c.hidden = !ok; if (!ok && c.dataset.what) hidden.push(c.dataset.what); });
    const head = $('.dphead', dp);
    const why = {go: own ? '' : `${p.name} is in ${p.fr}’s portfolio, not ${DR.go}’s.`, fin: 'Finance reconciles gifts and pledges; ratings and contact history stay with fundraising.', sp: 'A School partner sees gifts to its own funds.', don: 'These stay inside Advancement.'}[k] || '';
    if (hidden.length && head) head.insertAdjacentHTML('afterend', `<div class="eo-lock mt eo-added">🔒<span><b>Not shown to ${E(k === 'go' ? DR.go : k === 'don' ? 'the donor' : DRL[k])}:</b> ${E(hidden.join(', '))}. ${E(why)}</span></div>`);
    if (k === 'sp' && head) { const g = p.gifts.filter(x => fundOf(x).includes(DR.sp));
      head.insertAdjacentHTML('afterend', `<div class="card mt eo-added"><h3>Gifts to ${E(DR.sp)}</h3>${g.length ? `<table class="eo-tbl"><thead><tr><th>Date</th><th>Amount</th><th>Fund</th><th>Status</th></tr></thead><tbody>${g.map(x => `<tr><td>${E(x[0])}</td><td><b>${E(x[1])}</b></td><td>${E(x[3])}</td><td>${E(x[6])}</td></tr>`).join('')}</tbody></table>` : `<p class="eo-note">No gifts to ${E(DR.sp)} on this record, so a ${E(DR.sp)} partner sees nothing more than the name.</p>`}</div>`); }
    if (k === 'don' && head) head.insertAdjacentHTML('afterend', `<div class="callout mt eo-added"><div><b>The donor’s own page</b><span>${E(p.sal)} sees this on the demo donor portal, with a place to send changes and documents and to ask questions about their kind of giving. <a class="eo-btn" style="margin-left:6px" href="?donor=${encodeURIComponent(p.id)}" target="_blank" rel="noopener">Open the demo donor portal ↗</a></span></div></div>`);
    if ((k === 'as' || (k === 'go' && own)) && head) {
      const M = all().filter(m => m.dn === p.id).sort(order), pr = person(p.id), hist = rload().log.filter(h => h.dn === p.id);
      const box = `<div class="g2 mt eo-added"><div class="card"><h3>Messages about this donor</h3>${M.length ? `<div class="eo-list">${M.map(row).join('')}</div>` : '<p class="eo-note">None.</p>'}<p class="eo-note">Donor correspondence and internal messages, kept with the record. Staff-only notes never reach the donor.</p></div>
        <div class="card"><h3>Record history</h3>${hist.length ? `<ul class="eo-chk">${hist.map(h => `<li class="ok"><i>✓</i><span><b>${E(h.id || 'Event')}: ${E(h.f === 'event' ? h.to : (PF[h.f] || h.f))}</b>${h.f === 'event' ? '' : E(h.to)} <span class="eo-note">${E(h.src || '')} · ${E(h.by)} · ${nice(h.on)}</span></span><span></span></li>`).join('')}</ul>` : '<p class="eo-note">No changes yet in this demo. Processing a request or resolving a record check writes here, with a change ID.</p>'}</div></div>`;
      const g3 = $('.g3', dp); if (g3) g3.insertAdjacentHTML('afterend', box);
      if (pr.addr || pr.anon || pr.emp || pr.name || pr.pref) { const tags = $('.dptags', dp); if (tags) tags.insertAdjacentHTML('beforeend', [pr.anon ? '<span class="eo-added">Anonymous in lists</span>' : '', pr.pref ? `<span class="eo-added">${E(pr.pref.v)}</span>` : ''].join('')); }
    }
    const ck = $('[data-chk]', dp); if (ck && !ck.hidden) drawChecks(ck, p);
  }
  function drawChecks(card, p) {
    const L = checksFor(p), ok = L.filter(c => c.st === 'ok').length;
    const icon = {ok: '✓', open: '!', failed: '!', validated: '↻', info: 'i'};
    card.innerHTML = `<h3>Record checks</h3><p class="sub">${ok} of ${L.length} clean. An issue closes only after a correction, a re-check and evidence.</p><ul class="eo-chk">${L.map(c => `<li class="${c.st}"><i aria-hidden="true">${icon[c.st]}</i><span><b>${E(c.n)}</b>${E(c.d)}</span>${c.st === 'open' || c.st === 'failed' ? `<button type="button" class="eo-btn ghost" data-eo-res="${E(c.key)}">Resolve</button>` : c.st === 'validated' ? `<button type="button" class="eo-btn" data-eo-rclose="${E(c.key)}">Close with evidence</button>` : '<span></span>'}</li>`).join('')}</ul>`;
  }
  function resForm(key) {
    const [dn, name] = key.split('|'), p = DNP(dn), c = checksFor(p).find(x => x.key === key); if (!c) return;
    const fld = {addr: '<label>Corrected address (street, city, state ZIP)<input id="eoRv" autocomplete="off" placeholder="e.g. 12 Example Road, Boston, MA 02116"></label>', email: '<label>Corrected email (synthetic, @example.org)<input id="eoRv" autocomplete="off" placeholder="name@example.org"></label>', emp: '<label>Employer, as the donor gave it<input id="eoRv" autocomplete="off"></label>'}[c.f];
    H.openDlg(`<div class="eo-wrap"><p class="eyebrow">Record check · ${E(p.name)}</p><h3 id="dlg-title">Resolve: ${E(name)}</h3><p class="eo-note">${E(c.d)}</p>${SYN}<div class="eo-res eo-f">${fld}<label>Evidence: the source checked and where the proof is kept (required)<input id="eoREv" autocomplete="off" placeholder="e.g. Donor’s portal message E-111, NCOA return 12/9"></label>
      <div class="eo-acts"><button type="button" class="eo-btn" data-eo-rapply="${E(key)}">Correct the record and re-check</button></div><p class="eo-note">The correction is written to the synthetic record with a change ID; the same check then runs again. It closes only after the re-check passes.</p><p class="eo-note" id="eoMsg" role="status"></p></div></div>`);
  }
  const redrawDonor = () => { if (window.__EM_donor) window.__EM_donor(curDonor()); };

  /* ---------- 6. Demo donor portal ---------- */
  const PORTAL_DN = (() => { try { return new URLSearchParams(location.search).get('donor') || ''; } catch (x) { return ''; } })();
  const TYPE = {'10-48213': 'alum', '40-02215': 'fdn', '20-77104': 'parent', '10-21877': 'daf', '10-03391': 'legacy'};
  const TYPE_T = {alum: 'alumni monthly donors', fdn: 'foundations', parent: 'parents giving stock', daf: 'donors giving through a donor-advised fund', legacy: 'donors giving from an IRA or through their estate'};
  const nextPay = p => { const pl = (DX[p.id] || {}).pl; const n = pl && pl.sched ? pl.sched.find(s => s[2] === 'next') : null; return n ? `<b>${E(n[1])}</b> due <b>${E(n[0])}</b>, for ${E(pl.title)}` : ''; };
  const FAQ = [
    {id: 'rcpt', q: 'Where is my tax receipt?', a: p => { const g = p.gifts[0]; return `Receipts go out within <b>2 business days</b> of when we receive a gift${/Mail only/.test(p.sol) ? ', by mail as you asked' : ', by email'}. Your latest gift: <b>${E(g[1])}</b> on ${E(g[0])}, receipt ${E(g[5])}. Ask for a copy under <b>Send to Advancement</b>.`; }},
    {id: 'yearend', for: ['alum', 'parent', 'daf', 'legacy'], q: 'What counts for my 2026 taxes?', a: () => 'Online and card gifts made by <b>11:59 p.m. Eastern on Dec 31</b>. Mailed checks <b>postmarked by Dec 31</b>. Stock counts on the date it <b>arrives in Emerson’s account</b>, so start a transfer a few days early. An IRA distribution counts in the year the custodian sends it. General information, not tax advice.'},
    {id: 'match', for: ['alum', 'parent'], q: 'Will my employer match my gift?', a: p => { const e = person(p.id).emp; return `${e ? `Your employer on record: <b>${E(e.v)}</b>. ` : ''}Many companies match gifts. Submit the request through your employer’s matching-gift portal; we confirm it when the company pays, and you get soft credit for the match. Tell us your employer under <b>Send to Advancement</b>.`; }},
    {id: 'card', for: ['alum'], q: 'How do I update the card for my monthly gift?', a: () => 'Use the update link Annual Giving emails you, or update it in GiveCampus. <b>Never send card numbers</b> by email or in a message here: this page blocks them.'},
    {id: 'stock', for: ['parent'], q: 'How do I give stock?', a: () => 'Ask Advancement Services for Emerson’s transfer instructions, then ask your broker to move the shares. Tell us the shares and the date. We value the gift at the <b>average of the high and low price on the day Emerson receives it</b>, and the receipt describes the shares without a dollar value.'},
    {id: 'pledge', for: ['fdn', 'parent'], q: 'When is my next pledge payment due?', a: p => nextPay(p) ? `Your next payment: ${nextPay(p)}. We send a reminder letter about a month before.` : 'You have no open pledge.'},
    {id: 'daf', for: ['daf'], q: 'Can my donor-advised fund grant pay a pledge?', a: p => `Emerson does <b>not count a donor-advised fund grant as payment of a personal pledge</b>: you took the deduction when you funded the account. The fund sponsor gets the receipt, and you get credit in our records and a thank-you letter without tax language. ${E(p.fr)} can help you plan a gift that fits.`},
    {id: 'ira', for: ['legacy'], q: 'Can I give from my IRA?', a: () => 'If you are <b>70½ or older</b>, you can ask your IRA custodian to send a qualified charitable distribution straight to Emerson, up to the IRS annual limit. It can count toward your required minimum distribution. Our letter states that you received no goods or services. General information, not tax advice.'},
    {id: 'bequest', for: ['legacy'], q: 'How do I include Emerson in my will?', a: p => `Your attorney can name Emerson College as a beneficiary. Please tell ${E(p.fr)}, so we can thank you and welcome you to the legacy society. We record your intention, and count it as a gift only when it is received.`},
    {id: 'fdnrep', for: ['fdn'], q: 'Does the foundation owe reports on this gift?', a: () => 'No. This is a <b>gift, not a grant</b>: no deliverables or reports are owed. We still share a yearly update on the program you support. Need a W-9 or a payment letter? Ask under <b>Send to Advancement</b>.'},
    {id: 'anon', q: 'Can my gifts be listed anonymously?', a: () => 'Yes. Ask under <b>Send to Advancement → Honor roll listing</b>. The Director approves it, and then your name is hidden in every report, list and honor roll.'},
    {id: 'contact', q: 'Who is my contact at Emerson?', a: p => `Your contact is <b>${E(p.fr)}</b>. Advancement Services handles receipts, records and changes (demo address: advancement-services@example.edu).`}];
  const KW = {rcpt: ['receipt', 'tax letter', 'acknowledg'], yearend: ['year-end', 'year end', 'december', 'dec 31', 'this year', 'deadline', 'taxes'], match: ['match', 'employer', 'company'], card: ['card', 'credit card', 'monthly'], stock: ['stock', 'shares', 'broker'], pledge: ['pledge', 'payment', 'due'], daf: ['donor-advised', 'daf', 'fund grant'], ira: ['ira', 'distribution', 'rmd', 'retirement'], bequest: ['will', 'bequest', 'estate', 'legacy'], fdnrep: ['report', 'grant', 'w-9', 'w9'], anon: ['anonymous', 'honor roll', 'list my name'], contact: ['contact', 'who', 'gift officer', 'reach']};
  const fits = (x, p) => !x.for || x.for.includes(TYPE[p.id]);
  function answer(q, p) {
    const s = q.toLowerCase(); let best = null, bs = 0, any = null, as = 0;
    FAQ.forEach(x => { const sc = (KW[x.id] || []).reduce((a, k) => a + (s.includes(k) ? k.length : 0), 0); if (sc > as) { as = sc; any = x; } if (fits(x, p) && sc > bs) { bs = sc; best = x; } });
    if (any && !fits(any, p) && as > bs) return `<div class="eo-ans no"><small>Does not apply to you</small><b>${E(any.q)}</b> is for ${E(any.for.map(t => TYPE_T[t]).join(' and '))}. It does not apply to your giving. ${E(p.fr)} can help with anything else.</div>`;
    return best ? `<div class="eo-ans"><small>${E(best.q)}</small>${best.a(p)}</div>` : `<div class="eo-ans no"><small>No prewritten answer</small>Send it under <b>Send to Advancement → Message</b> and ${E(p.fr)} replies on this page.</div>`;
  }
  let PTAB = 'giving';
  const forDonor = dn => all().filter(m => m.dn === dn && isClient(m)).map(m => Object.assign({}, m, {thread: m.thread.filter(t => !t.int)}));
  function portal() {
    const p = DNP(PORTAL_DN); document.body.classList.add('eo-portal');
    let root = document.getElementById('eoPortal'); if (!root) { root = document.createElement('div'); root.id = 'eoPortal'; document.body.prepend(root); }
    if (!p) { root.innerHTML = '<div class="top"><b>Demo donor portal</b></div><main><div class="cardp"><h1>We could not find this demo page</h1></div></main>'; return; }
    let inn = false; try { inn = sessionStorage.getItem('em-portal-in') === p.id; } catch (x) {}
    const top = `<div class="top"><b>Demo donor portal</b><span>Independent work sample · synthetic data · not an Emerson College service</span>${inn ? `<span class="who">${E(p.name)}<button type="button" data-eo-pout>Close demo</button></span>` : ''}</div>`;
    if (!inn) { root.innerHTML = top + `<main><div class="cardp sign"><h1>Demo donor portal</h1><p>This page shows what <b>one synthetic donor</b> would see: their giving, receipts and pledges, a place to send changes and documents, and answers for their kind of giving.</p><button type="button" class="eo-btn" data-eo-pin>Open demo donor portal</button><p class="eo-note"><b>Independent work sample by Narissara Khomkhai.</b> No sign-in happens and no real account is used. In production, the College’s own sign-in would protect this page, and each donor would see only their own record.</p></div></main>`; return; }
    const mine = forDonor(p.id), nNew = mine.filter(m => m.thread.some(t => !['don', 'sys'].includes(t.by)) && !m.donRead).length, pr = person(p.id);
    const tabs = [['giving', 'My giving'], ['send', 'Send to Advancement'], ['ask', 'Ask Emerson Advancement'], ['msgs', `My messages${nNew ? ` (${nNew} new)` : ''}`]];
    let body = '';
    if (PTAB === 'giving') { const pl = (DX[p.id] || {}).pl;
      body = `<div class="cardp"><div class="eo-tiles">${p.sum.filter(s => !/Soft/.test(s[0])).slice(0, 4).map(s => `<div><b>${E(s[1])}</b><span>${E(s[0])}</span></div>`).join('')}</div>
        <h3>Your recent gifts</h3><div class="scroll"><table class="eo-tbl"><thead><tr><th>Date</th><th>Amount</th><th>How</th><th>Fund</th><th>Receipt</th></tr></thead><tbody>${p.gifts.map(g => `<tr><td>${E(g[0])}</td><td><b>${E(g[1])}</b></td><td>${E(g[2])}</td><td>${E(g[3])}</td><td>${E(g[5])}</td></tr>`).join('')}</tbody></table></div></div>
        ${pl && pl.kind !== 'none' ? `<div class="cardp"><h3>${pl.kind === 'rec' ? 'Your monthly gift' : pl.kind === 'beq' ? 'Your planned gift' : 'Your pledge'}</h3><p>${E(pl.title)}</p>${pl.sched ? `<table class="eo-tbl"><tbody>${pl.sched.map(s => `<tr><td>${E(s[0])}</td><td><b>${E(s[1])}</b></td><td>${s[2] === 'paid' ? 'Paid' : s[2] === 'next' ? '<b>Next</b>' : 'Scheduled'}</td></tr>`).join('')}</tbody></table>` : ''}</div>` : ''}
        <div class="cardp"><h3>Your details</h3><table class="eo-tbl"><tbody><tr><td>Mailing address</td><td>${pr.addr ? `<b>${E(pr.addr.v)}</b> (updated ${nice(pr.addr.on)})` : 'On file'}</td></tr><tr><td>Employer, for matching gifts</td><td>${pr.emp ? `<b>${E(pr.emp.v)}</b>` : 'Not on file'}</td></tr><tr><td>Honor roll listing</td><td>${pr.anon ? '<b>Anonymous</b>' : 'Listed by name'}</td></tr><tr><td>How we contact you</td><td>${E(pr.pref ? pr.pref.v : p.sol)}</td></tr></tbody></table><p class="eo-note">To change any of these, use <b>Send to Advancement</b>.</p></div>`; }
    else if (PTAB === 'send') {
      const box = (t, inner, btn, k) => `<div class="cardp eo-f"><b>${t}</b>${inner}<div class="eo-acts"><button type="button" class="eo-btn" data-eo-ps="${k}">${btn}</button><span class="eo-note" id="eoPs-${k}" role="status"></span></div></div>`;
      body = SYN + `<div class="eo-2">${box('Mailing address', `<label>Street and unit<input id="eoP1" autocomplete="off"></label><label>City, state ZIP<input id="eoP2" autocomplete="off"></label><label>Moved on<input type="date" id="eoP3" value="${TODAY}"></label>`, 'Send new address', 'addr')}
        ${box('Employer, for matching gifts', '<label>Employer name<input id="eoP4" autocomplete="off"></label>', 'Send employer', 'emp')}
        ${box('Honor roll listing', '<label>How should we list your gifts?<select id="eoP5"><option value="anon">Anonymous in honor rolls and lists</option></select></label>', 'Send request', 'anon')}
        ${box('Name or salutation', '<label>How should we address you?<input id="eoP6" autocomplete="off" placeholder="e.g. Alex and Jordan Rivera"></label>', 'Send request', 'name')}
        ${box('Contact preference', '<label>Preference<select id="eoP7"><option>Email only</option><option>Mail only</option><option>No phone calls</option></select></label>', 'Send preference', 'pref')}
        ${box('Receipt copy', `<label>Which gift?<select id="eoP8">${p.gifts.map(g => `<option>${E(g[1] + ' on ' + g[0])}</option>`).join('')}</select></label>`, 'Ask for a copy', 'rcpt')}
        ${box('Send a document', '<label>Document<select id="eoP9"><option>Stock transfer notice</option><option>IRA custodian letter</option><option>Grant award letter</option><option>Matching gift form</option><option>Other</option></select></label><label class="eo-btn ghost" style="cursor:pointer;justify-self:start">Choose a sample file<input type="file" id="eoPF" accept=".pdf,.jpg,.jpeg,.png" style="display:none"></label><span class="eo-note" id="eoPFn">No file chosen. A document is recorded only with a file attached; use a blank sample file.</span>', 'Send document', 'doc')}
        ${box(`Message to ${E(p.fr)}`, '<label>Your message<textarea id="eoPQ" rows="3"></textarea></label>', 'Send message', 'ask')}</div>`; }
    else if (PTAB === 'ask') { const L = FAQ.filter(x => fits(x, p));
      body = `<div class="cardp"><h3 style="margin:0">Ask Emerson Advancement</h3><p class="eo-note">Answers about <b>your own</b> record, with questions for <b>${E(TYPE_T[TYPE[p.id]])}</b>. Anything about your taxes goes to your own advisor.</p>
        <form class="eo-acts" data-eo-pask><input id="eoPAq" style="flex:1;font:inherit;font-size:15px;padding:7px 10px;border:2px solid var(--accent);border-radius:8px" placeholder="e.g. Where is my receipt?" autocomplete="off"><button class="eo-btn" type="submit">Ask</button></form>
        <div class="eo-q">${L.map(x => `<button type="button" data-eo-pq="${x.id}">${E(x.q)}</button>`).join('')}</div><div id="eoPAns"></div></div>`; }
    else { body = `<div class="cardp"><p class="eo-note">Your messages with Advancement Services. You never see staff notes.</p>${mine.length ? `<div class="eo-list">${mine.sort((a, b) => b.sent.localeCompare(a.sent)).map(m => { const rep = m.thread.filter(t => !['don', 'sys'].includes(t.by)).pop(), L = lifeOf(m), s = m.st === 'answered' || ['processed', 'confirmed', 'closed'].includes(L) ? 'ok' : m.st === 'held' ? 'done' : 'tight';
        return `<button type="button" class="eo-row k-${s}" data-eo-open="${m.id}" data-eo-v="don"><span class="eo-r eo-${s}">${s === 'ok' ? 'Done' : s === 'done' ? 'Held' : 'Being checked'}</span><span><b>${E(m.subj)}</b><small>${rep ? `Reply: “${E(rep.t.slice(0, 90))}${rep.t.length > 90 ? '…' : ''}”` : 'No reply yet'}</small></span><span class="when">sent ${nice(m.sent)}</span></button>`; }).join('')}</div>` : '<p>No messages yet.</p>'}</div>`; }
    root.innerHTML = top + `<main><h1>Hello, ${E(p.sal)}</h1><p class="eo-note">Thank you for supporting Emerson. Everything here is about your own giving.</p><nav class="tabs2" aria-label="Your page">${tabs.map(t => `<button type="button" data-eo-pt="${t[0]}" aria-selected="${PTAB === t[0]}">${t[1]}</button>`).join('')}</nav>${body}
      <p class="eo-note">Independent work sample by Narissara Khomkhai with invented data. Not an Emerson College service.</p></main>`;
  }

  /* ---------- 7. Ask Advancement Services · Staff ---------- */
  function staffAsk() {
    const btn = document.createElement('button'); btn.id = 'eoAx'; btn.type = 'button'; btn.innerHTML = '✦ Ask Advancement Services · Staff'; btn.title = 'Operational search and workflow help for staff';
    const pane = document.createElement('aside'); pane.id = 'eoPane'; pane.setAttribute('aria-label', 'Ask Advancement Services, staff');
    const CH = ['Which gifts need receipting today?', 'What is unreconciled for the close?', 'Who is covering today?', 'Which pledges are past due?', 'What needs escalation?', 'How do I process a stock gift?'];
    pane.innerHTML = `<div class="h"><button class="x" type="button" data-eo-axx>Close</button><b>Ask Advancement Services · Staff</b><small><strong>Operational search and workflow help for staff.</strong> Donors use their own Ask on the donor portal. Type a donor’s name or a question.</small><small id="eoAxScope"></small>
      <form data-eo-axf><input id="eoAxI" type="search" autocomplete="off" placeholder="Donor name or question" aria-label="Ask a question"><button class="go" type="submit">Ask</button></form><div class="chips">${CH.map(c => `<button type="button" data-eo-axq="${E(c)}">${E(c)}</button>`).join('')}</div></div>
      <div class="r" id="eoAxR" aria-live="polite"></div><div class="foot">Runs in your browser on synthetic data. No AI service is called. Policy and procedure answers come from the hub’s written procedures; a person reviews every action.</div>`;
    document.body.appendChild(btn); document.body.appendChild(pane);
    btn.onclick = () => { pane.classList.toggle('on'); $('#eoAxScope').textContent = '🔒 ' + (VIEW.k === 'dir' || VIEW.k === 'sav' ? 'Searching everything: oversight view.' : `Searching as ${VIEW.who || WHO[VIEW.k]}: their own assignments.`); if (pane.classList.contains('on')) setTimeout(() => $('#eoAxI').focus(), 50); };
  }
  function ax(q) {
    const R = $('#eoAxR'); if (!R) return; const s = q.toLowerCase(), open = m => !DONE.includes(m.st) && !['processed', 'confirmed'].includes(m.st), M = all().filter(m => sees(m) && open(m));
    const cd = c => `<div class="cd">${c}</div>`;
    if (/receipt/.test(s)) { const w = PIPE.find(x => /Posted/.test(x[0])), r = PIPE.find(x => /receipt/i.test(x[0])), held = BATCH.filter(b => b[6] !== 'Posted'), docs = M.filter(m => isClient(m));
      R.innerHTML = `<h4>Receipts: the 2-business-day rule</h4>${cd(`<b>${(w[2] - r[2]).toLocaleString()}</b> posted gifts are waiting for a receipt this week (${w[2]} posted, ${r[2]} receipted).`)}${held.map(b => cd(`<b>${E(b[0])}</b> ${E(b[1])}: ${b[2]} gifts, ${H.usd(b[3])} · <b>${E(b[6])}</b> · ${E(b[4])}`)).join('')}${docs.length ? `<h4>Donor requests in progress</h4>${docs.map(m => cd(`<b>${E(m.subj)}</b> · ${E(LIFE_T[lifeOf(m)] || risk(m).t)} · ${E(m.id)}`)).join('')}` : ''}`; return; }
    if (/reconcil|close|tie-?out|ledger/.test(s)) { const last = RECON.filter(r => r[1] != null).slice(-1)[0];
      R.innerHTML = `<h4>The monthly close</h4>${cd(`<b>${E(last[0])}</b>: Raiser’s Edge ${H.usd(last[1])}, ledger ${H.usd(last[2])}. Signed ${E(last[4])}.<br>${last[3].map(x => '· ' + E(x[0])).join('<br>')}`)}${cd(`<b>December</b> is open. Tie-out due by business day 6: <b>${nice(nthWorkday('2027-01-01', 6))}</b>.`)}`; return; }
    if (/cover|backup|absent|out\b|away/.test(s)) { const now = ooo().filter(o => TODAY >= o.from && TODAY <= o.to), nx = ooo().filter(o => o.from > TODAY);
      R.innerHTML = `<h4>Who is out, and who covers</h4>${now.length ? now.map(o => cd(`<b>${E(o.who)}</b> is out until ${nice(o.to)}. <b>${E(backup()[o.who])}</b> covers their tasks and ${all().filter(m => m.ow === o.who && open(m)).length} open message(s).`)).join('') : cd('Nobody is out today.')}${nx.length ? `<h4>Coming up</h4>${nx.map(o => cd(`<b>${E(o.who)}</b>: ${nice(o.from)} to ${nice(o.to)}, covered by <b>${E(backup()[o.who])}</b>.`)).join('')}` : ''}`; return; }
    if (/pledge|past due/.test(s)) { R.innerHTML = `<h4>Open pledges</h4>${PLG.map(x => cd(`<b>${E(x[0])}</b>: ${x[1]} pledges, ${H.usd(x[2])}`)).join('')}<p class="eo-note">Past due over 90 days goes to the gift officer and the Director; write-offs need the Director.</p>`; return; }
    if (/escalat|urgent|risk/.test(s)) { const hot = M.filter(m => risk(m).email), held = BATCH.filter(b => b[6] === 'Held'), recs = DN.flatMap(p => checksFor(p).filter(c => c.st === 'open' || c.st === 'failed').map(c => [p, c]));
      R.innerHTML = `<h4>Needs escalation</h4><p class="eo-note">The rule: a message at Answer today or later, a batch held past 2 business days, a pledge past due over 90 days, or a record issue blocking a mailing.</p>${hot.map(m => cd(`${chip(risk(m))} <b>${E(m.subj)}</b> · ${E(m.id)}`)).join('') || cd('No messages at risk.')}${held.map(b => cd(`<b>${E(b[0])}</b> ${E(b[1])} is held`)).join('')}${cd(`<b>${PLG[3][1]}</b> pledges past due over 90 days (${H.usd(PLG[3][2])})`)}${recs.map(([p, c]) => cd(`Record check: <b>${E(p.name)}</b>, ${E(c.n)}`)).join('')}`; return; }
    const sop = SOP.find(x => s.split(/\W+/).filter(w => w.length > 3).some(w => x[0].toLowerCase().includes(w)));
    if (sop && /how|process|procedure|steps|do i/.test(s)) { R.innerHTML = `<h4>${E(sop[0])}</h4><div class="cd">Owner: <b>${E(sop[1])}</b> · reviewed ${E(sop[2])}<ol>${sop[3].map(t => `<li>${E(t)}</li>`).join('')}</ol></div>`; return; }
    const hits = DN.filter(p => s.split(/\s+/).some(w => w.length > 2 && p.name.toLowerCase().includes(w)));
    if (hits.length) { R.innerHTML = `<h4>Donors</h4>${hits.map(p => cd(`<b>${E(p.name)}</b> · ${E(p.id)} · ${E(p.fr)}<br>${E(p.shows)}<br><button type="button" class="linkbtn" data-eo-axdn="${DNI(p.id)}">Open the donor profile</button>`)).join('')}`; return; }
    R.innerHTML = cd(`No match for “${E(q)}”. Try a donor’s name, or one of the questions above.`);
  }

  /* ---------- 8. Guard against real data ---------- */
  const GR = [[/\b\d{3}-\d{2}-\d{4}\b/, 'a Social Security number'], [/\b(?:\d[ -]?){13,16}\b/, 'a card number'], [/\b\d{9}\b|\b\d{11,17}\b/, 'a bank routing or account number'], [/[A-Z0-9._%+-]+@(?!example(?:-[a-z]+)?\.(?:edu|org|com)\b)[A-Z0-9.-]+\.[A-Z]{2,}/i, 'a real email address (use example.org)']];
  const scan = t => GR.filter(([rx]) => rx.test(String(t || ''))).map(r => r[1]);
  const GNOTE = h => `This demo takes synthetic data only. Remove ${h.join(' and ')}.`;
  const TEXT = 'input:not([type]),input[type=text],input[type=search],input[type=email],textarea';
  const gAlert = t => { let n = document.getElementById('eoAlert'); if (!n) { n = document.createElement('div'); n.id = 'eoAlert'; n.setAttribute('role', 'alert'); document.body.appendChild(n); } n.textContent = t; n.className = 'on'; clearTimeout(n._t); n._t = setTimeout(() => { n.className = ''; }, 6000); };
  const mark = el => { const h = scan(el.value); let n = el.nextElementSibling && el.nextElementSibling.classList.contains('eo-warn') ? el.nextElementSibling : null;
    if (h.length) { el.setAttribute('data-guard-bad', '1'); if (!n) { n = document.createElement('span'); n.className = 'eo-warn'; n.setAttribute('role', 'alert'); el.after(n); } n.textContent = GNOTE(h); } else { el.removeAttribute('data-guard-bad'); if (n) n.remove(); } return h; };
  document.addEventListener('input', e => { if (e.target.matches && e.target.matches(TEXT)) mark(e.target); }, true);
  const guardClick = e => { const b = e.target.closest && e.target.closest('button,[type=submit]'); if (!b) return; const scope = b.closest('dialog,form,.eo-f,.eo-res,#eoPane,.cardp,.card') || document.body; const bad = [...scope.querySelectorAll(TEXT)].filter(x => mark(x).length); if (bad.length) { e.preventDefault(); e.stopImmediatePropagation(); bad[0].focus(); gAlert(GNOTE(scan(bad[0].value))); } };
  document.addEventListener('click', guardClick, true);
  document.addEventListener('submit', e => { const bad = [...e.target.querySelectorAll(TEXT)].filter(x => mark(x).length); if (bad.length) { e.preventDefault(); e.stopImmediatePropagation(); gAlert(GNOTE(scan(bad[0].value))); } }, true);

  /* ---------- one set of handlers ---------- */
  const val = id => ((document.getElementById(id) || {}).value || '').trim();
  document.addEventListener('click', e => {
    const t = e.target; if (!t.closest) return;
    const o = t.closest('[data-eo-open]'); if (o) return openThread(o.dataset.eoOpen, o.dataset.eoV || VIEW.k, VIEW.who);
    if (t.closest('[data-eo-rules]')) return H.openDlg(`<div class="eo-wrap">${RULES}</div>`);
    if (t.closest('[data-eo-new]')) return newForm();
    const rb = t.closest('[data-eo-reset]'); if (rb) { if (!rb.dataset.armed) { rb.dataset.armed = '1'; rb.textContent = 'Click again to clear your changes'; setTimeout(() => { if (rb.isConnected) { delete rb.dataset.armed; rb.textContent = 'Reset demo data'; } }, 5000); return; } try { Object.keys(localStorage).filter(k => /^em-/.test(k)).forEach(k => localStorage.removeItem(k)); sessionStorage.removeItem('em-portal-in'); } catch (x) {} location.reload(); return; }
    if (t.closest('[data-eo-post]')) { const to = val('eoNTo'); if (!val('eoNSubj') || !val('eoNBody')) return say('Add a subject and a message.');
      const m = add({from: VIEW.k, to, kind: 'note', subj: val('eoNSubj'), body: val('eoNBody'), dn: val('eoNDn'), due: val('eoNDue'), need: +val('eoNNeed') || 0, st: 'open', ow: VIEW.k === 'c' ? VIEW.who : '', fr: VIEW.k === 'go' ? VIEW.who : '', sch: VIEW.k === 'sp' ? VIEW.who : ''}); return openThread(m.id, VIEW.k, VIEW.who); }
    const m = CUR.id ? get(CUR.id) : null, v = CUR.v;
    if (t.closest('[data-eo-send]') && m) { const r = val('eoReply'); if (!r) return say('Write a reply first.');
      reply(m.id, v, r, v === 'don' ? {read: false} : Object.assign(isClient(m) ? {donRead: false} : {}, m.to === v && !lifeOf(m) ? {st: 'answered'} : {})); return reopen(); }
    if (t.closest('[data-eo-note]') && m) { const r = val('eoReply'); if (!r) return say('Write the note first.'); reply(m.id, v, r, {}, true); return reopen(); }
    if (t.closest('[data-eo-done]') && m) { patch(m.id, {st: 'answered'}); return reopen(); }
    const lf = t.closest('[data-eo-life]'); if (lf && m) {
      const F = FLOW[m.kind], to = lf.dataset.eoLife, W = v === 'c' && m.ow ? owNow(m.ow) : WHO[v] || v, ck = id => !!(document.getElementById(id) || {}).checked;
      if (to === 'review') reply(m.id, 'sys', `In review: ${W} is checking it.`, {st: 'review'}, true);
      else if (to === 'hold') reply(m.id, 'sys', 'Already received. Nothing more is needed for this one.', {st: 'held'});
      else if (to === 'askfile') reply(m.id, v, `Thank you. No file came through with your ${String(m.doc).toLowerCase()}. Please send it again on your page with the file attached.`, {st: 'held', donRead: false});
      else if (to === 'validated') { if (m.kind === 'doc' && !m.file) return say('No file is attached, so it cannot be validated.'); if (!ck('eoC1') || !ck('eoC2')) return say('Tick both checks first: complete, and verified against the record.');
        reply(m.id, 'sys', `Validated by ${W}: ${F.complete.toLowerCase()}; ${F.source.toLowerCase()}.`, {st: 'validated', chk: {by: W, on: TODAY}}, true); }
      else if (to === 'approval') reply(m.id, 'sys', 'Sent to the Director for approval.', {st: 'approval', to: 'dir', read: false}, true);
      else if (to === 'processed') { if (F.approve) { if (!AUTH.includes(v)) return say('Only the Director can approve this.'); if (!ck('eoC3')) return say('Tick the approval first.'); }
        const chg = recUpdate(m.dn, F.field, F.value(m), {src: m.id, by: W});
        reply(m.id, 'sys', `Processed by ${W}: ${F.rec} (change ${chg}).`, Object.assign({st: 'processed', procOn: TODAY, recChg: chg}, F.approve ? {appr: {by: W, on: TODAY}} : {}), true); }
      else if (to === 'confirmed') reply(m.id, v, F.tell(m), {st: 'confirmed', donRead: false});
      else if (to === 'closed') { const ev = val('eoEv'); if (!ev) return say('Add the evidence note first.'); reply(m.id, 'sys', `Closed by ${W}. Evidence kept: ${ev}`, {st: 'closed', ev, closedBy: W}, true); logEvent(`Closed ${m.id} (${KIND[m.kind]}) for ${(DNP(m.dn) || {}).name || ''}`, ev, W); }
      return reopen(); }
    /* coverage */
    const cdb = t.closest('[data-eo-cd]'); if (cdb) { CD = cdb.dataset.eoCd; return renderCover(); }
    const off = t.closest('[data-eo-off]'); if (off) { const [w, f] = off.dataset.eoOff.split('|'); LS.set(OK_, ooo().filter(o => !(o.who === w && o.from === f))); logEvent(`${w} back in office: tasks return`, '', 'Director'); renderAll(); return; }
    if (t.closest('[data-eo-oadd]')) { const w = val('eoOW'), f = val('eoOF'), to = val('eoOT'); if (!f || !to || to < f) return say('Choose a start and an end date.', 'eoCovMsg'); LS.set(OK_, ooo().concat([{who: w, from: f, to, why: val('eoOY')}])); logEvent(`${w} out ${nice(f)} to ${nice(to)}: tasks to ${backup()[w]}`, val('eoOY'), 'Director'); CD = f; renderAll(); say(`Added. From <b>${nice(f)}</b>, ${E(w)}’s tasks and messages go to <b>${E(backup()[w])}</b>.`, 'eoCovMsg'); return; }
    /* donor profile roles and record checks */
    const dr = t.closest('[data-eo-dr]'); if (dr) { DR.k = dr.dataset.eoDr; LS.set(DRK, DR); return redrawDonor(); }
    const rs = t.closest('[data-eo-res]'); if (rs) return resForm(rs.dataset.eoRes);
    const ra = t.closest('[data-eo-rapply]'); if (ra) { const key = ra.dataset.eoRapply, [dn, name] = key.split('|'), p = DNP(dn), c = checksFor(p).find(x => x.key === key), v2 = val('eoRv'), ev = val('eoREv');
      if (!v2) return say('Enter the correction first.'); if (!ev) return say('Add the evidence: which source you checked and where the proof is kept.');
      if (!valid[c.f](v2)) return say(c.f === 'addr' ? 'That is not a complete address: include the city, state and a 5-digit ZIP.' : c.f === 'email' ? 'Use a synthetic @example.org address.' : 'Enter the employer.');
      const chg = recUpdate(dn, c.f, v2, {src: 'Record health', by: 'Advancement Services'}), s = resAll(); s[key] = {stage: 'corrected', corr: v2, ev, chg, on: TODAY}; LS.set(ResK, s);
      const again = checksFor(p).find(x => x.key === key); redrawDonor();
      H.openDlg(`<div class="eo-wrap"><p class="eyebrow">Record check · ${E(p.name)}</p><h3 id="dlg-title">${E(name)}: ${again && again.st === 'validated' ? 'corrected and re-checked' : 'corrected, re-check failed'}</h3><p>${again && again.st === 'validated' ? `Change <b>${E(chg)}</b> is on the record and the <b>re-check passed</b>. Close it with the evidence on the record card.` : 'The re-check still fails. Look at the record again.'}</p></div>`); return; }
    const rc = t.closest('[data-eo-rclose]'); if (rc) { const key = rc.dataset.eoRclose, s = resAll(), [dn, name] = key.split('|'); s[key] = Object.assign(s[key] || {}, {stage: 'closed', closedOn: TODAY}); LS.set(ResK, s); logEvent(`Record check closed: ${(DNP(dn) || {}).name}, ${name}`, (s[key] || {}).ev || '', 'Advancement Services'); renderAccess(); return redrawDonor(); }
    /* donor portal */
    if (t.closest('[data-eo-pin]')) { try { sessionStorage.setItem('em-portal-in', PORTAL_DN); } catch (x) {} return portal(); }
    if (t.closest('[data-eo-pout]')) { try { sessionStorage.removeItem('em-portal-in'); } catch (x) {} return portal(); }
    const pt = t.closest('[data-eo-pt]'); if (pt) { PTAB = pt.dataset.eoPt; return portal(); }
    const pq = t.closest('[data-eo-pq]'); if (pq) { const x = FAQ.find(f => f.id === pq.dataset.eoPq); $('#eoPAns').innerHTML = `<div class="eo-ans"><small>${E(x.q)}</small>${x.a(DNP(PORTAL_DN))}</div>`; return; }
    const ps = t.closest('[data-eo-ps]'); if (ps) { const k = ps.dataset.eoPs, p = DNP(PORTAL_DN), base = {from: 'don', dn: p.id, due: addD(TODAY, 7), need: 1}, done = n => { say(`Sent. You can follow it under <b>My messages</b> (${E(n.id)}).`, 'eoPs-' + k); };
      if (k === 'addr') { const a1 = val('eoP1'), a2 = val('eoP2'); if (!a1 || !a2) return say('Add the street and the city, state and ZIP.', 'eoPs-addr'); return done(add(Object.assign(base, {to: 'c', ow: 'Coordinator A', kind: 'addr', addr: a1 + ', ' + a2, moved: val('eoP3'), subj: 'New mailing address', body: `I moved on ${nice(val('eoP3'))}. New address: ${a1}, ${a2}.`}))); }
      if (k === 'emp') { const v2 = val('eoP4'); if (!v2) return say('Add your employer.', 'eoPs-emp'); return done(add(Object.assign(base, {to: 'c', ow: 'Coordinator C', kind: 'emp', emp: v2, subj: 'My employer, for matching gifts', body: `My employer is ${v2}.`}))); }
      if (k === 'anon') return done(add(Object.assign(base, {to: 'c', ow: 'Coordinator B', kind: 'anon', subj: 'Please list my gifts anonymously', body: 'Please list my gifts as anonymous in the honor roll and in lists.', due: addD(TODAY, 14), need: 2})));
      if (k === 'name') { const v2 = val('eoP6'); if (!v2) return say('Add the name or salutation.', 'eoPs-name'); return done(add(Object.assign(base, {to: 'c', ow: 'Coordinator A', kind: 'name', newName: v2, subj: 'Name or salutation', body: `Please address me as ${v2}.`, due: addD(TODAY, 14), need: 2}))); }
      if (k === 'pref') return done(add(Object.assign(base, {to: 'c', ow: 'Coordinator A', kind: 'pref', pref: val('eoP7'), subj: 'Contact preference', body: `Please change my contact preference: ${val('eoP7')}.`})));
      if (k === 'rcpt') return done(add(Object.assign(base, {to: 'c', ow: 'Coordinator B', kind: 'rcpt', gift: val('eoP8'), subj: 'Receipt copy', body: `Please send me a copy of the receipt for ${val('eoP8')}.`, due: addD(TODAY, 2)})));
      if (k === 'doc') { const f = document.getElementById('eoPF'), file = f && f.files[0] ? f.files[0].name : ''; if (!file) return say('Choose a sample file first. A document is recorded only with a file attached.', 'eoPs-doc'); return done(add(Object.assign(base, {to: 'c', ow: 'Coordinator B', kind: 'doc', doc: val('eoP9'), file, subj: val('eoP9'), body: `Sending my ${val('eoP9').toLowerCase()}.`}))); }
      if (k === 'ask') { const q = val('eoPQ'); if (!q) return say('Write your message first.', 'eoPs-ask'); return done(add(Object.assign(base, {to: 'go', fr: p.fr, kind: 'ask', subj: 'Question for ' + p.fr, body: q, need: 0}))); } }
    /* staff Ask */
    if (t.closest('[data-eo-axx]')) return $('#eoPane').classList.remove('on');
    const aq = t.closest('[data-eo-axq]'); if (aq) { $('#eoAxI').value = aq.dataset.eoAxq; return ax(aq.dataset.eoAxq); }
    const ad = t.closest('[data-eo-axdn]'); if (ad) { $('#eoPane').classList.remove('on'); const mt = document.getElementById('m-donor'); if (mt) mt.click(); setTimeout(() => window.__EM_donor && window.__EM_donor(+ad.dataset.eoAxdn), 250); return; }
  });
  document.addEventListener('submit', e => {
    if (e.target.matches('[data-eo-axf]')) { e.preventDefault(); return ax(val('eoAxI')); }
    if (e.target.matches('[data-eo-pask]')) { e.preventDefault(); const q = val('eoPAq'); if (q) $('#eoPAns').innerHTML = answer(q, DNP(PORTAL_DN)); }
  });
  document.addEventListener('change', e => {
    const t = e.target;
    if (t.id === 'eoViewer') { const x = VIEWERS[+t.value]; VIEW = {k: x[0], who: x[2]}; LS.set(VK, VIEW); renderMsgs(); return; }
    if (t.id === 'eoDrGo') { DR.go = t.value; LS.set(DRK, DR); return redrawDonor(); }
    if (t.id === 'eoDrSp') { DR.sp = t.value; LS.set(DRK, DR); return redrawDonor(); }
    if (t.id === 'eoCD') { CD = t.value || TODAY; return renderCover(); }
    if (t.id === 'eoPrev') { $('#eoPrevOut').innerHTML = t.value === '' ? '' : preview(+t.value); return; }
    if (t.id === 'eoPF') { const n = $('#eoPFn'); if (n) n.textContent = t.files[0] ? t.files[0].name : 'No file chosen'; return; }
    const bk = t.closest && t.closest('[data-eo-bk]'); if (bk) { LS.set(BK_, Object.assign(LS.get(BK_, {}), {[bk.dataset.eoBk]: t.value})); logEvent(`Backup for ${bk.dataset.eoBk} is now ${t.value}`, '', 'Director'); renderAll(); return; }
    const to = t.closest && t.closest('[data-eo-to]'); if (to && to.value && CUR.id) { reply(CUR.id, CUR.v, `Handed off to ${WHO[to.value]}.`, {to: to.value, read: false}, true); reopen(); }
  });

  /* ---------- start ---------- */
  function renderAll() { renderMsgs(); renderCover(); renderAccess(); if ($('#dp')) redrawDonor(); }
  addEventListener('em-ops', () => { renderMsgs(); renderAccess(); if (document.body.classList.contains('eo-portal')) { if (document.getElementById('eoPortal') && !$('#eoPortal input:focus,#eoPortal textarea:focus')) portal(); } });
  addEventListener('storage', e => { if (e.key && /^em-/.test(e.key)) { CACHE = null; renderAll(); } });
  window.EMOPS = {afterDonor, all, get, add, risk, sees, owNow, outOn, taskCover, person, checksFor, openThread, ax, answer, FAQ, TYPE, forDonor, scan, workBetween, nthWorkday, setView: v => { VIEW = v; LS.set(VK, v); renderMsgs(); }, setRole: r => { DR = Object.assign(DR, r); LS.set(DRK, DR); redrawDonor(); }};
  if (PORTAL_DN) { portal(); return; }
  staffAsk(); renderAll();
})();
