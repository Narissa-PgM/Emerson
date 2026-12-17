/* Advancement Services hub · em-cases.js · work sample by Narissara Khomkhai, synthetic data
   Resolving requests end to end: every open request offers Draft email, Log external contact, Schedule follow-up and Open procedure,
   with a ten-step resolution tracker, a contact log that separates our working time from time spent waiting on others,
   17 message templates filled from the request, 12 exception procedures with eight answered questions,
   and the Team helper answers the smoke test found missing. The hub never emails donors: donor drafts are copied into Raiser's Edge. */
(() => {
  const O = window.EMOPS, X = window.EMPLUS, H = window.__EMD || {};
  if (!O || !X) return;
  const SIM = window.__SIM || {sd: O.TODAY, fill: s => s};
  const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const TODAY = O.TODAY, addD = O.addD, nice = O.nice, nth = O.nthWorkday, wb = O.workBetween, LS = O.LS;
  const FULL = ['dir', 'sav', 'as', 'c'], A = () => O.act(), FULLR = () => FULL.includes(A().k);
  const isWork = d => { const w = new Date(d + 'T12:00:00').getDay(); return w !== 0 && w !== 6 && !O.HOL.includes(d); };
  const wdAfter = (d, n) => nth(addD(d, 1), n);                          /* n working days after d */
  const wdBefore = (d, n) => { let x = d, k = 0; while (k < n) { x = addD(x, -1); if (isWork(x)) k++; } return x; };
  const nextWork = d => { let x = d; while (!isWork(x)) x = addD(x, 1); return x; };
  const mins = (a, b) => { const P = s => { const [d, t] = String(s).split('T'), [y, m, dd] = d.split('-').map(Number), [h, mi] = (t || '12:00').split(':').map(Number); return Date.UTC(y, m - 1, dd, h, mi); }; return (P(b) - P(a)) / 60000; };
  const SENSITIVE = /\b(?:\d[ -]?){13,16}\b|\b\d{3}-\d{2}-\d{4}\b|\brouting\b|\baccount (no|number)\b/i;

  /* ---------- who is on the other side ---------- */
  const DEP = {fin: 'Finance', don: 'The donor (through Raiser’s Edge)', it: 'IT and systems support', sp: 'A campus partner', go: 'A gift officer or Annual Giving', sav: 'The Senior Associate VP', dir: 'The Director', c: 'Gifts & Data Coordinators'};
  const DEPS = {fin: 'Finance', don: 'the donor', it: 'IT', sp: 'the campus partner', go: 'the gift officer', sav: 'the Senior Associate VP', dir: 'the Director', c: 'Advancement Services'};
  const FU = {fin: 2, don: 5, it: 1, sp: 2, go: 2, sav: 2, dir: 1, c: 2};   /* proposed follow-up after a contact, in working days */

  /* ---------- templates: filled from the request, edited before use ---------- */
  const SIGN = '{me}\nAdvancement Services, Emerson College';
  const NOTE_INT = 'Details are in the Advancement Services hub under {case}. This email has no donor names or gift details by design.';
  const TPL = [
    {id: 'don-verify', g: 'Donor', t: 'Verify a gift detail with the donor', to: 'don', ch: 're', fu: 5, when: 'A gift, document or note is missing one detail you need before posting or receipting.',
      pre: ['The record’s contact preference allows this channel', 'You ask for the one missing detail only', 'No card, bank or Social Security numbers are requested'],
      subj: 'Your gift to Emerson: one quick question', body: 'Dear {sal:preferred name},\n\nThank you for your gift to Emerson College. As we record it, we want every detail to match what you intended.\n\nCould you confirm {detail:the one missing detail, such as the gift date, how it was sent, or the fund}? A short reply is all we need.\n\nPlease do not send card, bank or Social Security numbers by email. If we ever need a document, we will offer a secure way to share it.\n\nWe will be back in touch by {fu} with an update.\n\nWith thanks,\n' + SIGN,
      after: 'Log the contact here. Change the gift only after the donor confirms, and keep the reply with the gift record.'},
    {id: 'don-contact', g: 'Donor', t: 'Confirm a name or contact detail', to: 'don', ch: 're', fu: 5, when: 'Mail came back, an address changed, or a name or salutation needs confirming.',
      pre: ['Identity is confirmed from the record (class year, address history), not from the new detail alone', 'The detail you ask about is named, nothing more', 'The donor’s contact preference is respected'],
      subj: 'Keeping your Emerson record up to date', body: 'Dear {sal:preferred name},\n\nWe want our letters and receipts to reach you the way you prefer. Could you confirm {detail:the name, address or email that needs confirming}?\n\nIf you asked us to change a contact detail, we may confirm the request separately before updating it. This keeps your record safe.\n\nWe will confirm the update by {fu}. Please do not send identity documents or financial details by email.\n\nThank you,\n' + SIGN,
      after: 'Record which fields were verified and how. Update the record, then the receipts and mailings that use it.'},
    {id: 'don-desig', g: 'Donor', t: 'Clarify the purpose of a gift', to: 'don', ch: 're', fu: 5, when: 'The note, the form and the agreement point to different funds. The gift officer usually sends this one.',
      pre: ['The gift sits in a holding fund; nothing has been moved', 'The gift officer agrees to the question', 'One neutral question, no suggested answer'],
      subj: 'Confirming the purpose of your gift', body: 'Dear {sal:preferred name},\n\nThank you for your generous support of Emerson. We want your gift to be used exactly as you intend.\n\nOur question: {detail:one neutral question about the intended purpose}. Could you confirm your wishes, or tell us who we should speak with?\n\nWe will review your answer with the right team before anything changes, and we will update you by {fu}.\n\nWith appreciation,\n' + SIGN,
      after: 'Keep the donor’s written answer with the gift. Move a restricted gift only with Finance’s confirmation and the approval the procedure names.'},
    {id: 'don-rcpt', g: 'Donor', t: 'Correct or replace a receipt', to: 'don', ch: 're', fu: 3, when: 'A receipt shows the wrong name, amount, date or benefit value.',
      pre: ['The gift record is corrected first', 'The Director approved any change to amount or date', 'The replacement says it replaces the earlier receipt, with its date'],
      subj: 'Your corrected gift receipt', body: 'Dear {sal:preferred name},\n\nThank you for letting us know about {detail:the issue with your receipt}. We have reviewed your gift record and corrected it.\n\nYour replacement receipt is {where:attached, or on its way by mail}. It replaces the receipt dated {olddate:date of the earlier receipt}. Please keep the new one for your records.\n\nIf anything still looks wrong, reply to this message and we will make it right.\n\nWith thanks,\n' + SIGN,
      after: 'Keep both receipts on the record. No tax advice: point to the donor’s own adviser if asked.'},
    {id: 'don-ack', g: 'Donor', t: 'Acknowledge a request and give a date', to: 'don', ch: 're', fu: 5, when: 'A donor asked for something that will take more than a day.',
      pre: ['The date you give leaves room for the steps after the answer', 'You do not promise an outcome before the checks are done'],
      subj: 'We received your request', body: 'Dear {sal:preferred name},\n\nThank you for contacting us about {detail:the topic, in a few words}. We have your request and we are working on it.\n\nYou do not need to do anything more unless we contact you with a question. We will update you by {fu}, even if the work is still under way.\n\nThank you for your patience,\n' + SIGN,
      after: 'Log the reply and the date you promised. The follow-up date is set from the promise.'},
    {id: 'don-resolve', g: 'Donor', t: 'Confirm a request is resolved', to: 'don', ch: 're', fu: 0, when: 'The record is updated and checked, and the donor should hear the result.',
      pre: ['The change is processed and checked', 'Any approval is recorded', 'The result is stated plainly, with any next step for the donor'],
      subj: 'Your request is complete', body: 'Dear {sal:preferred name},\n\nThank you for your patience. We have completed {detail:what was done, in one line}.\n\n{next:Any next step for the donor, or “There is nothing more you need to do.”}\n\nIf anything is unclear, reply to this message and we will help.\n\nWith appreciation for your support of Emerson,\n' + SIGN,
      after: 'Mark the request confirmed or closed only after this goes out from Raiser’s Edge.'},
    {id: 'fin-deposit', g: 'Finance', t: 'Deposit or lockbox variance', to: 'fin', ch: 'mail', fu: 2, when: 'A batch total and the bank deposit do not match.',
      pre: ['The variance is computed as Advancement minus Finance', 'You checked for a double scan, a split deposit and a returned check', 'No donor names or bank details in the email'],
      subj: '{case} · Please verify the deposit for {batch:batch or deposit reference}', body: 'Hi {name:Finance colleague},\n\nCould you help verify the deposit for {batch:batch or deposit reference}?\n\n• Advancement Services batch total: {adv:amount}\n• Bank deposit total: {bank:amount, or pending}\n• Difference: {amount:amount}\n• Already checked: {checks:double scan, split deposit, returned check}\n• What we need: the deposit detail (bank line and date), so we can post the batch\n\nCould you reply by {respond}? The batch cannot post until the deposit is confirmed.\n\n' + NOTE_INT + '\n\nThank you,\n' + SIGN,
      after: 'Log the contact. When Finance replies, record the confirmed amount. Never post a balancing entry to make it tie.'},
    {id: 'fin-gl', g: 'Finance', t: 'Fund, GL coding or restriction check', to: 'fin', ch: 'mail', fu: 2, when: 'A fund code, GL treatment or restriction needs Finance’s confirmation before posting or moving a gift.',
      pre: ['The proposed treatment is labeled as proposed', 'The gift is held, not moved', 'The supporting document is in the hub, not attached'],
      subj: '{case} · Please confirm the fund and GL treatment', body: 'Hi {name:Finance colleague},\n\nBefore we {action:post or reclassify} {ref:the gift reference}, could you confirm the fund and GL treatment?\n\n• Our proposed treatment: {proposal:fund and GL, marked as proposed}\n• The open question: {question:fund mapping, designation, GL or restriction}\n• What we need: the approved fund and GL, the effective date, and who approved it\n\nA reply by {respond} keeps the gift on schedule. We are holding the change until you confirm.\n\n' + NOTE_INT + '\n\nThank you,\n' + SIGN,
      after: 'Keep the original coding and the approval in the change log.'},
    {id: 'fin-close', g: 'Finance', t: 'Month-end close dependency', to: 'fin', ch: 'mail', fu: 1, when: 'An open item could hold up the monthly tie-out (business day 6).',
      pre: ['Each open item has an amount and a cause', 'The close date is named'],
      subj: '{case} · {period:month} close: one item needs your confirmation', body: 'Hi {name:Finance colleague},\n\nFor the {period:month} tie-out, {items:number} item(s) are still open, totaling {amount:amount}. The remaining work is {work:the specific action}.\n\nCould you confirm {ask:the posting, the fix or the agreed treatment} by {respond}? The tie-out is due {close:business day 6}. If that date is hard, tell us the next update and whether an approved exception is needed.\n\n' + NOTE_INT + '\n\nThank you,\n' + SIGN,
      after: 'A close is not complete while an item lacks an approved disposition.'},
    {id: 'it-feed', g: 'IT and systems', t: 'Gift missing from Raiser’s Edge, duplicate or failed feed', to: 'it', ch: 'ticket', fu: 1, when: 'A gift was received (GiveCampus, wire, lockbox) but is not in Raiser’s Edge, appears twice, or a feed failed.',
      pre: ['You have the non-sensitive transaction or job ID', 'You checked the settlement, import history and exception log', 'Nothing has been reprocessed yet'],
      subj: '{case} · Feed exception: {system:system} on {when:date}', body: 'Hi {name:support colleague},\n\nWe found {what:a missing, duplicate or delayed record} affecting {process:the process}.\n\n• Seen at: {when:date and time ET}\n• Reference: {ref:transaction or job ID, no card data}\n• Expected: {expected:result}\n• Actual: {actual:result}\n• Impact: {impact:count, process and deadline}\n• Already checked: settlement record, import history, exception log, duplicate search\n\nCould you confirm the cause, a safe fix and the owner by {respond}? We will not reprocess anything until you confirm.\n\n' + NOTE_INT + '\n\nThank you,\n' + SIGN,
      after: 'After the fix, confirm one correct record, no duplicate, and that the batch still ties to the settlement.'},
    {id: 'camp-list', g: 'Campus and fundraisers', t: 'Clarify a list, data or stewardship request', to: 'sp', ch: 'mail', fu: 2, when: 'A request is missing its purpose, audience or fields.',
      pre: ['Ask only what changes the list', 'Name the suppressions that will apply'],
      subj: '{case} · A few details for your request', body: 'Hi {name:colleague},\n\nThank you for your request. To get you the right list the first time, could you confirm:\n\n• What it is for, and who will see it\n• The donors or funds to include, and the date range\n• The fields you need (we include the fewest that do the job)\n• When you need it: we have {due}\n\nBefore we share it, we remove anonymous, deceased and do-not-contact records and send it through the approved shared folder, never as an attachment.\n\nWe will send the list or an update by {respond}.\n\nThank you,\n' + SIGN,
      after: 'Log the purpose and approval. Record how and when the list was delivered.'},
    {id: 'camp-update', g: 'Campus and fundraisers', t: 'Status update to a partner or gift officer', to: 'sp', ch: 'mail', fu: 0, when: 'The requester should hear where things stand before the date is at risk.',
      pre: ['The status is current', 'The next date is realistic'],
      subj: '{case} · Update on your request', body: 'Hi {name:colleague},\n\nA quick update on {subj}.\n\n• Where it stands: {status:status in one line}\n• What we are waiting on: {waiting:the dependency, or nothing}\n• Next update or delivery: {respond}\n\nNothing is needed from you right now. You can follow it in the hub under {case}.\n\nThank you,\n' + SIGN,
      after: 'Updates go out before the requester has to ask.'},
    {id: 'int-blocked', g: 'Internal team', t: 'Request blocked: owner or next step unclear', to: 'dir', ch: 'mail', fu: 1, when: 'Work cannot move and it is not clear who owns the next step.',
      pre: ['You tried the owner named in the procedure first', 'You stay the owner until someone accepts the handoff'],
      subj: '{case} · Help needed to move this forward', body: 'Hi {name:colleague},\n\nCould you help move {case} forward?\n\n• Status: blocked since {today}\n• Blocked by: {blocker:the dependency}\n• Already done: {done:checks and dates}\n• What is needed: {ask:the decision or action}\n• Due: {due}\n\nCould you confirm who owns the next step, and an answer or an expected update by {respond}? I stay the owner until a handoff is accepted.\n\n' + NOTE_INT + '\n\nThank you,\n' + SIGN,
      after: 'Mark the request blocked here so the waiting time is counted separately.'},
    {id: 'int-followup', g: 'Internal team', t: 'Follow up when an answer is late', to: 'fin', ch: 'mail', fu: 1, when: 'The answer we asked for has not arrived by the agreed date.',
      pre: ['The first contact is logged with its date', 'The tone is factual: the process, not the person'],
      subj: '{case} · Following up: {subj}', body: 'Hi {name:colleague},\n\nFollowing up on our request of {sent} about {subj}. We still need {need:the answer or evidence} to finish {step:the next step}.\n\nCould you confirm the status, and a new expected date, by {respond}? If someone else owns this now, let us know and we will contact them.\n\n' + NOTE_INT + '\n\nThank you,\n' + SIGN,
      after: 'Log the follow-up. Escalate by the procedure’s rule, not by how many reminders were sent.'},
    {id: 'int-escalate', g: 'Internal team', t: 'Decision needed', to: 'sav', ch: 'mail', fu: 1, when: 'A decision is needed from someone with the authority to make it.',
      pre: ['Facts are verified', 'Two options, each with its impact', 'A recommendation and the date it is needed'],
      subj: '{case} · Decision needed by {respond}', body: 'Hi {name:decision owner},\n\nWe need a decision on {subj} to protect {protect:donor service, a report or the close}.\n\n• Verified facts: {facts:facts}\n• Still unknown: {unknown:missing evidence}\n• Option A: {a:option and impact}\n• Option B: {b:option and impact}\n• Recommendation: {rec:recommendation and reason}\n\nCould you decide by {respond}? The evidence is in the hub under {case}.\n\nThank you,\n' + SIGN,
      after: 'Record who decided, when and why. A suspected fraud, privacy or payment-security issue goes straight to the incident channel, never this email.'},
    {id: 'int-handoff', g: 'Internal team', t: 'Coverage handoff', to: 'c', ch: 'mail', fu: 1, when: 'You are out, or the work moves to a backup.',
      pre: ['The status is current', 'Remaining steps are specific'],
      subj: '{case} · Handoff: {subj}', body: 'Hi {name:colleague},\n\nCould you take {case} while {why:the reason}?\n\n• Status: {status:status}\n• Done so far: {done:actions and evidence}\n• Still to do: {todo:specific steps}\n• Due: {due}\n• Waiting on: {waiting:the dependency, or nothing}\n\nPlease confirm you have it, and the next update time. Until you confirm, it stays with me.\n\nThank you,\n' + SIGN,
      after: 'Ownership moves only when the backup accepts.'},
    {id: 'int-close', g: 'Internal team', t: 'Closure confirmation to the requester', to: 'c', ch: 'mail', fu: 0, when: 'The request is resolved and the requester should hear it in one place.',
      pre: ['The record is checked', 'The evidence is kept'],
      subj: '{case} · Resolved: {subj}', body: 'Hi {name:colleague},\n\n{case} is resolved.\n\n• What was done: {done:actions}\n• Checked by: {chk:who checked it}\n• Anything for you: {next:next step, or nothing}\n\nIf something still looks wrong, reply in the hub under {case} and we will reopen it.\n\nThank you,\n' + SIGN,
      after: 'Record the root cause when you close it, so repeat problems show up in Service turnaround.'}];
  const tplById = id => TPL.find(t => t.id === id);

  /* ---------- what each request needs: cause checks, evidence, who we wait on, templates and the procedure ---------- */
  const SCN = {
    deposit: {t: 'Deposit variance', dep: 'fin', sop: 'Finance deposit discrepancy', tpl: ['fin-deposit', 'int-followup', 'int-escalate'],
      cause: ['Batch total compared with the bank deposit, to the cent', 'Checked for a check scanned twice (same number, amount, date)', 'Checked for a deposit split across two bank days', 'Checked for a returned or voided check'],
      ev: ['Deposit detail from Finance (bank line and date)', 'Batch report with check numbers', 'Image of the suspected duplicate check'], self: 'Remove a confirmed duplicate scan and re-total the batch. Never post a balancing entry.'},
    list: {t: 'List or data request', dep: 'sp', sop: 'Donor data export and distribution approval', tpl: ['camp-list', 'camp-update', 'int-close'],
      cause: ['Purpose and audience are stated', 'Fields are the fewest that do the job', 'Anonymous, deceased and do-not-contact records are removed'],
      ev: ['The requester’s purpose in writing', 'Director approval when the list has contact details or amounts', 'Delivery through the approved shared folder'], self: 'Build and suppress the list. Delivery waits for approval when it holds contact details or amounts.'},
    verify: {t: 'Verify a gift or donor detail', dep: 'don', sop: 'Donor identity and gift verification', tpl: ['don-verify', 'don-ack', 'don-resolve'],
      cause: ['The record is the right person (ID, class year, address history)', 'The missing detail is named', 'The contact preference allows the channel'],
      ev: ['The donor’s reply, kept with the record', 'The document (letter, custodian or award letter), saved to the record', 'Who verified it and when'], self: 'Match the document to the gift. Ask the donor only for the one detail you cannot find.'},
    contact: {t: 'Contact detail change', dep: 'don', sop: 'Donor identity and gift verification', tpl: ['don-contact', 'don-resolve'],
      cause: ['The request came from the donor’s own channel', 'Identity matches the record’s history', 'Returned mail is linked to the change'],
      ev: ['The donor’s request', 'Which fields changed, and the old values in the change log'], self: 'Update the record once identity is confirmed. Hold mailings to the old address.'},
    desig: {t: 'Gift purpose or counting question', dep: 'fin', sop: 'Restricted gift designation conflict', tpl: ['fin-gl', 'don-desig', 'int-escalate'],
      cause: ['The gift agreement, note and form are compared', 'The fund exists and is active', 'The counting rule (CASE or the financial statements) is named'],
      ev: ['The donor’s written intent', 'Finance’s confirmation of fund and GL', 'The Director’s approval when credit or restriction changes'], self: 'Hold the gift in its current fund and gather the documents. The decision is the gift officer’s, Finance’s and the Director’s.'},
    approval: {t: 'Approval needed', dep: 'sav', sop: 'Blocked request and external handoff', tpl: ['int-escalate', 'int-followup'],
      cause: ['The options and their costs are written', 'The date the decision is needed is named'],
      ev: ['The decision, who made it and when'], self: 'Prepare the options. The decision is the approver’s.'},
    match: {t: 'Matching gift', dep: 'go', sop: 'Process a matching gift', tpl: ['don-ack', 'camp-update'],
      cause: ['The employer is in the matching gift database', 'The gift qualifies under the company’s rules'],
      ev: ['The employer’s confirmation', 'The match claim and its date'], self: 'Record the employer and start the claim. The company decides.'},
    pref: {t: 'Communication preference', dep: 'go', sop: 'Donor communication preferences', tpl: ['don-ack', 'don-resolve'],
      cause: ['The request is in the donor’s own words', 'Every list that uses the field is known'],
      ev: ['The signed letter or written request', 'The Director’s approval for anonymity'], self: 'Apply the preference to the record and the lists after approval.'},
    gen: {t: 'Request', dep: 'c', sop: 'Blocked request and external handoff', tpl: ['int-followup', 'int-blocked', 'int-close'],
      cause: ['The ask is clear', 'The owner is named'], ev: ['The answer, kept with the request'], self: 'Answer what you can and name who owns the rest.'}};
  const BYID = {'E-101': 'deposit', 'E-102': 'list', 'E-103': 'desig', 'E-104': 'approval', 'E-105': 'list', 'E-107': 'contact', 'E-111': 'contact', 'E-112': 'desig', 'E-113': 'verify', 'E-114': 'match', 'E-116': 'verify', 'E-115': 'pref'};
  function scnOf(m) {
    const k = BYID[m.id] || (m.kind === 'addr' || m.kind === 'name' ? 'contact' : m.kind === 'doc' ? 'verify' : m.kind === 'emp' ? 'match' : m.kind === 'anon' || m.kind === 'pref' ? 'pref' : m.kind === 'approve' ? 'approval' : /deposit|variance|lockbox/i.test(m.subj) ? 'deposit' : /list/i.test(m.subj) ? 'list' : 'gen');
    const s = Object.assign({k}, SCN[k]);
    if (m.id === 'E-112') s.dep = 'go';
    if (k === 'list' && ['go', 'sp'].includes(m.from)) s.dep = m.from;   /* the requester is who we clarify with */
    return s;
  }

  /* ---------- twelve exception procedures, each answering the same eight questions ---------- */
  const SOPX = [
    {pri: 'P1', n: 'Donor identity and gift verification', own: 'Gifts & Data Coordinators; the gift officer when the donor is in a portfolio', trig: 'A gift, document or contact change cannot be posted until one detail is confirmed', time: 'First contact within 1 business day; follow up after 5', kw: ['verify', 'verification', 'missing gift information', 'contact a donor', 'confirm with the donor', 'identity'], tpl: ['don-verify', 'don-contact', 'don-ack'],
      steps: ['Confirm the record is the right person: ID, class year, address history.', 'Name the one detail that is missing.', 'Contact the donor from Raiser’s Edge, by letter or email as they prefer.', 'Log the contact here and set a follow-up date.', 'When the donor replies, update the record and keep the reply.', 'Tell the requester the gift is posted or the record is fixed.'],
      chk: 'The record matches the donor’s written confirmation, and the reply is kept with it', esc: 'No reply after two contacts: the gift officer calls the donor',
      q8: ['The record’s history (ID, class year, past addresses) and every document already on file.', 'Match a document to a gift, and fix a detail the record already proves.', 'The donor, from Raiser’s Edge by their preference. The gift officer first if the donor is in a portfolio.', 'The one missing detail only: never card, bank or Social Security numbers.', 'The donor’s reply or document, saved to the record, with who verified it.', 'After 5 working days, once. Then the gift officer.', 'When the detail changes credit, a restriction or a receipt amount: to the Director.', 'The gift posts or the record updates, and the requester hears it.']},
    {pri: 'P1', n: 'Unidentified or unmatched gift', own: 'Gifts & Data Coordinators, with Finance', trig: 'Money arrives with no clear donor, fund or matching pledge', time: 'Identified within 5 business days; held in suspense meanwhile', kw: ['unidentified', 'unmatched', 'no donor', 'who sent', 'suspense', 'anonymous check'], tpl: ['fin-gl', 'don-verify'],
      steps: ['Record it in the suspense fund with everything known.', 'Search by payer name, amount, check number and memo.', 'Ask Finance for the bank detail and any remittance.', 'Ask gift officers about expected gifts of that amount.', 'Contact the likely donor to confirm.', 'Move it from suspense to the right donor and fund, and receipt it.'],
      chk: 'Suspense is cleared to a confirmed donor and fund, with the evidence kept', esc: 'Not identified in 30 days: the Director and Finance decide how to hold it',
      q8: ['Payer name, amount, check number, memo, and pledges and expected gifts of that amount.', 'Match it when two independent facts agree (payer and pledge, check and letter).', 'Finance for the bank detail; gift officers for expected gifts.', 'Finance: the remittance and deposit line. The donor: confirm the gift and its purpose.', 'Bank detail, the donor’s confirmation and the match reasoning.', 'Finance after 2 working days; the donor after 5.', 'Over $5,000, or 30 days in suspense.', 'Suspense shows $0 for it, and the receipt is sent.']},
    {pri: 'P1', n: 'Gift received but missing from Raiser’s Edge', own: 'Gifts & Data Coordinators, with IT', trig: 'A donor, gift officer or Finance says a gift arrived, but Raiser’s Edge has no record', time: 'Traced within 1 business day', kw: ['missing from raisers edge', 'not in raisers edge', 'gift missing', 'havent seen', 'not posted', 'received but'], tpl: ['it-feed', 'camp-update'],
      steps: ['Find the payment: GiveCampus settlement, wire, lockbox or mailroom log.', 'Check the import history and the exception queue.', 'Search Raiser’s Edge for a partial or duplicate record.', 'If a feed failed, open a ticket with IT; do not re-import yet.', 'Post the gift once, then check the batch still ties to the settlement.', 'Tell the requester and send the receipt.'],
      chk: 'One record, tied to the settlement, receipted', esc: 'More than one gift affected, or a feed failed: the Director and IT',
      q8: ['The settlement or bank record, the import history and the exception queue.', 'Post a single gift found in the exception queue, after the second-person check.', 'IT when a feed failed; Finance when the deposit is unclear.', 'IT: the cause, a safe fix and the owner. Finance: the deposit line.', 'The transaction ID, the posted gift and the tie-out.', 'IT after 1 working day; Finance after 2.', 'Several gifts or a failed feed.', 'The gift appears once, ties to the settlement and is receipted.']},
    {pri: 'P1', n: 'Finance deposit discrepancy', own: 'Gifts & Data Coordinators, with Finance', trig: 'A batch and the bank deposit do not match', time: 'Contact Finance the same day; resolved within 2 business days', kw: ['deposit variance', 'deposit discrepancy', 'lockbox variance', 'does not match the deposit', 'verify a deposit', 'over the deposit', 'under the deposit'], tpl: ['fin-deposit', 'int-followup', 'int-escalate'],
      steps: ['Compute the difference: Advancement minus Finance.', 'Check for a double scan, a split deposit and a returned check.', 'Ask Finance for the deposit detail, with the template.', 'Log the contact and set a follow-up date.', 'Fix the confirmed cause; never post a balancing entry.', 'Re-total, post the batch and tell Finance it is closed.'],
      chk: 'Batch and deposit agree to the cent, and the cause is recorded', esc: 'Over $1,000, or not resolved in 2 business days: the Director and Finance',
      q8: ['The batch report, the bank deposit line and the check images.', 'Remove a confirmed duplicate scan and re-total.', 'The Finance reconciliation contact.', 'The deposit detail (bank line and date) and any adjustment on their side.', 'The bank line, the corrected batch report and Finance’s confirmation.', 'After 2 working days.', 'Over $1,000, or still open after 2 working days.', 'The batch posts at the deposit amount, and Finance confirms.']},
    {pri: 'P1', n: 'Incorrect receipt or acknowledgment', own: 'Gifts & Data Coordinators; the Director approves amount or date changes', trig: 'A receipt or thank-you shows the wrong name, amount, date or benefit', time: 'Acknowledge in 1 business day; replace within 3', kw: ['incorrect receipt', 'wrong acknowledgment', 'wrong thank you', 'receipt error'], tpl: ['don-rcpt', 'don-ack'],
      steps: ['Acknowledge the donor within 1 business day.', 'Find the cause: the gift record, the template or the mailing.', 'Fix the record first.', 'The Director approves any amount or date change.', 'Send the replacement, marked as replacing the earlier one.', 'Record the cause; if it repeats, fix the process.'],
      chk: 'The donor has the corrected receipt and both are kept on the record', esc: 'Amount, date or benefit changes: the Director; a complaint: the gift officer leads',
      q8: ['The gift record, the receipt template and the benefit value.', 'A misspelled name or salutation.', 'The donor (from Raiser’s Edge); the gift officer if they are upset.', 'Only the detail you need to confirm the fix.', 'Both receipts and the approval.', 'If the donor has not confirmed in 5 working days, once.', 'Any change to amount, date or benefit value.', 'The replacement is sent and the cause is logged.']},
    {pri: 'P1', n: 'Restricted gift designation conflict', own: 'Gift officer, with Finance and the Director', trig: 'The donor’s note, the form and the agreement point to different purposes', time: 'Resolved within 10 business days; the gift waits in suspense', kw: ['designation conflict', 'restricted gift', 'which fund', 'intended fund', 'purpose of the gift', 'count the daf'], tpl: ['don-desig', 'fin-gl', 'int-escalate'],
      steps: ['Hold the gift in suspense; do not guess.', 'Gather the agreement, note and form.', 'The gift officer asks the donor, in writing.', 'Finance confirms the fund exists and fits.', 'The Director approves; post to the confirmed fund.', 'Tell the donor and the requester.'],
      chk: 'Posted to the fund the donor confirmed in writing', esc: 'The donor’s wishes do not fit any fund: the Director and the gift officer',
      q8: ['The gift agreement, the note, the form and the fund list.', 'Hold the gift and gather the documents.', 'The gift officer (donor), then Finance (fund and GL).', 'The donor: one neutral question. Finance: the fund and GL to use.', 'The donor’s written answer and Finance’s confirmation.', 'The donor after 5 working days; Finance after 2.', 'No fund fits, or the gift is over $25,000.', 'Posted to the confirmed fund, and the donor is told.']},
    {pri: 'P1', n: 'Blocked request and external handoff', own: 'The current owner; the Director when the owner is unclear', trig: 'Work cannot move and the next step belongs to someone outside Advancement Services', time: 'Next owner named within 1 business day', kw: ['blocked', 'stuck', 'who do i contact', 'who should i contact', 'handoff', 'waiting on', 'nobody owns'], tpl: ['int-blocked', 'int-followup', 'int-escalate'],
      steps: ['Mark the request blocked here, with the reason.', 'Name the dependency and its owner.', 'Contact them with the template and log it.', 'Set a follow-up date.', 'Stay the owner until a handoff is accepted.', 'Unblock it when the answer arrives.'],
      chk: 'The request moved, or a named person accepted it', esc: 'No owner after 1 business day: the Director',
      q8: ['The procedure for the request: who owns each step.', 'Anything that does not need the other party.', 'The step’s owner; the Director when no owner is clear.', 'Who owns the next step, and an answer or an expected update date.', 'The contact log and the accepted handoff.', 'After 1 working day.', 'No owner, or the due date will slip.', 'The request moves again, and the blocked time stops counting.']},
    {pri: 'P2', n: 'Duplicate gift or constituent records', own: 'Gifts & Data Coordinators', trig: 'A gift or a person appears twice', time: 'Weekly merge review', kw: ['duplicate gift', 'duplicate record', 'appears twice', 'two records', 'double entered'], tpl: ['it-feed', 'int-close'],
      steps: ['Confirm it is the same gift or person.', 'Choose the record to keep.', 'For a gift: reverse the extra one with a reason; never delete.', 'For a person: merge, keeping all gift history.', 'Check receipts and reports that used both.'],
      chk: 'One record remains, history intact, totals unchanged', esc: 'A duplicate already receipted twice: the Director',
      q8: ['Amount, date, payment reference; for people, ID and address history.', 'Merge clear duplicates in the weekly review.', 'IT if a feed created it.', 'IT: the cause, so it does not repeat.', 'The merge or reversal in the change log.', 'Weekly review.', 'A receipt went out twice, or totals change.', 'One record, and report totals unchanged.']},
    {pri: 'P2', n: 'Year-end processing exceptions', own: 'Director, Advancement Services', trig: 'A gift near December 31 has an unclear date, a late postmark or a pending document', time: 'Daily from mid-December to early January', kw: ['year-end exception', 'postmark', 'december 31', 'gift date question', 'which year'], tpl: ['fin-gl', 'don-ack'],
      steps: ['Apply the gift date rules memo: online by 11:59 p.m. ET, mail by postmark, stock by transfer date.', 'Keep the postmark or transfer record with the gift.', 'List unclear dates for the Director each morning.', 'Agree each with Finance; post in the right year.', 'Receipt with the correct date.'],
      chk: 'Every December gift has its dating evidence', esc: 'An unclear date or a donor dispute: the Director with Finance',
      q8: ['The postmark, the transfer record or the online timestamp.', 'Gifts the memo answers clearly.', 'Finance for unclear dates; the gift officer for a donor dispute.', 'Finance: agree the date. The donor: confirm when it was sent.', 'The postmark, transfer record and the agreed decision.', 'Daily through the peak.', 'Any date the memo does not answer.', 'Posted in the right year, with the evidence kept.']},
    {pri: 'P2', n: 'Donor communication preferences', own: 'Gifts & Data Coordinators; the Director approves anonymity', trig: 'A donor asks for less contact, a channel, or anonymity', time: 'Applied within 2 business days', kw: ['preference', 'do not contact', 'anonymous', 'opt out', 'email only', 'no mail'], tpl: ['don-ack', 'don-resolve'],
      steps: ['Record the request in the donor’s words.', 'Apply the solicit code or anonymity flag.', 'The Director approves anonymity.', 'Check lists and honor rolls already in progress.', 'Confirm to the donor.'],
      chk: 'The preference shows on the record and every list honors it', esc: 'A list already sent against the preference: the Director',
      q8: ['The record’s codes and any list already pulled.', 'Apply a channel preference.', 'The Director for anonymity; Annual Giving for appeals in progress.', 'Annual Giving: pull the donor from appeals in progress.', 'The donor’s written request and the approval.', 'Not needed once applied.', 'A mailing went out against it.', 'The record shows it, and the next list honors it.']},
    {pri: 'P2', n: 'Pledge adjustment or cancellation', own: 'Gift officer, with the Director and Finance', trig: 'A donor asks to change, pause or cancel a pledge', time: 'Decided within 10 business days', kw: ['pledge adjustment', 'cancel a pledge', 'reduce a pledge', 'change a pledge', 'pause a pledge'], tpl: ['int-escalate', 'fin-gl', 'don-resolve'],
      steps: ['The gift officer confirms the request in writing.', 'Advancement Services prepares the new schedule.', 'The Director approves; Finance adjusts the receivable.', 'Update the pledge; reminders follow the new schedule.', 'Confirm to the donor.'],
      chk: 'Pledge, schedule and receivable agree', esc: 'A write-off or a large change: the Director and Finance',
      q8: ['The pledge, payments to date and any agreement.', 'Prepare the new schedule.', 'The gift officer; then the Director and Finance.', 'The donor (through the gift officer): the change in writing.', 'The written request, the approval and Finance’s entry.', 'The gift officer after 5 working days.', 'A write-off, or a change over $10,000.', 'Pledge and receivable agree, and the donor is told.']},
    {pri: 'P2', n: 'Staff absence and workload coverage', own: 'Director, Advancement Services', trig: 'Someone is out, or work piles up past capacity', time: 'Before the absence, or the same morning', kw: ['absence', 'out sick', 'coverage', 'workload', 'backup', 'cover for'], tpl: ['int-handoff'],
      steps: ['Record the dates out in Team → Coverage.', 'Open requests follow the backup automatically.', 'Hand off anything in mid-step with the template.', 'The backup accepts; the hub shows it.', 'When they return, hand back what is still open.'],
      chk: 'Every open request has an accepted owner', esc: 'Two people out at once: the Director reassigns',
      q8: ['Coverage and the open requests of the person out.', 'Take routine work the coverage plan lists.', 'The Director for anything outside the plan.', 'The person out (before they leave): the status of mid-step work.', 'The accepted handoff.', 'Each morning while they are out.', 'A gap in the plan, or two people out.', 'Every request has an accepted owner.']}];
  SOPX.forEach(x => { x.rev = 'proposed'; x.adv = 1; if (!O.LIB.some(y => y.n === x.n)) O.LIB.push(x); });

  /* ---------- the receipt queue: the 28 posted gifts waiting for a receipt, 2 past 2 business days (synthetic) ---------- */
  const old = SIM.sh ? SIM.sh('2026-12-09') : '2026-12-09';
  const RQX = [
    {id: 'G-3388', dn: 'Evelyn Shaw ’68', fund: 'Emerson Fund', amt: 2000, how: 'Check, lockbox', date: old, own: 'Coordinator A', why: 'The address on the record returned mail. Her new address (E-111) is not processed yet.', next: 'Process E-111, then send the receipt', msg: 'E-111'},
    {id: 'G-3386', dn: 'Lee Morgan', fund: 'School of the Arts scholarships', amt: 1500, how: 'Check, lockbox', date: old, own: 'Coordinator B', why: 'The note asks for part of the gift to go to WERS. The split is not confirmed.', next: 'Confirm the split with the gift officer, then receipt', msg: ''}];
  const rq = () => {
    const tx = (X.TX || []).filter(g => g.amt > 0).map(g => Object.assign({fund: g.type === 'spons' ? 'Film festival sponsorship' : g.dn.includes('Bayview') ? 'Media lab endowment' : 'Emerson Fund', own: 'Coordinators'}, g));
    return RQX.concat(tx).map(g => { const due = wdAfter(g.date, 2); return Object.assign({}, g, {due, late: due < TODAY ? wb(due, TODAY) : 0}); });
  };

  /* ---------- the case store: checks, contacts, follow-ups, blocks, root cause ---------- */
  const CK = 'em-case-v1';
  const cases = () => LS.get(CK, {}), caseOf = id => Object.assign({chk: {}, contacts: [], fu: null, blocked: null, blocks: [], root: '', steps: {}}, cases()[id] || {});
  const saveCase = (id, c) => { const all = cases(); all[id] = c; LS.set(CK, all); };
  const ROOT = ['Missing information from the requester', 'Waiting on Finance', 'Waiting on the donor', 'System or feed problem', 'Unclear owner or procedure', 'Data entry error', 'Volume over capacity', 'No problem: routine request'];

  /* who the request is waiting on right now */
  function waitingOn(m) {
    const c = caseOf(m.id);
    if (c.blocked) return {k: 'blocked', who: c.blocked.who || '', since: c.blocked.at, t: 'Blocked'};
    const last = c.contacts.slice().reverse().find(x => x.wait || x.dir === 'in');
    if (last && last.dir === 'out' && last.wait) return {k: last.with, who: DEP[last.with], since: last.at, t: 'Waiting on ' + DEPS[last.with]};
    if (!O.isOpen(m)) return null;
    if (O.onHoldOf(m)) return {k: 'don', who: DEP.don, since: m.holdAt || m.sent, t: 'Waiting on the donor'};
    const ours = ['c', 'dir', 'as'], th = m.thread || [];
    if (ours.includes(m.from) && !ours.includes(m.to) && !th.some((t, i) => i > 0 && t.by === m.to)) return {k: m.to, who: DEP[m.to], since: (th[0] || {}).at || m.sent, t: 'Waiting on ' + DEPS[m.to]};
    return null;
  }

  /* the ten resolution steps: done ✓, under way •, not yet ○ */
  const STEPS = [['Identify the problem', 'The request is open with an owner'], ['Find the cause', 'Tick the checks below'], ['Name the missing evidence', 'Tick what you already hold'], ['Contact the right person', 'Draft email or log a call'], ['Wait for verification', 'A follow-up date keeps it moving'], ['Receive the confirmation', 'Log their reply'], ['Correct the record', 'Processed, with the procedure’s approval'], ['Check the correction', 'Second person or reconciliation'], ['Tell the requester', 'Resolution message'], ['Close and name the cause', 'Pick the root cause']];
  function stepState(m) {
    const c = caseOf(m.id), sv = O.svc(m), st = m.st, res = O.resolvedSt(st, m.onHold), ours = ['c', 'dir', 'as'];
    const out = c.contacts.some(x => x.dir === 'out') || (ours.includes(m.from) && !ours.includes(m.to)), inn = c.contacts.some(x => x.dir === 'in') || !!sv.first;
    const s = [true, Object.keys(c.chk).some(k => /^c/.test(k) && c.chk[k]) || !!c.steps[2], Object.keys(c.chk).some(k => /^e/.test(k) && c.chk[k]) || !!c.steps[3], out || inn, inn, inn,
      ['processed', 'confirmed', 'closed'].includes(st) || (res && !lifeKind(m)) || !!c.steps[7], ['confirmed', 'closed'].includes(st) || (res && !lifeKind(m)) || !!c.steps[8], res, res && !!c.root];
    if (res) for (let i = 0; i < 9; i++) s[i] = true;
    return s;
  }
  const lifeKind = m => ['addr', 'name', 'pref', 'rcpt', 'emp', 'doc', 'anon'].includes(m.kind);

  /* ---------- the panel inside every request ---------- */
  let LAST = null;
  function panel(m, viewer) {
    if (!m || viewer === 'don') return '';
    LAST = {id: m.id, viewer};
    const S = scnOf(m), c = caseOf(m.id), w = waitingOn(m), open = O.isOpen(m), full = FULL.includes(viewer) || viewer === 'sav';
    const done = stepState(m), nDone = done.filter(Boolean).length, nextI = done.findIndex(x => !x);
    const fu = c.fu ? `<span class="ec-pill ${c.fu.d <= TODAY ? 'due' : ''}">⏰ Follow up <b>${E(nice(c.fu.d))}</b>${c.fu.d <= TODAY ? ' · due' : ''}</span>` : '';
    const wl = w ? `<span class="ec-pill ${w.k === 'blocked' ? 'blk' : 'wait'}">${w.k === 'blocked' ? '⛔' : '⌛'} ${E(w.t)}${w.who && w.k === 'blocked' ? ' (' + E(w.who) + ')' : ''} · since ${E(O.stampT(w.since))} · <b>${E(O.durT(mins(w.since, O.simNow())))}</b></span>` : open ? '<span class="ec-pill ok">With us: the next step is ours</span>' : '';
    const acts = `<div class="ec-acts" role="group" aria-label="Actions for this request">
      <button type="button" class="ec-a" data-ec-act="draft">✉ Draft email</button><button type="button" class="ec-a" data-ec-act="log">☎ Log external contact</button><button type="button" class="ec-a" data-ec-act="fu">⏰ Schedule follow-up</button><button type="button" class="ec-a" data-ec-act="sop">📘 Open procedure</button>${open && full ? `<button type="button" class="ec-a ghost" data-ec-act="block">${c.blocked ? 'Unblock' : 'Mark blocked'}</button>` : ''}</div>`;
    const log = c.contacts.length ? `<details class="ec-log"><summary>Contact log · <b>${c.contacts.length}</b> logged</summary><ol>${c.contacts.map(x => `<li><time>${E(O.stampT(x.at))}</time> <b>${x.dir === 'out' ? 'To' : 'From'} ${E(DEP[x.with] || x.with)}</b> · ${E(x.ch)}${x.wait ? ' · <span class="ec-pill wait">now waiting</span>' : ''}<br>${E(x.sum)}</li>`).join('')}</ol></details>` : '';
    const steps = !full ? '' : `<details class="ec-steps" ${open ? 'open' : ''}><summary>Resolution steps · <b>${nDone} of 10</b> done${nextI >= 0 && open ? ` · next: <b>${E(STEPS[nextI][0])}</b>` : ''}</summary>
      <ol class="ec-st">${STEPS.map((st, i) => `<li class="${done[i] ? 'on' : i === nextI ? 'nx' : ''}"><span class="ec-n" aria-hidden="true">${done[i] ? '✓' : i + 1}</span><div><b>${E(st[0])}</b> <small>${E(st[1])}</small>
        ${i === 1 ? `<div class="ec-ck">${S.cause.map((t, k) => `<label><input type="checkbox" data-ec-chk="c${k}" ${c.chk['c' + k] ? 'checked' : ''}> ${E(t)}</label>`).join('')}<p class="ec-self"><b>You can resolve yourself:</b> ${E(S.self)}</p></div>` : ''}
        ${i === 2 ? `<div class="ec-ck">${S.ev.map((t, k) => `<label><input type="checkbox" data-ec-chk="e${k}" ${c.chk['e' + k] ? 'checked' : ''}> ${E(t)}</label>`).join('')}</div>` : ''}
        ${(i === 6 || i === 7) && !done[i] && open ? `<button type="button" class="linkbtn" data-ec-step="${i + 1}">Mark done</button>` : ''}
        ${i === 9 && O.resolvedSt(m.st, m.onHold) ? `<label class="ec-root">Root cause <select data-ec-root><option value="">Choose</option>${ROOT.map(r => `<option ${c.root === r ? 'selected' : ''}>${E(r)}</option>`).join('')}</select></label>` : ''}</div></li>`).join('')}</ol></details>`;
    return `<section class="ec" data-ec-id="${E(m.id)}" aria-label="Resolve this request"><div class="ec-h"><b>Resolve this request</b> <span class="eo-note">${E(S.t)} · procedure: ${E(S.sop)}</span></div>
      <div class="ec-status">${wl}${fu}</div>${acts}<div class="ec-work" id="ecWork" aria-live="polite"></div>${steps}${log}</section>`;
  }

  /* ---------- the draft: a template filled from the request ---------- */
  function ctxOf(m, tp) {
    const S = scnOf(m), viewer = (LAST || {}).viewer || 'c', due = m.due || '', need = m.need || 0;
    let respond = due ? wdBefore(due, need) : wdAfter(TODAY, tp.fu || 2); if (respond <= TODAY) respond = TODAY === nextWork(TODAY) ? TODAY : nextWork(TODAY);
    const fuD = wdAfter(TODAY, tp.fu || FU[tp.to] || 2), txt = (m.thread || []).map(t => t.t).join(' ');
    const amt = (txt.match(/\$[\d,]+(?:\.\d\d)?/) || [])[0], batch = (String(m.subj + ' ' + txt).match(/\bB-\d{4}-\d{2}\b/) || [])[0];
    const me = O.actLabel(); const who = viewer === 'c' ? (m.ow || 'Gifts & Data Coordinator') : me;
    const p = (H.DN || []).find(x => x.id === m.dn);
    return {case: m.id, subj: m.subj, today: nice(TODAY), respond: `${nice(respond)} at noon ET`, due: due ? nice(due) : '', sent: nice(m.sent), fu: nice(fuD), fuD,
      me: who, batch: batch || '', amount: S.k === 'deposit' && amt ? amt : '', sal: tp.to === 'don' && p ? (p.sal || '') : '', record: m.dn || '', period: 'December'};
  }
  const fillT = (s, ctx) => s.replace(/\{(\w+)(?::([^}]*))?\}/g, (x, k, lab) => ctx[k] ? ctx[k] : `[${lab || k}]`);
  function draftHTML(m, tid) {
    const S = scnOf(m), list = S.tpl.map(tplById).concat(TPL.filter(t => !S.tpl.includes(t.id))), tp = tplById(tid) || list[0], ctx = ctxOf(m, tp);
    const don = tp.ch === 're', subj = fillT(tp.subj, ctx), body = fillT(tp.body, ctx);
    return `<div class="ec-draft"><label class="ec-pick">Template <select data-ec-tpl>${['Suggested for this request'].concat([...new Set(TPL.map(t => t.g))]).map((g, gi) => `<optgroup label="${E(g)}">${(gi === 0 ? S.tpl.map(tplById) : TPL.filter(t => t.g === g && !S.tpl.includes(t.id))).map(t => `<option value="${t.id}" ${t.id === tp.id ? 'selected' : ''}>${E(t.t)}</option>`).join('')}</optgroup>`).join('')}</select></label>
      <p class="ec-when"><b>Use when:</b> ${E(tp.when)} · <b>To:</b> ${E(DEP[tp.to])} · <b>Sent by:</b> ${don ? 'Raiser’s Edge, by letter or email as the donor prefers. <b>This hub never emails donors.</b>' : tp.ch === 'ticket' ? 'the IT support queue' : 'your Emerson email, pointing back to the hub'}</p>
      <label>Subject <input type="text" class="ec-subj" value="${E(subj)}"></label>
      <label>Message <textarea class="ec-body" rows="12">${E(body)}</textarea></label>
      <div class="ec-pre"><b>Before you send</b><ul>${tp.pre.map(t => `<li>${E(t)}</li>`).join('')}</ul><p class="ec-chk" data-ec-check></p></div>
      <div class="ec-acts"><button type="button" class="eo-btn" data-ec-copy>Copy draft</button>${don ? '' : `<button type="button" class="eo-btn ghost" data-ec-mail="${E(tp.to)}">Open in email app</button>`}<button type="button" class="eo-btn ghost" data-ec-sent="${E(tp.id)}">Log as sent and set follow-up</button></div>
      <p class="eo-note"><b>After:</b> ${E(tp.after)}${tp.fu ? ` Follow-up date if no reply: <b>${E(ctx.fu)}</b>.` : ''}</p></div>`;
  }
  function checkDraft(root) {
    const b = root.querySelector('.ec-body'), sj = root.querySelector('.ec-subj'), out = root.querySelector('[data-ec-check]'); if (!b || !out) return true;
    const t = sj.value + '\n' + b.value, left = (t.match(/\[[^\]\n]{2,80}\]/g) || []), tid = (root.querySelector('[data-ec-tpl]') || {}).value, tp = tplById(tid) || {};
    const names = tp.ch === 're' ? [] : (H.DN || []).map(p => p.name.replace(/ ’\d\d$/, '')).filter(n => n && t.includes(n));
    const msgs = [];
    if (left.length) msgs.push(`⚠ <b>${left.length} field${left.length > 1 ? 's' : ''} still to fill:</b> ${left.slice(0, 4).map(E).join(', ')}${left.length > 4 ? '…' : ''}`);
    if (names.length) msgs.push(`⚠ <b>Donor name in an internal email</b> (${E(names[0])}): use the request number instead.`);
    if (SENSITIVE.test(t)) msgs.push('⛔ <b>Remove the card, bank or Social Security number.</b> It never goes in email or the hub.');
    out.innerHTML = msgs.length ? msgs.join('<br>') : '✓ Ready: no fields left to fill, no donor names, no sensitive numbers.';
    out.className = 'ec-chk ' + (SENSITIVE.test(t) ? 'bad' : msgs.length ? 'warn' : 'ok');
    return !SENSITIVE.test(t);
  }

  /* ---------- log, follow-up and block forms ---------- */
  function logHTML(m, preset) {
    const S = scnOf(m), d = preset || S.dep;
    return `<form class="ec-form" data-ec-logform><b>Log external contact</b> <span class="eo-note">calls, Teams, in-person talks and emails sent outside the hub. Saved with the time on the sample clock.</span>
      <div class="ec-row"><label>Direction <select name="dir"><option value="out">I contacted them</option><option value="in">They replied</option></select></label>
      <label>With <select name="with">${Object.entries(DEP).filter(([k]) => k !== 'c').map(([k, v]) => `<option value="${k}" ${k === d ? 'selected' : ''}>${E(v)}</option>`).join('')}</select></label>
      <label>Channel <select name="ch">${['Email', 'Phone call', 'Teams', 'In person', 'Letter or email from Raiser’s Edge', 'IT ticket'].map(x => `<option>${E(x)}</option>`).join('')}</select></label></div>
      <label>What was asked or answered <textarea name="sum" rows="2" required placeholder="e.g. Asked Finance for the deposit detail for B-1214-01"></textarea></label>
      <label class="ec-inl"><input type="checkbox" name="wait" checked> Now waiting on them (their time is counted apart from ours)</label>
      <label class="ec-inl"><input type="checkbox" name="fu" checked> Set a follow-up date by the procedure’s rule</label>
      <div class="ec-acts"><button type="submit" class="eo-btn">Save to the request</button></div><p class="ec-chk" data-ec-logmsg></p></form>`;
  }
  function fuHTML(m) {
    const S = scnOf(m), c = caseOf(m.id), w = waitingOn(m), k = w && w.k !== 'blocked' ? w.k : S.dep, def = c.fu ? c.fu.d : wdAfter(TODAY, FU[k] || 2);
    return `<form class="ec-form" data-ec-fuform><b>Schedule follow-up</b> <span class="eo-note">proposed rule: Finance 2 working days, the donor 5, IT 1. Weekends and holidays move to the next working day.</span>
      <div class="ec-row"><label>Follow up on <input type="date" name="d" value="${def}" min="${TODAY}"></label><label>With <select name="with">${Object.entries(DEP).map(([kk, v]) => `<option value="${kk}" ${kk === k ? 'selected' : ''}>${E(v)}</option>`).join('')}</select></label></div>
      <div class="ec-acts"><button type="submit" class="eo-btn">Save follow-up</button>${c.fu ? '<button type="button" class="eo-btn ghost" data-ec-fuclear>Clear follow-up</button>' : ''}</div><p class="ec-chk" data-ec-fumsg></p></form>`;
  }
  function blockHTML(m) {
    return `<form class="ec-form" data-ec-blockform><b>Mark blocked</b> <span class="eo-note">Blocked time is counted separately, so delays show where they come from.</span>
      <div class="ec-row"><label>Blocked by <select name="who">${Object.entries(DEP).map(([k, v]) => `<option value="${k}">${E(v)}</option>`).join('')}<option value="owner">Unclear owner</option></select></label></div>
      <label>Reason <input type="text" name="why" required placeholder="e.g. Nobody owns the fund decision"></label>
      <div class="ec-acts"><button type="submit" class="eo-btn">Mark blocked</button></div></form>`;
  }
  const refresh = () => { const cur = O.cur(); if (cur && cur.id && document.querySelector('#dlg[open] .ec')) O.reopen(); };
  function noteToThread(m, text) { const v = (LAST || {}).viewer || 'c'; O.reply(m.id, v === 'sav' ? 'dir' : v, text, null, true); }

  /* ---------- clicks and forms ---------- */
  document.addEventListener('click', e => {
    const t = e.target; if (!t.closest) return;
    const sec = t.closest('.ec'), m = sec ? O.get(sec.dataset.ecId) : null;
    const tv = t.closest('[data-ec-tplv]'); if (tv) { e.preventDefault(); return H.openDlg && H.openDlg(tplDlg(tv.dataset.ecTplv)); }
    const tc = t.closest('[data-ec-tcopy]'); if (tc) { const ta = document.querySelector('#dlg .ec-tbody'); if (ta) copyText(ta.value, tc); return; }
    const rqb = t.closest('[data-ec-req]'); if (rqb) { askAS(rqb.dataset.ecReq, rqb); return; }
    if (!m) return;
    const W = sec.querySelector('#ecWork');
    const a = t.closest('[data-ec-act]');
    if (a) { const k = a.dataset.ecAct, S = scnOf(m);
      sec.querySelectorAll('[data-ec-act]').forEach(b => b.setAttribute('aria-pressed', String(b === a)));
      if (k === 'draft') { W.innerHTML = draftHTML(m); checkDraft(W); }
      if (k === 'log') W.innerHTML = logHTML(m);
      if (k === 'fu') W.innerHTML = fuHTML(m);
      if (k === 'block') { const c = caseOf(m.id); if (c.blocked) { c.blocks.push({from: c.blocked.at, to: O.simNow(), who: c.blocked.who}); const was = c.blocked; c.blocked = null; saveCase(m.id, c); noteToThread(m, `▶ Unblocked after ${O.durT(mins(was.at, O.simNow()))}.`); return refresh(); } W.innerHTML = blockHTML(m); }
      if (k === 'sop') { const L = [S.sop].concat(SOPX.filter(x => x.n !== S.sop && x.tpl.some(tt => S.tpl.includes(tt))).slice(0, 2).map(x => x.n)), i = O.LIB.findIndex(y => y.n === S.sop);
        W.innerHTML = `<div class="ec-sop"><b>Procedures for this request</b><div class="ec-acts">${L.map(n => { const j = O.LIB.findIndex(y => y.n === n); return j >= 0 ? `<button type="button" class="eo-btn ${n === S.sop ? '' : 'ghost'}" data-ec-sopopen="${j}">📘 ${E(n)}</button>` : ''; }).join('')}</div>${i >= 0 && O.LIB[i].q8 ? `<dl class="ec-q8">${O.LIB[i].q8.slice(0, 4).map((v, k2) => `<div><dt>${E(['What should I check?', 'What can I resolve myself?', 'Who should I contact?', 'What should I ask them?'][k2])}</dt><dd>${E(v)}</dd></div>`).join('')}</dl><p class="eo-note">The full procedure answers all eight questions: evidence, when to follow up, when to escalate, and how to confirm it is resolved.</p>` : ''}</div>`; }
      return; }
    const so = t.closest('[data-ec-sopopen]'); if (so) { const x = O.LIB[+so.dataset.ecSopopen]; if (x && H.openDlg) H.openDlg(`<div class="eo-wrap">${O.sopHTML(x)}</div>`); return; }
    if (t.closest('[data-ec-copy]')) { const b = W.querySelector('.ec-body'), sj = W.querySelector('.ec-subj'); if (!checkDraft(W)) return; copyText('Subject: ' + sj.value + '\n\n' + b.value, t.closest('[data-ec-copy]')); return; }
    const ml = t.closest('[data-ec-mail]'); if (ml) { if (!checkDraft(W)) return; const b = W.querySelector('.ec-body'), sj = W.querySelector('.ec-subj'); location.href = O.mailto({to: O.ADDR[ml.dataset.ecMail] || '', subj: sj.value, body: b.value}); return; }
    const sn = t.closest('[data-ec-sent]'); if (sn) { if (!checkDraft(W)) return; const tp = tplById(sn.dataset.ecSent), c = caseOf(m.id), at = O.simNow();
      c.contacts.push({at, dir: 'out', with: tp.to, ch: tp.ch === 're' ? 'Letter or email from Raiser’s Edge' : tp.ch === 'ticket' ? 'IT ticket' : 'Email', sum: `Sent “${tp.t}”: ${W.querySelector('.ec-subj').value}`, wait: tp.fu > 0, tpl: tp.id});
      if (tp.fu) c.fu = {d: wdAfter(TODAY, tp.fu), with: tp.to}; saveCase(m.id, c);
      noteToThread(m, `☎ Contact logged: ${tp.t} sent to ${DEP[tp.to]}.${tp.fu ? ` Follow-up set for ${nice(c.fu.d)}.` : ''}`); return refresh(); }
    const sp = t.closest('[data-ec-step]'); if (sp) { const c = caseOf(m.id); c.steps[+sp.dataset.ecStep] = true; saveCase(m.id, c); return refresh(); }
    if (t.closest('[data-ec-fuclear]')) { const c = caseOf(m.id); c.fu = null; saveCase(m.id, c); return refresh(); }
  });
  document.addEventListener('change', e => {
    const t = e.target, sec = t.closest && t.closest('.ec'); if (!sec) return; const m = O.get(sec.dataset.ecId); if (!m) return;
    if (t.matches('[data-ec-tpl]')) { const W = sec.querySelector('#ecWork'); W.innerHTML = draftHTML(m, t.value); checkDraft(W); return; }
    if (t.matches('[data-ec-chk]')) { const c = caseOf(m.id); c.chk[t.dataset.ecChk] = t.checked; saveCase(m.id, c); const s = sec.querySelector('.ec-steps summary'); if (s) { const d = stepState(m).filter(Boolean).length; s.querySelector('b').textContent = d + ' of 10'; } return; }
    if (t.matches('[data-ec-root]')) { const c = caseOf(m.id); c.root = t.value; saveCase(m.id, c); return refresh(); }
  });
  document.addEventListener('input', e => { const t = e.target; if (t.matches && t.matches('.ec-body,.ec-subj')) checkDraft(t.closest('.ec-draft')); });
  document.addEventListener('submit', e => {
    const f = e.target, sec = f.closest && f.closest('.ec'); if (!sec || !f.matches('[data-ec-logform],[data-ec-fuform],[data-ec-blockform]')) return; e.preventDefault();
    const m = O.get(sec.dataset.ecId); if (!m) return; const c = caseOf(m.id), fd = new FormData(f);
    if (f.matches('[data-ec-logform]')) { const sum = String(fd.get('sum') || '').trim(), msg = f.querySelector('[data-ec-logmsg]');
      if (!sum) { msg.textContent = 'Add what was asked or answered.'; return; }
      if (SENSITIVE.test(sum)) { msg.innerHTML = '⛔ <b>Remove the card, bank or Social Security number.</b> It never goes in the hub.'; msg.className = 'ec-chk bad'; return; }
      const dir = fd.get('dir'), wth = fd.get('with'), x = {at: O.simNow(), dir, with: wth, ch: fd.get('ch'), sum, wait: dir === 'out' && !!fd.get('wait')};
      c.contacts.push(x); if (dir === 'out' && fd.get('fu')) c.fu = {d: wdAfter(TODAY, FU[wth] || 2), with: wth}; if (dir === 'in' && c.fu && c.fu.with === wth) c.fu = null; saveCase(m.id, c);
      noteToThread(m, `☎ ${dir === 'out' ? 'Contacted' : 'Reply from'} ${DEP[wth]} by ${String(x.ch).toLowerCase()}: ${sum}${c.fu && dir === 'out' ? ` · follow-up ${nice(c.fu.d)}` : ''}`); return refresh(); }
    if (f.matches('[data-ec-fuform]')) { let d = String(fd.get('d') || ''); const msg = f.querySelector('[data-ec-fumsg]'); if (!/^\d{4}-\d\d-\d\d$/.test(d)) { msg.textContent = 'Choose a date.'; return; }
      if (d < TODAY) d = TODAY; const moved = !isWork(d); d = nextWork(d); c.fu = {d, with: fd.get('with')}; saveCase(m.id, c);
      noteToThread(m, `⏰ Follow-up with ${DEP[c.fu.with]} set for ${nice(d)}${moved ? ' (moved to the next working day)' : ''}.`); return refresh(); }
    if (f.matches('[data-ec-blockform]')) { const why = String(fd.get('why') || '').trim(); if (!why) return; c.blocked = {at: O.simNow(), who: fd.get('who') === 'owner' ? 'unclear owner' : DEPS[fd.get('who')], why}; saveCase(m.id, c);
      noteToThread(m, `⛔ Blocked: ${why}. Waiting on ${c.blocked.who}.`); return refresh(); }
  });
  function copyText(s, btn) {
    const done = ok => { const n = btn.nextElementSibling && btn.nextElementSibling.classList.contains('ec-copied') ? btn.nextElementSibling : btn.insertAdjacentElement('afterend', Object.assign(document.createElement('span'), {className: 'ec-copied', role: 'status'})); n.textContent = ok ? '✓ Copied' : 'Select the text and copy it (Ctrl+C or Command+C)'; };
    try { navigator.clipboard.writeText(s).then(() => done(true), () => done(false)); } catch (x) { done(false); }
  }

  /* ---------- the template library (Staff view → Procedures library) and its popups ---------- */
  function tplDlg(id) {
    const tp = tplById(id); if (!tp) return '';
    const sop = SOPX.filter(x => x.tpl.includes(id)).map(x => x.n);
    return `<div class="eo-wrap"><p class="eyebrow">Message template · ${E(tp.g)} · proposed for this work sample</p><h3 id="dlg-title">${E(tp.t)}</h3>
      <div class="sp-top"><div><small>Use when</small><b>${E(tp.when)}</b></div><div><small>To</small><b>${E(DEP[tp.to])}</b></div><div><small>Sent from</small><b>${tp.ch === 're' ? 'Raiser’s Edge, by the donor’s preference' : tp.ch === 'ticket' ? 'The IT support queue' : 'Emerson email, pointing to the hub'}</b></div></div>
      <label>Subject <input type="text" class="ec-subj" value="${E(tp.subj.replace(/\{(\w+)(?::([^}]*))?\}/g, (x, k, l) => `[${l || k}]`))}"></label>
      <label>Message <textarea class="ec-tbody" rows="13">${E(tp.body.replace(/\{(\w+)(?::([^}]*))?\}/g, (x, k, l) => `[${l || ({case: 'request number', respond: 'reply-by date', fu: 'update date', me: 'your name and role', due: 'due date', sent: 'date first sent', subj: 'request subject', today: 'today'})[k] || k}]`))}</textarea></label>
      <div class="ec-pre"><b>Before you send</b><ul>${tp.pre.map(t => `<li>${E(t)}</li>`).join('')}</ul></div>
      <p class="eo-note"><b>After:</b> ${E(tp.after)}${tp.fu ? ` Proposed follow-up if no reply: <b>${tp.fu} working day${tp.fu > 1 ? 's' : ''}</b>.` : ''}${sop.length ? ` <b>Used in:</b> ${sop.map(E).join(', ')}.` : ''}</p>
      <p class="eo-note">Opened from a request, the template fills itself: request number, dates, amounts and your role. ${tp.ch === 're' ? '<b>This hub never emails donors:</b> the text is copied into Raiser’s Edge.' : 'Internal emails carry no donor names or gift details.'}</p>
      <div class="eo-acts"><button type="button" class="eo-btn" data-ec-tcopy>Copy template</button></div></div>`;
  }
  function renderTplLib() {
    const el = document.getElementById('st-tpl'); if (!el) return;
    const G = [...new Set(TPL.map(t => t.g))];
    el.innerHTML = `<h3 class="ec-lt">Message templates</h3><p class="sub">${TPL.length} templates for donors, Finance, IT, campus partners and the team. Each request’s <b>✉ Draft email</b> fills them in. Select one to read or copy it.</p>
      <div class="ec-tl">${G.map(g => `<div><h4 class="h4">${E(g)}</h4>${TPL.filter(t => t.g === g).map(t => `<button type="button" class="ec-tb" data-ec-tplv="${t.id}"><b>${E(t.t)}</b><small>${E(t.when)}</small></button>`).join('')}</div>`).join('')}</div>
      <h4 class="h4">Exception procedures</h4><p class="sub">Twelve procedures for requests that get stuck, each answering the same eight questions. <b>P1</b> first.</p>
      <div class="eo-q">${SOPX.map(x => `<button type="button" data-ec-sopopen="${O.LIB.findIndex(y => y.n === x.n)}"><b>${E(x.n)}</b><br><span class="eo-note">${x.pri} · ${E(x.own)}</span></button>`).join('')}</div>`;
  }
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('#st-tpl [data-ec-sopopen]'); if (b) { const x = O.LIB[+b.dataset.ecSopopen]; if (x && H.openDlg) H.openDlg(`<div class="eo-wrap">${O.sopHTML(x)}</div>`); } });

  /* ---------- Staff view → My day: follow-ups, blocked and waiting ---------- */
  function stuckList(viewer) {
    const v = viewer || A();
    return O.all().filter(m => O.isOpen(m) && O.sees(m, v)).map(m => { const c = caseOf(m.id), w = waitingOn(m), r = O.risk(m); return {m, c, w, r, fuDue: c.fu && c.fu.d <= TODAY, waitMin: w ? mins(w.since, O.simNow()) : 0}; })
      .filter(x => x.c.blocked || x.fuDue || ['late', 'delay'].includes(x.r.k) || (x.w && x.waitMin > 2 * 1440))
      .sort((a, b) => (b.c.blocked ? 1 : 0) - (a.c.blocked ? 1 : 0) || (b.fuDue ? 1 : 0) - (a.fuDue ? 1 : 0) || b.waitMin - a.waitMin);
  }
  function contactFor(x) { const S = scnOf(x.m), k = x.c.blocked ? null : x.w && x.w.k !== 'blocked' ? x.w.k : S.dep; return k ? DEP[k] : (x.c.blocked.who || 'the Director'); }
  function renderDay() {
    const el = document.getElementById('st-day'); if (!el || el.querySelector('#ec-day')) return;
    const L = stuckList();
    const box = document.createElement('div'); box.id = 'ec-day'; box.className = 'ec-day';
    box.innerHTML = `<h4 class="h4">Stuck, waiting or due for a follow-up <span class="eo-note">${L.length ? `<b>${L.length}</b> request${L.length > 1 ? 's' : ''}` : 'none'}</span></h4>${L.length ? `<ul>${L.slice(0, 6).map(x => `<li><button type="button" class="linkbtn" data-eo-open="${E(x.m.id)}">${E(x.m.id)} ${E(x.m.subj)}</button> · ${x.c.blocked ? '<b>blocked</b>' : x.fuDue ? `<b>follow-up due ${E(nice(x.c.fu.d))}</b>` : x.w ? `${E(x.w.t)} for <b>${E(O.durT(x.waitMin))}</b>` : E(x.r.t)} · contact <b>${E(contactFor(x))}</b></li>`).join('')}</ul>` : '<p class="eo-note">Nothing is stuck. Follow-ups you set on a request appear here on their date.</p>'}`;
    el.insertBefore(box, el.firstChild);
  }

  /* ---------- Team helper: the answers the smoke test found missing ---------- */
  const card = X.card, btn = X.btn, chip = (k, t) => `<span class="ep-c ep-${k}">${E(t)}</span>`;
  const lix = n => O.LIB.findIndex(y => y.n === n);
  const sopBtn = n => lix(n) >= 0 ? btn('Procedure: ' + n, `data-eo-lib="${lix(n)}"`) : '';
  const tplBtn = id => btn('Template: ' + tplById(id).t, `data-ec-tplv="${id}"`);
  const lockedNote = why => `🔒 <b>Detail not shown to ${E(O.actLabel())}.</b> ${why}`;
  let TOPIC = '';
  function caseAnswer(q) {
    TOPIC = ''; const s = String(q || '').toLowerCase().replace(/[’']/g, ''); if (!s.trim() || /\be-?\d{3}\b/.test(s)) return '';
    const a = A(), full = FULLR();
    /* stuck requests and who to contact */
    if (/stuck|blocked|who (do|should) i contact|waiting on|follow.?ups? (due|today)/.test(s) && !/how do i (mark|unblock)/.test(s)) { TOPIC = 'Stuck requests';
      const L = stuckList(a), sc = O.all().filter(m => O.isOpen(m) && O.sees(m, a)).length;
      return card({t: 'What is stuck, and who to contact', ans: L.length ? `<table class="eo-tbl"><thead><tr><th>Request</th><th>Why it is stuck</th><th>Contact</th></tr></thead><tbody>${L.map(x => `<tr><td><button type="button" class="linkbtn" data-eo-open="${E(x.m.id)}">${E(x.m.id)}</button> ${E(x.m.subj)}</td><td>${x.c.blocked ? `Blocked: ${E(x.c.blocked.why)}` : x.fuDue ? `Follow-up due ${E(nice(x.c.fu.d))}` : x.w && x.waitMin > 2 * 1440 ? `${E(x.w.t)} for ${E(O.durT(x.waitMin))}` : `${chip(x.r.k, x.r.t)} due ${E(nice(x.m.due))}`}</td><td><b>${E(contactFor(x))}</b></td></tr>`).join('')}</tbody></table>` : `Nothing is stuck among the <b>${sc}</b> open requests you can see.`,
        steps: ['Open the request and choose <b>✉ Draft email</b>: the right template is suggested and filled in.', 'Send it, then <b>Log as sent</b>: the follow-up date is set by the procedure’s rule.', 'If nobody owns the next step, <b>Mark blocked</b> and use “Request blocked” to the Director.'].map(h => ({h})),
        next: L.length ? `Open ${L[0].m.id}` : 'Nothing to do', own: full ? 'The request’s owner' : 'You, for your own requests', when: 'Today', done: 'Each stuck request has a contact logged and a follow-up date', src: 'Messages, the contact log and follow-up dates',
        acts: [sopBtn('Blocked request and external handoff'), tplBtn('int-blocked'), tplBtn('int-followup')]}); }
    /* contact Finance to verify a deposit */
    if (/(contact|call|email|reach|ask|verify with|check with).{0,30}finance|finance.{0,30}(verif|confirm|offline)|deposit (variance|discrepanc)|verify .{0,20}deposit/.test(s)) { TOPIC = 'Finance verification';
      const m = O.get('E-101'), see = m && O.sees(m, a);
      if (full) return card({t: 'Verify a deposit variance with Finance', ans: `${see ? `Open request <button type="button" class="linkbtn" data-eo-open="E-101">E-101</button>: lockbox batch <b>B-1214-01</b> is <b>$350 over</b> the bank deposit. ` : ''}Contact Finance before it becomes urgent: <b>drafting is always available</b>, and escalation is a separate step.`,
        steps: ['Compute the difference (Advancement minus Finance) and check for a double scan, a split deposit and a returned check.', 'In the request, choose <b>✉ Draft email → Deposit or lockbox variance</b>. It fills in the batch, amount and reply-by date.', 'Send it from your Emerson email, or call. Then <b>☎ Log external contact</b> so Finance’s waiting time is counted apart from ours.', 'Follow up after <b>2 working days</b> if there is no reply.', 'When Finance confirms, fix the cause, re-total and post. Never post a balancing entry.'].map(h => ({h})),
        next: see ? 'Open E-101 and draft the email' : 'Open the request and draft the email', own: 'Gifts & Data Coordinators, with Finance', when: 'Contact the same day; resolve within 2 business days (proposed)', done: 'Batch and deposit agree to the cent, Finance confirms', src: 'Procedure: Finance deposit discrepancy',
        acts: [see ? btn('Open E-101', 'data-eo-open="E-101"') : '', tplBtn('fin-deposit'), sopBtn('Finance deposit discrepancy')].filter(Boolean)});
      if (a.k === 'fin') return card({t: 'A deposit Advancement Services needs verified', ans: `Advancement Services needs the <b>deposit detail (bank line and date)</b> for lockbox batch <b>B-1214-01</b>, which is <b>$350 over</b> the deposit.${see ? ' Reply in <button type="button" class="linkbtn" data-eo-open="E-101">E-101</button>.' : ''}`, next: 'Reply in the hub with the bank line and date', own: 'Finance', when: 'Within 2 business days (proposed)', done: 'The batch posts at the deposit amount', src: 'Procedure: Finance deposit discrepancy', acts: [see ? btn('Open E-101', 'data-eo-open="E-101"') : '', sopBtn('Finance deposit discrepancy')].filter(Boolean)});
      return card({t: 'Getting a deposit or gift verified by Finance', ans: `${lockedNote('Deposit and bank detail stay between Advancement Services and Finance.')} You do not need to contact Finance yourself: <b>Advancement Services asks Finance for you</b> and tells you the result.`,
        steps: ['Send Advancement Services the gift or deposit you are asking about: date, amount, payer or fund. No donor bank or card details.', 'Advancement Services checks the batch, then asks Finance for the deposit detail.', 'You get an update by the reply-by date, in Messages.'].map(h => ({h})),
        next: 'Send the request below', own: 'Advancement Services, with Finance', when: 'An update within 2 business days (proposed)', done: 'You have the answer in Messages', src: 'Procedure: Finance deposit discrepancy',
        acts: [btn('Ask Advancement Services to verify with Finance', 'data-ec-req="fin"')]}); }
    /* contact a donor to verify missing gift information */
    if (/(contact|reach|email|call|ask|verify).{0,25}donor|donor.{0,30}(verif|confirm|missing)|missing (gift )?(info|information|detail)/.test(s)) { TOPIC = 'Donor verification';
      const x = SOPX[0];
      return card({t: 'Contact a donor to verify missing gift information', ans: `${full || a.k === 'go' ? '' : lockedNote('Donor contact is Advancement Services’ and the gift officer’s. Send the question to Advancement Services. ')}Ask for <b>the one missing detail</b>, from <b>Raiser’s Edge</b>, by letter or email as the donor prefers. <b>This hub never emails donors.</b>`,
        steps: x.steps, next: x.steps[0], own: x.own, when: x.time + ' (proposed)', done: x.chk, src: 'Procedure: Donor identity and gift verification',
        note: `<b>Never ask for</b> card, bank or Social Security numbers by email. <b>Escalate:</b> ${E(x.esc)}.`,
        acts: [sopBtn(x.n), tplBtn('don-verify'), tplBtn('don-ack')].concat(full ? [] : [btn('Ask Advancement Services', 'data-ec-req="don"')])}); }
    /* overdue receipts */
    if (/receipt/.test(s) && /overdue|late|past due|behind|missed/.test(s)) { TOPIC = 'Overdue receipts';
      const L = rq(), late = L.filter(g => g.late), soon = L.filter(g => !g.late && g.due <= wdAfter(TODAY, 1));
      if (full || a.k === 'fin') return card({t: 'Receipts past the 2-business-day rule', ans: `Of the <b>28</b> posted gifts waiting for a receipt, <b>${late.length}</b> are past 2 business days${a.k === 'fin' ? '' : ':'}${a.k === 'fin' ? '. Donor detail stays with Advancement Services.' : `<table class="eo-tbl"><thead><tr><th>Gift</th><th>Posted</th><th>Receipt due</th><th>Late by</th><th>What is holding it</th><th>Owner · next</th></tr></thead><tbody>${late.map(g => `<tr><td><b>${E(g.id)}</b> ${E(g.dn)}<br><small>$${g.amt.toLocaleString()} · ${E(g.fund)}</small></td><td>${E(nice(g.date))}</td><td>${E(nice(g.due))}</td><td><b>${g.late} working day${g.late > 1 ? 's' : ''}</b></td><td>${E(g.why)}</td><td>${E(g.own)} · ${E(g.next)}${g.msg ? ` <button type="button" class="linkbtn" data-eo-open="${E(g.msg)}">${E(g.msg)}</button>` : ''}</td></tr>`).join('')}</tbody></table><p class="eo-note">Due next: <b>${soon.length}</b> gifts from the last nightly runs, receipts due <b>${E(nice(wdAfter(TODAY, 1)))}</b> or sooner. The rest are on time.</p>`}`,
        next: late.length ? `Clear ${late[0].id}: ${late[0].next}` : 'Nothing overdue', own: 'Gifts & Data Coordinators', when: 'Today', done: 'No receipt past 2 business days', src: 'The receipt queue (synthetic) and the 2-business-day rule (proposed)',
        acts: [sopBtn('Incorrect receipt or acknowledgment'), btn('Open Staff view: My day', 'data-go="staff" data-sub="0"')]});
      const who = a.who || '', mine = L.filter(g => a.k === 'sp' ? g.fund.includes(who) : false);
      const vis = (H.DN || []).filter(p => O.canSee(p) !== 'none'), rows = [];
      vis.forEach(p => (p.gifts || []).forEach(g => { if (a.k === 'sp' && !String(g[3] || '').includes(who)) return; const gm = String(g[0]).match(/^(\d+)\/(\d+)\/(\d+)$/), rm = String(g[5]).match(/(\d+)\/(\d+)/); if (!gm || !rm) return;
        const y = 2000 + +gm[3], gd = `${y}-${gm[1].padStart(2, '0')}-${gm[2].padStart(2, '0')}`, ry = +rm[1] < +gm[1] ? y + 1 : y, rd = `${ry}-${rm[1].padStart(2, '0')}-${rm[2].padStart(2, '0')}`; rows.push({p, g, gd, rd, n: wb(gd, rd)}); }));
      rows.sort((x, y) => y.gd.localeCompare(x.gd));
      return card({t: `Receipts for ${a.k === 'sp' ? 'gifts to ' + who : 'your donors'}: on time or late`, ans: `${mine.filter(g => g.late).length ? `<b>${mine.filter(g => g.late).length}</b> receipt past 2 business days:<br>${mine.filter(g => g.late).map(g => `<b>${E(g.id)}</b> ${E(g.dn)} · $${g.amt.toLocaleString()} posted ${E(nice(g.date))} · receipt due ${E(nice(g.due))} · <b>${g.late} working day${g.late > 1 ? 's' : ''} late</b> · ${E(g.why)}`).join('<br>')}<br><br>` : '<b>No receipt is overdue</b> for gifts you can see. '}${rows.length ? `How long receipts took, by gift:<table class="eo-tbl"><thead><tr><th>Donor</th><th>Gift</th><th>Receipt sent</th><th>Business days</th></tr></thead><tbody>${rows.slice(0, 8).map(r => `<tr><td>${E(r.p.name)}</td><td>${E(r.g[1])} · ${E(nice(r.gd))}</td><td>${E(nice(r.rd))}</td><td>${r.n <= 2 ? chip('ok', r.n + ' · on time') : chip('late', r.n + ' · late')}</td></tr>`).join('')}</tbody></table>` : ''}`,
        next: mine.some(g => g.late) ? 'Advancement Services is clearing it; nothing needed from you' : 'Nothing to do', own: 'Advancement Services sends receipts', when: 'Within 2 business days of the gift (proposed)', done: 'Every gift has a receipt on time', src: 'Gifts in your assignment, and the receipt queue (synthetic)'}); }
    /* LYBUNT priorities for roles without the whole donor file */
    if (/lybunt|sybunt/.test(s) && !/how do i|build|report|procedure|prepare/.test(s) && (a.k === 'sp' || a.k === 'fin')) { TOPIC = 'LYBUNT/SYBUNT (scoped)';
      if (a.k === 'fin') return card({t: 'LYBUNT and SYBUNT', ans: lockedNote('Donor lists for appeals are Annual Giving’s and the gift officers’. Finance sees the giving totals in the reports.'), next: 'Ask Annual Giving for the counts you need', src: 'Access by role'});
      const who = a.who, vis = (H.DN || []).filter(p => O.canSee(p) === 'unit'), fy = d => { const mm = String(d).match(/^(\d+)\/(\d+)\/(\d+)$/); if (!mm) return 0; const y = 2000 + +mm[3]; return +mm[1] >= 7 ? y + 1 : y; };
      const st = vis.map(p => { const G = (p.gifts || []).filter(g => String(g[3] || '').includes(who)), ys = G.map(g => fy(g[0])); return {p, f26: ys.includes(2026), f27: ys.includes(2027), last: Math.max(0, ...ys)}; });
      const ly = st.filter(x => x.f26 && !x.f27), sy = st.filter(x => !x.f26 && !x.f27 && x.last && x.last < 2026);
      return card({t: `LYBUNT and SYBUNT for ${who}`, ans: `${lockedNote('The college-wide counts and the named lists are Annual Giving’s.')}<br><b>Counts only</b> for your funds: <b>${ly.length}</b> LYBUNT (gave to ${E(who)} in FY26, not yet in FY27) and <b>${sy.length}</b> SYBUNT, of the <b>${st.length}</b> donors to your funds in this sample. Names come through an approved list request, with suppressions applied.`,
        steps: ['For a full list of your school’s lapsed donors, send a list request: purpose, audience, fields.', 'Advancement Services removes anonymous, deceased and do-not-contact records.', 'Annual Giving and the gift officer decide who is asked, and how.'].map(h => ({h})),
        next: 'Send a list request for your school', own: 'Annual Giving and the gift officers; Advancement Services builds the list', when: 'Before the next appeal', done: 'You have an approved list through the shared folder', src: 'Gifts to your funds in this sample',
        acts: [btn('Request a school list', 'data-ec-req="list"'), sopBtn('Donor data export and distribution approval')]}); }
    /* how data moves between Raiser's Edge, Excel and this hub */
    if (/\bsql\b|sky api|power bi|odbc|export .{0,20}raisers edge|raisers edge .{0,30}(export|excel|sql)|excel .{0,30}(connect|update|upload|import)|(update|import|upload) .{0,30}excel/.test(s)) { TOPIC = 'Data feeds';
      return card({t: 'Raiser’s Edge, Excel and this hub', ans: 'Hosted Raiser’s Edge NXT does <b>not</b> give direct SQL access to its database. Data leaves through <b>Query and Export</b> (CSV or Excel) or the <b>SKY API</b>, which Power BI and partner tools use. This hub reads <b>Excel or CSV files in your browser</b>: nothing is uploaded, and this public sample holds synthetic data only.',
        steps: ['Build a query in Raiser’s Edge (gifts, pledges, records) and export it to Excel or CSV.', 'In this hub, open Records and access → Admin changes → <b>From a file</b>, and load the file. The guard checks every row.', 'The Director approves; each change is logged with its reason and can be undone.', 'For a live feed, the SKY API or a Power BI connector replaces the manual export. That needs Emerson IT’s approval and a private, signed-in host, never a public page.'].map(h => ({h})),
        next: 'Download the Excel template and try a file', own: 'Advancement Services, with Emerson IT for any live connection', when: 'Manual files now; a live feed after IT review', done: 'Each change is logged, approved and reversible', src: 'Blackbaud community and product notes (checked Dec 17, 2026); confirm with Emerson’s Raiser’s Edge administrator',
        acts: [btn('Open file-based changes', 'data-go="quality" data-sub="4"')]}); }
    /* which template */
    if (/template|what should i (write|say)|draft (an |a )?(email|message|letter)|email to (finance|the donor|it)/.test(s)) { TOPIC = 'Templates';
      const pick = /finance|deposit|gl|fund/.test(s) ? ['fin-deposit', 'fin-gl', 'fin-close'] : /donor|receipt|address|name/.test(s) ? ['don-verify', 'don-contact', 'don-rcpt', 'don-ack'] : /it\b|feed|missing|import|system/.test(s) ? ['it-feed'] : /late|follow/.test(s) ? ['int-followup', 'int-escalate'] : ['int-blocked', 'int-followup', 'camp-update', 'int-close'];
      return card({t: 'Which message template to use', ans: `${pick.map(id => { const t = tplById(id); return `<b>${E(t.t)}</b>: ${E(t.when)}`; }).join('<br>')}`, steps: ['Open the request, then <b>✉ Draft email</b>: the template fills in the request number, dates and amounts.', 'Fill the fields left in [brackets]; the check flags donor names and sensitive numbers.', 'Send it, then <b>Log as sent</b>: the follow-up date is set for you.'].map(h => ({h})),
        next: 'Open the request and draft', own: 'The request’s owner', when: 'As soon as you need an answer, not only when it is late', done: 'The contact is logged with a follow-up date', src: 'Message templates (Staff view → Procedures library)', acts: pick.map(tplBtn)}); }
    return '';
  }
  const baseHelper = X.helperAnswer, baseLog = X.hxLog;
  X.helperAnswer = q => caseAnswer(q) || baseHelper(q);
  X.hxLog = (q, html, topic) => baseLog(q, html, topic || TOPIC || undefined);

  /* a partner or gift officer asks Advancement Services to handle it */
  function askAS(kind, b) {
    const a = A(), from = ['go', 'fin', 'sp'].includes(a.k) ? a.k : 'c';
    const T = {fin: ['Please verify a deposit or gift with Finance', 'Could Advancement Services verify this with Finance? Gift or deposit: [date, amount, payer or fund]. No donor bank or card details.'], don: ['Please confirm a detail with a donor', 'Could Advancement Services confirm this with the donor? Gift or record: [date, amount, fund]. The missing detail: [what is missing].'], list: ['List request: lapsed donors to our funds', 'Please prepare a list of LYBUNT and SYBUNT donors to our funds. Purpose: [purpose]. Audience: [who will see it]. Fields: [fields]. Needed by: [date].']}[kind];
    if (!T) return;
    const msg = O.add(Object.assign({from, to: 'c', kind: 'ask', subj: T[0], due: wdAfter(TODAY, 3), need: 1, body: T[1]}, from === 'sp' ? {sch: a.who} : from === 'go' ? {fr: a.who} : {}));
    b.outerHTML = `<span class="eo-note">✓ Sent to Advancement Services as <button type="button" class="linkbtn" data-eo-open="${E(msg.id)}">${E(msg.id)}</button>. Fill in the bracketed details there.</span>`;
  }

  /* ---------- turnaround: where the time goes (team level only) ---------- */
  function depModel(h, i) {
    let a = (i + 1) * 2654435761 >>> 0; const R = () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    const P = {recon: [['fin', .85]], gift: [['don', .25], ['fin', .1]], rec: [['don', .35]], lists: [['sp', .3]], rep: [['sp', .15]], plg: [['don', .3], ['fin', .2]]}[h.cat] || [];
    let dep = null, u = R(), acc = 0; for (const [k, p] of P) { acc += p; if (u < acc) { dep = k; break; } }
    const span = h.res != null && h.fr != null ? Math.max(0, h.res - h.fr) : 0, wait = dep ? Math.round(span * (.3 + R() * .35)) : 0;
    const blk = R() < .07 ? Math.round(span * (.1 + R() * .15)) : 0, hand = R() < .55 ? 0 : R() < .67 ? 1 : 2, reo = R() < .04;
    return {dep, wait, blk, act: h.res != null ? Math.max(0, h.res - wait - blk) : null, fcr: !dep && hand === 0, reo};
  }
  function kpiHTML(D) {
    const C = (D && D.C) || [], all = O.HIST(), med = O.med, pctl = O.pctl, idx = new Map(all.map((h, i) => [h, i]));
    const M = C.map(h => Object.assign({h}, depModel(h, idx.get(h) || 0)));
    const fin = M.filter(x => x.dep === 'fin'), don = M.filter(x => x.dep === 'don'), blk = M.filter(x => x.blk);
    const pct = r => r == null || isNaN(r) ? '—' : (Math.round(r * 1000) / 10).toFixed(1).replace(/\.0$/, '') + '%';
    const live = O.all().filter(m => O.sees(m, A())).map(m => ({m, w: waitingOn(m), c: caseOf(m.id)}));
    const now = O.simNow(), lw = k => live.filter(x => x.w && x.w.k === k), longest = L => L.length ? O.durT(Math.max(...L.map(x => mins(x.w.since, now)))) : '';
    const contacts = live.reduce((n, x) => n + x.c.contacts.length, 0), fuDue = live.filter(x => x.c.fu && x.c.fu.d <= TODAY && O.isOpen(x.m)).length;
    const row = (k, base, cur, why) => `<tr><td><b>${k}</b></td><td>${base}</td><td>${cur}</td><td>${why}</td></tr>`;
    const lf = lw('fin'), ld = lw('don'), lb = lw('blocked');
    return `<section class="eo-per"><h4 class="h4">Where the time goes <span class="eo-pl">team level only · baseline split is a synthetic planning model until offline contacts are logged here · current column is live</span></h4>
      <div class="scroll"><table class="eo-tbl ec-kpi"><thead><tr><th>Measure</th><th>Baseline · ${C.length} closed requests</th><th>Current requests</th><th>What it tells us</th></tr></thead><tbody>
      ${row('Time to first response', `median <b>${O.durT(med(C.map(h => h.fr)))}</b>`, `${live.filter(x => O.isOpen(x.m) && O.svc(x.m).st === 'waiting').length} awaiting one`, 'Responsiveness to the requester')}
      ${row('Active processing time', `median <b>${O.durT(med(M.map(x => x.act)))}</b>`, '—', 'Our own working time, with waiting removed')}
      ${row('Finance waiting time', `median <b>${O.durT(med(fin.map(x => x.wait)))}</b> · ${fin.length} requests`, lf.length ? `<b>${lf.length}</b> waiting now · longest ${longest(lf)}` : 'none waiting', 'Dependency on financial verification')}
      ${row('Donor waiting time', `median <b>${O.durT(med(don.map(x => x.wait)))}</b> · ${don.length} requests`, ld.length ? `<b>${ld.length}</b> waiting now · longest ${longest(ld)}` : 'none waiting', 'Dependency on donor confirmation')}
      ${row('Blocked time', `median <b>${O.durT(med(blk.map(x => x.blk)))}</b> · ${pct(blk.length / (M.length || 1))} of requests`, lb.length ? `<b>${lb.length}</b> blocked now` : 'none blocked', 'Time when work cannot move')}
      ${row('End-to-end turnaround', `median <b>${O.durT(med(C.map(h => h.res)))}</b> · 90th percentile <b>${O.durT(pctl(C.map(h => h.res), .9))}</b>`, `${live.filter(x => O.isOpen(x.m)).length} open`, 'Typical time, and the long tail')}
      ${row('First-contact resolution', `<b>${pct(M.filter(x => x.fcr).length / (M.length || 1))}</b>`, '—', 'Resolved without a handoff or outside wait')}
      ${row('Reopened requests', `<b>${pct(M.filter(x => x.reo).length / (M.length || 1))}</b>`, '—', 'Quality and completeness of resolutions')}
      ${row('Offline contacts logged', '—', `<b>${contacts}</b> · follow-ups due today <b>${fuDue}</b>`, 'Work outside the hub, now visible')}
      </tbody></table></div><p class="eo-note">Use these to find <b>process bottlenecks, training needs and resource needs</b>, never to rate a person. When Finance or donor waiting grows, the fix is a clearer request or an agreed reply time, not more reminders.</p></section>`;
  }

  /* ---------- styles ---------- */
  const css = document.createElement('style'); css.id = 'ec-css';
  css.textContent = `.ec{border:1.5px solid #d9cfe8;border-radius:12px;padding:12px 14px;margin:12px 0;background:#fbf9fe}
.ec-h{display:flex;flex-wrap:wrap;gap:8px;align-items:baseline;margin-bottom:6px}.ec-h>b{font-size:1.02em;color:#331467}
.ec-status{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 8px}.ec-pill{font:600 .8em Inter,system-ui,sans-serif;border-radius:999px;padding:3px 10px;background:#eee7f7;color:#331467}.ec-pill.wait{background:#fff3d6;color:#6b4b00}.ec-pill.blk{background:#fde4e4;color:#8a1c1c}.ec-pill.due{background:#fde4e4;color:#8a1c1c}.ec-pill.ok{background:#e3f4ea;color:#1b5e36}
.ec-acts{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}.ec-a{font:600 .86em Inter,system-ui,sans-serif;border:1.5px solid #5F249F;background:#fff;color:#5F249F;border-radius:8px;padding:6px 11px;cursor:pointer}.ec-a[aria-pressed=true]{background:#5F249F;color:#fff}.ec-a.ghost{border-style:dashed}
.ec-a:focus-visible,.ec-tb:focus-visible{outline:3px solid #F2A900;outline-offset:2px}
.ec-work:empty{display:none}.ec-work{border-top:1px solid #e4dcef;margin-top:8px;padding-top:10px}
.ec-draft label,.ec-form label{display:block;font-weight:600;margin:6px 0 3px;font-size:.92em}.ec-draft input[type=text],.ec-draft textarea,.ec-form textarea,.ec-form input[type=text],.ec-form select,.ec-form input[type=date],.ec-pick select{width:100%;font:inherit;font-weight:400;border:1px solid #b9a8d4;border-radius:7px;padding:7px 9px;background:#fff;color:#1d1430}
.ec-draft textarea{min-height:230px;line-height:1.45}.ec-row{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:8px}.ec-inl{display:flex!important;gap:6px;align-items:center;font-weight:400!important}.ec-inl input{width:auto}
.ec-when{font-size:.9em;margin:6px 0}.ec-pre{background:#fff;border:1px solid #e4dcef;border-radius:8px;padding:8px 12px;margin:8px 0;font-size:.92em}.ec-pre ul{margin:4px 0 4px 18px;padding:0}
.ec-chk{font-size:.9em;margin:6px 0 0}.ec-chk.ok{color:#1b5e36}.ec-chk.warn{color:#6b4b00}.ec-chk.bad{color:#8a1c1c;font-weight:600}.ec-copied{margin-left:8px;font-size:.88em;color:#1b5e36;align-self:center}
.ec-steps summary,.ec-log summary{cursor:pointer;font-size:.95em;margin-top:6px}.ec-st{list-style:none;margin:8px 0 0;padding:0;display:grid;gap:4px}.ec-st li{display:flex;gap:10px;align-items:flex-start;padding:5px 6px;border-radius:7px}.ec-st li.nx{background:#fff3d6}
.ec-n{flex:0 0 24px;height:24px;border-radius:50%;display:grid;place-items:center;font:700 .78em Inter,system-ui,sans-serif;border:1.5px solid #b9a8d4;color:#5F249F;background:#fff}.ec-st li.on .ec-n{background:#331467;border-color:#331467;color:#fff}
.ec-st small{color:#5c5470}.ec-ck{display:grid;gap:2px;margin:4px 0}.ec-ck label{font-weight:400;font-size:.9em;display:flex;gap:6px;align-items:flex-start}.ec-self{font-size:.88em;margin:4px 0 0;color:#3b3150}
.ec-root select{max-width:320px}.ec-log ol{margin:6px 0 0 18px;padding:0;font-size:.9em}.ec-log time{color:#5c5470}
.ec-q8{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:6px;margin:8px 0}.ec-q8 div{background:#fff;border:1px solid #e4dcef;border-radius:8px;padding:8px}.ec-q8 dt{font-weight:700;color:#331467;font-size:.88em}.ec-q8 dd{margin:3px 0 0;font-size:.9em}
.sp-q8{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:8px;margin:8px 0}.sp-q8 div{border:1px solid #e4dcef;border-radius:8px;padding:8px 10px;background:#fbf9fe}.sp-q8 dt{font-weight:700;color:#331467;display:flex;gap:6px;align-items:center}.sp-q8 dd{margin:4px 0 0}
.ec-tl{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px}.ec-tb{display:block;width:100%;text-align:left;font:inherit;border:1px solid #d9cfe8;background:#fff;border-radius:8px;padding:8px 10px;margin:0 0 6px;cursor:pointer}.ec-tb small{display:block;color:#5c5470;margin-top:2px}.ec-tb:hover{border-color:#5F249F}
.ec-lt{margin-top:22px}.ec-day{border:1.5px solid #d9cfe8;border-radius:10px;padding:10px 14px;margin:0 0 14px;background:#fbf9fe}.ec-day ul{margin:6px 0 0 18px;padding:0}.ec-day li{margin:3px 0}
.ec-kpi td:first-child{white-space:nowrap}
@media (max-width:640px){.ec{padding:10px}.ec-a{flex:1 1 45%}}`;
  document.head.appendChild(css);

  function after() { renderTplLib(); renderDay(); }
  addEventListener('em-ops', () => renderDay());
  addEventListener('em-act', () => { const d = document.getElementById('ec-day'); if (d) d.remove(); renderDay(); });
  window.EMCASE = {panel, kpiHTML, after, tplName: id => (tplById(id) || {}).t || id, TPL, SOPX, SCN, scnOf, caseOf, waitingOn, stepState, stuckList, rq, caseAnswer, tplDlg, ctxOf, fillT};
  O.renderAll();
})();

