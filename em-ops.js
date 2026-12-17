/* Emerson Advancement Services hub · em-ops.js
   What a working platform needs on top of the hub's views:
   1. Who sees what on a donor record (Advancement Services, gift officers, Finance, School partners, the donor)
   2. Team messages kept with the gift or donor; email only when a receipt, close or year-end date is at risk
   3. Automatic backup coverage when someone is out
   4. Donor changes through a lifecycle: Received, In review, Validated, Approval required, Processed, Confirmed, Closed
   5. Record health issues that close only with a correction, a re-check and evidence
   6. Donor requests arrive by email, mail, phone, Almabase or GiveCampus and are logged here by staff; donors never sign in to this hub
   7. Team helper for Institutional Advancement, scoped to the viewer's role and assignment
   8. A guard against real data, and one Reset demo data
   Work sample by Narissara Khomkhai. Synthetic data, saved in this browser only. */
(() => {
  const H = window.__EMD; if (!H || window.EMOPS) return;
  const {DN, DX, COV, COV_COLS, PLG, RECON, BATCH, SOP, PIPE} = H;
  const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
  /* rolling sample clock (window.__SIM in index.html): today follows the real date in Eastern Time, Dec 14 to Dec 30, 2026 */
  const SIM = window.__SIM || {sd: '2026-12-14', n: 0, cal: 0, sh: v => v, fill: s => s, deep: o => o, monday: '2026-12-14'};
  const TODAY = SIM.sd;   // the hub's scenario date
  const P = d => new Date(d + 'T12:00:00');
  const ISO = x => x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0');
  const addD = (d, n) => { const x = P(d); x.setDate(x.getDate() + n); return ISO(x); };
  const WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], MO = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const nice = d => { if (!d) return ''; const x = P(String(d).slice(0, 10)); return `${WD[x.getDay()]}, ${MO[x.getMonth()]} ${x.getDate()}`; };
  /* working days: weekends and federal holidays do not count. Emerson's own winter closure dates are to confirm. */
  const HOL = ['2026-10-12', '2026-11-11', '2026-11-26', '2026-12-25', '2027-01-01', '2027-01-18', '2027-02-15'];
  const workVal = d => { const w = P(d).getDay(); return w === 0 || w === 6 || HOL.includes(d) ? 0 : 1; };
  const workBetween = (a, b) => { let n = 0, d = a; while (d < b) { d = addD(d, 1); n += workVal(d); } return n; };
  const nthWorkday = (first, n) => { let d = addD(first, -1), k = 0; while (k < n) { d = addD(d, 1); k += workVal(d); } return d; };
  /* practice mode: the same screens on a separate sandbox copy, so new staff and backups never touch the demo records */
  const PRACTICE = (() => { try { return sessionStorage.getItem('em-practice') === '1'; } catch (x) { return false; } })();
  const KEYOF = k => PRACTICE && /^em-(msgs|rec|res|ooo|backup|night|clock|case)-/.test(k) ? k.replace(/^em-/, 'emp-') : k;
  const LS = {get: (k, f) => { try { const v = JSON.parse(localStorage.getItem(KEYOF(k))); return v == null ? f : v; } catch (x) { return f; } }, set: (k, v) => { try { localStorage.setItem(KEYOF(k), JSON.stringify(v)); } catch (x) {} }};
  const DNI = id => DN.findIndex(p => p.id === id), DNP = id => DN[DNI(id)];
  const fire = () => { try { dispatchEvent(new CustomEvent('em-ops')); } catch (x) {} };

  /* ---------- people and roles ---------- */
  const WHO = {sys: 'Hub (automatic)', dir: 'Director, Advancement Services', sav: 'Senior Associate VP', c: 'Gifts & Data Coordinators', go: 'Gift officers and Annual Giving', fin: 'Finance', sp: 'School partners', don: 'Donor'};
  const ADDR = {dir: 'as-director@example.edu', sav: 'ia-savp@example.edu', c: 'gifts-data@example.edu', go: 'gift-officers@example.edu', fin: 'finance-close@example.edu', sp: 'school-partners@example.edu'};
  const COORDS = ['Coordinator A', 'Coordinator B', 'Coordinator C'];
  const OFFICERS = [...new Set(DN.map(p => p.fr))];
  const SCHOOLS = ['School of the Arts', 'School of Communication', 'WERS', 'ArtsEmerson', 'Emerson Prison Initiative', 'Athletics', 'Media & Arts Ventures', 'Research & Creative Scholarship'];
  const fundOf = g => g[3] || '';
  const KIND = {ask: 'Question', handoff: 'Handoff', approve: 'Approval', confirm: 'Confirmation', note: 'Message', doc: 'Document', addr: 'New address', emp: 'Employer for matching', anon: 'Honor roll listing', name: 'Name or salutation', pref: 'Contact preference', rcpt: 'Receipt copy'};

  /* ---------- the lifecycle for what donors send ---------- */
  const LIFE = ['received', 'review', 'validated', 'approval', 'processed', 'confirmed', 'closed'];
  const LIFE_T = {received: 'Received', review: 'In review', validated: 'Validated', approval: 'Approval required', processed: 'Processed', confirmed: 'Confirmed', closed: 'Closed'};
  const LIFE_W = {received: 'Submission acknowledged', review: 'Completeness and document checks', validated: 'Verified against the record and the source', approval: 'Routed to the person who decides', processed: 'The record is updated, with a change ID', confirmed: 'The donor is told the outcome', closed: 'Evidence kept, audit history complete'};
  const SRC = 'The request matched the record: the email on record, an Almabase profile update, a signed letter or a call back to the phone on record';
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
    {id: 'E-101', from: 'c', ow: 'Coordinator A', to: 'fin', kind: 'ask', subj: 'Deposit variance on lockbox batch B-1214-01', sent: '2026-12-14', due: '2026-12-16', need: 1, st: 'open', thread: [{by: 'c', at: '2026-12-14T09:12', t: 'Lockbox batch B-1214-01 is $350 over the bank deposit. One check may have been scanned twice. Can you confirm the deposit detail so we can post it?'}, {by: 'sys', at: '2026-12-14T09:12', t: 'Request acknowledged. Finance is notified; answer needed by ⟦2026-12-16|wmon⟧.'}]},
    {id: 'E-102', from: 'go', fr: 'Annual Giving', to: 'c', ow: 'Coordinator B', kind: 'handoff', subj: 'Card update list: monthly donors whose cards expire in January', sent: '2026-12-11', due: '2026-12-15', need: 1, st: 'open', thread: [{by: 'go', at: '2026-12-11T08:40', t: 'We email the card update link on ⟦2026-12-15|md⟧. Please send the list of monthly donors whose cards expire 1/27, with solicit codes applied.'}, {by: 'sys', at: '2026-12-11T08:40', t: 'Request acknowledged. Advancement Services is notified; answer needed by ⟦2026-12-15|wmon⟧.'}, {by: 'c', at: '2026-12-11T10:05', t: 'On it. The list will have solicit codes applied and goes to you by ⟦2026-12-14|wmon⟧ at noon.'}]},
    {id: 'E-103', from: 'go', fr: 'MGO 1', to: 'dir', dn: '10-21877', kind: 'ask', subj: 'Morgan Ellis: how to count the DAF grant against the media lab proposal', sent: '2026-12-10', due: '2026-12-18', need: 1, st: 'open', thread: [{by: 'go', at: '2026-12-10T14:20', t: 'The $25,000 grant came from Morgan’s donor-advised fund. If the $100,000 proposal is accepted in January, how do we report the grant against it?'}, {by: 'sys', at: '2026-12-10T14:20', t: 'Request acknowledged. The Director is notified; answer needed by ⟦2026-12-18|wmon⟧.'}, {by: 'dir', at: '2026-12-10T16:05', t: 'Thanks. I am checking how the grant is credited (soft credit to Morgan, hard credit to the fund) and will confirm the reporting code with Finance by ⟦2026-12-17|mon⟧.'}]},
    {id: 'E-104', from: 'dir', to: 'sav', kind: 'approve', subj: 'Approve year-end temporary help (option B)', sent: '2026-12-09', due: '2026-12-16', need: 2, st: 'open', thread: [{by: 'dir', at: '2026-12-09T11:30', t: 'Option B keeps receipts within 2 business days through the year-end surge. The costed options are under Team → Budget and year-end staffing. I need your approval to book the help for ⟦2026-12-18|mon⟧.'}, {by: 'sys', at: '2026-12-09T11:30', t: 'Request acknowledged. The Senior Associate VP is notified; answer needed by ⟦2026-12-16|wmon⟧.'}]},
    {id: 'E-105', from: 'sp', sch: 'School of the Arts', to: 'c', ow: 'Coordinator C', kind: 'ask', subj: 'Scholarship donors for the spring luncheon invitations', sent: '2026-12-10', due: '2026-12-23', need: 3, st: 'open', thread: [{by: 'sp', at: '2026-12-10T09:15', t: 'Could you send the list of current scholarship donors, with anonymous donors left out, by ⟦2026-12-23|mon⟧? Invitations go out Jan 11.'}, {by: 'sys', at: '2026-12-10T09:15', t: 'Request acknowledged. Advancement Services is notified; answer needed by ⟦2026-12-23|wmon⟧.'}, {by: 'c', at: '2026-12-10T10:30', t: 'Reviewing donor records now. Anonymous donors are left out, and I will check each fund’s restrictions before I send it.'}]},
    {id: 'E-106', from: 'fin', to: 'dir', kind: 'confirm', subj: 'November close: sign the tie-out', sent: '2026-12-07', due: '2026-12-08', need: 0, st: 'answered', read: true, closedAt: '2026-12-08T10:20', thread: [{by: 'fin', at: '2026-12-07T08:50', t: 'November ties out with three reconciling items. Please sign by business day 6.'}, {by: 'sys', at: '2026-12-07T08:50', t: 'Request acknowledged. The Director is notified; answer needed by Tue, Dec 8.'}, {by: 'dir', at: '2026-12-08T10:20', t: 'Signed. All three items are explained in the close note.'}]},
    {id: 'E-107', from: 'c', ow: 'Coordinator A', to: 'go', fr: 'Gift planning', dn: '10-03391', kind: 'note', subj: 'Evelyn Shaw: December statement returned from her old address', sent: '2026-12-09', due: '2026-12-17', need: 1, st: 'open', thread: [{by: 'c', at: '2026-12-09T15:40', t: 'Her December statement came back. She also sent a new address through her portal (E-111). Please hold any mailing until we update the record.'}, {by: 'sys', at: '2026-12-09T15:40', t: 'Request acknowledged. Gift planning is notified; answer needed by ⟦2026-12-17|wmon⟧.'}]},
    {id: 'E-111', from: 'don', ch: 'Almabase profile update', dn: '10-03391', to: 'c', ow: 'Coordinator A', kind: 'addr', addr: '200 Example Lane, Apt 4B, Lexington, MA 02421', moved: '2026-12-01', subj: 'New mailing address', sent: '2026-12-11', due: '2026-12-18', need: 1, st: 'received', thread: [{by: 'don', at: '2026-12-11T07:55', t: 'I moved on December 1. Please send my mail to 200 Example Lane, Apt 4B, Lexington, MA 02421.'}, {by: 'sys', at: '2026-12-11T09:10', t: 'Received ⟦2026-12-11|wmon⟧. Advancement Services checks it and replies here.'}]},
    {id: 'E-112', from: 'don', ch: 'Email to the gift officer', dn: '10-21877', to: 'go', fr: 'MGO 1', kind: 'ask', subj: 'Can my donor-advised fund grant pay a pledge?', sent: '2026-12-11', due: '2026-12-17', need: 0, st: 'received', thread: [{by: 'don', at: '2026-12-11T13:02', t: 'If I make a pledge next year, can a grant from my donor-advised fund pay it?'}, {by: 'sys', at: '2026-12-11T13:30', t: 'Received ⟦2026-12-11|wmon⟧. Your gift officer replies here.'}, {by: 'go', at: '2026-12-11T13:45', int: true, t: 'Staff note: he is weighing the $100,000 media lab proposal. Leave it out of the reply; I will raise it at the January meeting.'}]},
    {id: 'E-113', from: 'don', ch: 'Email with attachment, to the Advancement Services mailbox', dn: '40-02215', to: 'c', ow: 'Coordinator B', kind: 'doc', doc: 'Grant award letter', file: 'award-letter.pdf', facts: {amount: '$50,000', date: '6/30/27'}, subj: 'Award letter for the first pledge payment', sent: '2026-12-10', due: '2026-12-17', need: 2, st: 'received', thread: [{by: 'don', at: '2026-12-10T16:20', t: 'Attached is the foundation’s award letter for the first $50,000 payment.'}, {by: 'sys', at: '2026-12-11T08:45', t: 'Received ⟦2026-12-10|wmon⟧. Advancement Services checks it and replies here.'}]},
    {id: 'E-114', from: 'don', ch: 'GiveCampus gift form (employer field)', dn: '20-77104', to: 'c', ow: 'Coordinator C', kind: 'emp', emp: 'Northshore Health (synthetic)', subj: 'My employer, for matching gifts', sent: '2026-12-14', due: '2026-12-18', need: 1, st: 'received', thread: [{by: 'don', at: '2026-12-14T08:05', t: 'You asked about my employer. I work at Northshore Health, and I think they match gifts.'}, {by: 'sys', at: '2026-12-14T08:30', t: 'Received ⟦2026-12-14|wmon⟧. Advancement Services checks it and replies here.'}]},
    {id: 'E-116', from: 'don', ch: 'Mail from the IRA custodian', dn: '10-03391', to: 'c', ow: 'Coordinator A', kind: 'doc', doc: 'IRA custodian letter', file: 'custodian-letter.pdf', facts: {amount: '$12,000', date: '11/15/26'}, subj: 'Updated custodian letter for my IRA gift', sent: '2026-12-14', due: '2026-12-18', need: 1, st: 'received', thread: [{by: 'don', at: '2026-12-14T10:40', t: 'My IRA custodian sent an updated letter for my November distribution. It is attached.'}, {by: 'sys', at: '2026-12-14T11:15', t: 'Received ⟦2026-12-14|wmon⟧. Advancement Services checks it and replies here.'}]},
    {id: 'E-115', from: 'don', ch: 'Signed letter', dn: '10-48213', to: 'c', ow: 'Coordinator B', kind: 'anon', subj: 'Please list my gifts anonymously in the honor roll', sent: '2026-12-14', due: '2027-01-08', need: 2, st: 'received', thread: [{by: 'don', at: '2026-12-14T11:50', t: 'Please list my gifts, and the employer match, as anonymous in the honor roll and any lists.'}, {by: 'sys', at: '2026-12-14T12:20', t: 'Received ⟦2026-12-14|wmon⟧. Advancement Services checks it and replies here.'}]}];

  /* recent activity moves with the sample clock by working days, so every wait, due date and risk flag keeps its shape; the November close (E-106) is history and stays */
  SEED.forEach(m => { if (m.id === 'E-106') return; ['sent', 'due', 'closedAt'].forEach(k => { if (m[k]) m[k] = SIM.sh(m[k]); }); (m.thread || []).forEach(t => { t.at = SIM.sh(t.at); }); });
  SIM.deep(SEED);

  /* ---------- message store ---------- */
  const MK = 'em-msgs-v1';
  const mload = () => LS.get(MK, {add: [], upd: {}});
  let CACHE = null;
  const mfire = () => { CACHE = null; fire(); };
  function all() { if (CACHE) return CACHE; const s = mload(); return (CACHE = SEED.concat(s.add).map(m => { const u = s.upd[m.id] || {}; return Object.assign({}, m, u, {thread: (m.thread || []).concat(u.more || [])}); })); }
  const get = id => all().find(m => m.id === id);
  function patch(id, p) { const s = mload(); s.upd[id] = Object.assign(s.upd[id] || {}, p); if (p && p.st && !s.upd[id].closedAt && resolvedSt(p.st, s.upd[id].onHold)) s.upd[id].closedAt = tick(); LS.set(MK, s); mfire(); }
  function reply(id, by, text, extra, int) { const s = mload(), u = s.upd[id] || (s.upd[id] = {}), at = NOWET(); (u.more = u.more || []).push(Object.assign({by, at, t: text}, int ? {int: true} : {})); Object.assign(u, extra || {}); if (extra && extra.st === 'processed' && !u.procAt) u.procAt = at; if (extra && extra.st && !u.closedAt && resolvedSt(extra.st, u.onHold)) u.closedAt = at; LS.set(MK, s); mfire(); }
  function add(m) {
    const s = mload(), n = SEED.length + s.add.length + 1;
    const at = NOWET(), msg = Object.assign({id: 'E-' + (500 + n), sent: TODAY, st: m.from === 'don' ? 'received' : 'open', thread: [{by: m.from, at, t: m.body || ''}]}, m);
    if (msg.from !== 'don') msg.thread.push({by: 'sys', at, t: `Request acknowledged. ${WHO[msg.to] || 'The team'} is notified; answer needed by ${nice(msg.due)}.`});
    if (msg.from === 'don') msg.thread.push({by: 'sys', at, t: `Logged ${nice(TODAY)} by Advancement Services from: ${msg.ch || 'the Advancement Services mailbox'}. The reply goes out from Raiser’s Edge, by letter or email as the donor prefers, and is recorded here.`});
    delete msg.body; s.add.push(msg); LS.set(MK, s); mfire(); return msg;
  }
  const isClient = m => m.from === 'don' || m.to === 'don';
  const lifeOf = m => !FLOW[m.kind] ? null : m.st === 'open' ? 'received' : LIFE.includes(m.st) ? m.st : null;
  const DONE = ['answered', 'closed', 'held'];
  /* one status rule for every queue, count and alert: open until resolvedSt() says resolved; on hold stays open in a pending queue */
  const isOpen = m => !resolvedSt(m.st, m.onHold), onHoldOf = m => m.st === 'held' && !!m.onHold;

  /* ---------- the risk rule: email unlocks only when the timeline says a date will slip ---------- */
  function risk(m) {
    if (!isOpen(m)) return {k: 'done', t: m.st === 'held' ? 'Nothing more needed' : m.st === 'closed' ? 'Closed' : m.st === 'confirmed' ? 'Confirmed' : 'Answered', email: false, why: ''};
    if (onHoldOf(m)) {   /* waiting on the donor: the answer-needed date pauses; a follow-up date replaces internal escalation */
      const since = String(m.holdAt || m.sent).slice(0, 10), fu = nthWorkday(addD(since, 1), 5);
      return TODAY >= fu ? {k: 'tight', hold: true, t: 'Follow up: waiting on the donor', email: false, why: `On hold since <b>${nice(since)}</b>, waiting on the donor. The answer-needed date is paused while we wait. <b>Follow up now</b> from Raiser’s Edge, by letter or email as the donor prefers. No internal email alert.`}
        : {k: 'hold', hold: true, t: 'On hold: waiting on the donor', email: false, why: `On hold since <b>${nice(since)}</b>, waiting on the donor. The answer-needed date is paused while we wait; follow up by <b>${nice(fu)}</b> if nothing arrives. No internal email alert.`};
    }
    const r = riskDue(m);
    if (m.st === 'processed') { r.why = '<b>Processed:</b> the record changed, but the request is not resolved until the requester is told. ' + r.why; if (r.k === 'ok') r.t = 'Processed: tell the requester'; }
    return r;
  }
  function riskDue(m) {
    if (!m.due) return {k: 'ok', t: 'On track', email: false, why: 'No due date. Stays in the hub.'};
    if (m.due < TODAY) { const n = workBetween(m.due, TODAY); return {k: 'late', t: 'Too late', email: true, why: `Due <b>${nice(m.due)}</b>, ${n} working day${n === 1 ? '' : 's'} ago. <b>Email now</b> and tell the Director.`}; }
    const left = workBetween(TODAY, m.due), need = m.need || 0, slack = left - need, base = `<b>${left} working day${left === 1 ? '' : 's'}</b> to ${nice(m.due)}; the steps after the answer need <b>${need}</b>.`;
    if (slack < 0) return {k: 'delay', t: 'Will be late', email: true, why: `${base} Even an answer today finishes <b>${-slack} working day${slack === -1 ? '' : 's'} late</b>. <b>Escalation email suggested.</b>`};
    if (slack === 0) return {k: 'delay', t: 'Answer today', email: true, why: `${base} No spare day: <b>without an answer today the date slips</b>. <b>Escalation email suggested.</b>`};
    if (slack <= 2) return {k: 'tight', t: 'Tight', email: false, why: `${base} ${slack} spare working day${slack === 1 ? '' : 's'}. A reminder shows here. No escalation yet.`};
    return {k: 'ok', t: 'On track', email: false, why: `${base} ${slack} spare working days. No escalation needed.`};
  }
  const chip = r => `<span class="eo-r eo-${r.k}">${E(r.t)}</span>`;

  /* ---------- backup coverage ---------- */
  const OK_ = 'em-ooo-v1', BK_ = 'em-backup-v1';
  const OOO0 = [{who: 'Coordinator C', from: SIM.sh('2026-12-14'), to: SIM.sh('2026-12-15'), why: 'Raiser’s Edge training (synthetic)'}, {who: 'Coordinator B', from: '2026-12-21', to: '2027-01-01', why: 'Holiday leave (synthetic)'}];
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
  const PF = {merge: 'Duplicate merged', code: 'Solicit code', receipt: 'Receipt sent', deceased: 'Deceased date', fund: 'Fund code', pledge: 'Pledge follow-up', addr: 'Preferred address', emp: 'Employer', anon: 'Honor roll listing', name: 'Name and salutation', pref: 'Contact preference', doc: 'Document on file', email: 'Email', rcptCopy: 'Receipt copy'};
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
.eo-ok{background:var(--green-pale);color:var(--green)}.eo-tight{background:var(--amber-pale);color:var(--amber)}.eo-delay{background:#f8e6ea;color:#9b1d3a;border-color:#e7b9c4}.eo-late{background:#9b1d3a;color:#fff}.eo-done{background:var(--soft);color:var(--muted)}.eo-hold{background:#ece6f7;color:#4a2a7a}.eo-row.k-hold{border-left-color:#9b7fd0}.eo-why.k-hold{background:#f3eefb}
.eo-bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;background:var(--paper);border:1px solid var(--line);border-left:5px solid var(--accent);padding:10px 14px;margin:0 0 14px}
.eo-bar b.lab{font-size:13px;color:var(--muted);margin-right:2px}.eo-seg{display:inline-flex;flex-wrap:wrap;border:1px solid var(--line);border-radius:18px;overflow:hidden}
.eo-seg button{font:inherit;font-size:13.5px;border:0;background:var(--paper);color:var(--ink);padding:5px 12px;cursor:pointer;border-right:1px solid var(--line)}.eo-seg button:last-child{border-right:0}.eo-seg button[aria-pressed=true]{background:var(--accent);color:#fff;font-weight:700}
.eo-bar select,.eo-f select,.eo-f input,.eo-f textarea{font:inherit;font-size:14.5px;padding:6px 8px;border:1px solid var(--line);border-radius:6px;background:#fff;color:var(--ink)}
.eo-note{font-size:13px;color:var(--muted)}.eo-btn{font:inherit;font-size:14px;border:1px solid var(--accent);background:var(--accent);color:#fff;border-radius:7px;padding:6px 13px;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;gap:6px}
.eo-btn.ghost{background:#fff;color:var(--accent)}.eo-btn.red{background:#9b1d3a;border-color:#9b1d3a}.eo-btn[disabled]{opacity:.45;cursor:not-allowed}
.eo-acts{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:10px 0}
.eo-lock{display:flex;gap:10px;align-items:flex-start;background:var(--soft);border:1px dashed var(--line);padding:10px 14px;font-size:14px;color:var(--muted)}.eo-lock b{color:var(--ink)}
.eo-bar select{max-width:100%;min-width:0}.eo-ms{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;flex-basis:100%}.eo-ms li{border-top:3px solid var(--line);padding:6px 4px 0;font-size:13px;display:flex;flex-direction:column;gap:1px}.eo-ms li.on{border-top-color:var(--accent)}.eo-ms li b{font-size:12.5px}.eo-ms small{color:var(--muted)}.eo-per{margin-top:14px}.eo-per .h4{display:flex;flex-wrap:wrap;gap:4px 12px;align-items:baseline;margin:0 0 8px}.eo-pl{font-size:13px;font-weight:400;color:var(--muted);font-family:inherit}.eo-stg.c4{grid-template-columns:repeat(4,minmax(0,1fr))}.eo-stb{display:flex;height:16px;border-radius:5px;overflow:hidden;gap:2px;margin:6px 0 4px}.eo-stb span{position:relative;min-width:18px}.eo-stb .s0{background:#5F249F}.eo-stb .s1{background:#9B55FF}.eo-stb .s2{background:#c9b2ef}.eo-stb i{display:none}.eo-stb.big{height:34px}.eo-stb.big i{display:block;font-style:normal;font-size:12px;color:#fff;padding:9px 8px;white-space:nowrap}.eo-stb.big .s2 i{color:#1c1622}.eo-stl{display:flex;flex-wrap:wrap;gap:2px 10px;font-size:11.5px;color:var(--muted)}.eo-stl i{display:inline-block;width:9px;height:9px;border-radius:2px;margin-right:4px}.eo-stl i.s0{background:#5F249F}.eo-stl i.s1{background:#9B55FF}.eo-stl i.s2{background:#c9b2ef}.eo-tbl b.up{color:#11706f}.eo-tbl b.dn{color:#b8281a}@media(max-width:700px){.eo-ms{grid-template-columns:1fr 1fr}.eo-stg.c4{grid-template-columns:1fr 1fr}}.eo-svc{display:flex;flex-wrap:wrap;gap:6px 18px;align-items:baseline;border:1px solid var(--line);border-left:3px solid var(--accent);background:#fff;padding:8px 12px;margin:10px 0 8px;font-size:13.5px}.eo-svc .eo-note{flex-basis:100%;margin:0}.eo-m time{font-variant-numeric:tabular-nums}.eo-sta{border:1px solid var(--line);background:#fff;padding:10px 14px;margin-top:14px}.eo-sta>summary{cursor:pointer;font-size:15px;padding:4px 0}.eo-sta .eo-lead{margin:8px 0 10px;max-width:72ch}.eo-stg{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px}.eo-st{display:flex;flex-direction:column;gap:2px;text-align:left;border:1px solid var(--line);background:var(--paper);padding:9px 11px;border-radius:4px;cursor:pointer;font:inherit;color:inherit;min-width:0}.eo-st:hover,.eo-st:focus-visible{border-color:var(--accent)}.eo-st .l{font-size:12.5px;color:var(--muted,#5c6774)}.eo-st>b{font-size:20px;line-height:1.2}.eo-st small{font-size:12px;color:var(--muted,#5c6774)}.eo-stg .eo-st:nth-child(6),.eo-stg .eo-st:nth-child(7){grid-column:span 2}.eo-stg .eo-st:nth-child(7){grid-column:span 3}.eo-spk{width:100%;height:auto;max-height:96px;display:block;margin:4px 0}.eo-spk .b{fill:var(--accent)}.eo-spk .v{font-size:10px;fill:var(--ink)}.eo-spk .t{font-size:11px;fill:var(--ink)}.eo-spk .ln{fill:none;stroke:var(--accent);stroke-width:2}.eo-spk .pt{fill:var(--accent);stroke:#fff;stroke-width:1.5}.eo-spk .ax{stroke:var(--line)}.eo-spk .cv{fill:var(--pale)}dialog .eo-spk{max-height:none;margin:6px 0 12px}dialog .eo-spk .v{font-size:12px}dialog .eo-spk .t{font-size:12.5px}.eo-swot{display:grid;grid-template-columns:1fr 1fr;gap:8px}.eo-swot>div{border:1px solid var(--line);padding:8px 10px}.eo-swot>div:nth-child(2){border-color:#c99a2e}@media(max-width:900px){.eo-stg{grid-template-columns:1fr 1fr}.eo-stg .eo-st:nth-child(6),.eo-stg .eo-st:nth-child(7){grid-column:1/-1}.eo-swot{grid-template-columns:1fr}}.eo-tiles{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:10px 0 14px}.eo-tiles>div{border:1px solid var(--line);background:#fff;padding:9px 12px}.eo-tiles b{display:block;font-size:24px;color:var(--ink)}.eo-tiles span{font-size:13px;color:var(--muted)}.eo-tiles .hot b{color:#9b1d3a}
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
.eo-chk{list-style:none;padding:0;margin:0;display:grid;gap:6px}.eo-chk li{display:grid;grid-template-columns:22px 1fr auto;gap:6px;align-items:start;font-size:14px}.eo-chk li i{font-style:normal;font-weight:700}.eo-chk .ok i{color:var(--green)}.eo-chk .open i,.eo-chk .failed i{color:var(--amber)}.eo-chk .validated i{color:var(--slate)}.eo-chk span>b:first-child{display:block}
.eo-res{background:var(--soft);border:1px solid var(--line);border-left:5px solid var(--accent);padding:10px 12px;margin:6px 0}
#eoAx{position:fixed;right:18px;bottom:18px;z-index:80;display:flex;align-items:center;gap:8px;background:var(--accent);color:#fff;border:0;border-radius:999px;padding:11px 18px;font:700 15px/1 var(--serif);box-shadow:0 8px 24px rgba(0,0,0,.2);cursor:pointer}
#eoPane{position:fixed;top:0;right:0;bottom:0;z-index:90;width:min(640px,100vw);background:#fff;border-left:1px solid #cfc6b6;box-shadow:-16px 0 40px rgba(29,12,58,.22);display:flex;flex-direction:column;font:16px/1.5 var(--serif);color:#1c1622;transform:translateX(105%);transition:transform .18s ease,width .18s ease;visibility:hidden}
#eoPane.wide{width:min(980px,94vw)}
#eoPane.on{transform:none;visibility:visible}
#eoPane [hidden]{display:none!important}
#eoPane .ax-tabs{display:flex;gap:4px;margin:10px 0 2px;border-bottom:2px solid #e0d8c8}#eoPane .ax-tabs button{font:600 15px Inter,system-ui,sans-serif;background:none;border:0;border-bottom:3px solid transparent;margin-bottom:-2px;padding:8px 14px;color:#4a4158;cursor:pointer}#eoPane .ax-tabs button[aria-selected=true]{color:#331467;border-bottom-color:#5F249F}#eoPane .ax-tabs button:focus-visible{outline:3px solid #F2A900;outline-offset:1px}
#eoPane .ax-n{display:inline-block;min-width:20px;padding:0 6px;border-radius:999px;background:#5F249F;color:#fff;font-size:12px;line-height:20px;text-align:center}#eoPane .ax-mh{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;margin-bottom:8px}#eoPane .ax-mb{display:flex;gap:6px;flex-wrap:wrap}#eoAxM .eo-tiles{margin:6px 0 10px}
#eoPane .h{padding:14px 20px 12px;border-bottom:1px solid #e0d8c8;background:#faf7f0}
#eoPane .hx{display:flex;align-items:center;gap:10px;flex-wrap:wrap}#eoPane .hx>b{font-size:21px;color:#331467}#eoPane .hs{font-size:14px;color:#3d3548}
#eoPane .tools{margin-left:auto;display:flex;gap:6px}#eoPane .tools button{font:600 14px Inter,system-ui,sans-serif;border:1.5px solid #5F249F;background:#fff;color:#5F249F;border-radius:999px;padding:5px 12px;cursor:pointer}#eoPane .tools button:hover{background:#5F249F;color:#fff}#eoPane .tools .x{border-color:#331467;color:#331467}
#eoPane .scope{margin:8px 0 0;font-size:14.5px;color:#2b2433}
#eoPane form{display:flex;gap:8px;margin-top:10px}#eoPane input{flex:1;font:inherit;font-size:17px;border:2px solid #5F249F;border-radius:12px;padding:10px 14px;color:#1c1622}#eoPane .go{background:#5F249F;color:#fff;border:0;border-radius:12px;padding:0 20px;font:700 16px Inter,system-ui,sans-serif;cursor:pointer}
#eoPane .sugg{margin-top:10px}#eoPane .sugg>summary{cursor:pointer;font:600 14.5px Inter,system-ui,sans-serif;color:#331467;padding:4px 0}
#eoPane .eo-seg{margin:6px 0}
#eoPane .chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}#eoPane .chips button{font:inherit;font-size:14.5px;border:1px solid #d6c6f0;background:#f3edfb;color:#331467;border-radius:999px;padding:5px 12px;cursor:pointer}#eoPane .chips button:hover{background:#5F249F;color:#fff;border-color:#5F249F}
#eoPane .r{flex:1;overflow:auto;padding:18px 22px 24px;font-size:var(--axfs,18px);line-height:1.6;color:#1c1622}
#eoPane .r h4{color:#331467;margin:14px 0 8px;font-size:1.2em;line-height:1.25}#eoPane .r h4:first-child{margin-top:0}
#eoPane .r .cd{border:1px solid #d8cfbf;border-left:4px solid #5F249F;border-radius:12px;padding:12px 16px;margin:0 0 12px;background:#fff}
#eoPane .r li{margin:4px 0}#eoPane .r small,#eoPane .r .eo-note{font-size:.85em;color:#2f2838}#eoPane .r a,#eoPane .r .linkbtn{color:#5F249F;font-weight:600}
#eoPane .ax-empty{border:2px dashed #d8cfbf;border-radius:14px;padding:18px 20px;color:#2f2838}#eoPane .ax-empty b{display:block;font-size:1.1em;color:#331467;margin-bottom:4px}
@media(max-width:700px){#eoPane [data-eo-axw]{display:none}#eoPane .foot{font-size:13px;padding:10px 16px}#eoPane .r{padding:14px 16px 20px}}
#eoPane .foot{border-top:1px solid #e0d8c8;padding:12px 20px;font-size:14px;line-height:1.45;color:#2f2838;background:#faf7f0;margin:0}
.eo-ai{background:var(--slate-pale);border:1px solid var(--line);border-left:5px solid var(--slate);padding:8px 12px;margin:8px 0}
#eoPrBan{background:var(--amber-pale);color:var(--amber);border-bottom:2px solid var(--amber);padding:8px 16px;font-size:14px;text-align:center}#eoPrBan button{font:inherit;font-size:13px;margin-left:8px;border:1px solid var(--amber);background:#fff;color:var(--amber);border-radius:6px;padding:2px 10px;cursor:pointer}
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
  const lab = (b, m, viewer) => b === 'sys' ? 'Hub' : b === 'don' ? ((DNP(m.dn) || {}).name || 'Donor') + (m.ch ? ' · via ' + m.ch : ' · logged by staff') : b === 'c' && m.ow ? owNow(m.ow) : b === 'go' && m.fr ? m.fr : b === 'sp' && m.sch ? m.sch : WHO[b] || b;
  const meta = m => [m.dn ? `<b>${E((DNP(m.dn) || {}).name || m.dn)}</b> · record ${E(m.dn)}` : '', m.ow ? `assigned to ${E(owNow(m.ow))}${owNow(m.ow) !== m.ow ? ` (covering for ${E(m.ow)})` : ''}` : '', m.fr ? E(m.fr) : '', m.sch ? E(m.sch) : ''].filter(Boolean).join(' · ');
  const evidence = m => [m.kind === 'doc' && m.file ? `File ${m.file}` : '', m.chk ? `checked by ${m.chk.by} on ${nice(m.chk.on)}` : '', m.appr ? `approved by ${m.appr.by} on ${nice(m.appr.on)}` : '', m.recChg ? `record change ${m.recChg}` : '', m.procOn ? `processed ${nice(m.procOn)}` : ''].filter(Boolean).join('; ');
  function lifeHTML(m, viewer) {
    const L = lifeOf(m), F = FLOW[m.kind]; if (!L || m.st === 'held') return '';
    const at = LIFE.indexOf(L), skip = k => k === 'approval' && !F.approve;
    const bar = `<ol class="eo-life">${LIFE.map((k, i) => `<li class="${skip(k) ? 's' : i < at || L === 'closed' ? 'd' : i === at ? 'c' : ''}" title="${E(LIFE_W[k])}${skip(k) ? ': not required for this kind' : ''}">${E(LIFE_T[k])}</li>`).join('')}</ol>`;
    if (viewer === 'don') return bar;
    const ck = (id, t, dis, note) => `<label><input type="checkbox" id="${id}"${dis ? ' disabled' : ''}><span>${E(t)}${note ? `<br><b style="color:#9b1d3a">${E(note)}</b>` : ''}</span></label>`;
    let s = '';
    if (L === 'received') s = `<b>Received</b> ${nice(m.sent)}: logged from <b>${E(m.ch || 'the Advancement Services mailbox')}</b>. The donor hears from Raiser’s Edge, never from this hub.<div class="eo-acts"><button type="button" class="eo-btn" data-eo-life="review">Start review</button>${m.kind === 'doc' ? '<button type="button" class="eo-btn ghost" data-eo-life="hold">Hold as a repeat</button>' : ''}</div>`;
    else if (L === 'review') { const nf = m.kind === 'doc' && !m.file;
      s = `<b>In review:</b> both checks are needed before the record can change.${ck('eoC1', F.complete, nf, nf ? 'No file is attached. Ask for it first.' : '')}${ck('eoC2', F.source, nf)}<div class="eo-acts"><button type="button" class="eo-btn" data-eo-life="validated"${nf ? ' disabled' : ''}>Mark validated</button>${nf ? '<button type="button" class="eo-btn ghost" data-eo-life="askfile">Ask them for the file</button>' : ''}<button type="button" class="eo-btn ghost" data-eo-life="holdwait">Hold: waiting for the donor</button></div>`; }
    else if (L === 'validated') s = F.approve ? `<b>Validated</b>${m.chk ? ` by ${E(m.chk.by)}` : ''}. This needs a decision: ${E(F.approve)}.<div class="eo-acts"><button type="button" class="eo-btn" data-eo-life="approval">Send to the Director for approval</button></div>`
      : `<b>Validated</b>${m.chk ? ` by ${E(m.chk.by)}` : ''}. No approval needed for this kind.<div class="eo-acts"><button type="button" class="eo-btn" data-eo-life="processed">Update the record</button></div><p class="eo-note">Writes to the synthetic record: ${E(F.rec)}. Logged with a change ID.</p>`;
    else if (L === 'approval') s = AUTH.includes(viewer) ? `<b>Approval required.</b>${ck('eoC3', F.approve)}<div class="eo-acts"><button type="button" class="eo-btn" data-eo-life="processed">Approve and update the record</button></div>` : `<b>Waiting for the Director.</b> ${E(F.approve)}. ${E(WHO[viewer] || 'This viewer')} can follow it here but cannot approve it.`;
    else if (L === 'processed') s = `<b>Processed</b> ${nice(m.procOn)}: ${E(F.rec)}${m.recChg ? ` (change <b>${E(m.recChg)}</b>)` : ''}.${m.appr ? ` Approved by ${E(m.appr.by)}.` : ''}<div class="eo-acts"><button type="button" class="eo-btn" data-eo-life="confirmed">Tell the donor</button></div><p class="eo-note">They see: “${E(F.tell(m))}”</p>`;
    else if (L === 'confirmed') s = `<b>Confirmed:</b> the donor was told. Close it with the evidence kept.<div class="eo-f"><label>Evidence note (required)<textarea id="eoEv" rows="2">${E(evidence(m))}</textarea></label></div><div class="eo-acts"><button type="button" class="eo-btn" data-eo-life="closed">Close with evidence</button></div>`;
    else s = `<b>Closed</b>${m.closedBy ? ` by ${E(m.closedBy)}` : ''}. Evidence kept: ${E(m.ev || evidence(m))}`;
    return bar + `<div class="eo-step">${s}</div>`;
  }
  function threadHTML(m, viewer) {
    const staff = viewer !== 'don', cli = isClient(m), life = !!lifeOf(m);
    if (['go', 'fin', 'sp'].includes(viewer)) m = Object.assign({}, m, {thread: m.thread.filter(t => !t.int)});
    if (!staff) { if (!cli) return '<p class="eo-note">This message is not available on your page.</p>'; m = Object.assign({}, m, {thread: m.thread.filter(t => !t.int)}); }
    const r = risk(m), canAct = staff && isOpen(m);
    const stuSt = () => { const L = lifeOf(m); return m.st === 'held' ? (m.onHold ? 'On hold' : 'Already received') : m.st === 'answered' ? 'Answered' : !L || L === 'received' ? 'Received' : ['review', 'validated', 'approval'].includes(L) ? 'Being checked' : L === 'processed' ? 'Updated on your record' : 'Done'; };
    const waiting = m.from === viewer || m.ext || m.from === 'don';
    const em = r.email && staff && waiting ? emailFor(m, viewer) : null;
    return `<p class="eyebrow">${E(KIND[m.kind] || 'Message')} · ${E(m.id)}</p><h3 id="dlg-title">${E(m.subj)}</h3>
      ${staff ? `<p style="margin:0 0 6px">${chip(r)} <span class="eo-note">${E(lab(m.from, m))} → ${E(lab(m.to, m))} · sent ${nice(m.sent)}${m.due ? ` · <b>due ${nice(m.due)}</b>` : ''}</span>${cli ? '<span class="eo-aud cli">Donor correspondence</span>' : '<span class="eo-aud int">Internal: staff only</span>'}</p>` : `<p><span class="eo-r eo-ok">${E(stuSt())}</span> <span class="eo-note">sent ${nice(m.sent)}</span></p>`}
      ${staff && meta(m) ? `<p class="eo-note" style="margin:0 0 6px">${meta(m)}</p>` : ''}
      ${staff && r.why && isOpen(m) ? `<div class="eo-why k-${r.k}">${r.why}</div>` : ''}
      ${m.kind === 'doc' ? `<p class="eo-note">Document: <b>${E(m.doc)}</b>${m.file ? ` · file <b>${E(m.file)}</b>` : ' · <b style="color:#9b1d3a">no file attached</b>'}</p>` : ''}
      ${m.kind === 'addr' ? `<p class="eo-note">New address from <b>${nice(m.moved)}</b>: ${E(m.addr)}</p>` : ''}
      ${m.kind === 'emp' ? `<p class="eo-note">Employer: <b>${E(m.emp)}</b></p>` : ''}
      ${lifeHTML(m, viewer)}
      ${staff ? aiBox(m) : ''}
      ${svcLine(m)}
      ${staff && window.EMCASE ? EMCASE.panel(m, viewer) : ''}
      <div class="eo-th">${m.thread.map(t => `<div class="eo-m ${t.by === 'sys' && !t.int ? 'sys' : t.int ? 'int' : t.by === viewer ? 'me' : ''}"><small>${t.int ? '<b>Staff only</b> · ' : ''}${E(lab(t.by, m))} · <time datetime="${E(t.at)}">${stampT(t.at)}</time></small>${E(t.t)}</div>`).join('')}</div>
      ${!isOpen(m) && !(staff && cli) ? '' : `${SYN}<div class="eo-f"><label>${staff && cli ? 'Record the reply sent from Raiser’s Edge, or add a staff-only note' : 'Reply here'}<textarea id="eoReply" rows="3" placeholder="${staff && cli ? 'Paste or summarize the letter or email sent from Raiser’s Edge. A staff note stays internal.' : 'Your reply stays with this message'}"></textarea></label></div>
      <div class="eo-acts">${staff && cli ? `<button type="button" class="eo-btn" data-eo-send>Log the reply sent from Raiser’s Edge</button><button type="button" class="eo-btn ghost" data-eo-note>Add a staff-only note</button>` : '<button type="button" class="eo-btn" data-eo-send>Send in the hub</button>'}
      ${canAct && !life && m.to === viewer ? '<button type="button" class="eo-btn ghost" data-eo-done>Mark answered</button>' : ''}
      ${canAct ? `<label class="eo-note">Hand off to <select data-eo-to><option value="">Choose</option>${['dir', 'sav', 'c', 'go', 'fin', 'sp'].filter(k => k !== m.to).map(k => `<option value="${k}">${WHO[k]}</option>`).join('')}</select></label>` : ''}</div>
      ${!staff ? '' : em && cli ? `<p class="eo-note">⚠ <b>${E(r.t)}</b>: send the reply from Raiser’s Edge today, by letter or email as the donor prefers, then log it here. <b>This hub never emails donors.</b></p>` : em ? `<div class="eo-acts"><a class="eo-btn red" href="${mailto(em)}">✉ ${m.from === 'don' ? 'Email them a notice' : 'Escalation email'} (${E(r.t)})</a><span class="eo-note">${m.from === 'don' ? 'The notice says a reply is waiting on their page, with no gift details.' : 'The email only points to the hub, with no donor details.'} Keep the answer here.</span></div>` : r.email ? `<p class="eo-note">⚠ <b>${E(r.t)}</b>: please answer here now. The sender may follow up by email.</p>` : r.k === 'done' ? '' : '<p class="eo-note">✉ No escalation needed yet: the timeline still has room. The escalation email appears by itself at <b>Answer today</b>. To ask someone now, use <b>Draft email</b> above.</p>'}`}
      <p class="eo-note" role="status" id="eoMsg"></p>`;
  }
  function emailFor(m, viewer) {
    const other = m.from === viewer ? m.to : m.from, r = risk(m);
    if (other === 'don') return {to: `donor-${m.dn}@example.org`, subj: 'Not used', body: 'This hub never emails donors.'};
    return {to: ADDR[other] || '', subj: `Answer needed by ${nice(m.due)}: ${m.id}`, body: `Hello,\n\nA message in the Advancement Services hub needs your answer by ${nice(m.due)}.\nRisk: ${r.t}. ${r.why.replace(/<[^>]+>/g, '')}\n\nPlease reply in the hub so the answer stays with the gift or donor. This email has no donor details by design.\n\n${WHO[viewer] || ''}`};
  }
  const mailto = e => `mailto:${encodeURIComponent(e.to)}?subject=${encodeURIComponent(SIM.fill(e.subj))}&body=${encodeURIComponent(SIM.fill(e.body))}`;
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
  const VIEWERS = [['dir', 'Director, Advancement Services', ''], ['sav', 'Senior Associate VP', '']].concat(COORDS.map(c => ['c', c, c]), OFFICERS.map(o => ['go', 'Gift officer: ' + o, o]), [['fin', 'Finance', '']], SCHOOLS.map(s => ['sp', 'Campus partner: ' + s, s]));
  let VIEW = LS.get(VK, {k: 'dir', who: ''});
  /* one acting-as context for the whole hub: the last role chosen in Team view, Staff view, Messages or the donor role bar.
     The team helper, search, donor profile, exports and messages all follow it. */
  const ACTK = 'em-act-v1';
  let ACT = LS.get(ACTK, {k: 'dir', who: ''});
  const ACTL = a => ({dir: 'Director, Advancement Services', sav: 'Senior Associate VP', as: 'Advancement Services', c: a.who || 'Gifts & Data Coordinator', go: a.who || 'Gift officer', fin: 'Finance', sp: 'Campus partner: ' + (a.who || '')})[a.k] || a.k;
  let TVNONE = false;
  /* every view reads the same context: Messages viewer, Team view, Staff view and the donor role bar are derived from ACT */
  function syncFromAct() {
    VIEW = {k: ACT.k === 'as' ? 'dir' : ACT.k, who: ACT.who};
    TVNONE = !['go', 'fin', 'sp'].includes(ACT.k);
    if (ACT.k === 'go') TV = ACT.who === 'Annual Giving' ? {k: 'ag', who: 'Annual Giving'} : {k: 'go', who: ACT.who}; else if (ACT.k === 'fin') TV = {k: 'fin', who: ''}; else if (ACT.k === 'sp') TV = {k: 'sp', who: ACT.who};
    if (ACT.k === 'c' && ACT.who) SV = {who: ACT.who};
    DR = Object.assign(DR, FULL.includes(ACT.k) ? {k: 'as'} : ACT.k === 'go' ? {k: 'go', go: ACT.who} : ACT.k === 'sp' ? {k: 'sp', sp: ACT.who} : {k: 'fin'});
  }
  function setAct(a) { ACT = {k: a.k, who: a.who || ''}; LS.set(ACTK, ACT); syncFromAct(); const sc = document.getElementById('eoAxScope'); if (sc) sc.textContent = scopeLine(); renderAll(); try { dispatchEvent(new CustomEvent('em-act')); } catch (x) {} }
  const FULL = ['dir', 'sav', 'as', 'c'];
  /* what this role may see of a donor: full, gifts (giving only), unit (gifts to its own funds) or none */
  function canSee(p, a = ACT) {
    if (!p) return 'none'; if (FULL.includes(a.k)) return 'full'; if (a.k === 'fin') return 'gifts';
    if (a.k === 'go') return p.fr === a.who ? 'full' : 'none';
    if (a.k === 'sp') return (p.gifts || []).some(g => fundOf(g).includes(a.who)) ? 'unit' : 'none';
    return 'none';
  }
  const scopeLine = () => '🔒 ' + (['dir', 'sav'].includes(ACT.k) ? 'Acting as ' + ACTL(ACT) + ': oversight, searching everything.' : 'Acting as ' + ACTL(ACT) + ': only the records this role and assignment allow.') + ' Change it in Team view, Staff view or Messages.';
  const sees = (m, v = VIEW) => {
    if (v.k === 'dir' || v.k === 'sav') return true;
    if (v.k === 'c') return (m.to === 'c' || m.from === 'c') && (!m.ow || owNow(m.ow) === v.who);
    if (v.k === 'as') return true;
    if (v.k === 'go') return ((m.to === 'go' || m.from === 'go') && (!m.fr || m.fr === v.who)) || (isClient(m) && (DNP(m.dn) || {}).fr === v.who);
    if (v.k === 'fin') return !isClient(m) && (m.to === 'fin' || m.from === 'fin');
    if (v.k === 'sp') return !isClient(m) && (m.to === 'sp' || m.from === 'sp') && (!m.sch || m.sch === v.who);
    return false;
  };
  const order = (a, b) => { const R = {late: 0, delay: 1, tight: 2, ok: 3, hold: 4, done: 5}; return R[risk(a).k] - R[risk(b).k] || String(a.due || '9').localeCompare(String(b.due || '9')); };
  const row = m => { const r = risk(m), vis = m.thread.filter(t => !['don', 'go', 'fin', 'sp'].includes(VIEW.k) || !t.int), last = vis.filter(t => t.by !== 'sys').slice(-1)[0] || vis.slice(-1)[0] || {}; return `<button type="button" class="eo-row k-${r.k}" data-eo-open="${m.id}">${chip(r)}<span><b>${E(m.subj)}</b><small>${E(lab(m.from, m))} → ${E(lab(m.to, m))}${m.dn ? ' · ' + E((DNP(m.dn) || {}).name) : ''}${isClient(m) ? ' · donor correspondence' : ''}</small><small>“${E((last.t || '').slice(0, 110))}${(last.t || '').length > 110 ? '…' : ''}”${last.int ? ' (staff note)' : ''}</small></span><span class="when">${m.due ? `due <b>${nice(m.due)}</b>` : `sent ${nice(m.sent)}`}<br>${E(m.id)}</span></button>`; };
  /* ---------- service turnaround: one sample clock, four milestones, three reporting periods ---------- */
  const ASOF = TODAY + 'T17:00';   // reporting cutoff and the start of the sample clock, Eastern
  const UT = a => { const [d, t] = String(a || '').split('T'), [y, m, dd] = (d || TODAY).split('-').map(Number), [h, mi] = (t || '12:00').split(':').map(Number); return Date.UTC(y, m - 1, dd, h, mi); };
  const fromUT = ms => new Date(ms).toISOString().slice(0, 16);
  const addMin = (a, n) => fromUT(UT(a) + n * 60000);
  const minsBetween = (a, b) => (UT(b) - UT(a)) / 60000;
  /* sample clock: the sample date from 5:00 PM ET; each demo entry moves it one minute, so deadlines, waits and stamps share one date */
  const CLK = 'em-clock-v1';
  const simNow = () => addMin(ASOF, LS.get(CLK, 0));
  const tick = () => { const n = LS.get(CLK, 0) + 1; LS.set(CLK, n); return addMin(ASOF, n); };
  const NOWET = tick;
  const clock = a => { const t = String(a || '').split('T')[1]; if (!t) return ''; let [h, m] = t.split(':').map(Number); const ap = h >= 12 ? 'PM' : 'AM'; h = h % 12 || 12; return `${h}:${String(m).padStart(2, '0')} ${ap}`; };
  const stampT = a => { const c = clock(a); return `${nice(a)}${c ? ', ' + c + ' ET' : ''}`; };
  const durT = m => { if (m == null || isNaN(m)) return '—'; m = Math.max(0, Math.round(m)); if (m < 60) return m + ' min'; if (m < 1440) { const h = Math.floor(m / 60), r = m % 60; return h + ' h' + (r ? ' ' + r + ' min' : ''); } const d = m / 1440; return (d < 10 ? d.toFixed(1) : Math.round(d)) + ' days'; };
  /* resolved = the requester has what they asked for: answered, confirmed (the donor was told) or closed, or held as a duplicate that needs nothing more. Processed and on hold are not resolved. */
  const RESOLVED = ['answered', 'confirmed', 'closed'];
  const resolvedSt = (st, onHold) => RESOLVED.includes(st) || (st === 'held' && !onHold);
  function svc(m) {
    const th = m.thread || [], start = (th[0] || {}).at || m.sent, req = m.from;
    const first = th.find((t, i) => i > 0 && t.by !== 'sys' && !t.int && t.by !== req);
    const proc = m.procAt || null, res = resolvedSt(m.st, m.onHold) ? (m.closedAt || (th[th.length - 1] || {}).at) : null, now = simNow();
    return {start, first: first ? first.at : null, fr: first ? minsBetween(start, first.at) : null, proc, toProc: proc ? minsBetween(start, proc) : null, closed: res, tt: res ? minsBetween(start, res) : null,
      wait: first || onHoldOf(m) ? null : minsBetween(start, now), age: res ? null : minsBetween(start, now), cli: req === 'don' || m.to === 'don', st: res ? 'resolved' : onHoldOf(m) ? 'hold' : proc ? 'processed' : first ? 'responded' : 'waiting'};
  }
  const svcLine = m => { const s = svc(m), ms = (lab, at, d, none) => `<li class="${at ? 'on' : ''}"><b>${lab}</b><span>${at ? stampT(at) : none}</span>${at && d != null ? `<small>+${durT(d)}</small>` : ''}</li>`;
    return `<div class="eo-svc"><ol class="eo-ms">${ms('Received', s.start, null, '')}${ms('First human response', s.first, s.fr, `waiting <b>${durT(s.wait)}</b>`)}${ms('Processed', s.proc, s.toProc, s.cli && m.kind !== 'ask' ? 'not yet' : 'no record change needed')}${ms('Resolved', s.closed, s.tt, 'not yet')}</ol>
      <p class="eo-note">Times are on the sample clock, Eastern. Resolved means the requester has the answer: answered, confirmed or closed. Processed (a record changed) and on hold are not resolved. Automatic acknowledgments and staff-only notes do not count as a response.${s.cli ? ' For donor correspondence, the response is when the reply was <b>logged</b>, not a confirmed delivery from Raiser’s Edge.' : ''}</p></div>`; };

  /* historical baseline: requests received Oct 5 to the working day before the sample date (synthetic, generated the same way every time), measured at 5:00 PM on the sample date */
  const HEND = SIM.sh('2026-12-11');
  const CATS = [['lists', 'Donor and prospect lists', 3, 'Lists', 0], ['gift', 'Gift and receipt questions', 2, 'Gifts, receipts', 1], ['recon', 'Deposits and reconciliation', 2, 'Reconciliation', 0], ['rec', 'Record updates', 2, 'Record updates', 1], ['rep', 'Reports and data pulls', 5, 'Reports', 0], ['plg', 'Pledges and payment schedules', 3, 'Pledges', 1]];
  const HIST = (() => {
    let a = 20271214; const R = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    const FR = {lists: 120, gift: 50, recon: 210, rec: 65, rep: 110, plg: 85}, RS = {lists: 3.3, gift: 1.1, recon: 2.3, rec: 1.0, rep: 3.4, plg: 1.7};
    const TEAMS = [['Annual Giving', 'Annual Giving'], ['Gift officers', 'MGO 1'], ['Gift officers', 'MGO 2'], ['Gift officers', 'Leadership giving 1'], ['Gift officers', 'Gift planning'], ['Finance', 'Finance']].concat(SCHOOLS.map(s => ['Campus partners', s]));
    const out = []; let d = '2026-10-05';
    while (d <= HEND) {
      if (workVal(d)) {
        const dec = d >= '2026-12-01', cov = d >= '2026-11-16' && d <= '2026-11-20', tg = d >= '2026-11-23' && d <= '2026-11-27', n = dec ? 3 : 2;
        for (let i = 0; i < n; i++) {
          const c = CATS[Math.floor(R() * CATS.length)], tm = TEAMS[Math.floor(R() * TEAMS.length)];
          const team = c[0] === 'recon' ? ['Finance', 'Finance'] : tm, f = (cov ? 1.9 : tg ? 1.35 : 1) * (dec ? 1.3 : 1);
          const rec = `${d}T${String(8 + Math.floor(R() * 8)).padStart(2, '0')}:${String(Math.floor(R() * 60)).padStart(2, '0')}`;
          const fr = Math.round(FR[c[0]] * f * (0.45 + R() * 1.25)), res = Math.max(fr + 20, Math.round(RS[c[0]] * f * (0.5 + R() * 1.1) * 1440));
          const proc = c[4] ? Math.round(fr + (res - fr) * (0.45 + R() * 0.35)) : null;
          const frAt = addMin(rec, fr), procAt = proc == null ? null : addMin(rec, proc), resAt = addMin(rec, res);
          const done = resAt <= ASOF, due = nthWorkday(d, c[2] + 1);
          const sim = team[0] === 'Campus partners' && c[0] === 'lists' ? 'scholarship donor list' : c[0] === 'gift' && R() < .35 ? 'copy of a receipt' : '';
          out.push({cat: c[0], team: team[0], unit: team[1], rec, wk: d, due,
            fr: frAt <= ASOF ? fr : null, proc: procAt && procAt <= ASOF ? proc : null, res: done ? res : null, done,
            onTime: done ? workBetween(d, resAt.slice(0, 10)) <= c[2] : null, cov, tg, dec, sim});
        }
      }
      d = addD(d, 1);
    }
    return out;
  })();
  function inScope(unit, team) { const k = ACT.k; if (FULL.includes(k)) return true; if (k === 'fin') return team === 'Finance'; return unit === ACT.who; }
  const med = v => { v = v.filter(x => x != null); if (!v.length) return null; const s = v.slice().sort((x, y) => x - y), h = s.length >> 1; return s.length % 2 ? s[h] : (s[h - 1] + s[h]) / 2; };
  const pctl = (v, p) => { v = v.filter(x => x != null); if (!v.length) return null; const s = v.slice().sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.ceil(p * s.length) - 1)]; };
  const avg = v => { v = v.filter(x => x != null); return v.length ? v.reduce((x, y) => x + y, 0) / v.length : null; };
  const rate = v => v.length ? v.filter(h => h.onTime).length / v.length : null;
  const pctT = r => r == null ? '—' : (Math.round(r * 1000) / 10).toFixed(1).replace(/\.0$/, '') + '%';
  const teamOf = m => m.from === 'fin' || m.to === 'fin' ? ['Finance', 'Finance'] : m.from === 'sp' ? ['Campus partners', m.sch] : m.from === 'go' ? [m.fr === 'Annual Giving' ? 'Annual Giving' : 'Gift officers', m.fr] : m.from === 'don' ? ['Donor correspondence', m.fr || m.ow] : ['Advancement Services', m.ow];
  const stages = v => ({rf: med(v.map(h => h.fr)), fp: med(v.filter(h => h.proc != null).map(h => h.proc - h.fr)), pr: med(v.filter(h => h.proc != null).map(h => h.res - h.proc)), fr2: med(v.filter(h => h.proc == null).map(h => h.res - h.fr))});
  const PER = [['Earlier period', '2026-10-05', '2026-11-13', 'Oct 5 to Nov 13'], ['Recent period', '2026-11-16', TODAY, SIM.fill('Nov 16 to ⟦T|mon⟧')]];
  function staData() {
    const S = HIST.filter(h => inScope(h.unit, h.team)), C = S.filter(h => h.done), O = S.filter(h => !h.done);
    const live = all().filter(m => sees(m)).map(m => Object.assign({m}, svc(m))), liveOpen = live.filter(x => x.st !== 'resolved');
    const byCat = CATS.map(c => { const v = C.filter(h => h.cat === c[0]); return [c[1], med(v.map(h => h.res)), v.length, med(v.map(h => h.fr)), c[2], v.filter(h => h.onTime).length, c[3], stages(v), c[4]]; }).filter(x => x[2]);
    const weeks = []; for (let w = '2026-10-05'; w <= addD(SIM.monday, -7); w = addD(w, 7)) { const e = addD(w, 6), v = C.filter(h => h.wk >= w && h.wk <= e); weeks.push([w, med(v.map(h => h.res)), v.length, v.some(h => h.cov), S.filter(h => h.wk >= w && h.wk <= e && !h.done).length]); }
    const per = PER.map(p => { const v = C.filter(h => h.wk >= p[1] && h.wk <= p[2]); return {n: p[0], lab: p[3], c: v.length, fr: med(v.map(h => h.fr)), res: med(v.map(h => h.res)), ot: rate(v), open: S.filter(h => h.wk >= p[1] && h.wk <= p[2] && !h.done).length}; });
    return {S, C, O, live, liveOpen, byCat, weeks, per, frs: C.map(h => h.fr), tts: C.map(h => h.res), onTime: rate(C), onTimeN: C.filter(h => h.onTime).length, st: stages(C), now: simNow()};
  }
  const sparkBars = (rows, W, Hh, big) => { const mx = Math.max(...rows.map(r => r[1] || 0)) || 1, bh = big ? 26 : 13, gap = big ? 12 : 5, lw = big ? 230 : 92;
    return `<svg viewBox="0 0 ${W} ${rows.length * (bh + gap)}" class="eo-spk" role="img" aria-label="Median turnaround by request type">${rows.map((r, i) => { const y = i * (bh + gap), w = Math.max(4, (W - lw - (big ? 90 : 40)) * (r[1] || 0) / mx); return `<text x="0" y="${y + bh * (big ? .7 : .8)}" class="t">${E(big ? r[0] : r[6])}</text><rect x="${lw}" y="${y}" width="${w}" height="${bh}" rx="4" class="b"/><text x="${lw + w + 6}" y="${y + bh * .78}" class="v">${durT(r[1])}</text>`; }).join('')}</svg>`; };
  const sparkLine = (weeks, W, Hh, big) => { const v = weeks.map(w => w[1] || 0), mx = Math.max(...v) * 1.15 || 1, pd = big ? 44 : 6, px = i => pd + i * (W - 2 * pd) / Math.max(1, v.length - 1), py = x => Hh - 14 - (Hh - 26) * x / mx;
    return `<svg viewBox="0 0 ${W} ${Hh}" class="eo-spk" role="img" aria-label="Weekly median turnaround of closed requests, Oct 5 to ⟦T|mon⟧"><line x1="0" x2="${W}" y1="${Hh - 14}" y2="${Hh - 14}" class="ax"/>${weeks.map((w, i) => w[3] ? `<rect x="${px(i) - 9}" y="4" width="18" height="${Hh - 18}" class="cv"/>` : '').join('')}<polyline points="${v.map((x, i) => px(i) + ',' + py(x)).join(' ')}" class="ln"/>${v.map((x, i) => `<circle cx="${px(i)}" cy="${py(x)}" r="${big ? 4.5 : 3}" class="pt"/>`).join('')}${big ? weeks.map((w, i) => `<text x="${px(i)}" y="${Hh - 1}" text-anchor="middle" class="t">${MO[P(w[0]).getMonth()]} ${P(w[0]).getDate()}</text><text x="${px(i)}" y="${py(v[i]) - 9}" text-anchor="middle" class="v">${durT(w[1])}</text>`).join('') : `<text x="${px(v.length - 1)}" y="${py(v[v.length - 1]) - 7}" text-anchor="end" class="v">${durT(v[v.length - 1])}</text>`}</svg>`; };
  const stageBar = (st, big) => { const seg = [['Received → first response', st.rf], ['First response → processed', st.fp], ['Processed → resolved', st.pr]], tot = seg.reduce((x, s) => x + (s[1] || 0), 0) || 1;
    return `<div class="eo-stb${big ? ' big' : ''}">${seg.map((s, i) => `<span class="s${i}" style="flex:${Math.max(.06, (s[1] || 0) / tot)}">${(s[1] || 0) / tot >= .18 ? `<i>${durT(s[1])}</i>` : ''}</span>`).join('')}</div><div class="eo-stl">${seg.map((s, i) => `<span><i class="s${i}"></i>${s[0]}${big ? ` <b>${durT(s[1])}</b>` : ''}</span>`).join('')}</div>`; };
  function staFindings(D) {
    const C = D.C, mres = v => med(v.map(h => h.res)), all0 = mres(C), f = [];
    const top = D.byCat.slice().sort((a, b) => (b[1] || 0) - (a[1] || 0))[0];
    if (top) f.push([`${top[0]} take the longest`, `Median <b>${durT(top[1])}</b> against <b>${durT(all0)}</b> for all closed requests (${top[2]} requests).`, 'Standardize reporting templates: saved Raiser’s Edge queries and one layout per request type.', 'Advancement Services']);
    const fin = C.filter(h => h.cat === 'recon'); if (fin.length) f.push(['Deposit and reconciliation questions wait longest for a first answer', `First response median <b>${durT(med(fin.map(h => h.fr)))}</b> against <b>${durT(med(C.map(h => h.fr)))}</b> overall.`, 'Review the reconciliation handoff with Finance: one shared queue, a named backup and a same-day acknowledgment.', 'Finance and Advancement Services']);
    if (D.st.pr != null && D.st.fp != null) f.push(['After a record is processed, telling the requester takes time', `Processed to resolved: median <b>${durT(D.st.pr)}</b>, against <b>${durT(D.st.fp)}</b> from first response to processed.`, 'Close the loop in the same step: send the confirmation from Raiser’s Edge when the change is processed.', 'Advancement Services']);
    const cv = C.filter(h => h.cov), nc = C.filter(h => !h.cov && !h.tg && !h.dec); const mf = v => med(v.map(h => h.fr)), rf = cv.length && nc.length ? mf(cv) / mf(nc) : 0, rr = cv.length && nc.length ? mres(cv) / mres(nc) : 0;
    if (Math.max(rf, rr) >= 1.2) f.push(['Slower during a staff absence (Nov 16 to 20)', rf >= rr ? `First response median <b>${durT(mf(cv))}</b> that week against <b>${durT(mf(nc))}</b> in ordinary weeks; turnaround ${durT(mres(cv))} against ${durT(mres(nc))}.` : `Median turnaround <b>${durT(mres(cv))}</b> that week against <b>${durT(mres(nc))}</b> in ordinary weeks.`, 'Strengthen backup coverage: a named backup for each queue and the procedures helper for whoever covers.', 'Director']);
    const dc = D.S.filter(h => h.dec), on = D.S.filter(h => !h.dec), wd = v => new Set(v.map(h => h.wk)).size || 1;
    if (dc.length && on.length) f.push(['Year-end season adds volume and time', `December: <b>${(dc.length / wd(dc)).toFixed(1)}</b> requests a working day, against <b>${(on.length / wd(on)).toFixed(1)}</b> in October and November; <b>${D.O.length}</b> December requests were still open at the cutoff.`, 'Forecast staffing capacity: book temporary help and set request cut-off dates before December.', 'Director with the Senior Associate VP']);
    const sim = {}; C.forEach(h => { if (h.sim) sim[h.sim] = (sim[h.sim] || 0) + 1; }); Object.entries(sim).filter(x => x[1] >= 4).sort((a, b) => b[1] - a[1]).slice(0, 1).forEach(([k, n]) => f.push([`The same request comes in again and again: “${k}”`, `<b>${n}</b> separate closed requests since Oct 5.`, k === 'scholarship donor list' ? 'Build a self-service resource: a standard monthly scholarship donor report for each school, anonymous donors left out.' : 'Build a self-service resource: an approved answer or a standard report.', 'Advancement Services']));
    return f;
  }
  function staHTML(where) {
    const D = staData(), scope = FULL.includes(ACT.k) ? 'every team' : E(ACTL(ACT)), F = staFindings(D);
    const tile = (k, v, lab, sub, ex) => `<button type="button" class="eo-st" data-eo-sta="${k}"><span class="l">${lab}</span>${v === '' ? '' : `<b>${v}</b>`}${ex || ''}<small>${sub}</small></button>`;
    const w = D.liveOpen.filter(x => x.st === 'waiting').sort((a, b) => b.wait - a.wait), prog = D.liveOpen.filter(x => x.st === 'responded' || x.st === 'hold'), held = D.liveOpen.filter(x => x.st === 'hold').length, procd = D.liveOpen.filter(x => x.st === 'processed');
    const late = D.liveOpen.filter(x => x.m.due && x.m.due < TODAY).length + D.O.filter(h => h.due < TODAY).length;
    const [a, b] = D.per, chg = (x, y, lowGood, f) => x == null || y == null ? '—' : x === y ? 'no change' : `<b class="${(y < x) === lowGood ? 'up' : 'dn'}">${(y < x) === lowGood ? '▲ better' : '▼ slower'}</b> (${f(x)} → ${f(y)})`;
    return `<details class="eo-sta mt" ${where === 'team' ? '' : 'open'}><summary><b>Service turnaround &amp; continuous improvement</b> <span class="eo-note">for ${scope}, team level only</span></summary>
      <p class="eo-lead">Message timestamps help identify <b>workflow bottlenecks</b>, anticipate <b>service delays</b>, balance <b>team capacity</b> and improve <b>responsiveness</b> across Institutional Advancement.</p>
      <section class="eo-per"><h4 class="h4">Historical baseline <span class="eo-pl">requests received Oct 5 to ${SIM.fill('⟦' + HEND + '|mon⟧')}, measured at the cutoff: <b>⟦T|wmon⟧, 5:00 PM ET</b> · ${D.C.length} closed, ${D.O.length} still open · synthetic</span></h4>
      <div class="eo-stg">${tile('fr', durT(med(D.frs)), 'Median first response', `${D.C.length} closed requests`)}${tile('avg', durT(avg(D.tts)), 'Average resolution time', `median ${durT(med(D.tts))}`)}${tile('ot', pctT(D.onTime), 'On-time completion', `<b>${D.onTimeN}</b> of ${D.C.length} within target working days`)}${tile('p90', durT(pctl(D.tts, .9)), '90th percentile turnaround', '1 in 10 takes longer')}${tile('ms', '', 'Where the time goes', 'median per milestone · select for each request type', stageBar(D.st, false))}
      ${tile('cat', '', 'Turnaround by request type', 'median, closed requests · select to enlarge', sparkBars(D.byCat, 300, 0, false))}${tile('trend', '', 'Turnaround trend', 'weekly median · shaded: staff absence', sparkLine(D.weeks, 220, 70, false))}</div></section>
      <section class="eo-per"><h4 class="h4">Current requests <span class="eo-pl">open on the sample clock: <b>${stampT(D.now)}</b> · live threads in this hub plus ${D.O.length} baseline requests still open</span></h4>
      <div class="eo-stg c4">${tile('wait', String(w.length), 'Awaiting a first response', w.length ? `longest <b>${durT(w[0].wait)}</b>` : 'none')}${tile('prog', String(prog.length + D.O.filter(h => h.fr != null && h.proc == null).length), 'Responded, not yet resolved', held ? `being worked · <b>${held}</b> on hold, waiting on the donor` : 'being worked')}${tile('procd', String(procd.length + D.O.filter(h => h.proc != null).length), 'Processed, requester not yet told', 'the record changed; close the loop')}${tile('late', String(late), 'Past the answer-needed date', 'open and late')}</div></section>
      <section class="eo-per"><h4 class="h4">Period comparison <span class="eo-pl">closed requests only, same cutoff</span></h4>
      <div class="scroll"><table class="eo-tbl"><thead><tr><th>Measure</th><th>${a.n} · ${a.lab}</th><th>${b.n} · ${b.lab}</th><th>Change</th></tr></thead><tbody>
      <tr><td>Closed requests</td><td>${a.c}</td><td>${b.c}</td><td>${b.open ? `<b>${b.open}</b> from the recent period still open` : '—'}</td></tr>
      <tr><td>Median first response</td><td>${durT(a.fr)}</td><td>${durT(b.fr)}</td><td>${chg(a.fr, b.fr, true, durT)}</td></tr>
      <tr><td>Median turnaround</td><td>${durT(a.res)}</td><td>${durT(b.res)}</td><td>${chg(a.res, b.res, true, durT)}</td></tr>
      <tr><td>On-time completion</td><td>${pctT(a.ot)}</td><td>${pctT(b.ot)}</td><td>${chg(a.ot, b.ot, false, pctT)}</td></tr></tbody></table></div>
      <p class="eo-note">The recent period holds the staff absence (Nov 16 to 20), Thanksgiving week and the start of year-end. Use it to see whether a fix worked: compare the same measure month to month.</p></section>
      ${window.EMCASE ? EMCASE.kpiHTML(D) : ''}
      ${window.EMPLUS && EMPLUS.hxInsights ? EMPLUS.hxInsights() : ''}
      <h4 class="h4">What the pattern suggests</h4><div class="scroll"><table class="eo-tbl"><thead><tr><th>Observed pattern</th><th>Evidence</th><th>Improvement opportunity</th><th>Owner</th></tr></thead><tbody>${F.map(r => `<tr><td><b>${r[0]}</b></td><td>${r[1]}</td><td>${E(r[2])}</td><td>${E(r[3])}</td></tr>`).join('')}</tbody></table></div>
      <div class="eo-acts"><button type="button" class="eo-btn ghost" data-eo-sta="smarter">SMARTER goal</button><button type="button" class="eo-btn ghost" data-eo-sta="swot">SWOT</button><button type="button" class="eo-btn ghost" data-eo-sta="sop">Procedure: monthly turnaround review</button></div>
      <p class="eo-note">🔒 <b>No individual rankings.</b> Figures are by team and request type, to find systemic issues, not to monitor people. Automatic acknowledgments, staff-only notes and the requester’s own follow-ups are not counted as responses. Working days skip weekends and federal holidays, including Thanksgiving.</p></details>`;
  }
  function staDlg(k) {
    const D = staData(), cur = D.liveOpen.map(x => [x.m.id + ' · ' + x.m.subj, teamOf(x.m)[0], x.start, x.st, x.age, x.m.id]).concat(D.O.map(h => [`Baseline request · ${CATS.find(c => c[0] === h.cat)[1]}`, h.team, h.rec, h.proc != null ? 'processed' : h.fr != null ? 'responded' : 'waiting', minsBetween(h.rec, D.now), '']));
    const curT = rows => rows.length ? `<table class="eo-tbl"><thead><tr><th>Request</th><th>Team</th><th>Received</th><th>Open for</th></tr></thead><tbody>${rows.sort((a, b) => b[4] - a[4]).map(r => `<tr><td>${r[5] ? `<button type="button" class="linkbtn" data-eo-open="${r[5]}">${E(r[0])}</button>` : E(r[0])}</td><td>${E(r[1])}</td><td>${stampT(r[2])}</td><td><b>${durT(r[4])}</b></td></tr>`).join('')}</tbody></table>` : '<p>None.</p>';
    const x = {
      fr: ['Median first response', `<p>Half of closed baseline requests got a first human answer within <b>${durT(med(D.frs))}</b>, measured from the request to the first entry by someone other than the requester. <b>Not counted:</b> the automatic acknowledgment, staff-only notes and the requester’s own follow-ups.</p><p class="eo-note">Target proposed for review: <b>2 business hours</b>. Fastest quarter within <b>${durT(pctl(D.frs, .25))}</b>, slowest quarter over <b>${durT(pctl(D.frs, .75))}</b>.</p>`],
      avg: ['Average resolution time', `<p>From the request to <b>resolved</b> (the requester has the answer): <b>${durT(avg(D.tts))}</b> on average, median <b>${durT(med(D.tts))}</b>, across <b>${D.C.length}</b> requests closed by the cutoff. The ${D.O.length} requests still open at the cutoff are left out here and shown under Current requests.</p>`],
      ot: ['On-time completion', `<p><b>${pctT(D.onTime)}</b> (${D.onTimeN} of ${D.C.length}) of requests closed by the cutoff were finished within the target working days for their type:</p><table class="eo-tbl"><thead><tr><th>Request type</th><th>Target</th><th>On time</th></tr></thead><tbody>${D.byCat.map(c => `<tr><td>${E(c[0])}</td><td>${c[4]} working days</td><td><b>${Math.round(c[5] / c[2] * 100)}%</b> of ${c[2]}</td></tr>`).join('')}</tbody></table><p class="eo-note">Working days skip weekends and federal holidays: Oct 12, Nov 11 and Thanksgiving, Nov 26. Targets are proposals for review with each team, not published Emerson standards.</p>`],
      p90: ['90th percentile turnaround', `<p>Nine in ten closed requests were resolved within <b>${durT(pctl(D.tts, .9))}</b>. This catches unusually long delays that a median hides; each request past it is worth a short look for its cause.</p>`],
      ms: ['Where the time goes', `${stageBar(D.st, true)}<table class="eo-tbl"><thead><tr><th>Request type</th><th>Received → first response</th><th>First response → processed</th><th>Processed → resolved</th><th>First response → resolved, no record change</th></tr></thead><tbody>${D.byCat.map(c => `<tr><td>${E(c[0])}</td><td>${durT(c[7].rf)}</td><td>${c[8] ? durT(c[7].fp) : '—'}</td><td>${c[8] ? durT(c[7].pr) : '—'}</td><td>${c[8] ? '—' : durT(c[7].fr2)}</td></tr>`).join('')}</tbody></table><p class="eo-note">Processed means the record changed. Resolved means the requester was told or has the answer. Lists, reports and reconciliation questions have no separate processing step.</p>`],
      cat: ['Turnaround by request type', `${sparkBars(D.byCat, 640, 0, true)}<table class="eo-tbl"><thead><tr><th>Request type</th><th>Closed</th><th>Median first response</th><th>Median turnaround</th></tr></thead><tbody>${D.byCat.map(c => `<tr><td>${E(c[0])}</td><td>${c[2]}</td><td>${durT(c[3])}</td><td><b>${durT(c[1])}</b></td></tr>`).join('')}</tbody></table>`],
      trend: ['Turnaround trend', `${sparkLine(D.weeks, 640, 200, true)}<table class="eo-tbl"><thead><tr><th>Week of</th><th>Closed</th><th>Still open at cutoff</th><th>Median turnaround</th><th>Note</th></tr></thead><tbody>${D.weeks.map(w => `<tr><td>${nice(w[0])}</td><td>${w[2]}</td><td>${w[4] || '—'}</td><td><b>${durT(w[1])}</b></td><td>${w[3] ? 'Staff absence' : w[0] === '2026-11-23' ? 'Thanksgiving week' : w[0] >= '2026-11-30' ? 'Year-end season' : ''}</td></tr>`).join('')}</tbody></table><p class="eo-note">Recent weeks look faster partly because their slowest requests are still open; read them with the open count.</p>`],
      wait: ['Awaiting a first response', curT(cur.filter(r => r[3] === 'waiting'))],
      prog: ['Responded, not yet resolved', curT(cur.filter(r => r[3] === 'responded' || r[3] === 'hold')) + '<p class="eo-note">Includes requests on hold while we wait on the donor: they stay open, and their answer-needed date pauses.</p>'],
      procd: ['Processed, requester not yet told', curT(cur.filter(r => r[3] === 'processed')) + '<p class="eo-note">The record changed, but the request is not resolved until the requester is told. Send the confirmation from Raiser’s Edge, then mark it confirmed.</p>'],
      late: ['Past the answer-needed date', curT(D.liveOpen.filter(x => x.m.due && x.m.due < TODAY).map(x => [x.m.id + ' · ' + x.m.subj, teamOf(x.m)[0], x.start, x.st, x.age, x.m.id]).concat(D.O.filter(h => h.due < TODAY).map(h => [`Baseline request · ${CATS.find(c => c[0] === h.cat)[1]}`, h.team, h.rec, '', minsBetween(h.rec, D.now), ''])))],
      smarter: ['SMARTER goal: service turnaround', `<table class="eo-tbl"><tbody><tr><th>Specific</th><td>First human response to team requests within <b>2 business hours</b>, and <b>90%</b> of requests resolved within their target working days.</td></tr><tr><th>Measurable</th><td>From message timestamps in the hub, at a fixed monthly cutoff: median first response (now <b>${durT(med(D.frs))}</b>) and on-time completion (now <b>${pctT(D.onTime)}</b>).</td></tr><tr><th>Achievable</th><td>Templates for the slowest request types, the loop closed when a record is processed, and named backups during absences.</td></tr><tr><th>Relevant</th><td>Gift officers, Finance and the Schools plan around these answers, and donors feel the delay.</td></tr><tr><th>Time-bound</th><td>By <b>Mar 31, 2027</b>, after the year-end season.</td></tr><tr><th>Evaluate</th><td>Monthly turnaround review at the team meeting, by team and request type.</td></tr><tr><th>Readjust</th><td>After the April close: move targets that are always met, fix the ones that are never met.</td></tr></tbody></table>`],
      swot: ['SWOT: service turnaround', `<div class="eo-swot"><div><b>Strengths</b><p>Every entry is timestamped in one place, with the gift or donor, and each request shows its four milestones.</p></div><div><b>Gaps to close</b><p>Resolution is only as good as the status recorded; donor replies are logged, not confirmed as delivered from Raiser’s Edge.</p></div><div><b>Opportunities</b><p>Templates and self-service reports for repeated requests; closing the loop when a record is processed; capacity planning for year-end.</p></div><div><b>Threats</b><p>Staff feeling watched; year-end volume; absences without a backup. Team-level reporting only.</p></div></div>`],
      sop: ['Procedure: monthly turnaround review', `<table class="eo-tbl"><tbody><tr><th>Owner</th><td>Director, Advancement Services</td></tr><tr><th>Trigger</th><td>First team meeting after the monthly close sign-off (business day 6)</td></tr><tr><th>Steps</th><td><ol><li>Set the cutoff: the last business day of the month, 5:00 PM.</li><li>Check Current requests first: waiting, processed but not told, past due.</li><li>Read Where the time goes for the slowest milestone.</li><li>Pick <b>one</b> systemic fix for the month (template, handoff, backup, self-service) and record its owner.</li><li>In the period comparison, check last month’s fix.</li></ol></td></tr><tr><th>Standard time</th><td><b>30 minutes</b></td></tr><tr><th>Check</th><td>No individual names in the review or the notes.</td></tr><tr><th>Escalation</th><td>Two months above target for one team: a joint review with that team’s lead and the Senior Associate VP.</td></tr></tbody></table>`]}[k];
    if (x) H.openDlg(`<div class="eo-wrap"><p class="eyebrow">Service turnaround</p><h3 id="dlg-title">${x[0]}</h3>${x[1]}</div>`);
  }

  function renderMsgs() {
    const el = document.getElementById('em-msgs'); if (!el) return;
    const k = VIEW.k, L = all().filter(m => sees(m)).sort(order), open = m => isOpen(m) && !onHoldOf(m);
    const mine = L.filter(m => m.to === k && open(m)), sent = L.filter(m => m.from === k && m.to !== k && open(m)), pend = L.filter(m => onHoldOf(m) && (m.to === k || m.from === k || k === 'dir' || k === 'sav')), done = L.filter(m => !isOpen(m) && (m.to === k || m.from === k));
    const hot = L.filter(m => open(m) && risk(m).email), over = (k === 'dir' || k === 'sav') ? all().filter(m => m.to !== k && m.from !== k).sort(order) : [];
    el.innerHTML = `<div class="eo-bar"><b class="lab">Viewing as</b><select id="eoViewer" aria-label="Viewing as">${VIEWERS.map((x, i) => `<option value="${i}"${x[0] === k && x[2] === (VIEW.who || '') ? ' selected' : ''}>${E(x[1])}</option>`).join('')}</select>
      <span class="eo-note">${k === 'dir' || k === 'sav' ? '🔒 Sees <b>every message</b>, for oversight.' : `🔒 Sees only messages on <b>${E(VIEW.who || WHO[k])}</b>’s own assignments${k === 'c' ? ', plus any they cover for an absent colleague' : ''}.`}</span>
      <span style="margin-left:auto"></span><button type="button" class="eo-btn ghost" data-eo-rules>When we email</button><button type="button" class="eo-btn" data-eo-new>＋ New message</button></div>
      <div class="eo-tiles"><div><b>${mine.length}</b><span>for you</span></div><div><b>${mine.filter(m => !m.read).length}</b><span>not opened yet</span></div><div><b>${sent.length}</b><span>you sent, waiting</span></div><div class="${hot.length ? 'hot' : ''}"><b>${hot.length}</b><span>at risk: escalation suggested</span></div></div>
      <h4 class="h4">For ${E(VIEW.who || WHO[k])}</h4>${mine.length ? `<div class="eo-list">${mine.map(row).join('')}</div>` : '<p class="eo-note">Nothing waiting.</p>'}
      <h4 class="h4">Sent, waiting for an answer</h4>${sent.length ? `<div class="eo-list">${sent.map(row).join('')}</div>` : '<p class="eo-note">Nothing waiting on others.</p>'}
      <h4 class="h4">Pending: on hold, waiting on the donor</h4>${pend.length ? `<div class="eo-list">${pend.map(row).join('')}</div><p class="eo-note">Still open and counted as open. The answer-needed date pauses while we wait; each shows its follow-up date.</p>` : '<p class="eo-note">Nothing on hold.</p>'}
      ${done.length ? `<details><summary>Resolved: answered, confirmed or closed (${done.length})</summary><div class="eo-list">${done.map(row).join('')}</div></details>` : ''}
      ${over.length ? `<details style="margin-top:8px"><summary><b>Every other message (${over.length})</b>: oversight for the Director and the Senior Associate VP</summary><div class="eo-list">${over.map(row).join('')}</div></details>` : ''}
      <p class="eo-note">Donor submissions (addresses, documents, employers, honor roll listings) move through <b>Received, In review, Validated, Approval when needed, Processed, Confirmed, Closed</b>. Only Processed changes the record, and it is logged. Staff-only notes never reach the donor. <button type="button" class="linkbtn" data-eo-reset>Reset demo data</button></p>`;
    el.insertAdjacentHTML('beforeend', staHTML());
  }
  const RULES = `<p class="eyebrow">Messages</p><h3 id="dlg-title">When Advancement Services uses email</h3><table class="eo-tbl"><thead><tr><th>Level</th><th>What it means</th><th>Email?</th></tr></thead><tbody>
    <tr><td>${chip({k: 'ok', t: 'On track'})}</td><td>3 or more spare working days after the steps that follow the answer.</td><td>No. Stays in the hub.</td></tr>
    <tr><td>${chip({k: 'tight', t: 'Tight'})}</td><td>1 or 2 spare working days.</td><td>No. A reminder in the hub.</td></tr>
    <tr><td>${chip({k: 'delay', t: 'Answer today'})} ${chip({k: 'delay', t: 'Will be late'})}</td><td>Without an answer today the date slips: a receipt past 2 business days, a close past business day 6, a year-end deadline.</td><td><b>Escalation email suggested.</b> It only points to the hub.</td></tr>
    <tr><td>${chip({k: 'late', t: 'Too late'})}</td><td>The due date has passed.</td><td><b>Yes</b>, and tell the Director.</td></tr></tbody></table><p class="eo-note">These levels decide only when an <b>escalation</b> email is suggested. To ask someone for something at any time, open the request and use <b>✉ Draft email</b>.</p>
    <p class="eo-note">Working days skip weekends and federal holidays (Oct 12, Nov 11, Thanksgiving Nov 26, Dec 25, Jan 1, Jan 18, Feb 15). Emerson’s own closures, such as the day after Thanksgiving and the winter closure, are to confirm. December business day 6 for the close: <b>${nice(nthWorkday('2026-12-01', 6))}</b>. January: <b>${nice(nthWorkday('2027-01-01', 6))}</b>.</p>`;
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
    const moved = all().filter(m => m.ow && isOpen(m) && outOn(m.ow, CD));
    el.innerHTML = `<div class="eo-bar"><b class="lab">Show coverage on</b><span class="eo-seg">${[[TODAY, 'Today, ' + SIM.fmt(TODAY, 'mon')], ['2026-12-22', 'Dec 22'], ['2026-12-29', 'Dec 29'], ['2027-01-04', 'Jan 4']].filter(([d], i) => !i || d > TODAY).map(([d, t]) => `<button type="button" data-eo-cd="${d}" aria-pressed="${CD === d}">${t}</button>`).join('')}</span><input type="date" id="eoCD" value="${CD}" aria-label="Choose a date"></div>
      <p>${now.length ? now.map(o => `<b>${E(o.who)}</b> is out ${nice(o.from)} to ${nice(o.to)}${o.why ? ` (${E(o.why)})` : ''}. Their tasks go to their backup, <b>${E(B[o.who])}</b>.`).join(' ') : `Nobody is out on ${nice(CD)}. Every task is with its primary.`}${moved.length ? ` <b>${moved.length} open message${moved.length > 1 ? 's' : ''}</b> follow${moved.length > 1 ? '' : 's'} the work to the backup.` : ''}</p>
      <div class="scroll"><table class="eo-tbl"><thead><tr><th>Task</th><th>Done by on ${nice(CD)}</th><th>Status</th></tr></thead><tbody>${T.map(t => `<tr><td>${E(t.t)}</td><td>${E(t.by.join(', ') || 'Nobody')}${t.away.length ? `<br><span class="eo-note">${E(t.away.join(', '))} out</span>` : ''}</td><td>${t.state === 'ok' ? '<span class="eo-pill ok">Primary</span>' : t.state === 'shared' ? '<span class="eo-pill ok">Other primary covers</span>' : t.state === 'backup' ? '<span class="eo-pill warn">Backup covers</span>' : '<span class="eo-pill bad">Gap: Director assigns</span>'}</td></tr>`).join('')}</tbody></table></div>
      <h4 class="h4">Days out and named backups</h4><div class="scroll"><table class="eo-tbl"><thead><tr><th>Person</th><th>Backup</th><th>Out</th></tr></thead><tbody>${COV_COLS.map(w => { const o = O.filter(x => x.who === w); return `<tr><td><b>${E(w)}</b></td><td><select data-eo-bk="${E(w)}">${COV_COLS.filter(x => x !== w).map(x => `<option${x === B[w] ? ' selected' : ''}>${E(x)}</option>`).join('')}</select></td><td>${o.length ? o.map(x => `${nice(x.from)} to ${nice(x.to)} <button type="button" class="linkbtn" data-eo-off="${E(w)}|${x.from}">Remove</button>`).join('<br>') : '<span class="eo-note">Not out</span>'}</td></tr>`; }).join('')}</tbody></table></div>
      <div class="eo-f" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr));align-items:end"><label>Who is out<select id="eoOW">${COV_COLS.map(w => `<option>${E(w)}</option>`).join('')}</select></label><label>From<input type="date" id="eoOF" value="${addD(TODAY, 7)}"></label><label>To<input type="date" id="eoOT" value="${addD(TODAY, 9)}"></label><label>Why (optional)<input id="eoOY" placeholder="e.g. Leave, training"></label><button type="button" class="eo-btn" data-eo-oadd>Add days out</button></div>
      <p class="eo-note" id="eoCovMsg" role="status">Would run each morning in production, from the staff calendar. Here it runs on the scenario date. Changes are logged in the change log.</p>`;
  }

  /* ---------- 4. Access by role and assignment ---------- */
  const ROLES = ['Director and Senior Associate VP', 'Gifts & Data Coordinators', 'Gift officers and Annual Giving', 'Finance', 'Campus partners', 'The donor'];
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
    el.innerHTML = `<div class="scroll"><table class="eo-tbl"><thead><tr><th>Function</th>${ROLES.slice(0, 5).map(r => `<th>${r}</th>`).join('')}</tr></thead><tbody>${MATRIX.map(r => `<tr><td><b>${r[0]}</b></td>${r.slice(1, 6).map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
      <p class="eo-note"><b>Role permissions and assignment permissions are separate.</b> The role sets <b>what kind of work</b> someone does; the assignment sets <b>which records</b>. A gift officer sees ratings and contact reports only for donors in their own portfolio. A coordinator sees messages on the batches and requests assigned to them, plus those they cover while a colleague is out. When work is reassigned, access moves with it and the change log keeps who held it. <b>Simulated here:</b> you choose the role on screen. In production, Emerson’s sign-in and Raiser’s Edge security groups would enforce each row.</p>
      <div class="eo-bar"><b class="lab">Preview what one person sees</b><select id="eoPrev"><option value="">Choose a person</option>${VIEWERS.map((x, i) => `<option value="${i}">${E(x[1])}</option>`).join('')}</select><span id="eoPrevOut" class="eo-note"></span></div>
      <h4 class="h4">Change log: record updates and closed items</h4>${log.length ? `<div class="scroll"><table class="eo-tbl"><thead><tr><th>Change</th><th>Donor</th><th>What changed</th><th>From</th><th>By</th><th>On</th></tr></thead><tbody>${log.slice(0, 60).map(h => `<tr><td><b>${E(h.id || 'Event')}</b></td><td>${E(h.dn ? (DNP(h.dn) || {}).name || h.dn : '—')}</td><td>${h.f === 'event' ? E(h.to) + (h.ev ? `<br><span class="eo-note">Evidence: ${E(h.ev)}</span>` : '') : `${E(PF[h.f] || h.f)}: ${E(h.to)}${h.from ? `<br><span class="eo-note">was ${E(h.from)}</span>` : ''}`}</td><td>${E(h.src || '—')}</td><td>${E(h.by)}</td><td>${nice(h.on)}</td></tr>`).join('')}</tbody></table></div>` : '<p class="eo-note">No record changes yet. Process a donor request in Messages, or resolve a record check on a Donor profile, and it appears here.</p>'}`;
  }

  /* ---------- 1. Donor profile: who sees what ---------- */
  const DRK = 'em-drole-v1', DRL_OK = k => ['as', 'go', 'fin', 'sp'].includes(k);
  let DR = LS.get(DRK, {k: 'as', go: 'MGO 1', sp: 'School of the Arts'}); if (!DRL_OK(DR.k)) DR.k = 'as';
  const DRL = {as: 'Advancement Services', go: 'Gift officer', fin: 'Finance', sp: 'Campus partner'};
  const curDonor = () => { const b = $('#dplist [data-dn][aria-selected="true"]'); return b ? +b.dataset.dn : 0; };
  function renderRoleBar() {
    const el = document.getElementById('dpRole'); if (!el) return;
    el.innerHTML = `<div class="eo-bar"><b class="lab">Viewing as</b><span class="eo-seg" role="group" aria-label="Viewing as">${Object.entries(DRL).map(([k, t]) => `<button type="button" data-eo-dr="${k}" aria-pressed="${DR.k === k}">${t}</button>`).join('')}</span>
      ${DR.k === 'go' ? `<select id="eoDrGo" aria-label="Gift officer">${OFFICERS.map(o => `<option${o === DR.go ? ' selected' : ''}>${E(o)}</option>`).join('')}</select>` : ''}${DR.k === 'sp' ? `<select id="eoDrSp" aria-label="School">${SCHOOLS.map(o => `<option${o === DR.sp ? ' selected' : ''}>${E(o)}</option>`).join('')}</select>` : ''}
      <span class="eo-note">${{as: 'The full record, with record checks, internal notes and the change history.', go: 'Full detail for donors in their own portfolio; giving only for others.', fin: 'Gifts, pledges and receipts for reconciliation. No ratings or contact reports.', sp: 'Gifts to their own School’s funds only.', don: 'What the donor sees: their giving, receipts and pledges. No ratings, staff notes or record checks.'}[DR.k]} <b>Simulated</b>: chosen on screen.</span></div>`;
  }
  const SEE = {as: 'as', go: 'go', fin: 'fin', sp: 'sp', don: 'don'};
  function afterDonor(i) {
    syncFromAct(); renderRoleBar();
    { const pp = DN[i], dpp = document.getElementById('dp'); if (pp && dpp && canSee(pp) === 'none') { dpp.innerHTML = `<div class="card"><h3>Not in your assignment</h3><p>🔒 <b>${E(ACTL(ACT))}</b> cannot open this donor’s record. Records outside your role and assignment are not shown, wherever you open them from.</p></div>`; return; } }
    const p = DN[i], dp = document.getElementById('dp'); if (!p || !dp) return;
    $$('.eo-added', dp).forEach(x => x.remove());
    const k = DR.k, own = k !== 'go' || p.fr === DR.go, hidden = [];
    $$('[data-see]', dp).forEach(c => { let ok = c.dataset.see.split(' ').includes(SEE[k]); if (k === 'go' && !own && /^as go$/.test(c.dataset.see)) ok = false; c.hidden = !ok; if (!ok && c.dataset.what) hidden.push(c.dataset.what); });
    const head = $('.dphead', dp);
    const why = {go: own ? '' : `${p.name} is in ${p.fr}’s portfolio, not ${DR.go}’s.`, fin: 'Finance reconciles gifts and pledges; ratings and contact history stay with fundraising.', sp: 'A School partner sees gifts to its own funds.', don: 'These stay inside Advancement.'}[k] || '';
    if (hidden.length && head) head.insertAdjacentHTML('afterend', `<div class="eo-lock mt eo-added">🔒<span><b>Not shown to ${E(k === 'go' ? DR.go : k === 'don' ? 'the donor' : DRL[k])}:</b> ${E(hidden.join(', '))}. ${E(why)}</span></div>`);
    if (k === 'sp' && head) { const g = p.gifts.filter(x => fundOf(x).includes(DR.sp));
      head.insertAdjacentHTML('afterend', `<div class="card mt eo-added"><h3>Gifts to ${E(DR.sp)}</h3>${g.length ? `<table class="eo-tbl"><thead><tr><th>Date</th><th>Amount</th><th>Fund</th><th>Status</th></tr></thead><tbody>${g.map(x => `<tr><td>${E(x[0])}</td><td><b>${E(x[1])}</b></td><td>${E(x[3])}</td><td>${E(x[6])}</td></tr>`).join('')}</tbody></table>` : `<p class="eo-note">No gifts to ${E(DR.sp)} on this record, so a ${E(DR.sp)} partner sees nothing more than the name.</p>`}</div>`); }
    if ((k === 'as' || (k === 'go' && own)) && head) {
      const M = all().filter(m => m.dn === p.id).sort(order), pr = person(p.id), hist = rload().log.filter(h => h.dn === p.id);
      const box = `<div class="g2 mt eo-added"><div class="card"><h3>Messages about this donor</h3>${M.length ? `<div class="eo-list">${M.map(row).join('')}</div>` : '<p class="eo-note">None.</p>'}<p class="eo-note">Donor requests logged from email, mail, phone, Almabase and GiveCampus, with internal messages. Donors never see this hub; replies go out from Raiser’s Edge.</p></div>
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
  const PORTAL_DN = '';   /* donors never sign in to this hub: the old demo portal is switched off */
  const TYPE = {'10-48213': 'alum', '40-02215': 'fdn', '20-77104': 'parent', '10-21877': 'daf', '10-03391': 'legacy'};
  const TYPE_T = {alum: 'alumni monthly donors', fdn: 'foundations', parent: 'parents giving stock', daf: 'donors giving through a donor-advised fund', legacy: 'donors giving from an IRA or through their estate'};
  const nextPay = p => { const pl = (DX[p.id] || {}).pl; const n = pl && pl.sched ? pl.sched.find(s => s[2] === 'next') : null; return n ? `<b>${E(n[1])}</b> due <b>${E(n[0])}</b>, for ${E(pl.title)}` : ''; };
  const FAQ = [
    {id: 'rcpt', q: 'Where is my tax receipt?', a: p => { const g = p.gifts[0]; return `Receipts go out within <b>2 business days</b> of when we receive a gift${/Mail only/.test(p.sol) ? ', by mail as you asked' : ', by email'}. Your latest gift: <b>${E(g[1])}</b> on ${E(g[0])}, receipt ${E(g[5])}. We can email a copy from our records the same day.`; }},
    {id: 'yearend', for: ['alum', 'parent', 'daf', 'legacy'], q: 'What counts for my 2026 taxes?', a: () => 'Online and card gifts made by <b>11:59 p.m. Eastern on Dec 31</b>. Mailed checks <b>postmarked by Dec 31</b>. Stock counts on the date it <b>arrives in Emerson’s account</b>, so start a transfer a few days early. An IRA distribution counts in the year the custodian sends it. New for 2026: people who take the standard deduction can deduct up to <b>$1,000</b> ($2,000 for joint filers) of cash gifts, and itemizers deduct only gifts above <b>0.5% of their income</b>. General information, not tax advice.'},
    {id: 'match', for: ['alum', 'parent'], q: 'Will my employer match my gift?', a: p => { const e = person(p.id).emp; return `${e ? `Your employer on record: <b>${E(e.v)}</b>. ` : ''}Many companies match gifts. Submit the request through your employer’s matching-gift portal; we confirm it when the company pays, and you get soft credit for the match. Reply with your employer’s name and we will add it to your record.`; }},
    {id: 'card', for: ['alum'], q: 'How do I update the card for my monthly gift?', a: () => 'Use the update link Annual Giving emails you, or update it in GiveCampus. Please <b>never send card numbers</b> by email or phone message.'},
    {id: 'stock', for: ['parent'], q: 'How do I give stock?', a: () => 'Ask Advancement Services for Emerson’s transfer instructions, then ask your broker to move the shares. Tell us the shares and the date. We value the gift at the <b>average of the high and low price on the day Emerson receives it</b>, and the receipt describes the shares without a dollar value.'},
    {id: 'pledge', for: ['fdn', 'parent'], q: 'When is my next pledge payment due?', a: p => nextPay(p) ? `Your next payment: ${nextPay(p)}. We send a reminder letter about a month before.` : 'You have no open pledge.'},
    {id: 'daf', for: ['daf'], q: 'Can my donor-advised fund grant pay a pledge?', a: p => `Emerson does <b>not count a donor-advised fund grant as payment of a personal pledge</b>: you took the deduction when you funded the account. The fund sponsor gets the receipt, and you get credit in our records and a thank-you letter without tax language. ${E(p.fr)} can help you plan a gift that fits.`},
    {id: 'ira', for: ['legacy'], q: 'Can I give from my IRA?', a: () => 'If you are <b>70½ or older</b>, you can ask your IRA custodian to send a qualified charitable distribution straight to Emerson, up to the IRS annual limit (<b>$111,000 per person for 2026</b>). It can count toward your required minimum distribution. Our letter states that you received no goods or services. General information, not tax advice.'},
    {id: 'bequest', for: ['legacy'], q: 'How do I include Emerson in my will?', a: p => `Your attorney can name Emerson College as a beneficiary. Please tell ${E(p.fr)}, so we can thank you and welcome you to the legacy society. We record your intention, and count it as a gift only when it is received.`},
    {id: 'fdnrep', for: ['fdn'], q: 'Does the foundation owe reports on this gift?', a: () => 'No. This is a <b>gift, not a grant</b>: no deliverables or reports are owed. We still share a yearly update on the program you support. Need a W-9 or a payment letter? Reply and we will send it.'},
    {id: 'anon', q: 'Can my gifts be listed anonymously?', a: () => 'Yes. Reply to confirm, or send a signed note. Once approved, your name is hidden in every report, list and honor roll.'},
    {id: 'contact', q: 'Who is my contact at Emerson?', a: p => `Your contact is <b>${E(p.fr)}</b>. Advancement Services handles receipts, records and changes (demo address: advancement-services@example.edu).`}];
  const KW = {rcpt: ['receipt', 'tax letter', 'acknowledg'], yearend: ['year-end', 'year end', 'december', 'dec 31', 'this year', 'deadline', 'taxes'], match: ['match', 'employer', 'company'], card: ['card', 'credit card', 'monthly'], stock: ['stock', 'shares', 'broker'], pledge: ['pledge', 'payment', 'due'], daf: ['donor-advised', 'daf', 'fund grant', 'daf grant', 'my daf', 'advised fund'], ira: ['ira', 'distribution', 'rmd', 'retirement'], bequest: ['will', 'bequest', 'estate', 'legacy'], fdnrep: ['report', 'grant', 'w-9', 'w9'], anon: ['anonymous', 'honor roll', 'list my name'], contact: ['contact', 'who', 'gift officer', 'reach']};
  const fits = (x, p) => !x.for || x.for.includes(TYPE[p.id]);
  function answer(q, p) {
    if (window.EMPLUS) { const pa = EMPLUS.policyAnswer(q, 'donor'); if (pa) return pa; }
    const s = q.toLowerCase(); let best = null, bs = 0, any = null, as = 0;
    FAQ.forEach(x => { const sc = (KW[x.id] || []).reduce((a, k) => a + (s.includes(k) ? k.length : 0), 0); if (sc > as) { as = sc; any = x; } if (fits(x, p) && sc > bs) { bs = sc; best = x; } });
    if (any && !fits(any, p) && as > bs) return `<div class="eo-ans no"><small>Does not apply to you</small><b>${E(any.q)}</b> is for ${E(any.for.map(t => TYPE_T[t]).join(' and '))}. It does not apply to your giving. ${E(p.fr)} can help with anything else.</div>`;
    return best ? `<div class="eo-ans"><small>${E(best.q)}</small>${best.a(p)}</div>` : `<div class="eo-ans no"><small>No approved answer yet</small>Draft a reply for ${E(p.fr)} to review. Once the Director approves it, it joins the answer library.</div>`;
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
    if (PTAB === 'giving') { const pl = (DX[p.id] || {}).pl, nx = pl && pl.sched ? pl.sched.find(x => x[2] === 'next') : null;
      const rem = [pl && pl.kind === 'rec' && /expires/.test(pl.note || '') ? ['Update your card', 'Your card expires before your <b>Jan 1</b> monthly gift. Use the link Annual Giving emails you, or GiveCampus. Never send card numbers here.'] : null, nx && pl.kind === 'pledge' ? ['Next pledge payment', `<b>${E(nx[1])}</b> due <b>${E(nx[0])}</b>. A reminder letter comes a month before.`] : null, TYPE[p.id] !== 'fdn' ? ['Year-end giving', 'For 2026: online gifts by <b>11:59 p.m. Eastern, Dec 31</b>; mailed checks <b>postmarked by Dec 31</b>.'] : null].filter(Boolean);
      body = `${rem.length ? `<div class="cardp" style="border-left:5px solid var(--gold)"><b>Reminders for you</b>${rem.map(r => `<p style="margin:6px 0 0"><b>${r[0]}.</b> ${r[1]}</p>`).join('')}</div>` : ''}<div class="cardp"><div class="eo-tiles">${p.sum.filter(s => !/Soft/.test(s[0])).slice(0, 4).map(s => `<div><b>${E(s[1])}</b><span>${E(s[0])}</span></div>`).join('')}</div>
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

  /* ---------- 7. Team helper for everyone in Institutional Advancement (staff only; donors never use this hub) ---------- */
  function staffAsk() {
    const btn = document.createElement('button'); btn.id = 'eoAx'; btn.type = 'button'; btn.innerHTML = '✦ Team helper · Institutional Advancement'; btn.title = 'Answers for gift officers, Annual Giving, Advancement Services, Finance and School partners';
    const pane = document.createElement('aside'); pane.id = 'eoPane'; pane.setAttribute('aria-label', 'Team helper for Institutional Advancement');
    const AUD = {go: ['Gift officers and Annual Giving', ['Has my donor’s gift posted? Evelyn Shaw', 'When will my donor get the receipt?', 'Which of my donors’ pledges are past due?', 'How do we count a DAF grant?', 'How do I ask for a report or a list?', 'Is a gala ticket fully deductible?']],
      as: ['Advancement Services', ['Which gifts need receipting today?', 'What is unreconciled for the close?', 'Who is covering today?', 'Which pledges are past due?', 'What needs escalation?', 'How do I process a stock gift?']],
      fin: ['Finance and campus partners', ['When is the December tie-out due?', 'What is unreconciled for the close?', 'How are multi-year pledges booked?', 'Is this a gift or a grant?', 'Is a sponsorship a gift?', 'How do I ask for a report or a list?']]};
    const chips = k => AUD[k][1].map(c => `<button type="button" data-eo-axq="${E(c)}">${E(c)}</button>`).join('');
    const FS = [16, 18, 20, 22]; let fs = Math.min(3, Math.max(0, LS.get('em-axfs-v1', 1))), wide = !!LS.get('em-axw-v1', false);
    pane.innerHTML = `<div class="h"><div class="hx"><b>Team helper</b><span class="hs">Institutional Advancement</span><span class="tools"><button type="button" data-eo-axfs="-1" aria-label="Smaller text">A−</button><button type="button" data-eo-axfs="1" aria-label="Larger text">A+</button><button type="button" data-eo-axw aria-pressed="${wide}">Wider</button><button class="x" type="button" data-eo-axx>Close</button></span></div>
      <div class="ax-tabs" role="tablist" aria-label="Team helper"><button type="button" role="tab" id="eoTabAsk" data-eo-axtab="ask" aria-selected="true" aria-controls="eoAxR">Ask</button><button type="button" role="tab" id="eoTabMsgs" data-eo-axtab="msgs" aria-selected="false" aria-controls="eoAxM">Messages <span class="ax-n" id="eoAxMn"></span></button><button type="button" role="tab" id="eoTabMeet" data-eo-axtab="meet" aria-selected="false" aria-controls="eoAxT">Meetings</button></div>
      <div class="ax-ask"><p class="scope"><span id="eoAxScope"></span></p>
      <form data-eo-axf><input id="eoAxI" type="search" autocomplete="off" placeholder="Ask about a donor, a gift or a procedure" aria-label="Ask a question"><button class="go" type="submit">Ask</button></form>
      <details class="sugg" open><summary>Suggested questions</summary><div class="eo-seg" role="group" aria-label="I work in">${Object.entries(AUD).map(([k, v], i) => `<button type="button" data-eo-axaud="${k}" aria-pressed="${i === 0}">${E(v[0])}</button>`).join('')}</div><div class="chips" id="eoAxChips">${chips('go')}</div></details></div></div>
      <div class="r" id="eoAxM" role="tabpanel" aria-labelledby="eoTabMsgs" hidden></div><div class="r" id="eoAxT" role="tabpanel" aria-labelledby="eoTabMeet" hidden></div>
      <div class="r" id="eoAxR" role="tabpanel" aria-labelledby="eoTabAsk" aria-live="polite"><div class="ax-empty"><b>Answers appear here, in large type.</b><p>Ask in your own words, or open <b>Suggested questions</b>. Answers come from the hub’s records, procedures and policy register, limited to what your role may see.</p></div></div>
      <div class="foot"><b>For everyone on the Advancement team</b>: gift officers, Annual Giving, Advancement Services, Finance and School partners. Donors never use this hub. Runs in your browser on synthetic data; no AI service is called, and a person reviews every action.</div>`;
    const applyView = () => { pane.style.setProperty('--axfs', FS[fs] + 'px'); pane.classList.toggle('wide', wide); const w = pane.querySelector('[data-eo-axw]'); if (w) { w.setAttribute('aria-pressed', wide); w.textContent = wide ? 'Narrower' : 'Wider'; } };
    applyView();
    pane.addEventListener('click', e => { const f = e.target.closest && e.target.closest('[data-eo-axfs]'); if (f) { fs = Math.min(3, Math.max(0, fs + +f.dataset.eoAxfs)); LS.set('em-axfs-v1', fs); applyView(); return; } if (e.target.closest && e.target.closest('[data-eo-axw]')) { wide = !wide; LS.set('em-axw-v1', wide); applyView(); } });
    document.body.appendChild(btn); document.body.appendChild(pane);
    pane.addEventListener('click', e => { const a = e.target.closest && e.target.closest('[data-eo-axaud]'); if (!a) return; $$('[data-eo-axaud]', pane).forEach(b => b.setAttribute('aria-pressed', b === a)); $('#eoAxChips').innerHTML = chips(a.dataset.eoAxaud); });
    btn.onclick = () => { pane.classList.toggle('on'); $('#eoAxScope').textContent = scopeLine(); paneTab(AXTAB); if (pane.classList.contains('on') && AXTAB === 'ask') setTimeout(() => $('#eoAxI').focus(), 50); };
    paneCount();
  }
  /* Messages and Meetings inside the Team helper, so nobody has to close it to read or answer a message */
  let AXTAB = LS.get('em-axtab-v1', 'ask'); if (!['ask', 'msgs', 'meet'].includes(AXTAB)) AXTAB = 'ask';
  function paneTab(k) {
    const pane = document.getElementById('eoPane'); if (!pane) return; AXTAB = k; LS.set('em-axtab-v1', k);
    $$('[data-eo-axtab][role=tab]', pane).forEach(b => b.setAttribute('aria-selected', String(b.dataset.eoAxtab === k)));
    pane.querySelector('.ax-ask').hidden = k !== 'ask'; $('#eoAxR').hidden = k !== 'ask'; $('#eoAxM').hidden = k !== 'msgs'; $('#eoAxT').hidden = k !== 'meet';
    if (k === 'msgs') paneMsgs(); if (k === 'meet') paneMeet(); paneCount();
  }
  function paneCount() { const n = document.getElementById('eoAxMn'); if (!n) return; const k = VIEW.k, c = all().filter(m => sees(m) && m.to === k && isOpen(m) && !onHoldOf(m) && !m.read).length; n.textContent = c ? c : ''; n.hidden = !c; }
  function paneMsgs() {
    const el = document.getElementById('eoAxM'); if (!el) return;
    const k = VIEW.k, L = all().filter(m => sees(m)).sort(order), open = m => isOpen(m) && !onHoldOf(m);
    const mine = L.filter(m => m.to === k && open(m)), sent = L.filter(m => m.from === k && m.to !== k && open(m)), pend = L.filter(m => onHoldOf(m) && (m.to === k || m.from === k || k === 'dir' || k === 'sav')), done = L.filter(m => !isOpen(m) && (m.to === k || m.from === k));
    const over = (k === 'dir' || k === 'sav') ? all().filter(m => m.to !== k && m.from !== k && isOpen(m)).sort(order) : [], hot = L.filter(m => open(m) && risk(m).email);
    el.innerHTML = `<div class="ax-mh"><span class="eo-note">Messages for <b>${E(VIEW.who || WHO[k])}</b>. Select one to read and reply; closing it brings you back here.</span><span class="ax-mb"><button type="button" class="eo-btn" data-eo-new>＋ New message</button><button type="button" class="eo-btn ghost" data-eo-rules>When we email</button></span></div>
      <div class="eo-tiles"><div><b>${mine.length}</b><span>for you</span></div><div><b>${mine.filter(m => !m.read).length}</b><span>not opened yet</span></div><div><b>${sent.length}</b><span>you sent, waiting</span></div><div class="${hot.length ? 'hot' : ''}"><b>${hot.length}</b><span>at risk</span></div></div>
      <h4 class="h4">For you</h4>${mine.length ? `<div class="eo-list">${mine.map(row).join('')}</div>` : '<p class="eo-note">Nothing waiting.</p>'}
      <h4 class="h4">Sent, waiting for an answer</h4>${sent.length ? `<div class="eo-list">${sent.map(row).join('')}</div>` : '<p class="eo-note">Nothing waiting on others.</p>'}
      ${pend.length ? `<h4 class="h4">On hold, waiting on the donor</h4><div class="eo-list">${pend.map(row).join('')}</div>` : ''}
      ${over.length ? `<details><summary><b>Every other open message (${over.length})</b>: oversight</summary><div class="eo-list">${over.map(row).join('')}</div></details>` : ''}
      ${done.length ? `<details><summary>Resolved (${done.length})</summary><div class="eo-list">${done.map(row).join('')}</div></details>` : ''}
      <p class="eo-note">The full Messages page, with Service turnaround, stays in Team → Messages and meetings.</p>`;
  }
  function paneMeet() {
    const el = document.getElementById('eoAxT'); if (!el) return; const src = document.getElementById('rhythm');
    el.innerHTML = `<h4 class="h4" style="margin-top:0">Team meetings</h4><p class="eo-note">Department meetings, one-on-ones and email, on a schedule everyone can count on.</p><div class="scroll">${src ? src.innerHTML : ''}</div>
      <p class="eo-note">Working with the other Advancement teams has its own shared calendar: Director view → 4 · Partners → Advancement teams.</p>`;
  }
  addEventListener('em-ops', () => { paneCount(); const p = document.getElementById('eoPane'); if (p && p.classList.contains('on') && AXTAB === 'msgs') paneMsgs(); });
  addEventListener('em-act', () => { paneCount(); if (AXTAB === 'msgs') paneMsgs(); });
  function ax(q) {
    axInner(q); const R = document.getElementById('eoAxR'); if (R && window.EMPLUS && EMPLUS.hxLog) EMPLUS.hxLog(q, R.innerHTML);
  }
  function axInner(q) {
    if (AXTAB !== 'ask') paneTab('ask');
    { const sg = document.querySelector('#eoPane .sugg'); if (sg) sg.open = false; const r = document.getElementById('eoAxR'); if (r) r.scrollTop = 0; }
    const R = $('#eoAxR'); if (!R) return; if (window.EMPLUS) { const hx = EMPLUS.helperAnswer(q); if (hx) { R.innerHTML = hx; return; } const ta = EMPLUS.teamAnswer(q); if (ta) { R.innerHTML = ta; return; } const pa = EMPLUS.policyAnswer(q, 'staff'); if (pa) { R.innerHTML = pa; return; } } const s = q.toLowerCase(), open = m => isOpen(m), M = all().filter(m => sees(m, ACT) && open(m));
    if (!FULL.includes(ACT.k) && /receipting today|which gifts need|unreconciled|escalat|urgent|who is covering|cover today|record check/.test(s) && !(ACT.k === 'fin' && /unreconciled|close/.test(s))) { R.innerHTML = `<div class="cd">🔒 <b>Not available to ${E(ACTL(ACT))}.</b> This is Advancement Services’ internal queue. Ask the Director in Messages, or use the questions for your role.</div>`; return; }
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
    const sop = /how|process|procedure|steps|do i/.test(s) && window.EMPLUS && EMPLUS.bestSop ? null : SOP.find(x => s.split(/\W+/).filter(w => w.length > 3).some(w => x[0].toLowerCase().includes(w)));
    if (sop && /how|process|procedure|steps|do i/.test(s)) { R.innerHTML = `<h4>${E(sop[0])}</h4><div class="cd">Owner: <b>${E(sop[1])}</b> · reviewed ${E(sop[2])}<ol>${sop[3].map(t => `<li>${E(stepT(t))}</li>`).join('')}</ol></div>`; return; }
    const named = DN.filter(p => s.split(/\s+/).some(w => w.length > 2 && p.name.toLowerCase().includes(w))), hits = named.filter(p => canSee(p) !== 'none');
    if (named.length && !hits.length) { R.innerHTML = `<div class="cd">🔒 No donor in <b>${E(ACTL(ACT))}</b>’s assignment matches. Records outside your role and assignment are not shown.</div>`; return; }
    if (hits.length) { R.innerHTML = `<h4>Donors</h4>${hits.map(p => cd(`<b>${E(p.name)}</b> · ${E(p.id)} · ${E(p.fr)}<br>${E(p.shows)}<br><button type="button" class="linkbtn" data-eo-axdn="${DNI(p.id)}">Open the donor profile</button>`)).join('')}`; return; }
    if (window.EMPLUS) { const sa = EMPLUS.scnAnswer(q); if (sa) { R.innerHTML = sa; return; } }
    R.innerHTML = window.EMPLUS && EMPLUS.broadAnswer ? (EMPLUS.broadAnswer(q) || cd(`Type a donor’s name, a gift type or a question.`)) : cd(`No match for “${E(q)}”. Try a donor’s name, or one of the questions above.`);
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
    const sta = t.closest('[data-eo-sta]'); if (sta) return staDlg(sta.dataset.eoSta);
    const o = t.closest('[data-eo-open]'); if (o) return openThread(o.dataset.eoOpen, o.dataset.eoV || VIEW.k, VIEW.who);
    if (t.closest('[data-eo-rules]')) return H.openDlg(`<div class="eo-wrap">${RULES}</div>`);
    if (t.closest('[data-eo-new]')) return newForm();
    const rb = t.closest('[data-eo-reset]'); if (rb) { if (!rb.dataset.armed) { rb.dataset.armed = '1'; rb.textContent = 'Click again to clear your changes'; setTimeout(() => { if (rb.isConnected) { delete rb.dataset.armed; rb.textContent = 'Reset demo data'; } }, 5000); return; } try { Object.keys(localStorage).filter(k => /^emp?-/.test(k)).forEach(k => localStorage.removeItem(k)); sessionStorage.removeItem('em-portal-in'); sessionStorage.removeItem('em-practice'); } catch (x) {} location.reload(); return; }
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
      else if (to === 'hold') reply(m.id, 'sys', 'Already received. Nothing more is needed for this one.', {st: 'held', onHold: false});
      else if (to === 'holdwait') reply(m.id, 'sys', 'On hold while we confirm a detail with the donor. The answer-needed date pauses; follow up after 5 working days.', {st: 'held', onHold: true, holdAt: TODAY, donRead: false});
      else if (to === 'askfile') reply(m.id, v, `Thank you. No file came through with your ${String(m.doc).toLowerCase()}. Please email it again to the Advancement Services mailbox with the file attached. (Sent from Raiser’s Edge, logged here.)`, {st: 'held', donRead: false});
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
    const dr = t.closest('[data-eo-dr]'); if (dr) { DR.k = dr.dataset.eoDr; LS.set(DRK, DR); setAct(DR.k === 'go' ? {k: 'go', who: DR.go} : DR.k === 'sp' ? {k: 'sp', who: DR.sp} : {k: DR.k}); return redrawDonor(); }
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
    /* Staff view, procedures, nightly checks, practice mode */
    const sa = t.closest('[data-eo-sopask]'); if (sa) { const L = (TASKSOP[sa.dataset.eoSopask] || ['Cover for an absent colleague']).map(n => LIB.find(x => x.n === n)).filter(Boolean);
      return H.openDlg(`<div class="eo-wrap">${sopHTML(L[0])}${L.length > 1 ? `<p class="eo-note">Also for this task: ${L.slice(1).map(x => `<button type="button" class="linkbtn" data-eo-lib="${LIB.indexOf(x)}">${E(x.n)}</button>`).join(' · ')}</p>` : ''}</div>`); }
    const sq = t.closest('[data-eo-sopq]'); if (sq) { const i = $('#eoSopQ'); if (i) i.value = sq.dataset.eoSopq; return sopAsk(sq.dataset.eoSopq); }
    const lb = t.closest('[data-eo-lib]'); if (lb) return H.openDlg(`<div class="eo-wrap">${sopHTML(LIB[+lb.dataset.eoLib])}</div>`);
    const nd = t.closest('[data-eo-ndn],[data-eo-tvdn]'); if (nd) { const i = +(nd.dataset.eoNdn || nd.dataset.eoTvdn); if (window.FA_show) window.FA_show('donor'); setTimeout(() => window.__EM_donor && window.__EM_donor(i), 260); return; }
    const nr = t.closest('[data-eo-nres]'); if (nr) { NRES = NRES === nr.dataset.eoNres ? '' : nr.dataset.eoNres; return renderAuto(); }
    const na = t.closest('[data-eo-napply]'); if (na) { const x = night().find(y => y.k === na.dataset.eoNapply), v2 = val('eoNv'), ev = val('eoNEv'), m2 = q => say(`<b style="color:#9b1d3a">${E(q)}</b>`, 'eoNMsg');
      if (!x) return; if (!v2) return m2('Enter the correction first.'); if (!ev) return m2('Add the evidence: which source you checked and where the proof is kept.');
      if (!NV[x.f](v2)) return m2(x.f === 'addr' ? 'Include the city, state and a 5-digit ZIP.' : x.f === 'email' ? 'Use a synthetic @example.org address.' : 'Use a date on or before today.');
      const chg = recUpdate(x.rec, x.f, v2, {src: 'Nightly check', by: x.ow}), st2 = resAll(); st2[x.k] = {stage: 'corrected', corr: v2, ev, chg, on: TODAY}; LS.set(ResK, st2); NRES = ''; renderAuto(); renderStaffDay(); return; }
    const nc = t.closest('[data-eo-nclose]'); if (nc) { const st2 = resAll(), k = nc.dataset.eoNclose; st2[k] = Object.assign(st2[k] || {}, {stage: 'closed', closedOn: TODAY}); LS.set(ResK, st2); logEvent(`Nightly check closed: ${(night().find(y => y.k === k) || {}).t || k}`, (st2[k] || {}).ev, SV.who); renderAuto(); renderStaffDay(); return; }
    if (t.closest('[data-eo-pstart]')) { try { sessionStorage.setItem('em-practice', '1'); } catch (x) {} location.hash = 'staff/4'; location.reload(); return; }
    if (t.closest('[data-eo-pexit]')) { try { sessionStorage.removeItem('em-practice'); } catch (x) {} location.hash = 'staff/0'; location.reload(); return; }
    if (t.closest('[data-eo-prst]')) { try { Object.keys(localStorage).filter(k => /^emp-/.test(k)).forEach(k => localStorage.removeItem(k)); } catch (x) {} location.reload(); return; }
    const ai = t.closest('[data-eo-ai]'); if (ai && CUR.id) return aiRun(ai.dataset.eoAi, get(CUR.id));
    if (t.closest('[data-eo-aiuse]')) { const r = $('#eoReply'), o = $('#eoAIOut'); if (r && o) { r.value = o.dataset.draft || ''; r.focus(); say('Draft placed in the reply box. Read it and change anything before you send.'); } return; }
    /* Team view */
    const tvb = t.closest('[data-eo-tv]'); if (tvb) { const k = tvb.dataset.eoTv; TV = {k, who: k === 'go' ? 'MGO 1' : k === 'sp' ? SCHOOLS[0] : k === 'ag' ? 'Annual Giving' : ''}; LS.set(TK, TV); setAct(tvKey()); return renderTV(); }
    if (t.closest('[data-eo-ics]')) { const cal = CAL.filter(c => c[2].includes(TV.k)), stamp = '20261214T120000Z';
      const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Advancement Services work sample//EN'].concat(cal.flatMap((c, i) => ['BEGIN:VEVENT', `UID:em-${TV.k}-${i}@example.edu`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${c[0].replace(/-/g, '')}`, `SUMMARY:${c[1]}`, 'END:VEVENT']), ['END:VCALENDAR']).join('\r\n');
      return dl(`Advancement-dates-${TV.k}.ics`, ics, 'text/calendar'); }
    if (t.closest('[data-eo-treq]')) { const v3 = tvKey(), k = val('eoTRk'), pu = val('eoTRp'), b2 = val('eoTRb'); if (!pu || !b2) return say('Add the purpose and the details.', 'eoTRmsg');
      const mm = add({from: v3.k, to: 'c', ow: /list/i.test(k) ? 'Coordinator C' : 'Coordinator A', fr: v3.k === 'go' ? v3.who : '', sch: v3.k === 'sp' ? v3.who : '', kind: 'ask', subj: `${k}: ${pu}`, body: `Purpose: ${pu}. ${b2}`, due: val('eoTRd'), need: 3});
      say(`Sent as <b>${E(mm.id)}</b>. You can follow it under Messages.`, 'eoTRmsg'); return; }
    /* audit packet */
    if (t.closest('[data-eo-ap]')) { const n = val('eoAPn'); APL = packet(n === 'all' ? 'all' : +n); LS.set('em-audit-v1', {on: TODAY, n: APL.length, ok: APL.filter(x => x.status === 'Complete').length}); logEvent(`Audit packet built: ${APL.length} gifts`, '', 'Director'); renderAudit(APL); renderTeamOps(); return; }
    if ((t.closest('[data-eo-apcsv]') || t.closest('[data-eo-apprint]')) && !['dir', 'sav', 'as', 'c', 'fin'].includes(ACT.k)) return H.openDlg(`<div class="eo-wrap"><h3 id="dlg-title">Export not available</h3><p>🔒 The audit packet carries gift-level detail. ${E(ACTL(ACT))} cannot export it.</p></div>`);
    if (t.closest('[data-eo-apcsv]') && APL) { const head = ['Donor', 'Record', 'Date', 'Amount', 'Type', 'Fund', 'Receipt', 'Documents', 'Reconciled in', 'Change history', 'Status'];
      return dl('Audit-packet-synthetic.csv', [head].concat(APL.map(x => [x.donor, x.id, x.date, x.amt, x.type, x.fund, x.rcpt, x.docs.join('; '), x.recon, x.hist.join('; '), x.status])).map(r => r.map(csvCell).join(',')).join('\n'), 'text/csv'); }
    if (t.closest('[data-eo-apprint]') && APL) { const w = window.open('', '_blank'); if (!w) return; w.document.write(SIM.fill(`<!doctype html><html><head><meta charset="utf-8"><title>Audit packet (synthetic)</title><style>body{font:13px Cambria,Georgia,serif;margin:24px}table{border-collapse:collapse;width:100%}td,th{border:1px solid #ccc;padding:5px;text-align:left;vertical-align:top}h1{font-size:20px}</style></head><body><h1>Audit packet: ${APL.length} gifts, built ${nice(TODAY)}</h1><p>Work sample by Narissara Khomkhai. Synthetic data, not Emerson College records.</p><table><tr><th>Gift</th><th>Receipt</th><th>Documents</th><th>Reconciled in</th><th>Changes</th><th>Status</th></tr>${APL.map(x => `<tr><td>${E(x.donor)}<br>${E(x.date)} ${E(x.amt)} ${E(x.type)}</td><td>${E(x.rcpt)}</td><td>${x.docs.map(E).join('<br>')}</td><td>${E(x.recon)}</td><td>${E(x.hist.join('; ') || 'None')}</td><td>${E(x.status)}</td></tr>`).join('')}</table></body></html>`)); w.document.close(); setTimeout(() => { try { w.print(); } catch (x) {} }, 400); return; }
    /* staff Ask */
    if (t.closest('[data-eo-axx]')) return $('#eoPane').classList.remove('on');
    const axt = t.closest('[data-eo-axtab]'); if (axt) { const p = $('#eoPane'); if (p && !p.classList.contains('on')) { p.classList.add('on'); $('#eoAxScope').textContent = scopeLine(); } paneTab(axt.dataset.eoAxtab); const r = document.getElementById(axt.dataset.eoAxtab === 'msgs' ? 'eoAxM' : axt.dataset.eoAxtab === 'meet' ? 'eoAxT' : 'eoAxR'); if (r) r.scrollTop = 0; return; }
    const aq = t.closest('[data-eo-axq]'); if (aq) { $('#eoAxI').value = aq.dataset.eoAxq; return ax(aq.dataset.eoAxq); }
    const ad = t.closest('[data-eo-axdn]'); if (ad) { const pp = DN[+ad.dataset.eoAxdn], cs = canSee(pp); if (cs === 'none') { H.openDlg(`<div class="eo-wrap"><h3 id="dlg-title">Not in your assignment</h3><p>🔒 ${E(ACTL(ACT))} cannot open this donor’s record.</p></div>`); return; }
      DR = Object.assign(DR, ACT.k === 'go' ? {k: 'go', go: ACT.who} : ACT.k === 'sp' ? {k: 'sp', sp: ACT.who} : ACT.k === 'fin' ? {k: 'fin'} : {k: 'as'}); LS.set(DRK, DR); $('#eoPane').classList.remove('on'); const mt = document.getElementById('m-donor'); if (mt) mt.click(); setTimeout(() => window.__EM_donor && window.__EM_donor(+ad.dataset.eoAxdn), 250); return; }
  });
  document.addEventListener('submit', e => {
    if (e.target.matches('[data-eo-axf]')) { e.preventDefault(); return ax(val('eoAxI')); }
    if (e.target.matches('[data-eo-sopf]')) { e.preventDefault(); const q = val('eoSopQ'); if (q) sopAsk(q); return; }
    if (e.target.matches('[data-eo-pask]')) { e.preventDefault(); const q = val('eoPAq'); if (q) $('#eoPAns').innerHTML = answer(q, DNP(PORTAL_DN)); }
  });
  document.addEventListener('change', e => {
    const t = e.target;
    if (t.id === 'eoSV') { if (t.value === 'Choose') return; SV = {who: t.value}; LS.set(SK, SV); setAct({k: 'c', who: t.value}); renderStaffWho(); renderStaffDay(); renderAuto(); return; }
    if (t.id === 'eoNAll') { NALL = t.checked; return renderAuto(); }
    if (t.id === 'eoTVgo' || t.id === 'eoTVsp') { TV.who = t.value; LS.set(TK, TV); setAct(tvKey()); return renderTV(); }
    if (t.id === 'eoViewer') { const x = VIEWERS[+t.value]; VIEW = {k: x[0], who: x[2]}; LS.set(VK, VIEW); setAct(VIEW); renderMsgs(); return; }
    if (t.id === 'eoDrGo') { DR.go = t.value; LS.set(DRK, DR); setAct({k: 'go', who: DR.go}); return redrawDonor(); }
    if (t.id === 'eoDrSp') { DR.sp = t.value; LS.set(DRK, DR); setAct({k: 'sp', who: DR.sp}); return redrawDonor(); }
    if (t.id === 'eoCD') { CD = t.value || TODAY; return renderCover(); }
    if (t.id === 'eoPrev') { $('#eoPrevOut').innerHTML = t.value === '' ? '' : preview(+t.value); return; }
    if (t.id === 'eoPF') { const n = $('#eoPFn'); if (n) n.textContent = t.files[0] ? t.files[0].name : 'No file chosen'; return; }
    const bk = t.closest && t.closest('[data-eo-bk]'); if (bk) { LS.set(BK_, Object.assign(LS.get(BK_, {}), {[bk.dataset.eoBk]: t.value})); logEvent(`Backup for ${bk.dataset.eoBk} is now ${t.value}`, '', 'Director'); renderAll(); return; }
    const to = t.closest && t.closest('[data-eo-to]'); if (to && to.value && CUR.id) { reply(CUR.id, CUR.v, `Handed off to ${WHO[to.value]}.`, {to: to.value, read: false}, true); reopen(); }
  });

  /* =================== added views: Staff view, Team view, SAVP summary, audit packet =================== */
  const sendDay = d => { let x = d; while (!workVal(x)) x = addD(x, -1); return x; };   // reminders that land on a closed day go out the working day before

  /* ---------- procedures: the library the helper answers from ---------- */
  const SOPX = {
    'Process a stock gift': ['Broker notice, or shares arrive in Emerson’s account', '2 business days to post, receipt within 2 more', 'A second person checks the valuation date and the mean of the high and low', 'Valuation differs from the broker by more than $100: the Director'],
    'Process a donor-advised fund grant': ['A grant check or transfer from a fund sponsor', '2 business days', 'No tax language on the advisor’s letter', 'The grant names a personal pledge: the gift officer and the Director'],
    'Process a matching gift': ['A company payment or a match portal notice', '5 business days to verify', 'The employee’s own gift is found and posted first', 'Unpaid 90 days after the claim: Annual Giving'],
    'Record a pledge': ['A signed pledge or gift agreement', '2 business days', 'The schedule adds up to the pledge, and reminders are set', 'No signed document: the gift officer'],
    'Write off a pledge': ['A gift officer’s request for a pledge long past due', 'At the next monthly close', 'The Director approves and Finance is told', 'A large balance: the Senior Associate VP'],
    'Date gifts at calendar year-end': ['Gifts arriving Dec 24 to Jan 10', 'Daily through Jan 10', 'The postmark is kept with every check dated Dec 31 or earlier', 'An unclear postmark: the Director decides'],
    'Merge duplicate records': ['A duplicate score above the review line', '5 business days', 'Never merge automatically; a second person confirms', 'Different giving histories or a spouse link: the Director'],
    'Monthly reconciliation with Finance': ['Month-end', 'Signed by business day 6', 'Every reconciling item is explained', 'An unexplained difference: Finance and the Director, the same day']};
  const SOP2 = [
    ['Update an address from a donor request', 'Coordinator A', 'proposed', ['Open the request in Messages and start the review.', 'Check the street, city, state and ZIP, and that it came from an Almabase profile update or the email on record.', 'Mark validated, then Update the record. The old address is kept as previous.', 'Tell the donor, then close it with the evidence.'], 'A donor’s portal request, or returned mail', '1 business day', 'USPS format, and the previous address kept', 'The request came from an email not on record: call the donor on the number on file'],
    ['Process an anonymity request', 'Coordinator B', 'proposed', ['Review the request and what it covers.', 'Send it to the Director for approval.', 'After approval, set the anonymous flag and check it on every list export.', 'Tell the donor, then close it with the evidence.'], 'A donor asks to be listed anonymously', 'Before the next list or honor roll', 'The flag shows on the weekly gift report export', 'It covers lists already published: the Director and Communications'],
    ['Resolve a deposit variance', 'Coordinator A', 'proposed', ['Compare the batch total to the bank deposit, line by line.', 'Look for a check scanned twice or a gift in the wrong batch.', 'Ask Finance in Messages, with the batch number.', 'Post only once the totals match.'], 'A batch total and the bank deposit differ', 'The same day', 'The batch balances to the deposit', 'Unresolved by the next business day: the Director'],
    ['Cover for an absent colleague', 'Any coordinator', 'proposed', ['Open Staff view as yourself: the banner lists the tasks and messages you are covering.', 'Work their batches and requests the same way as your own.', 'Ask the procedures helper for any task you do less often.', 'Leave a staff-only note on anything unfinished.', 'Nothing to hand back: their work returns to them automatically when they are back.'], 'A colleague is marked out', 'For the days they are out', 'Nothing in their queue passes its date', 'A task with no primary or backup: the Director'],
    ['First week for new staff', 'Director', 'proposed', ['Day 1: access requests, the confidentiality agreement, and this hub.', 'Day 2: shadow a batch day; read the gift entry standards.', 'Day 3: practice mode tasks, end to end.', 'Day 4: process real gifts with a second person checking.', 'Day 5: review the week with the Director.'], 'A new coordinator starts', 'One week', 'Every practice task completed', 'Anything unclear: the Director, any time']];
  const LIB = SOP.map(x => { const m = SOPX[x[0]] || ['', '', '', '']; return {n: x[0], own: x[1], rev: x[2], steps: x[3], trig: m[0], time: m[1], chk: m[2], esc: m[3]}; })
    .concat(SOP2.map(x => ({n: x[0], own: x[1], rev: x[2], steps: x[3], trig: x[4], time: x[5], chk: x[6], esc: x[7]})));
  const stepT = st => typeof st === 'string' ? st : st.t;
  const sopHTML = x => `<p class="eyebrow">Procedure · ${x.rev === 'proposed' ? 'proposed for this work sample' : 'reviewed ' + E(x.rev)}</p><h3 id="dlg-title">${E(x.n)}</h3>
    <div class="sp-top"><div><small>Owner</small><b>${E(x.own)}</b></div><div><small>Starts when</small><b>${E(x.trig || '—')}</b></div><div><small>Standard time</small><b>${E(x.time || '—')}</b></div></div>
    <ol class="sp-steps">${x.steps.map((st, k) => `<li><span class="sp-n">${k + 1}</span><div><b>${E(stepT(st))}</b>${typeof st === 'object' && (st.who || st.where || st.chk) ? `<div class="sp-meta">${st.who ? `<span><small>Who</small>${E(st.who)}</span>` : ''}${st.where ? `<span><small>Where</small>${E(st.where)}</span>` : ''}${st.chk ? `<span class="ck"><small>Check</small>${E(st.chk)}</span>` : ''}</div>` : ''}</div></li>`).join('')}</ol>
    <div class="sp-bot"><div class="ok"><small>Done when</small>${E(x.chk || '—')}</div><div class="esc"><small>Escalate</small>${E(x.esc || '—')}</div>${x.comm ? `<div class="hear"><small>Who hears, and how</small>${E(x.comm)}</div>` : ''}</div>
    ${x.q8 ? `<h4 class="h4">Eight questions, answered</h4><dl class="sp-q8">${x.q8.map((v, k) => `<div><dt><span class="sp-n">${k + 1}</span>${E(Q8[k])}</dt><dd>${E(v)}</dd></div>`).join('')}</dl>` : ''}
    ${x.src ? `<p class="eo-note">Rule and source: ${x.src}</p>` : ''}<div class="eo-acts">${(x.tpl || []).map(t => `<button type="button" class="eo-btn" data-ec-tplv="${E(t)}">✉ Template: ${E(window.EMCASE ? EMCASE.tplName(t) : t)}</button>`).join('')}<button type="button" class="eo-btn ghost" data-ep-ask="${E(x.n)}">Ask the owner in Messages</button></div>`;
  const Q8 = ['What should I check?', 'What can I resolve myself?', 'Who should I contact?', 'What should I ask them?', 'What evidence do I need?', 'When should I follow up?', 'When should I escalate?', 'How do I confirm it is resolved?'];
  const SOPKW = [['stock', 'Process a stock gift'], ['shares', 'Process a stock gift'], ['donor-advised', 'Process a donor-advised fund grant'], ['daf', 'Process a donor-advised fund grant'], ['match', 'Process a matching gift'], ['pledge', 'Record a pledge'], ['write off', 'Write off a pledge'], ['write-off', 'Write off a pledge'], ['year-end', 'Date gifts at calendar year-end'], ['postmark', 'Date gifts at calendar year-end'], ['duplicate', 'Merge duplicate records'], ['merge', 'Merge duplicate records'], ['reconcil', 'Monthly reconciliation with Finance'], ['close', 'Monthly reconciliation with Finance'], ['address', 'Update an address from a donor request'], ['moved', 'Update an address from a donor request'], ['anonym', 'Process an anonymity request'], ['honor roll', 'Process an anonymity request'], ['deposit', 'Resolve a deposit variance'], ['variance', 'Resolve a deposit variance'], ['cover', 'Cover for an absent colleague'], ['out today', 'Cover for an absent colleague'], ['first week', 'First week for new staff'], ['new', 'First week for new staff'], ['start', 'First week for new staff']];

  /* ---------- Staff view ---------- */
  const SK = 'em-staff-v1';
  let SV = LS.get(SK, {who: 'Coordinator A'});
  const covering = (who, d = TODAY) => ooo().filter(o => d >= o.from && d <= o.to && backup()[o.who] === who && !outOn(who, d));
  function renderStaffWho() {
    const el = document.getElementById('st-who'); if (!el) return;
    const cv = SV.who === 'New staff member' ? [] : covering(SV.who), me = outOn(SV.who, TODAY);
    el.innerHTML = `<div class="eo-bar"><b class="lab">Viewing as</b><select id="eoSV" aria-label="Viewing as">${COORDS.concat(['New staff member']).map(w => `<option${w === SV.who ? ' selected' : ''}>${E(w)}</option>`).join('')}</select>
      <span class="eo-note">🔒 Sees only their own assignments, plus anything they cover. <b>Simulated</b>: chosen on screen.</span>${PRACTICE ? '<span class="eo-pill warn">Practice mode</span>' : ''}</div>
      ${cv.length ? `<div class="callout mt" style="margin-bottom:14px"><div><b>You are covering for ${E(cv.map(o => o.who).join(' and '))} today</b><span>Their tasks and messages are in your lists until they return (${E(cv.map(o => nice(o.to)).join(', '))}). Ask the procedures helper for anything you do less often.</span></div></div>` : ''}
      ${me ? `<div class="callout mt" style="margin-bottom:14px"><div><b>You are out today</b><span>Your work is with ${E(backup()[SV.who])} and comes back when you return.</span></div></div>` : ''}`;
  }
  function renderStaffDay() {
    const el = document.getElementById('st-day'); if (!el) return;
    if (SV.who === 'New staff member') { const f = LIB.find(x => x.n === 'First week for new staff');
      el.innerHTML = `<h3>Welcome. Here is your first week</h3><ol class="nextl">${f.steps.map((t, i) => `<li><b class="nn">${i + 1}</b><span>${E(t)}</span></li>`).join('')}</ol><p class="eo-note">Start with <b>Practice mode</b> (Staff view → Practice mode): the same screens on a sandbox copy, so nothing you try touches real records. The <b>procedures helper</b> answers from the written procedures any time.</p>`; return; }
    const who = SV.who, cv = covering(who).map(o => o.who), mine = [who].concat(cv);
    const tasks = taskCover(TODAY).filter(t => t.by.some(b => mine.includes(b)));
    const bat = BATCH.filter(b => b[6] !== 'Posted' && (mine.includes(b[4]) || mine.includes(b[5])));
    const v = {k: 'c', who}, M = all().filter(m => sees(m, v) && isOpen(m)).sort(order);
    const N = night().filter(x => !x.done && mine.includes(x.ow)), rem = REM.filter(r => r.aud.includes('c'));
    el.innerHTML = `<h3>My day, ${nice(TODAY)}</h3><div class="eo-tiles"><div><b>${M.length}</b><span>requests and messages</span></div><div class="${M.filter(m => risk(m).email).length ? 'hot' : ''}"><b>${M.filter(m => risk(m).email).length}</b><span>at risk today</span></div><div><b>${bat.length}</b><span>batches to finish</span></div><div><b>${N.length}</b><span>nightly check items</span></div></div>
      <div class="g2"><div><h4 class="h4">Requests and messages</h4>${M.length ? `<div class="eo-list">${M.map(m => row(m).replace('data-eo-open=', `data-eo-v="c" data-eo-open=`)).join('')}</div>` : '<p class="eo-note">Nothing waiting.</p>'}</div>
      <div><h4 class="h4">Tasks you do today</h4><ul class="eo-chk">${tasks.map(t => `<li class="ok"><i>•</i><span><b>${E(t.t)}</b>${t.by.includes(who) ? 'Yours' : `Covering for ${E(cv.join(', '))}`}</span><button type="button" class="linkbtn" data-eo-sopask="${E(t.t)}">How?</button></li>`).join('') || '<li><span>No tasks assigned today.</span></li>'}</ul>
        ${bat.length ? `<h4 class="h4">Batches to finish</h4><ul class="eo-chk">${bat.map(b => `<li class="open"><i>!</i><span><b>${E(b[0])} ${E(b[1])}</b>${b[2]} gifts, ${H.usd(b[3])} · <b>${E(b[6])}</b></span><span></span></li>`).join('')}</ul>` : ''}
        <h4 class="h4">Reminders today</h4><ul class="eo-chk">${rem.map(r => `<li class="ok"><i>⏰</i><span><b>${E(r.t)}</b>${E(r.today)}</span><span></span></li>`).join('')}</ul></div></div>`;
  }
  /* nightly checks: synthetic issues across the database, each with an owner and a fix */
  const NIGHT0 = [
    ['dup-0388', 'Possible duplicate record', 'check', 'P-0388', 'Jordan Chen', 'Coordinator C', 'Two records: same name, address and class year', 'merge', ['10-60211', '10-60488']],
    ['dup-0430', 'Possible duplicate record', 'check', 'P-0430', 'Kelly Murphy', 'Coordinator C', 'Two records linked to the same spouse', 'merge', ['10-71730', '10-71904']],
    ['ncoa-1', 'Mail returned, new address on file with USPS', 'fix', '10-52310', 'Record 10-52310', 'Coordinator A', 'NCOA move 11/28; year-end appeal at risk', 'addr'],
    ['ncoa-2', 'Mail returned, new address on file with USPS', 'fix', '10-48817', 'Record 10-48817', 'Coordinator A', 'NCOA move 12/3', 'addr'],
    ['bnc-1', 'Email bounced twice', 'week', '20-31102', 'Record 20-31102', 'Coordinator B', 'Receipts by email are failing', 'email'],
    ['bnc-2', 'Email bounced twice', 'week', '10-27745', 'Record 10-27745', 'Coordinator B', 'Monthly donor: card update email will fail', 'email'],
    ['rcpt-1', 'Gift posted, no receipt after 2 business days', 'fix', 'G-1209-114', 'Gift G-1209-114', 'Coordinator B', '$500 check posted 12/9', 'receipt', '2026-12-09'],
    ['rcpt-2', 'Gift posted, no receipt after 2 business days', 'fix', 'G-1210-031', 'Gift G-1210-031', 'Coordinator C', '$1,200 wire posted 12/10', 'receipt', '2026-12-10'],
    ['dec-1', 'Possible deceased match', 'fix', '10-11903', 'Record 10-11903', 'Coordinator A', 'Death-record service match 12/12; mail appeal scheduled', 'deceased'],
    ['code-1', 'Solicit codes conflict', 'week', '20-44120', 'Record 20-44120', 'Coordinator C', '“No mail” and a mail appeal code on the same record', 'code'],
    ['fund-1', 'Gift to an inactive fund code', 'fix', 'G-1211-007', 'Gift G-1211-007', 'Coordinator B', 'Fund closed 6/30/26', 'fund'],
    ['plg-1', 'Pledge payment past due 30 days or more', 'week', 'PL-2291', 'Pledge PL-2291', 'Coordinator A', '$2,500 due 11/1', 'pledge']];
  const NV = {merge: v => !!v, addr: valid.addr, email: valid.email, receipt: v => /^\d{4}-\d{2}-\d{2}$/.test(v) && v <= TODAY, deceased: v => /^\d{4}-\d{2}-\d{2}$/.test(v) && v <= TODAY, code: v => !!v, fund: v => !!v, pledge: v => !!v};
  function night() {
    const res = resAll(), rec = rload().pers;
    const items = NIGHT0.map(x => ({k: 'N|' + x[0], t: x[1], sev: x[2], rec: x[3], who: x[4], ow: owNow(x[5]), owner: x[5], what: x[6], f: x[7], opt: x[8]}));
    DN.forEach(p => checksFor(p).filter(c => c.f && c.st !== 'info').forEach(c => items.push({k: c.key, t: `${c.n}: ${p.name}`, sev: 'fix', rec: p.id, who: p.name, ow: owNow('Coordinator A'), owner: 'Coordinator A', what: c.d, f: c.f, donor: DNI(p.id), st0: c.st})));
    items.forEach(x => { const r = res[x.k], u = rec[x.rec] && rec[x.rec][x.f]; const pass = x.donor != null ? ['validated', 'ok'].includes(x.st0) : !!(r && u && NV[x.f] && NV[x.f](u.v));
      x.state = r && r.stage === 'closed' || x.st0 === 'ok' ? 'closed' : pass ? 'validated' : r ? 'corrected' : 'open'; x.done = x.state === 'closed'; x.res = r; });
    return items;
  }
  const NST = {open: ['Open', 'bad'], corrected: ['Corrected: re-check failed', 'bad'], validated: ['Validated: re-check passed', 'ok'], closed: ['Closed with evidence', 'ok']};
  let NALL = false, NRES = '';
  const REM = [
    {t: 'Card expires next month', when: 'The 15th of the month before', d: '2026-12-15', aud: ['go', 'don'], who: 'The donor, by the GiveCampus card-update email; Annual Giving', email: 'If the card is not updated 5 days before the charge', today: '41 monthly donors with cards expiring in January: list due to Annual Giving (E-102).'},
    {t: 'Receipt not sent in 2 business days', when: 'Each morning', d: TODAY, aud: ['c', 'dir'], who: 'The coordinator who posted it; the Director', email: 'On the second business day, to the Director', today: '28 posted gifts waiting for a receipt; 2 are past 2 business days.'},
    {t: 'Pledge payment due in 30 days', when: '30 days before each due date', d: '2026-12-31', aud: ['go', 'don', 'c'], who: 'The donor, by a reminder letter or email from Raiser’s Edge; the gift officer; the coordinator who sends it', email: '7 days before the due date, if nothing has arrived', today: '23 pledge payments due in the next 30 days; reminder letters go out with this week’s mail.'},
    {t: 'Monthly close: tie-out by business day 6', when: 'Business day 4', d: nthWorkday('2027-01-01', 4), aud: ['fin', 'dir'], who: 'Finance and the Director', email: 'On business day 5 if items are still open', today: `December tie-out due ${nice(nthWorkday('2027-01-01', 6))}.`},
    {t: 'Calendar year-end: the Dec 31 postmark rule', when: '⟦T|mon⟧ to Dec 31', d: '2026-12-14', aud: ['c', 'go', 'don'], who: 'Donors, in the year-end appeal email; every coordinator and gift officer', email: 'None: a banner in the hub', today: 'Keep the postmark with every check dated Dec 31 or earlier.'},
    {t: 'Matching gift unpaid 90 days after the claim', when: 'Day 90', d: '2026-12-21', aud: ['go'], who: 'Annual Giving', email: 'At day 120', today: '7 company matches past 90 days.'},
    {t: 'Endowed fund stewardship report due', when: '30 days before', d: '2026-12-30', aud: ['go', 'sp'], who: 'The gift officer; the School partner', email: '5 days before the due date', today: 'Spring stewardship reports due Jan 29.'}];
  function renderAuto() {
    const el = document.getElementById('st-auto'); if (!el) return;
    const mine = SV.who === 'New staff member' ? [] : [SV.who].concat(covering(SV.who).map(o => o.who)), N = night(), L = N.filter(x => !x.done && (NALL || mine.includes(x.owner) || mine.includes(x.ow))), closed = N.filter(x => x.done);
    el.innerHTML = `<h3>Nightly checks</h3><p class="sub">Would run at 2 a.m. against Raiser’s Edge in production; here they run on synthetic records, as of ${nice(TODAY)}. Staff fix each item before it causes a returned appeal, a late receipt or a wrong list.</p>
      <div class="eo-tiles"><div class="${N.filter(x => !x.done && x.sev === 'fix').length ? 'hot' : ''}"><b>${N.filter(x => !x.done && x.sev === 'fix').length}</b><span>fix before the next mailing</span></div><div><b>${N.filter(x => !x.done && x.sev !== 'fix').length}</b><span>fix this week or check</span></div><div><b>${N.filter(x => x.state === 'validated').length}</b><span>re-checked, ready to close</span></div><div><b>${closed.length}</b><span>closed with evidence</span></div></div>
      <ol class="au-life eo-life">${['Open', 'Corrected', 'Validated by a re-check', 'Closed with evidence'].map(t => `<li>${t}</li>`).join('')}</ol>
      <div class="eo-bar"><label class="eo-note"><input type="checkbox" id="eoNAll"${NALL ? ' checked' : ''}> Show everyone’s items</label><span class="eo-note">${NALL ? 'Every item.' : `Items owned by ${E(SV.who)}${mine.length > 1 ? ', and by the colleague you cover' : ''}.`}</span></div>
      <div class="scroll"><table class="eo-tbl"><thead><tr><th>What looks wrong</th><th>Record</th><th>Owner</th><th>Status</th><th></th></tr></thead><tbody>${L.map(x => `<tr><td><b>${E(x.t)}</b><br><span class="eo-note">${E(x.what)}</span></td><td>${E(x.who)}<br><span class="eo-note">${E(x.rec)}</span></td><td>${E(x.ow)}${x.ow !== x.owner ? `<br><span class="eo-note">covering for ${E(x.owner)}</span>` : ''}</td><td><span class="eo-pill ${NST[x.state][1]}">${NST[x.state][0]}</span></td><td>${x.donor != null ? `<button type="button" class="eo-btn ghost" data-eo-ndn="${x.donor}">Open the donor record</button>` : x.state === 'validated' ? `<button type="button" class="eo-btn" data-eo-nclose="${E(x.k)}">Close with evidence</button>` : `<button type="button" class="eo-btn ghost" data-eo-nres="${E(x.k)}">${NRES === x.k ? 'Hide' : 'Resolve'}</button>`}</td></tr>${NRES === x.k ? `<tr><td colspan="5">${nForm(x)}</td></tr>` : ''}`).join('') || '<tr><td colspan="5">Nothing open.</td></tr>'}</tbody></table></div>
      ${closed.length ? `<details><summary>Closed with evidence (${closed.length})</summary><ul class="eo-chk">${closed.map(x => `<li class="ok"><i>✓</i><span><b>${E(x.t)}</b>${E(x.who)} · ${E((x.res || {}).ev || 'closed on the donor record')}</span><span></span></li>`).join('')}</ul></details>` : ''}
      <h3 style="margin-top:18px">Reminders that run themselves</h3><p class="sub">The hub watches the dates and posts reminders inside the hub, and queues donor reminders for Raiser’s Edge or GiveCampus to send, so nobody keeps them in a calendar. A reminder that lands on a weekend or holiday goes out the working day before. Email only at the risk point.</p>
      <div class="scroll"><table class="eo-tbl"><thead><tr><th>Reminder</th><th>When it goes out</th><th>Who sees it</th><th>Email unlocks</th></tr></thead><tbody>${REM.map(r => `<tr><td><b>${E(r.t)}</b><br><span class="eo-note">${E(r.today)}</span></td><td>${E(r.when)}<br><span class="eo-note">Next: <b>${nice(sendDay(r.d))}</b>${sendDay(r.d) !== r.d ? ` (moved from ${nice(r.d)}, a closed day)` : ''}</span></td><td>${E(r.who)}</td><td>${E(r.email)}</td></tr>`).join('')}</tbody></table></div>`;
  }
  function nForm(x) {
    const fld = {merge: `<label>Keep this record<select id="eoNv">${(x.opt || []).map(o => `<option>${E(o)}</option>`).join('')}</select></label>`, addr: '<label>New address from USPS (street, city, state ZIP)<input id="eoNv" autocomplete="off"></label>', email: '<label>New email (synthetic, @example.org)<input id="eoNv" autocomplete="off"></label>',
      receipt: '<label>Date the receipt was sent<input type="date" id="eoNv"></label>', deceased: '<label>Date of death, from the confirmed source<input type="date" id="eoNv"></label>', code: '<label>Correct solicit codes<select id="eoNv"><option value="">Choose</option><option>No mail: mail appeal code removed</option><option>Mail allowed: no-mail code removed, donor confirmed</option></select></label>',
      fund: '<label>Active fund to use<select id="eoNv"><option value="">Choose</option><option>Emerson Fund</option><option>School of the Arts scholarships</option><option>School of Communication</option></select></label>', pledge: '<label>What was done<select id="eoNv"><option value="">Choose</option><option>Payment posted</option><option>Revised schedule signed by the donor</option><option>Write-off request sent to the Director</option></select></label>'}[x.f];
    return `<div class="eo-res eo-f">${fld}<label>Evidence: the source checked and where the proof is kept (required)<input id="eoNEv" autocomplete="off"></label><div class="eo-acts"><button type="button" class="eo-btn" data-eo-napply="${E(x.k)}">Correct the record and re-check</button><span class="eo-note" id="eoNMsg" role="status"></span></div></div>`;
  }
  /* procedures helper (simulated AI: answers only from the procedure library) */
  function sopAsk(q) {
    const out = $('#eoSopOut'); if (!out) return; const s = q.toLowerCase();
    if (PRACTICE) { const p = LS.get('emp-prac-v1', {}); p.sop = true; try { localStorage.setItem('emp-prac-v1', JSON.stringify(p)); } catch (x) {} }
    if (/cover/.test(s) && SV.who !== 'New staff member') { const cv = covering(SV.who); const tasks = cv.length ? taskCover(TODAY).filter(t => t.by.includes(SV.who) && t.away.some(a => cv.some(o => o.who === a))) : [];
      out.insertAdjacentHTML('afterbegin', `<div class="eo-ans"><small>${E(q)}</small>${cv.length ? `You are covering for <b>${E(cv.map(o => o.who).join(', '))}</b> until <b>${E(cv.map(o => nice(o.to)).join(', '))}</b>. Their work today:<ul>${tasks.map(t => `<li><b>${E(t.t)}</b> <button type="button" class="linkbtn" data-eo-sopask="${E(t.t)}">How?</button></li>`).join('') || '<li>Their requests and messages, now in your My day.</li>'}</ul>` : 'You are not covering for anyone today. '}${sopHTML(LIB.find(x => x.n === 'Cover for an absent colleague')).replace(/<h3[^>]*>.*?<\/h3>/, '')}</div>`); return; }
    const hit = SOPKW.find(([k]) => s.includes(k)), x = hit ? LIB.find(y => y.n === hit[1]) : LIB.find(y => s.split(/\W+/).filter(w => w.length > 3).some(w => y.n.toLowerCase().includes(w)));
    out.insertAdjacentHTML('afterbegin', `<div class="eo-ans${x ? '' : ' no'}"><small>${E(q)}</small>${x ? sopHTML(x).replace('id="dlg-title"', '') : 'There is no written procedure for that yet. Ask the Director, and it becomes a new procedure in the library.'}</div>`);
  }
  function renderSop() {
    const el = document.getElementById('st-sop'); if (!el) return;
    el.innerHTML = `<h3>Procedures helper</h3><p class="sub">For a colleague covering a task they do less often, and for new staff. It answers <b>only from Advancement Services’ written procedures</b>, with the owner, standard time, check and who to escalate to. Simulated here: no AI service is called. In production it would run in an Emerson-approved AI tool that reads only the procedure library.</p>
      <form class="eo-acts" data-eo-sopf><input id="eoSopQ" style="flex:1;font:inherit;font-size:15px;padding:7px 10px;border:2px solid var(--accent);border-radius:8px" placeholder="e.g. How do I process a stock gift?" autocomplete="off"><button class="eo-btn" type="submit">Ask</button></form>
      <div class="eo-q">${['I’m covering today: what do I do?', 'How do I process a stock gift?', 'A donor wants to be anonymous', 'The deposit doesn’t match the batch', 'What do I do with a DAF grant?', 'It’s my first week: where do I start?'].map(q => `<button type="button" data-eo-sopq="${E(q)}">${E(q)}</button>`).join('')}</div><div id="eoSopOut"></div>`;
  }
  function renderLib() {
    const el = document.getElementById('st-lib'); if (!el) return;
    el.innerHTML = `<h3>Procedures library</h3><p class="sub">Every procedure with its owner, when it starts, the standard time, the check and who to escalate to. Select one for the steps.</p><div class="eo-q">${LIB.map((x, i) => `<button type="button" data-eo-lib="${i}"><b>${E(x.n)}</b><br><span class="eo-note">${E(x.own)} · ${E(x.time)}</span></button>`).join('')}</div>`;
  }
  /* practice mode */
  const PTASKS = [
    ['Process Evelyn Shaw’s new address (E-111) all the way to Closed', () => (get('E-111') || {}).st === 'closed'],
    ['Resolve the Okonjo Family Foundation’s bounced trustee email', () => ((resAll()['40-02215|Trustee email'] || {}).stage) === 'closed'],
    ['Ask the procedures helper how to process a DAF grant', () => !!LS.get('emp-prac-v1', {}).sop || (() => { try { return !!(JSON.parse(localStorage.getItem('emp-prac-v1')) || {}).sop; } catch (x) { return false; } })()],
    ['Send Alex Rivera’s anonymity request (E-115) to the Director', () => ['approval', 'processed', 'confirmed', 'closed'].includes((get('E-115') || {}).st)],
    ['Use the AI helper’s check on Evelyn’s custodian letter (E-116), and hold it', () => (get('E-116') || {}).st === 'held'],
    ['Mark yourself out for a day and see where your work goes', () => ooo().length > OOO0.length]];
  function renderPractice() {
    const el = document.getElementById('st-practice'); if (!el) return;
    el.innerHTML = PRACTICE ? `<h3>Practice mode is on</h3><p class="sub">Everything you do now goes to a <b>separate sandbox copy</b>. The demo records are untouched, and leaving practice brings them back exactly as they were.</p>
      <ol class="nextl">${PTASKS.map((t, i) => { const d = t[1](); return `<li><b class="nn" style="${d ? 'background:var(--green)' : ''}">${d ? '✓' : i + 1}</b><span>${E(t[0])}${d ? ' <span class="eo-pill ok">Done</span>' : ''}</span></li>`; }).join('')}</ol>
      <div class="eo-acts"><button type="button" class="eo-btn ghost" data-eo-prst>Start practice over</button><button type="button" class="eo-btn" data-eo-pexit>Leave practice mode</button></div>`
      : `<h3>Practice mode for new staff and backups</h3><p class="sub">A copy of this hub with synthetic data, so a new coordinator, or a colleague who covers, can practice every step without touching records. Six guided tasks check themselves as you finish them.</p><ol class="nextl">${PTASKS.map((t, i) => `<li><b class="nn">${i + 1}</b><span>${E(t[0])}</span></li>`).join('')}</ol><div class="eo-acts"><button type="button" class="eo-btn" data-eo-pstart>Start practice mode</button></div>`;
  }
  function practiceBanner() { if (!PRACTICE || PORTAL_DN) return; const b = document.createElement('div'); b.id = 'eoPrBan'; b.innerHTML = '<b>Practice mode</b> · a sandbox copy: nothing you do here touches the demo records. <button type="button" data-eo-pexit>Leave practice mode</button>'; document.body.prepend(b); }

  /* ---------- AI helper in a message, a person decides (simulated) ---------- */
  const aiBox = m => `<div class="eo-ai"><b>AI helper</b> <span class="eo-note">Simulated here, no AI service is called. It only suggests; you decide. In production it would run only in an Emerson-approved AI tool, for the data that tool is cleared for.</span><div class="eo-acts" style="margin:6px 0 0"><button type="button" class="eo-btn ghost" data-eo-ai="draft">Draft a reply</button><button type="button" class="eo-btn ghost" data-eo-ai="sum">Summarize the thread</button>${m.kind === 'doc' ? '<button type="button" class="eo-btn ghost" data-eo-ai="check">Check the document against the record</button>' : ''}</div><div id="eoAIOut"></div></div>`;
  function aiRun(kind, m) {
    const p = DNP(m.dn), out = $('#eoAIOut'); if (!out) return;
    let html = '', draft = '';
    if (kind === 'sum') { const asks = m.thread.filter(t => !['sys'].includes(t.by)), L = lifeOf(m), r = risk(m);
      html = `<b>Summary.</b> ${E(lab(m.from, m))} wrote on ${nice(m.sent)}: “${E((m.thread[0] || {}).t || '').slice(0, 160)}”. ${asks.length - 1 > 0 ? `${asks.length - 1} more note${asks.length > 2 ? 's' : ''} since, ${m.thread.filter(t => t.int).length} of them staff-only.` : 'No reply yet.'} Status: <b>${E(L ? LIFE_T[L] : r.t)}</b>${m.due ? `, due <b>${nice(m.due)}</b>` : ''}. Next step: ${E(L === 'received' ? 'start the review' : L === 'review' ? 'the two checks' : L === 'validated' ? 'update the record or route for approval' : L === 'processed' ? 'tell the donor' : L === 'confirmed' ? 'close with evidence' : m.to === CUR.v ? 'answer it' : 'wait for the answer')}.`; }
    else if (kind === 'check') { const f = m.facts || {}, g = p ? p.gifts.find(x => x[0] === f.date) : null, pl = p && DX[p.id] && DX[p.id].pl && DX[p.id].pl.sched ? DX[p.id].pl.sched.find(x => x[0] === f.date) : null, rec = g ? g[1] : pl ? pl[1] : null;
      html = !f.amount ? 'The letter has no amount or date to compare.' : !rec ? `No gift or payment on ${E(f.date)} in the record. <b>Do not validate</b>: ask the donor which gift it covers.` : rec === f.amount ? `<b>Matches the record.</b> The letter shows ${E(f.amount)} for ${E(f.date)}; the ${g ? 'gift' : 'pledge schedule'} shows ${E(rec)} on ${E(f.date)}. You can tick the source check.` : `<b style="color:#9b1d3a">Does not match.</b> The letter shows <b>${E(f.amount)}</b> for ${E(f.date)}, but the record shows <b>${E(rec)}</b>. <b>Do not validate.</b> Hold it and ask the custodian or the donor which is right.`;
      if (rec && rec !== f.amount) draft = `Thank you for sending the letter. It shows ${f.amount} for ${f.date}, and our record shows ${rec}. Could you or your custodian confirm the right amount? We will update your record as soon as we hear.`; }
    else { const q = ((m.thread[0] || {}).t || '').toLowerCase();
      draft = /donor-advised|daf/.test(q) && isClient(m) ? 'Thank you for asking. Emerson does not count a grant from a donor-advised fund as payment of a personal pledge, because you took the deduction when you funded the account. The fund sponsor receives the receipt, and you receive credit in our records and a thank-you letter. I would be glad to talk about a gift plan that fits.'
        : m.id === 'E-103' ? 'Record the $25,000 as hard credit to the fund sponsor and soft credit to Morgan. It can count toward the proposal’s recognition total, but not as payment of a personal pledge. I will note it on the proposal record.'
        : /variance|deposit/.test(q) ? 'Thank you. The deposit detail shows one check scanned twice, so the batch is $350 high. We removed the duplicate scan; the batch now matches the deposit and is posted.'
        : isClient(m) ? `Thank you for your message. We have it with your record and will reply here by ${nice(m.due || addD(TODAY, 2))}.` : 'Thank you. I have this, and I will reply here before the due date.';
      html = `<b>Suggested reply</b>, from the record${p ? ` of ${E(p.name)}` : ''} and the procedures. Check it before you send:<br>“${E(draft)}”`; }
    out.innerHTML = `<div class="eo-ans" style="margin-top:8px">${html}${draft ? `<div class="eo-acts"><button type="button" class="eo-btn ghost" data-eo-aiuse>Put this in the reply box</button></div>` : ''}</div>`;
    out.dataset.draft = draft;
    logEvent(`AI helper (${kind === 'sum' ? 'summary' : kind === 'check' ? 'document check' : 'draft'}) on ${m.id}`, 'Suggestion only; a person decides', WHO[CUR.v] || CUR.v);
  }

  /* ---------- Team view ---------- */
  const TK = 'em-teamv-v1';
  let TV = LS.get(TK, {k: 'go', who: 'MGO 1'});
  const TEAMS = [['go', 'Gift officers'], ['ag', 'Annual Giving'], ['fin', 'Finance'], ['sp', 'Campus partners']];
  const tvKey = () => TV.k === 'ag' ? {k: 'go', who: 'Annual Giving'} : {k: TV.k, who: TV.k === 'go' ? TV.who : TV.k === 'sp' ? TV.who : ''};
  const HEAR = {
    go: [['Weekly', 'Monday 10 a.m.', 'The weekly gift report: every gift to your portfolio, with anonymous donors marked'], ['Within 2 business days', 'Of each gift', 'The receipt goes to the donor; you are told of any leadership gift for a personal thank-you within 5 days'], ['Monthly', 'After the close', 'Pledge balances and payments due in the next 60 days for your donors'], ['As it happens', 'In Messages', 'Any change a donor sends that affects your donor, after it is processed']],
    ag: [['Weekly', 'Monday 10 a.m.', 'The weekly gift report, with monthly donors and match claims'], ['The 15th', 'Of each month', 'Monthly donors whose cards expire next month'], ['Monthly', 'After the close', 'Matching gifts claimed, paid and past 90 days'], ['Daily, ⟦T|mon⟧ to 31', 'In the hub', 'Year-end volume against the plan']],
    fin: [['Daily', 'By noon', 'Deposits balanced to batches, with any variance named'], ['Monthly', 'Business day 6', 'The signed tie-out with every reconciling item'], ['Monthly', 'At the close', 'Stock sale proceeds against gift values, and pledge receivables'], ['Yearly', 'June 30 close', 'Final gift revenue and the audit evidence binder']],
    sp: [['Weekly', 'Monday 10 a.m.', 'Gifts to your School’s funds, with anonymous donors hidden'], ['Within 3 business days', 'Of a request', 'Custom donor lists, with solicit codes applied'], ['Twice a year', 'Fall and spring', 'Endowed fund stewardship reports to send donors'], ['As it happens', 'In Messages', 'A gift with a purpose that needs your confirmation']]};
  const CAL = [['2026-12-15', 'Card update emails go to monthly donors', ['ag']], ['2026-12-18', 'Year-end temporary help starts (if approved)', ['fin', 'go', 'ag']], ['2026-12-23', 'Scholarship donor list for the spring luncheon', ['sp']], ['2026-12-25', 'Holiday: the hub skips it', ['go', 'ag', 'fin', 'sp']], ['2026-12-31', 'Last day for 2026 gifts: online by 11:59 p.m., checks by postmark', ['go', 'ag', 'fin', 'sp']], ['2027-01-01', 'Holiday', ['go', 'ag', 'fin', 'sp']], ['2027-01-04', 'Weekly gift report resumes', ['go', 'ag', 'sp']], [nthWorkday('2027-01-01', 6), 'December tie-out signed (business day 6)', ['fin']], ['2027-01-15', 'Leadership giving qualification calls begin', ['go']], ['2027-01-29', 'Spring stewardship reports due', ['go', 'sp']]];
  function renderTV() {
    const who = document.getElementById('tv-who'); if (!who) return;
    if (TVNONE) { who.innerHTML = `<div class="eo-bar"><b class="lab">Team</b><span class="eo-seg">${TEAMS.map(([k, t]) => `<button type="button" data-eo-tv="${k}" aria-pressed="false">${t}</button>`).join('')}</span><span class="eo-note">🔒 You are acting as <b>${E(ACTL(ACT))}</b>. Team view is a team’s own page: choose a team to act as it. The team helper, search and donor profile switch with it.</span></div>`;
      ['tv-needs', 'tv-hear', 'tv-cal', 'tv-msgs', 'tv-req'].forEach(id => { const n = document.getElementById(id); if (n) n.innerHTML = '<p class="eo-note">Choose a team above to see its page.</p>'; }); return; }
    const v = tvKey(), team = TEAMS.find(t => t[0] === TV.k)[1];
    who.innerHTML = `<div class="eo-bar"><b class="lab">Team</b><span class="eo-seg">${TEAMS.map(([k, t]) => `<button type="button" data-eo-tv="${k}" aria-pressed="${TV.k === k}">${t}</button>`).join('')}</span>${TV.k === 'go' ? `<select id="eoTVgo" aria-label="Gift officer">${OFFICERS.filter(o => o !== 'Annual Giving').map(o => `<option${o === TV.who ? ' selected' : ''}>${E(o)}</option>`).join('')}</select>` : ''}${TV.k === 'sp' ? `<select id="eoTVsp" aria-label="School">${SCHOOLS.map(o => `<option${o === TV.who ? ' selected' : ''}>${E(o)}</option>`).join('')}</select>` : ''}<span class="eo-note">🔒 Each team sees its own work only. <b>Simulated</b>: chosen on screen.</span></div>`;
    const M = all().filter(m => sees(m, v)), open = M.filter(m => isOpen(m)).sort(order);
    const port = v.k === 'go' ? DN.filter(p => p.fr === v.who) : v.k === 'sp' ? DN.filter(p => p.gifts.some(g => fundOf(g).includes(v.who))) : [];
    const needs = {go: [['Personal thank-you for leadership gifts', 'Within <b>5 days</b> of the gift; now averaging 3.4 days'], ['Contact reports', 'Within <b>5 business days</b> of a visit, so pledge and stewardship records stay right']].concat(port.flatMap(p => p.next.filter(n => n[1] === v.who).map(n => [`${p.name}: ${n[0]}`, `by <b>${E(n[2])}</b>`]))),
      fin: [['Confirm deposit B-1214-01', 'Today: the batch is <b>$350</b> over the deposit (E-101)'], ['December tie-out', `Signed by <b>${nice(nthWorkday('2027-01-01', 6))}</b>`]],
      sp: [['Confirm the purpose of any restricted gift', 'Within <b>2 business days</b>, so it is booked to the right fund'], ['Stewardship reports for your endowed funds', 'Due <b>Jan 29</b>']]}[v.k] || [];
    $('#tv-needs').innerHTML = `<h3>What needs ${E(v.who || team)}</h3><div class="g2"><div><h4 class="h4">From Advancement Services</h4><ul class="eo-chk">${needs.map(n => `<li class="open"><i>!</i><span><b>${E(n[0])}</b>${n[1]}</span><span></span></li>`).join('') || '<li><span>Nothing right now.</span></li>'}</ul></div><div><h4 class="h4">Messages waiting (${open.length})</h4>${open.length ? `<div class="eo-list">${open.slice(0, 6).map(m => row(m).replace('data-eo-open=', `data-eo-v="${v.k}" data-eo-open=`)).join('')}</div>` : '<p class="eo-note">Nothing waiting.</p>'}</div></div>
      ${port.length ? `<h4 class="h4">${v.k === 'go' ? 'Your portfolio in this sample' : 'Donors to your funds in this sample'}</h4><div class="eo-q">${port.map(p => `<button type="button" data-eo-tvdn="${DNI(p.id)}"><b>${E(p.name)}</b><br><span class="eo-note">${E(p.shows)}</span></button>`).join('')}</div>` : ''}`;
    $('#tv-hear').innerHTML = `<h3>What you will hear, and when</h3><div class="scroll"><table class="eo-tbl"><thead><tr><th>How often</th><th>When</th><th>What</th></tr></thead><tbody>${(HEAR[TV.k] || []).map(r => `<tr><td><b>${E(r[0])}</b></td><td>${E(r[1])}</td><td>${E(r[2])}</td></tr>`).join('')}</tbody></table></div><p class="eo-note">Reminders for your team: ${E(REM.filter(r => r.aud.includes(TV.k === 'ag' ? 'go' : TV.k)).map(r => r.t).join('; ') || 'none')}.</p>`;
    const cal = CAL.filter(c => c[2].includes(TV.k));
    $('#tv-cal').innerHTML = `<h3>Shared calendar</h3><ol class="vtl">${cal.map(c => `<li><b>${nice(c[0])}</b><span>${E(c[1])}</span></li>`).join('')}</ol><div class="eo-acts"><button type="button" class="eo-btn ghost" data-eo-ics>Add these dates to my calendar (.ics)</button></div><p class="eo-note">Weekends and federal holidays are skipped; Emerson’s own winter closure dates are to confirm.</p>`;
    queueMicrotask(() => { const tm = document.getElementById('tv-msgs'); if (tm && !TVNONE) tm.insertAdjacentHTML('beforeend', staHTML('team')); });
    $('#tv-msgs').innerHTML = `<h3>Messages</h3><p class="sub">Everything with Advancement Services stays here, with the gift or donor. Email only when a date is at risk.</p>${M.length ? `<div class="eo-list">${M.sort(order).map(m => row(m).replace('data-eo-open=', `data-eo-v="${v.k}" data-eo-open=`)).join('')}</div>` : '<p class="eo-note">No messages.</p>'}`;
    $('#tv-req').innerHTML = `<h3>Request from Advancement Services</h3><p class="sub">A list, a correction or a question. Each request names a <b>purpose</b>, the <b>least data needed</b> and a <b>date</b>, so it can be checked against the data request rules.</p>${SYN}<div class="eo-f"><div class="eo-2"><label>What do you need?<select id="eoTRk"><option>A donor list</option><option>A correction to a record</option><option>A question about a gift</option></select></label><label>Needed by<input type="date" id="eoTRd" value="${addD(TODAY, 5)}"></label></div><label>Purpose<input id="eoTRp" autocomplete="off" placeholder="e.g. spring luncheon invitations"></label><label>Details: the least data you need<textarea id="eoTRb" rows="3"></textarea></label><div class="eo-why" id="eoTRrisk"></div><div class="eo-acts"><button type="button" class="eo-btn" data-eo-treq>Send to Advancement Services</button><span class="eo-note" id="eoTRmsg" role="status"></span></div></div>`;
    const upd = () => { const r = risk({due: val('eoTRd'), need: 3, st: 'open'}); $('#eoTRrisk').className = 'eo-why k-' + r.k; $('#eoTRrisk').innerHTML = `${chip(r)} Lists take <b>3 business days</b>. ${r.why}`; }; $('#eoTRd').addEventListener('input', upd); upd();
  }

  /* ---------- Executive view: team operations at a glance ---------- */
  function renderTeamOps() {
    const el = document.getElementById('ex-teamops'); if (!el) return;
    const M = all().filter(m => isOpen(m)), hot = M.filter(m => risk(m).email), N = night(), week = ooo().filter(o => o.from <= addD(TODAY, 6) && o.to >= TODAY);
    const reqs = M.filter(m => lifeOf(m)), AP = LS.get('em-audit-v1', null);
    el.innerHTML = `<div class="sechead row"><div><h3>Team operations at a glance</h3><p class="sub">How the work is running this week. Details are one click away in the Staff and Team views.</p></div></div>
      <div class="eo-tiles"><div class="${hot.length ? 'hot' : ''}"><b>${hot.length}</b><span>messages at risk: email unlocked</span></div><div><b>${reqs.length}</b><span>donor requests in progress</span></div><div><b>${N.filter(x => !x.done).length}</b><span>nightly check items open</span></div><div><b>${week.length}</b><span>${week.length === 1 ? 'person' : 'people'} out this week, all covered</span></div></div>
      <p class="eo-note">${week.map(o => `<b>${E(o.who)}</b> out ${nice(o.from)} to ${nice(o.to)}, covered by ${E(backup()[o.who])}`).join(' · ')}${AP ? ` · Audit packet last built ${nice(AP.on)} (${AP.n} gifts, ${AP.ok} complete)` : ' · Audit packet: build it under Director view → Reconciliation → Audit'}</p>
      <div class="eo-acts"><button type="button" class="eo-btn ghost" data-tab-open="staff">Open the Staff view</button><button type="button" class="eo-btn ghost" data-tab-open="teamv">Open the Team view</button><button type="button" class="eo-btn ghost" data-tab-open="team">Team messages and coverage</button></div>`;
  }

  /* ---------- audit packet ---------- */
  const DOCS_FOR = g => /stock/i.test(g[2]) ? ['Broker transfer notice', 'Valuation worksheet (mean of high and low)', 'Sale confirmation to Finance'] : /donor-advised|DAF/i.test(g[2]) ? ['Fund sponsor grant letter', 'Advisor thank-you without tax language'] : /IRA/i.test(g[2]) ? ['IRA custodian letter', 'Acknowledgment stating no goods or services'] : /match/i.test(g[2]) ? ['Employer match confirmation', 'Employee gift posted'] : /pledge|wire/i.test(g[2]) ? ['Signed gift agreement or award letter', 'Bank wire detail'] : /online/i.test(g[2]) ? ['GiveCampus settlement report'] : ['Check image and deposit slip'];
  function packet(n) {
    const by = DN.map(p => p.gifts.map(g => ({p, g}))), log = rload().log, held = all().filter(m => m.kind === 'doc' && ['received', 'review', 'held'].includes(m.st));
    const pick = []; for (let i = 0; pick.length < (n === 'all' ? Infinity : n) && by.some(L => L[i]); i++) by.forEach(L => { if (L[i] && pick.length < (n === 'all' ? Infinity : n)) pick.push(L[i]); });   // spread across donors and kinds of gift
    const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    const reconOf = d => { const [m, , y] = d.split('/').map(Number), name = `${MONTHS[m - 1]} 20${y}`, r = RECON.find(x => x[0] === name);
      if (r && r[4]) return `${name}, signed ${r[4]}`; if (y === 26 && m === 12) return `December 2026: close open, tie-out due ${nice(nthWorkday('2027-01-01', 6))}`; const fy = m >= 7 ? y + 1 : y; return `FY${fy}: closed and audited`; };
    return pick.map(({p, g}) => { const pend = held.find(m => m.dn === p.id && /IRA/i.test(g[2]) && /IRA/i.test(m.doc || ''));
      return {donor: p.name, id: p.id, date: g[0], amt: g[1], type: g[2], fund: g[3], rcpt: g[5], docs: DOCS_FOR(g), recon: reconOf(g[0]), hist: log.filter(h => h.dn === p.id).map(h => `${h.id || 'Event'} ${PF[h.f] || h.to}`), status: pend ? `Hold: ${pend.doc} under review (${pend.id})` : 'Complete'}; });
  }
  function renderAudit(list) {
    const el = document.getElementById('em-audit'); if (!el) return;
    el.innerHTML = `<div class="eo-bar"><b class="lab">Sample</b><select id="eoAPn"><option value="5">5 gifts</option><option value="10" selected>10 gifts</option><option value="all">Every gift in the sample</option></select><button type="button" class="eo-btn" data-eo-ap>Build the packet</button><span class="eo-note">Synthetic gifts. In production the sample is drawn by the auditors or at random, and documents come from the gift record.</span></div>
      ${list ? `<p><b>${list.filter(x => x.status === 'Complete').length} of ${list.length}</b> complete. ${list.some(x => x.status !== 'Complete') ? '<b style="color:#9b1d3a">Holds are listed, so nothing incomplete reaches the auditors unexplained.</b>' : ''}</p><div class="scroll"><table class="eo-tbl"><thead><tr><th>Gift</th><th>Receipt</th><th>Documents on file</th><th>Reconciled in</th><th>Change history</th><th>Status</th></tr></thead><tbody>${list.map(x => `<tr><td><b>${E(x.donor)}</b><br>${E(x.date)} · <b>${E(x.amt)}</b> · ${E(x.type)}<br><span class="eo-note">${E(x.fund)}</span></td><td>${E(x.rcpt)}</td><td>${x.docs.map(E).join('<br>')}</td><td>${E(x.recon)}</td><td>${E(x.hist.join('; ') || 'No changes')}</td><td><span class="eo-pill ${x.status === 'Complete' ? 'ok' : 'warn'}">${E(x.status)}</span></td></tr>`).join('')}</tbody></table></div>
      <div class="eo-acts"><button type="button" class="eo-btn ghost" data-eo-apcsv>Download as CSV</button><button type="button" class="eo-btn ghost" data-eo-apprint>Print the packet</button></div>` : '<p class="eo-note">Choose a sample size and build it. Each gift comes with its receipt, supporting documents, the month it was reconciled to the ledger, and every change to the donor record.</p>'}`;
  }
  let APL = null;
  const csvCell = v => /[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v);
  const dl = (name, text, type) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([SIM.fill(text)], {type})); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500); };

  const TASKSOP = {'Daily batches and deposits': ['Resolve a deposit variance', 'Date gifts at calendar year-end'], 'Tax receipts and acknowledgments': ['Process a donor-advised fund grant', 'Process a stock gift'], 'Complex gifts': ['Process a stock gift', 'Process a donor-advised fund grant', 'Process a matching gift'], 'Pledges and write-offs': ['Record a pledge', 'Write off a pledge'], 'Monthly reconciliation with Finance': ['Monthly reconciliation with Finance'], 'Feeds and imports': ['Merge duplicate records'], 'Weekly gift report': ['Process an anonymity request'], 'Biographical updates': ['Update an address from a donor request'], 'Data hygiene and merges': ['Merge duplicate records'], 'Training and corrective review': ['First week for new staff']};
  /* ---------- start ---------- */
  function renderViews() { renderStaffWho(); renderStaffDay(); renderAuto(); renderPractice(); renderTV(); renderTeamOps(); if (!FULL.includes(ACT.k)) ['st-who', 'st-day', 'st-auto', 'st-sop', 'st-lib', 'st-practice'].forEach((id, i) => { const n = document.getElementById(id); if (n) n.innerHTML = i ? '' : `<div class="eo-lock">🔒<span>You are acting as <b>${E(ACTL(ACT))}</b>. The Staff view is Advancement Services’ own work queue, so it is not shown to this role. Choose a coordinator below to act as one.</span></div><div class="eo-bar"><label class="eo-note">Act as <select id="eoSV">${['Choose'].concat(COORDS).map(c => `<option>${E(c)}</option>`).join('')}</select></label></div>`; }); }
  function renderAll() { renderMsgs(); renderCover(); renderAccess(); renderViews(); renderSop(); renderLib(); renderAudit(APL); if ($('#dp')) redrawDonor(); if (window.EMCASE) EMCASE.after(); }
  addEventListener('em-ops', () => { renderMsgs(); renderAccess(); renderViews(); if (document.body.classList.contains('eo-portal')) { if (document.getElementById('eoPortal') && !$('#eoPortal input:focus,#eoPortal textarea:focus')) portal(); } });
  addEventListener('storage', e => { if (e.key && /^em-/.test(e.key)) { CACHE = null; renderAll(); } });
  window.EMOPS = {patch, reply, reopen: () => reopen(), cur: () => CUR, mailto, ADDR, KIND, isClient, med, pctl, HEND, CATS, isOpen: m => isOpen(m), onHoldOf: m => onHoldOf(m), ooo: () => ooo(), backup: () => backup(), svc: m => svc(m), staData: () => staData(), HIST: () => HIST, durT: m => durT(m), stampT: a => stampT(a), NOWET: () => NOWET(), simNow: () => simNow(), resolvedSt, HOL, canSee: (p, a) => canSee(p, a), act: () => ACT, setAct: a => setAct(a), actLabel: a => ACTL(a || ACT), SCHOOLS, renderAll: () => renderAll(), SOPKW, sopHTML: x => sopHTML(x), WHO, LS, TODAY, addD, nice, night, packet, sopAsk, LIB, REM, aiRun, covering, PRACTICE, afterDonor, all, get, add, risk, sees, owNow, outOn, taskCover, person, checksFor, openThread, ax, answer, FAQ, TYPE, forDonor, scan, workBetween, nthWorkday, setView: v => { VIEW = v; LS.set(VK, v); renderMsgs(); }, setRole: r => { DR = Object.assign(DR, r); LS.set(DRK, DR); redrawDonor(); }};
  if (PORTAL_DN) { portal(); return; }
  syncFromAct(); practiceBanner(); staffAsk(); renderAll();
})();