/* ---------- Working with each Advancement team (Director view → 4 · Partners) ----------
   Advancement Services serves every team in Institutional Advancement: it keeps the data, systems and reports they rely on.
   It does not research or steward donors. Proposed plan, built from the posting and Emerson's public staff directory; role titles only. */
(() => {
  const O = window.EMOPS, X = window.EMPLUS, H = window.__EMD || {};
  if (!O || !X) return;
  const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const B = s => E(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
  const T = [
    {k: 'dev', n: 'Development: gift officers and leadership giving', rel: 'Frontline fundraisers', who: 'Directors of development, gift officers and gift planning', ic: '🤝',
      get1: 'Portfolio reports, donor briefs, gifts booked fast', give1: 'Contact reports, signed agreements, credit instructions', rh: 'Weekly',
      need: ['**Portfolio and pipeline report every Monday**: open proposals, asks due, gifts closed', '**Donor brief before a visit**: giving, pledges, soft credits and stewardship touches, from the Donor profile', '**Signed pledges and gifts booked within 2 business days**, with credit as agreed', '**Fundraising opportunity lists** (renewal, upgrade, matching), each with its reasoning'],
      give: ['**Contact reports** in Raiser’s Edge within 5 business days of a visit', '**Signed pledge or gift agreements** before booking', '**Credit and recognition instructions** for each gift', 'New **biographical details** they learn'],
      sla: 'Donor brief in **1 business day**. Signed pledge booked in **2 business days**.', data: 'Enters proposals and contact reports. Uses everything else.',
      rub: [['Contact reports logged late, so activity reports undercount', 'A weekly “missing contact reports” list to each gift officer, with counts only in the leadership report'], ['Gift date questions in late December', 'The year-end gift date rules memo, signed with Finance before the peak']],
      jd: 'Share data insights with frontline fundraisers to support donor engagement', d90: 'Sit in on one portfolio meeting. Ask each gift officer which report they open first, and which one they ignore.', go: ['reports', 'Portfolio health']},
    {k: 'pmr', n: 'Prospect Management & Research', rel: 'Sister team, same Senior Associate VP', who: 'Director, Prospect Management & Research', ic: '🔎',
      get1: 'Clean records, safe screening loads, reliable prospect fields', give1: 'Ratings, research profiles, assignments', rh: 'Monthly',
      need: ['**Clean records to research**: addresses, employers, relationships, deceased and duplicate checks', '**Screening files loaded safely**: a test load of 50 records and a duplicate check before the full import', '**Prospect fields and codes** in Raiser’s Edge for ratings, capacity, inclination, status and assignments', '**Portfolio coverage reports**: unassigned top prospects, stale ratings, assignment changes'],
      give: ['**Ratings, capacity and research profiles** (theirs to set)', '**Prospect assignments and portfolio rules**, agreed with Development', '**Screening results** to load', 'Requests for **new fields or codes**'],
      sla: 'A field change or import is **tested within 5 business days** and released after their sign-off.', data: 'Owns ratings, research notes and assignments. Advancement Services keeps the fields, loads and reports.',
      rub: [['Ratings and assignments kept in spreadsheets outside Raiser’s Edge', 'One set of prospect codes in Raiser’s Edge with a change log; spreadsheets retired after one month in parallel'], ['Screening imports create duplicate records', 'Test load first, duplicate check, then the full import with a rollback file']],
      jd: 'Manage Raiser’s Edge workflows and data integrity, and design the systems around the CRM', d90: 'Agree the boundary in week one: they research and rate, we keep the data and fields reliable. List every prospect spreadsheet still outside Raiser’s Edge.', go: ['reports', 'Fundraising opportunities'],
      line: 'Advancement Services does **not** research donors or set ratings. It keeps the fields, the loads and the reports reliable, and research notes stay visible only to the roles that need them.'},
    {k: 'dr', n: 'Donor Relations and stewardship', rel: 'Sister team, same Senior Associate VP', who: 'Donor Relations lead', ic: '💌',
      get1: 'Accurate gift and fund data for every thank-you', give1: 'Fund descriptions, recognition names, stewardship touches', rh: 'Daily',
      need: ['**New gifts over the thank-you threshold, each morning by 9 a.m.**', '**Gift, fund and pledge data** that match the receipt, for every acknowledgment', '**Fund donor lists** for endowment and named-fund impact reports', '**Anonymous and do-not-contact flags** applied to every honor roll'],
      give: ['**Fund descriptions and recognition names**', '**Stewardship touches** logged in Raiser’s Edge as actions', '**Honor roll rules**', 'Corrections donors report to them'],
      sla: 'Daily list by **9 a.m.** Fund donor list in **3 business days**.', data: 'Owns stewardship actions and recognition names. Uses gift and fund data.',
      rub: [['The acknowledgment names one fund, the receipt another', 'Both pull the fund from the same posted gift; the acknowledgment waits for the posting'], ['An anonymous donor appears on an honor roll', 'The anonymity flag is part of the list query, plus a second-person check on every honor roll']],
      jd: 'Oversee tax receipts and gift entry standards, and weekly gift reports to partners in Advancement', d90: 'Compare five recent acknowledgments with their receipts. Fix the first mismatch at its source.', go: ['gifts', 'Complex gifts and receipts']},
    {k: 'ag', n: 'Annual Giving and Giving Day', rel: 'Development', who: 'Director, Annual Giving', ic: '📣',
      get1: 'Appeal lists with suppressions, daily GiveCampus loads, renewal reports', give1: 'Appeal and source codes, segment rules, Giving Day rules', rh: 'Per appeal',
      need: ['**Appeal and segment lists** with do-not-solicit, anonymous and deceased removed', '**GiveCampus gifts loaded daily**, and **hourly on Giving Day**', '**LYBUNT and SYBUNT renewal reports**', '**Appeal results by source code**, two weeks after each appeal'],
      give: ['**Appeal and source codes 10 business days before** each campaign', '**Segment rules and the mailing schedule**', '**Matching and challenge rules** for Giving Day'],
      sla: 'List pulled **10 business days** before a mailing. Results in **2 weeks**.', data: 'Owns appeal and source codes. Advancement Services sets them up and tests them.',
      rub: [['Appeal codes created on launch day', 'Codes set up 10 business days ahead and tested on a sample gift'], ['Giving Day gifts double-counted with matches', 'Match and challenge gifts coded apart, with a reconciliation the next morning']],
      jd: 'Design and maintain systems around the CRM, including GiveCampus', d90: 'Walk through the next appeal calendar together and set every list date backward from the mail date.', go: ['reports', 'LYBUNT and SYBUNT renewal']},
    {k: 'alum', n: 'Alumni Relations (Alumni Association)', rel: 'Institutional Advancement', who: 'Associate Vice President, Alumni Association', ic: '🎓',
      get1: 'Current alumni records, synced tools, event and volunteer lists', give1: 'Volunteer roles, attendance, updates alumni share', rh: 'Weekly',
      need: ['**Alumni records kept current**: class year, degree, address, email, employer', '**PeopleGrove and Almabase synced** with Raiser’s Edge, without duplicates', '**Event and volunteer lists** by region and class', '**Engagement data** that counts events, volunteering and mentoring'],
      give: ['**Volunteer roles and event attendance**', '**Address and job updates** alumni share', '**Engagement activity** from PeopleGrove and Almabase'],
      sla: 'Event list **10 business days** before. Attendance loaded **within 5 business days** after.', data: 'Owns volunteer roles and attendance. Advancement Services owns contact-data standards and the sync.',
      rub: [['Updates made in PeopleGrove or Almabase never reach Raiser’s Edge', 'One system of record per field, written down, and a weekly sync exception report'], ['Event check-ins create new records', 'Match on email and class year first; new records go to the weekly merge review']],
      jd: 'Design and maintain systems around the CRM, including PeopleGrove and Almabase', d90: 'Map which system is the record for each alumni field, and agree it with Alumni Relations.', go: ['crm', 'System map and feeds']},
    {k: 'comms', n: 'Advancement Communications and Events', rel: 'Institutional Advancement', who: 'Associate Vice President, Advancement Communications & Special Initiatives', ic: '🗓️',
      get1: 'Clean Emma lists, invitation lists, figures that match the reports', give1: 'Unsubscribes and bounces, RSVPs and attendance', rh: 'Weekly',
      need: ['**Email lists for Emma** with solicit codes and unsubscribes honored', '**Invitation lists**, and RSVPs and attendance loaded after each event', '**Gift and donor figures** for stories and campaign messages, matched to the weekly report', '**Honor roll data**, checked with Donor Relations'],
      give: ['**Emma unsubscribes and bounces, weekly**', '**Event RSVPs and attendance**', '**The publication and event calendar**'],
      sla: 'Unsubscribes loaded **every week**. Attendance **within 5 business days**.', data: 'Owns publications and events. Uses contact data and preferences that Advancement Services keeps.',
      rub: [['A figure in a message differs from the official report', 'One source: the weekly gift report, with its as-of date in the copy'], ['An Emma unsubscribe is not applied in Raiser’s Edge', 'The weekly file is loaded and spot-checked']],
      jd: 'Design and maintain systems around the CRM, including Emma; communicate through meetings and email', d90: 'Set the weekly unsubscribe and bounce load, and agree the as-of rule for public figures.', go: ['quality', 'Confidentiality and policies']},
    {k: 'lead', n: 'Institutional Advancement leadership', rel: 'The Senior Associate VP and the VP', who: 'Senior Associate Vice President, Advancement Administration', ic: '🧭',
      get1: 'Goal progress, forecasts, Board reports, risks and decisions', give1: 'Goals, counting rules, priorities and approvals', rh: 'Weekly',
      need: ['**Goal progress and forecast**, every Monday', '**Board and President’s reports**, quarterly', '**Risks and decisions in one place**, with the date each is needed', '**Advancement Services budget and staffing**'],
      give: ['**Goals and counting rules**', '**Decisions and approvals**', '**Priorities across teams** when requests compete'],
      sla: 'Weekly one-on-one. Monthly dashboard. Quarterly Board report.', data: 'Approves counting rules and access. Uses every report.',
      rub: [['Two teams ask for conflicting work in the same week', 'Requests are ranked at the quarterly data council by deadline and donor impact, and leadership settles ties']],
      jd: 'Develop and execute reporting structures that support all functions in Institutional Advancement', d90: 'Agree the five numbers leadership sees every Monday, and how each is counted.', go: ['exec', 'Briefing']}];
  /* who owns what in Raiser's Edge: O owns, E enters or gives, U uses, S Advancement Services sets up and supports */
  const COLS = [['as', 'Advancement Services'], ['dev', 'Development'], ['pmr', 'Prospect Mgmt & Research'], ['dr', 'Donor Relations'], ['ag', 'Annual Giving'], ['alum', 'Alumni Relations'], ['comms', 'Comms & Events']];
  const OWN = [['Gifts, pledges and receipts', 'O E U U U · U'], ['Biographical and contact data', 'O E U U U E U'], ['Ratings, capacity and research notes', 'S U O · · · ·'], ['Assignments and portfolios', 'S O O · · · ·'], ['Contact reports and proposals', 'S O U · · · ·'], ['Stewardship actions and recognition names', 'S U · O · · U'], ['Appeal and source codes', 'S · · · O · U'], ['Event attendance and volunteer roles', 'S U · · · O O'], ['Solicit codes and email preferences', 'O U U U U U E']];
  const LEG = {O: ['Owns', 'ia-o'], E: ['Enters or gives', 'ia-e'], U: ['Uses', 'ia-u'], S: ['Sets up and supports', 'ia-s'], '·': ['', '']};
  const RHY = [['Weekly', ['**Monday**: gift report to every team and campus partner', 'Portfolio report to gift officers', 'Emma unsubscribes and bounces loaded', 'Sync exceptions for PeopleGrove, Almabase and GiveCampus']], ['Monthly', ['Data review with Prospect Management & Research', 'Fund donor lists to Donor Relations', 'Pipeline review with leadership', 'Close with Finance by **business day 6**']], ['Quarterly', ['**Advancement data council**, hosted by Advancement Services: field changes and report requests, ranked together', 'Appeal calendar with Annual Giving', 'Board report']], ['Yearly', ['Endowment and impact report season with Donor Relations', 'Giving Day readiness, **4 weeks out**', 'Fiscal year-end and the audit', 'Access review for every role']]];
  const PLAN = [['Days 1 to 30: listen', 'Meet each team lead. Ask what they get from Advancement Services, what they wait for, and what they work around. Write down the boundary with Prospect Management & Research and Donor Relations.'], ['Days 31 to 60: agree', 'One page per team: what they need, what they give, how often we meet and a service level. Data ownership in Raiser’s Edge agreed field by field. One request route: Messages.'], ['Days 61 to 90: run it', 'Host the first Advancement data council. Publish the service levels. Ask every team one question: “Did you get what you needed this month?”']];
  const KEYS = {
    smarter: ['SMARTER: working with each team', [['Specific', 'Each of the seven teams has a one-page agreement: needs, gives, how often we meet, service level'], ['Measurable', 'Service levels met 95% of the time; requests acknowledged in 1 business day'], ['Achievable', 'Built on the weekly report and Messages already in place'], ['Relevant', 'The posting: reporting structures that support all functions in Institutional Advancement'], ['Time-bound', 'Agreements by day 60, the first data council by day 90'], ['Evaluate', 'A one-question check with each team every month'], ['Readjust', 'The data council re-ranks requests each quarter']]],
    swot: ['SWOT: working across Institutional Advancement', [['Strengths', 'One CRM and one weekly report every team already reads'], ['Gaps to close', 'Data ownership is not written down; prospect data lives partly in spreadsheets; tool syncs are checked by hand'], ['Opportunities', 'A quarterly data council ranks requests together, so teams stop competing for the same hours'], ['Threats', 'Year-end volume crowds out partner requests; unsynced tools create duplicates']]]};
  const SOP = {n: 'Work request from an Advancement team', own: 'Director, Advancement Services', trig: 'A team in Institutional Advancement asks for a list, report, field, import or system change', time: 'Acknowledged in 1 business day; delivered by the agreed date', rev: 'proposed', kw: ['request from a team', 'advancement team request', 'new field', 'new report request', 'list request from'], tpl: ['camp-list', 'camp-update', 'int-close'],
    steps: ['The request arrives in Messages, with its purpose, audience and date needed.', 'Advancement Services acknowledges it within 1 business day, with a delivery date.', 'Lists and reports apply suppressions and role access; field and import changes are tested first.', 'Conflicting requests go to the data council, or to leadership when urgent.', 'Deliver through the approved shared folder, never as an attachment with donor data.', 'Ask: did this give you what you needed?'],
    chk: 'Delivered by the agreed date, and the requester confirms it worked', esc: 'Two teams need the same hours in the same week: the Senior Associate VP decides',
    q8: ['The purpose, audience, fields and date needed.', 'Standard lists and reports already in the catalog.', 'The requester; Prospect Management & Research for prospect fields; Finance for fund data.', 'What it is for, who will see it, and what “done” looks like.', 'The request, the approval, and how it was delivered.', 'When the date is at risk, before it slips.', 'Conflicting priorities or a request outside policy.', 'The requester confirms it gave them what they needed.']};
  if (!O.LIB.some(y => y.n === SOP.n)) O.LIB.push(SOP);

  function teamDlg(k) {
    const t = T.find(x => x.k === k); if (!t) return '';
    const sopI = O.LIB.findIndex(y => y.n === SOP.n);
    return `<div class="eo-wrap ia-d"><p class="eyebrow">${t.ic} Working with ${E(t.n)} · ${E(t.rel)} · proposed</p><h3 id="dlg-title">${E(t.n)}</h3>
      <div class="sp-top"><div><small>Contact (role)</small><b>${E(t.who)}</b></div><div><small>How often</small><b>${E(t.rh)}</b></div><div><small>Service level</small><b>${B(t.sla)}</b></div></div>
      ${t.line ? `<p class="ia-line">${B(t.line)}</p>` : ''}
      <div class="ia-2"><div><h4 class="h4">What they need from us</h4><ul>${t.need.map(x => `<li>${B(x)}</li>`).join('')}</ul></div><div><h4 class="h4">What they give us</h4><ul>${t.give.map(x => `<li>${B(x)}</li>`).join('')}</ul></div></div>
      <h4 class="h4">Where it rubs, and the fix</h4><table class="eo-tbl"><thead><tr><th>What goes wrong</th><th>The fix</th></tr></thead><tbody>${t.rub.map(r => `<tr><td>${E(r[0])}</td><td>${E(r[1])}</td></tr>`).join('')}</tbody></table>
      <div class="ia-2"><div><h4 class="h4">Data in Raiser’s Edge</h4><p>${E(t.data)}</p></div><div><h4 class="h4">First 90 days with them</h4><p>${E(t.d90)}</p></div></div>
      <p class="eo-note"><b>Posting line:</b> ${E(t.jd)}. Proposed: confirm with the team lead in the first 30 days.</p>
      <div class="eo-acts"><button type="button" class="eo-btn" data-ia-go="${t.go[0]}" data-ia-sub="${E(t.go[1])}">Open: ${E(t.go[1])}</button>${sopI >= 0 ? `<button type="button" class="eo-btn ghost" data-eo-lib="${sopI}">Procedure: ${E(SOP.n)}</button>` : ''}</div></div>`;
  }
  const keyDlg = k => { const [h, rows] = KEYS[k]; return `<div class="eo-wrap"><p class="eyebrow">Working with each Advancement team · proposed</p><h3 id="dlg-title">${E(h)}</h3><div class="ia-keys ${k}">${rows.map(r => `<div><b>${E(r[0])}</b><p>${E(r[1])}</p></div>`).join('')}</div></div>`; };

  function render() {
    const el = document.getElementById('ia-teams'); if (!el) return;
    el.innerHTML = `<h3>Working with each Advancement team</h3>
      <p class="sub">Advancement Services serves every team in Institutional Advancement. It <b>does not research or steward donors</b>: it keeps the <b>data, systems and reports</b> those teams rely on accurate and on time. Select a team for what they need, what they give, how often we meet and the fix for what usually goes wrong.</p>
      <p class="eo-note">Proposed plan, built from the posting and Emerson’s public staff directory. Role titles only; confirm with each team lead in the first 30 days. Campus partners (the Schools, WERS, ArtsEmerson, EPI, Athletics, Finance and IT) are in the next sub-tabs.</p>
      <div class="ia-kb" role="group" aria-label="Plan keys"><button type="button" data-ia-key="smarter">SMARTER</button><button type="button" data-ia-key="swot">SWOT</button><button type="button" data-eo-lib="${O.LIB.findIndex(y => y.n === SOP.n)}">Procedure: one request route</button></div>
      <div class="ia-grid">${T.map(t => `<button type="button" class="ia-c" data-ia="${t.k}" aria-haspopup="dialog"><span class="ia-ic" aria-hidden="true">${t.ic}</span><b>${E(t.n)}</b><small class="ia-rel">${E(t.rel)}</small>
        <span class="ia-r"><i>They get</i> ${E(t.get1)}</span><span class="ia-r"><i>We get</i> ${E(t.give1)}</span><span class="ia-rh">${E(t.rh)}</span></button>`).join('')}</div>
      <h4 class="h4">Who owns what in Raiser’s Edge</h4>
      <div class="scroll"><table class="eo-tbl ia-own"><thead><tr><th>Data</th>${COLS.map(c => `<th>${E(c[1])}</th>`).join('')}</tr></thead><tbody>${OWN.map(r => `<tr><td>${E(r[0])}</td>${r[1].split(' ').map(v => `<td>${LEG[v][0] ? `<span class="ia-t ${LEG[v][1]}">${E(LEG[v][0])}</span>` : '<span class="ia-na" aria-label="Not involved">·</span>'}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
      <h4 class="h4">The shared calendar</h4><div class="ia-rhy">${RHY.map(r => `<div><b>${E(r[0])}</b><ul>${r[1].map(x => `<li>${B(x)}</li>`).join('')}</ul></div>`).join('')}</div>
      <h4 class="h4">First 90 days with the teams</h4><ol class="ia-plan">${PLAN.map(p => `<li><b>${E(p[0])}</b><p>${E(p[1])}</p></li>`).join('')}</ol>`;
  }
  document.addEventListener('click', e => {
    const t = e.target; if (!t.closest) return;
    const c = t.closest('[data-ia]'); if (c && H.openDlg) { H.openDlg(teamDlg(c.dataset.ia)); return; }
    const k = t.closest('[data-ia-key]'); if (k && H.openDlg) { H.openDlg(keyDlg(k.dataset.iaKey)); return; }
    const g = t.closest('[data-ia-go]'); if (g) { const d = document.getElementById('dlg'); if (d && d.open) d.close(); const subs = (window.__EMD && __EMD.SUBS) || null;
      const b = document.createElement('button'); b.type = 'button'; b.hidden = true; b.dataset.go = g.dataset.iaGo;
      const list = subs && subs[g.dataset.iaGo]; const i = list ? list.findIndex(s => s[0] === g.dataset.iaSub) : -1; if (i >= 0) b.dataset.sub = String(i);
      document.body.appendChild(b); b.click(); b.remove(); }
  });

  /* Team helper: how Advancement Services works with each team, and the prospect research boundary */
  const card = X.card, btn = X.btn;
  const WHO = [['pmr', /prospect (research|management)|\bresearch team|ratings?|wealth screen/], ['dr', /donor relations|stewardship (team|office)|acknowledg(e)?ment team/], ['ag', /annual giving|giving day/], ['alum', /alumni (relations|association)|peoplegrove|almabase/], ['comms', /communications|events? team|\bemma\b/], ['dev', /gift officers?|development team|frontline|fundraisers/], ['lead', /leadership|senior associate vp|\bsavp\b|\bvp\b/]];
  function teamAnswer(q) {
    const s = String(q || '').toLowerCase().replace(/[’']/g, ''); if (/\be-?\d{3}\b/.test(s)) return '';
    const ask = /(work(ing)? with|partner(ing)? with|need(s)? from (us|advancement services)|hand ?offs? (with|to)|relationship with|support (the )?|other (advancement )?teams|each (advancement )?team|which teams|(do|does|handle|own).{0,30}prospect research|who owns)/.test(s);
    if (!ask) return '';
    const hit = WHO.find(w => w[1].test(s)), t = hit && T.find(x => x.k === hit[0]);
    const open = btn('Open: Working with each Advancement team', 'data-go="campus" data-sub="0"');
    if (!t) return card({t: 'Working with each Advancement team', ans: `Advancement Services serves <b>seven teams</b> in Institutional Advancement. It keeps their data, systems and reports reliable; it <b>does not research or steward donors</b>.<br>${T.map(x => `${x.ic} <b>${E(x.n)}</b>: they get ${E(x.get1.toLowerCase())}`).join('<br>')}`,
      next: 'Open the section and select a team', own: 'Director, Advancement Services', when: 'Agreements by day 60, the first data council by day 90 (proposed)', done: 'Every team has a one-page agreement and a service level', src: 'The posting and Emerson’s public staff directory; proposed', acts: [open, btn('Procedure: ' + SOP.n, `data-eo-lib="${O.LIB.findIndex(y => y.n === SOP.n)}"`)]});
    return card({t: `Working with ${t.n}`, ans: `${t.line ? B(t.line) + '<br>' : ''}<b>They need:</b> ${t.need.slice(0, 3).map(B).join('; ')}.<br><b>They give:</b> ${t.give.slice(0, 3).map(B).join('; ')}.<br><b>Service level:</b> ${B(t.sla)}`,
      next: t.d90, own: `${t.who}, with the Director, Advancement Services`, when: t.rh, done: 'They get what they need on the agreed date, every time', src: `Posting: ${t.jd}. Proposed.`, acts: [btn('Details: ' + t.n, `data-ia="${t.k}"`), open]});
  }
  const base = X.helperAnswer; X.helperAnswer = q => teamAnswer(q) || base(q);

  const css = document.createElement('style'); css.id = 'ia-css';
  css.textContent = `.ia-kb{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0 14px}.ia-kb button{font:600 .85em Inter,system-ui,sans-serif;border:1.5px solid #5F249F;background:#fff;color:#5F249F;border-radius:999px;padding:5px 12px;cursor:pointer}.ia-kb button:hover{background:#f1eafa}
.ia-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:10px;margin-bottom:18px}
.ia-c{display:flex;flex-direction:column;gap:4px;text-align:left;font:inherit;background:#fff;border:1.5px solid #e1d8ee;border-radius:12px;padding:12px 14px;cursor:pointer;color:#1d1430}.ia-c:hover{border-color:#5F249F}.ia-c:focus-visible,.ia-kb button:focus-visible{outline:3px solid #F2A900;outline-offset:2px}
.ia-c b{color:#331467;line-height:1.25}.ia-ic{font-size:1.25em}.ia-rel{color:#5c5470;font-size:.82em}.ia-r{font-size:.88em}.ia-r i{font-style:normal;font-weight:700;color:#5F249F;margin-right:4px}.ia-rh{align-self:flex-start;margin-top:4px;font:600 .75em Inter,system-ui,sans-serif;background:#eee7f7;color:#331467;border-radius:999px;padding:2px 9px}
.ia-own td,.ia-own th{text-align:center;font-size:.86em}.ia-own td:first-child,.ia-own th:first-child{text-align:left}.ia-t{display:inline-block;border-radius:6px;padding:1px 7px;font:600 .8em Inter,system-ui,sans-serif;white-space:nowrap}.ia-o{background:#331467;color:#fff}.ia-e{background:#fff3d6;color:#6b4b00}.ia-u{background:#eee7f7;color:#331467}.ia-s{background:#e3f4ea;color:#1b5e36}.ia-na{color:#b7aec6}
.ia-rhy{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;margin-bottom:16px}.ia-rhy>div{background:#fbf9fe;border:1px solid #e4dcef;border-radius:10px;padding:10px 12px}.ia-rhy b{color:#331467}.ia-rhy ul{margin:6px 0 0 18px;padding:0;font-size:.9em}
.ia-plan{margin:6px 0 0 20px;padding:0}.ia-plan li{margin:0 0 8px}.ia-plan p{margin:2px 0 0}
.ia-2{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:14px}.ia-2 ul{margin:4px 0 0 18px;padding:0}.ia-line{background:#fff3d6;border-radius:8px;padding:8px 12px}
.ia-keys{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:8px}.ia-keys div{border:1px solid #e4dcef;border-radius:8px;padding:8px 10px;background:#fbf9fe}.ia-keys b{color:#331467}.ia-keys p{margin:4px 0 0}.ia-keys.swot div:nth-child(2){background:#fff3d6}`;
  document.head.appendChild(css);
  render();
  addEventListener('em-ops', () => { if (!document.querySelector('#ia-teams .ia-grid')) render(); });
  if (window.EMCASE) Object.assign(window.EMCASE, {IA: T, teamDlg, teamAnswer, renderIA: render});
})();
