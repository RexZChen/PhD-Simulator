import { schoolName } from '../../i18n/companies.js';
import { esc, btn, bar, group, tag, money, note, oddsTag, dots, band } from '../helpers.js';
import { icon } from '../icons.js';
import { avatar, crest, crestMotto } from '../avatars.js';
import { portalNote } from '../../data/decisions.js';

// A decision that has been made and not yet read. The table must not answer the question the
// portal exists to answer.
// One definition, in the engine, so the strip and the gate cannot disagree.
const sealed = a => unopened({ applications: [a] }).length > 0;
import { cohortYear } from '../../data/calendar.js';
import { schools, backgrounds, topics } from '../../data/catalog.js';
import { emailOpeners, emailFollowUps, studentOpeners, interviewQuestions, visitQuestions } from '../../data/threads.js';
import { campus, campusFields } from '../../data/campus.js';
import { cycleComplete, emergencyLetter, admissionChance, applicationCost, nextStep, interviewStep, threadHasReply, unopenedDecisions as unopened } from '../../engine/apply.js';
import { LETTERS_EXPECTED, RECOMMENDER_NOTE } from '../../data/recommenders.js';
import { lastName, entryText, say } from '../../engine/state.js';
import { t, getLanguage } from '../../i18n/index.js';
import { personName,playerName } from '../../i18n/people.js';
import { interviewTurn } from '../../engine/interview-story.js';

const tabDefs = s => [['prep', t('Prepare'), t('Fall {year}', {year:cohortYear(s)-1})], ['application', t('Programs'), t('December {year}', {year:cohortYear(s)-1})], ['interviews', t('Status'), t('Jan–Mar {year}', {year:cohortYear(s)})], ['admissions', t('Offers'), t('Mar–Apr {year}', {year:cohortYear(s)})]];

// Energy is the whole budget of this phase, so it gets a meter rather than a footnote.
export function energyMeter(s) {
  const e = Math.max(0, Math.min(100, s.player.stats.energy));
  const band = e > 60 ? 'ok' : e > 30 ? 'warn' : e > 12 ? 'low' : 'spent';
  const word = { ok: t('Rested enough'), warn: t('Running down'), low: t('Nearly out'), spent: t('Empty') }[band];
  return `<div class="energy-meter ${band}" title="${esc(t('Energy is the budget for this whole phase. It does not come back before December.'))}">
    <span class="em-label">${icon('bolt', 13)} ${t('Energy')}</span>
    <div class="em-track"><i style="width:${e}%"></i></div>
    <b class="em-val">${Math.round(e)}</b><span class="em-word">${esc(word)}</span>
  </div>`;
}
function header(s, ui, title, sub, action = '') {
  const st = s.player.stats;
  const sealed = unopened(s).length > 0;
  const active = sealed ? 'interviews' : ui.gaTab || s.phase;
  const available = id => id === 'interviews' ? ['interviews', 'admissions'].includes(s.phase) : id === s.phase && !sealed;
  return `<div class="topstrip raised"><div><h1>${title}</h1><div class="sub">${sub}</div></div><div class="stack right">${action}${energyMeter(s)}<span class="tiny muted">${esc(s.player.name)} · ${money(st.money)}</span></div></div>
  <div class="tabs ga-tabs" style="margin-bottom:8px">${tabDefs(s).map(([id, label, when]) => btn(`${label} <span class="tiny muted">${when}</span>`, 'ga-tab', { id, disabled: !available(id), title: id === 'admissions' && unopened(s).length > 0 ? t('Read your updates first.') : '', cls: active === id ? 'active' : '' })).join('')}</div>
  ${guideStrip(s, ui)}`;
}

// The single next thing worth doing. The difficulty in this game is meant to be the choices,
// not working out what the screen wants.
function guideStrip(s, ui) {
  if (ui.guideOff) return '';
  const g = nextStep(s);
  if (!g) return '';
  const cta = g.action === 'prep' && g.id
    ? btn(g.label, 'prep', { cls: 'primary small', attrs: `data-target="" data-guide="1"`, id: g.id })
    : g.action && g.action !== 'prep'
      ? btn(g.label, g.action, { id: g.id, cls: 'primary small', attrs: 'data-guide="1"' })
      : g.label ? `<span class="guide-hint">${esc(g.label)}</span>` : '';
  return `<div class="guide">
    <span class="guide-mark">${icon('info', 16)}</span>
    <div class="guide-body"><b>${esc(g.title)}</b><span class="small">${esc(g.detail)}</span></div>
    <div class="guide-cta">${cta}${btn(t('Hide'), 'guide-off', { cls: 'small link', title: t('Hide these prompts for the rest of the run.') })}</div>
  </div>`;
}
function schoolCard(s, sc, extra = '') {
  return `<div class="school-head"><span class="crest-box">${crest(sc, 44)}</span><div><b>${esc(schoolName(sc.name))}</b> <span class="tiny muted">“${esc(t(crestMotto(sc)))}”</span><div class="small muted">${esc(t(sc.tagline))}</div></div>${extra}</div>`;
}

export function prepare(s, ui) {
  const p = s.prep, st = s.player.stats;
  const asked = p.letters.filter(l => l.asked).length;
  const read = Object.keys(p.researched).length;
  const sections = [
    ['statement', t('Statement of purpose'), `${Math.round(p.sop)}/100`],
    ['letters', t('Recommendation letters'), t('{n} of {m} asked', { n: asked, m: LETTERS_EXPECTED })],
    ['advisors', t('Prospective advisors'), t('{n} programs read', { n: read })],
    ['logistics', t('Tests & fees'), t('Optional')],
  ];
  const selected = sections.some(([id]) => id === ui.prepSection) ? ui.prepSection : 'statement';
  const panels = { statement: prepStatement, letters: prepLetters, advisors: prepAdvisors, logistics: prepLogistics };
  return `<div class="prep-desk">
    <div class="prep-budget">${energyMeter(s)}<b>${money(st.money)}</b></div>
    ${s.flags.secondCycle ? note(t('Second application cycle') + ' · ' + t('Last year’s notes, letters and statement are in your file.')) : ''}
    <header class="prep-heading"><h1>${t('GradApply — Preparation')}</h1><p>${t('Fall {year}. Prepare at your own pace; December begins when you proceed.', {year:cohortYear(s)-1})}</p></header>
    <ol class="prep-journey" aria-label="${esc(t('Application stages'))}">${tabDefs(s).map(([id, label]) => `<li${id === 'prep' ? ' aria-current="step"' : ''}>${label}</li>`).join('')}</ol>
    ${guideStrip(s, ui)}
    <nav class="prep-nav" aria-label="${esc(t('Preparation sections'))}">${sections.map(([id, label, status]) => `<button class="btn ${id === selected ? 'active' : ''}" data-action="prep-section" data-id="${id}" aria-pressed="${id === selected}" aria-controls="prep-${id}"><b>${label}</b><small>${status}</small></button>`).join('')}</nav>
    ${sections.map(([id, label]) => `<section id="prep-${id}" class="prep-panel" aria-label="${esc(label)}" tabindex="-1" ${id !== selected ? 'hidden' : ''}>${id === selected ? panels[id](s, ui) : ''}</section>`).join('')}
    <footer class="prep-proceed"><p class="small">${asked ? t('You can keep preparing or move to December. Three letters are recommended; you do not need to finish every optional task.') : t('Ask at least one recommender before moving to December. Most programs expect three letters.')}</p>${btn(t('Proceed to applications (December) →'), 'prep', { id: 'proceed', cls: 'primary continue', disabled: !asked })}</footer>
  </div>`;
}

function prepStatement(s) {
  const p = s.prep, steps = p.sopSteps;
  return group(t('Statement of purpose'), `${bar(t('Quality'), p.sop)}
    <p class="small muted">${t('A draft is a beginning. Choose the edits worth your remaining Energy.')}</p>
    <div class="stack prep-actions">
      ${btn(t('Draft it (−6 Energy)'), 'prep', { id: 'sop_draft', disabled: steps.includes('draft') })}
      ${btn(t('Ask a friend to read it (−4)'), 'prep', { id: 'sop_friend', disabled: !steps.includes('draft') || steps.includes('friend') })}
      ${btn(t('Ask a recommender for notes (−3)'), 'prep', { id: 'sop_mentor', disabled: !steps.includes('draft') || steps.includes('mentor') })}
      ${btn(t('Name the actual research question (−5)'), 'prep', { id: 'sop_specific', disabled: !steps.includes('draft') || steps.includes('specific'), title: t('Worth far more once you have researched three or more programs — you cannot aim a question at people you have not read.') })}
      ${btn(t('Cut it to two pages (−4)'), 'prep', { id: 'sop_cut', disabled: !steps.includes('draft') || steps.includes('cut') })}
      ${btn(t('Read it aloud again (−3)'), 'prep', { id: 'sop_reread', disabled: !steps.includes('draft') || steps.filter(x => x === 'reread').length >= 3, title: t('Diminishing, three times over. Past that it is a way of not sending it.') })}
    </div>`);
}

function prepLetters(s) {
  return group(t('Recommendation letters'), `<p class="small muted">${t(RECOMMENDER_NOTE)}</p>${s.prep.letters.map(l => `<div class="request ${l.asked ? 'done' : ''}"><div class="meta"><span><b>${esc(l.name)}</b> · ${esc(t(l.relation))}</span><span>${l.asked ? (l.reminded ? t('asked & reminded') : t('asked')) : t('not asked')}</span></div><span class="rec-note">${esc(t(l.note || ''))}</span><div class="row">${btn(emergencyLetter(s) ? t('Ask at midnight (−4 Hope)') : t('Ask for a letter (−2)'), 'prep', { id: 'letter_ask', cls: 'small', disabled: l.asked, attrs: `data-target="${l.id}"` })}${btn(t('Send a reminder (−2)'), 'prep', { id: 'letter_remind', cls: 'small', disabled: !l.asked || l.reminded, attrs: `data-target="${l.id}"` })}</div></div>`).join('')}`);
}

function prepLogistics(s) {
  const p = s.prep;
  return `${group(t('Standardized test'), p.gre === null ? `<p class="small muted">${t('The GRE is “optional,” a word with a range of meanings. Exam-style programs peek at it.')}</p><div class="row">${btn(t('Take it (−8 Energy, −$220)'), 'prep', { id: 'gre' })}${btn(t('Skip it'), 'prep', { id: 'gre', attrs: 'data-target="skip"' })}</div>` : `<p>${p.gre === 'skipped' ? t('Skipped. Bold.') : t('Quant {score}. The chair was designed by a rival.', { score: p.gre })}</p>`)}
    ${group(t('Fees'), p.waiverRolled ? `<p>${p.waivers ? t('Waivers approved: applications are free.') : t('Waiver denied. {fee} each, payable to a portal.', { fee: money(applicationCost(s, 'generic', false).money) })}</p>` : `<p>${t('{fee} per application unless waived. Waivers go to people who fill out the right form on the right site.', { fee: money(applicationCost(s, 'generic', false).money) })}</p>${btn(t('Request fee waivers (−3 Energy)'), 'prep', { id: 'waiver' })}`)}`;
}

function prepAdvisors(s, ui) {
  const selected = schools.find(sc => sc.id === ui.gaSchool);
  if (selected) return `${btn(t('Back to programs'), 'prep-school-back', { cls: 'small' })}${facultyPanel(s, ui, selected)}`;
  const field = ui.prepTopic ?? s.player.profile.topic;
  const query = (ui.prepSearch || '').trim().toLocaleLowerCase();
  const matches = schools.filter(sc => (!field || s.advisors.some(a => a.schoolId === sc.id && a.topic === field)) && (!query ||
    sc.name.toLocaleLowerCase().includes(query) || schoolName(sc.name,'zh').includes(query)));
  return `<h2>${t('Find a prospective advisor')}</h2>
    <p class="small">${t('Start with faculty in your field, or browse every program. Looking around is free; research and messages show their costs.')}</p>
    <div class="prep-filters"><label for="prep-topic-filter">${t('Faculty field')}<select id="prep-topic-filter"><option value="" ${!field ? 'selected' : ''}>${t('All fields')}</option>${Object.entries(topics).map(([id, label]) => `<option value="${id}" ${id === field ? 'selected' : ''}>${esc(t(label))}</option>`).join('')}</select></label>
      <form id="prep-school-search"><label for="prep-school-query">${t('Find a school')}<input id="prep-school-query" name="query" type="search" maxlength="80" value="${esc(ui.prepSearch || '')}" placeholder="${esc(t('School name'))}"></label><button class="btn" type="submit">${t('Search')}</button></form>
    </div>
    <p class="small" role="status">${t('{n} programs shown', { n: matches.length })}</p>
    <div class="prep-school-list">${matches.map(sc => {
      const faculty = s.advisors.filter(a => a.schoolId === sc.id);
      const wrote = faculty.some(a => s.threads[`${a.id}:email`]);
      const read = !!s.prep.researched[sc.id];
      return `<button class="btn prep-school" data-action="ga-school" data-id="${sc.id}"><span>${crest(sc, 26)}<b>${esc(schoolName(sc.name))}</b></span><small>${[...new Set(faculty.map(a => a.topic))].map(id => esc(t(topics[id]))).join(' · ')}</small><small class="prep-school-state">${wrote ? t('Contacted') : read ? t('Researched') : t('See faculty')}</small></button>`;
    }).join('')}</div>
    ${!matches.length ? `<p>${t('No programs match these filters. Try a shorter name or another field.')}</p>` : ''}
    ${field || query ? btn(t('Show all programs'), 'prep-school-reset', { cls: 'small' }) : ''}`;
}

function facultyPanel(s, ui, sc) {
  const facs = s.advisors.filter(a => a.schoolId === sc.id);
  return `<div class="faculty-panel">${schoolCard(s, sc, `<span class="small muted">${sc.topics.map(x => esc(topics[x])).join(' · ')}</span>`)}${researched(s, sc)}<div class="cols two">${facs.map(a => { const th = s.threads[`${a.id}:email`]; const st = s.threads[`${a.id}:student`]; return `<div class="offer-card"><div class="advisor-card">${avatar(a.id, 44)}<div><b>${t('Prof. {name}', { name: a.name })}</b><div class="small muted">${esc(topics[a.topic])} · ${t('lab of {n}', { n: a.labSize })}${a.openingsKnown ? ` · ${a.openings === 0 ? t('not recruiting') : t('{n} opening(s)', { n: a.openings })}` : ''}</div><div class="traits" style="margin-top:4px">${['ambition', 'prestige', 'connections', 'funding'].map(k => `<span>${t(k)}<b>${dots(a[k])}</b></span>`).join('')}</div></div></div>${a.known?.length ? `<ul class="hint-list">${a.known.map(k => `<li>${t('You learned: {fact}.', { fact: k })}</li>`).join('')}</ul>` : ''}<div class="row" style="margin-top:6px">${btn(th ? t('Open thread') : t('Write an email'), 'ga-thread', { id: `${a.id}:email`, cls: 'small' })}${st ? btn(t('Message the student'), 'ga-thread', { id: `${a.id}:student`, cls: 'small' }) : ''}</div></div>`; }).join('')}</div></div>`;
}
const researched = (s, sc) => {
  const r = s.prep.researched[sc.id];
  if (!r) return `<div class="row">${btn(t('Research this program (−1 Energy)'), 'prep', { id: 'research', cls: 'small link', attrs: `data-target="${sc.id}"` })}<span class="tiny muted">${t('The website, a forum thread, and someone who actually goes there.')}</span></div>`;
  const facts = `<p class="small">${t('Structure')}: ${sc.structure === 'exam' ? t('written qualifier in year two') : t('project-based prelim in year two')} · ${t('climate {c}', { c: t(sc.climate) })} · ${t('rent {r} vs stipend {s}', { r: money(sc.rent), s: money(sc.stipend) })}</p>`;
  const notes = Array.isArray(r.notes) ? r.notes : [];
  // The place, not the ranking. Two programs with the same numbers are not the same six years.
  const v = campus[sc.id];
  const vibe = v ? `<div class="campus"><b class="small">${t('The place itself')}</b><dl>${campusFields.map(([k, label]) => v[k] ? `<dt>${esc(t(label))}</dt><dd>${esc(t(v[k]))}</dd>` : '').join('')}</dl></div>` : '';
  return `${facts}${vibe}${notes.length ? `<div class="insider"><b class="small">${t('What people who are there say')}</b><ul>${notes.map(n => `<li>“${esc(t(n.line))}” <span class="src">— ${esc(t(n.from))}</span></li>`).join('')}</ul></div>` : ''}`;
};

export function programs(s, ui) {
  const st = s.player.stats;
  const effort = ui.effort || 'generic', contact = !!ui.contact;
  const cost = applicationCost(s, effort, contact);
  const filter = ui.gaFilter || 'all';
  const shortlist = schools.filter(sc => s.prep.researched?.[sc.id] ||
    s.advisors.some(a => a.schoolId === sc.id && s.threads[`${a.id}:email`]?.messages?.length));
  const list = schools.filter(sc => filter === 'all' ||
    (filter === 'shortlist' && shortlist.includes(sc)) ||
    (filter === 'mine' && s.advisors.some(a => a.schoolId === sc.id && a.topic === s.player.profile.topic)) ||
    (filter === 'applied' && s.applications.some(a => a.schoolId === sc.id)));
  return `${header(s, ui, t('GradApply — Programs'), t('Deadline: December 15, {year} (most programs). Name a professor of interest; it routes your file.', {year:cohortYear(s)-1}), btn(t('Submit {n} application(s) & wait →', { n: s.applications.length }), 'admissions', { cls: 'primary continue', disabled: !s.applications.length }))}
  ${note(s.applications.length < 4 ? t('Aim for 4–8 programs across the odds range. Fit and a named professor help; nothing is guaranteed.') : t('A reasonable spread. Submit when ready, or keep going until the money or the will runs out.'))}
  ${(() => {
    const wrote = Object.values(s.threads).filter(x => x.kind === 'email');
    if (!wrote.length) return '';
    return group(t('Professors you wrote to in the autumn'), `<div class="row wrap">${wrote.map(th => {
      const a = s.advisors.find(x => x.id === th.advisorId); if (!a) return '';
      const sc = schools.find(x => x.id === a.schoolId);
      const replied = threadHasReply(th);
      return `<button class="btn small" data-action="ga-thread" data-id="${a.id}:email" title="${esc(t('Reread the thread'))}">${avatar(a.id, 16)} ${esc(lastName(a.name))} <span class="tiny muted">${esc(sc?.name || '')}</span> ${replied ? tag(t('replied'), 'ok') : tag(t('no reply'), '')}</button>`;
    }).join('')}</div><p class="tiny muted">${t('Naming one of these as your professor of interest is what the “mention the email you sent” box is for.')}</p>`);
  })()}
  ${(() => {
    // Every one of these numbers used to be a hardcoded string, and every one of them had drifted
    // from what the game actually charges: the dropdown said 3 and 7 Energy against a real 4 and 6,
    // the checkbox said +3 against a real +2, and the fee line said $75 against a real $90 — on the
    // one screen where the game asks you to budget. They are read off the same function that takes
    // the money now, so they cannot disagree again.
    const eGeneric = applicationCost(s, 'generic', false).energy;
    const eTailored = applicationCost(s, 'tailored', false).energy;
    const eContact = applicationCost(s, effort, true).energy - applicationCost(s, effort, false).energy;
    return group(t('Settings for the next application'), `<div class="row"><label class="field"><span>${t('Effort')}</span><select id="effort-select">${[['generic', t('Generic application · {n} Energy', { n: eGeneric })], ['tailored', t('Tailored statement · {n} Energy · better odds', { n: eTailored })]].map(([v, l]) => `<option value="${v}" ${effort === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label><label class="check" style="margin-top:14px"><input id="contact-faculty" type="checkbox" ${contact ? 'checked' : ''}> ${t('Mention previous emails where available (+{n} Energy)', { n: eContact })}</label><span class="small muted" style="margin-left:auto">${t('Next')}: ${cost.money ? money(cost.money) : t('fee waived')} · ${contact ? t('up to {n} Energy', { n: cost.energy }) : t('{n} Energy', { n: cost.energy })}</span></div><div class="row" style="margin-top:6px"><span class="small muted">${t('Show')}:</span>${[['all', t('All {n}', { n: schools.length })], ['mine', t('My area')], ['shortlist', t('Researched or emailed ({n})', { n: shortlist.length })], ['applied', t('Applied')]].map(([id, l]) => btn(l, 'ga-filter', { id, attrs: `aria-pressed="${filter === id}"`, cls: `small ${filter === id ? 'primary' : ''}` })).join('')}</div>`);
  })()}
  ${list.length ? '' : note(filter === 'shortlist' ? t('No program notes or emails in this file. You can still apply to any program.') : t('No programs in this view. Try All.'))}
  <div class="program-budget"><span>${t('Energy')} <b>${Math.round(st.energy)}</b> · <b>${money(st.money)}</b></span>
    ${btn(t('Applied')+' '+s.applications.length+' ↑', 'ga-top', { cls:'small' })}
  </div>
  <div class="listview apply-table program-cards"><div class="lv-head"><span>${t('Program')}</span><span>${t('Areas · prelim')}</span><span>${t('Stipend/mo')}</span><span>${t('Rent/mo')}</span><span>${t('Your odds')}</span><span>${t('Professor of interest')}</span></div>${list.map(sc => { const applied = s.applications.find(a => a.schoolId === sc.id); const facs = s.advisors.filter(a => a.schoolId === sc.id); const poi = ui.poi?.[sc.id] || facs.find(a => s.threads[`${a.id}:email`]?.messages?.length)?.id || facs[0].id; const mention = contact && !!s.threads?.[`${poi}:email`]?.messages?.length; const chance = admissionChance(s, sc, { effort, contact: mention, poiId: poi }); const rowCost = applicationCost(s, effort, mention); return `<div class="lv-row" id="program-${sc.id}" tabindex="-1"><span class="school-cell">${crest(sc, 30)}<span><b>${esc(schoolName(sc.name))}</b><br><span class="tiny muted">${esc(t(sc.tagline))}</span></span></span><span class="small">${sc.topics.map(x => esc(topics[x])).join(' · ')}<br><span class="tiny muted">${sc.structure === 'exam' ? t('exam-style') : t('project-style')} · ${t(sc.climate)}</span></span><span><small class="app-label">${t('Stipend/mo')}</small>${money(sc.stipend)}</span><span><small class="app-label">${t('Rent/mo')}</small>${money(sc.rent)}</span><span><small class="app-label">${t('Your odds')}</small>${applied ? tag(applied.effort === 'tailored' ? t('Applied · tailored') : t('Applied'), 'ok') : oddsTag(chance)}</span><span>${applied
      ? (() => { const pa = s.advisors.find(a => a.id === applied.poiId); const th = pa && s.threads[`${pa.id}:email`];
          return `<span class="small">${esc(lastName(pa?.name || ''))}${th ? ` ${btn(`${icon('mail', 12)} ${t('thread')}`, 'ga-thread', { id: `${pa.id}:email`, cls: 'small link', title: t('Read what you wrote and what came back.') })}` : ''}</span>`; })()
      : `<span class="poi-pick"><small class="app-label">${t('Professor of interest')}</small>${facs.map(a => {
          const th = s.threads[`${a.id}:email`];
          const replied = th && threadHasReply(th);
          const title = th ? t('You wrote to them{reply}. Click the envelope to reread the thread.', { reply: replied ? t(' and they replied') : t('; no reply yet') }) : esc(a.comment);
          return `<span class="contacted"><button class="btn small ${poi === a.id ? 'primary' : ''} ${th ? 'contacted-on' : ''}" data-action="ga-poi" aria-pressed="${poi === a.id}" data-id="${sc.id}" data-target="${a.id}" title="${esc(title)}${a.openingsKnown ? ` · ${t('{n} opening(s)', { n: a.openings })}` : ''}">${avatar(a.id, 16)} ${esc(lastName(a.name))}${th ? ` <b class="wrote" title="${esc(t('You have written to them.'))}">✉</b>` : ''}</button>${th ? btn(icon('mail', 12), 'ga-thread', { id: `${a.id}:email`, cls: 'small link thread-peek', title: t('Reread the thread') }) : ''}</span>`;
        }).join('')}${btn(contact ? t('Apply · {n} Energy', { n: rowCost.energy }) : t('Apply'), 'apply', { id: sc.id, cls: 'small primary', disabled: st.money < rowCost.money || st.energy < rowCost.energy, attrs: `data-target="${poi}"` })}</span>`}</span>
      ${s.prep.researched?.[sc.id] ? `<details class="program-notes" data-disclosure="program-${sc.id}"><summary>${t('Read my notes')}</summary>${researched(s,sc)}</details>` : ''}
      </div>`; }).join('')}</div>`;
}

function callButton(s,app) {
  const v=app.interview;
  if(!v) return '';
  const label=v.done?t('Transcript'):interviewTurn(s,app)?.heading || t('Join the call');
  return btn(esc(label),'ga-thread',{id:app.schoolId+':interview',cls:v.done?'small link':'small primary'});
}

export function status(s, ui) {
  const pending = s.applications.filter(a => a.interview && !a.interview.done);
  return `${header(s, ui, t('GradApply — Status'), t('January to March {year}. Interviews, waiting, refreshing. The portal has one button and it is “Refresh.”', {year:cohortYear(s)}), s.phase === 'admissions' ? '' : pending.length ? `<span class="small">${t('{n} interview(s) to do', { n: pending.length })}</span>` : btn(t('Refresh the portal (March decisions) →'), 'decisions', { cls: 'primary continue' }))}
  ${s.phase === 'admissions' ? '' : pending[0]?.interview.story ? (ui.guideOff?note(nextStep(s).detail):'') :
    note(pending.length ? t('Interview invitations arrived. Each is a short video call with your professor of interest: four questions, then a decision you will not hear for weeks.') : t('Nothing to do but wait. Decisions arrive in March; waitlists move in April.'))}
  ${unopened(s).length ? `<div class="updates"><b>${t('{n} update(s) waiting', { n: unopened(s).length })}</b><p class="tiny muted">${esc(t(portalNote))}</p><div class="up-row">${unopened(s).map(a => { const sc = schools.find(x => x.id === a.schoolId); return `<button class="btn update" data-action="decision-open" data-id="${a.schoolId}">${crest(sc, 18)}<span><b>${esc(schoolName(sc.name))}</b><small>${t('View update')}</small></span></button>`; }).join('')}</div></div>` : ''}
  <div class="listview apply-table"><div class="lv-head"><span>${t('Program')}</span><span>${t('Professor of interest')}</span><span>${t('Submitted')}</span><span>${t('Letters')}</span><span>${t('Status')}</span><span></span></div>${s.applications.map(app => { const sc = schools.find(x => x.id === app.schoolId); const poi = s.advisors.find(a => a.id === app.poiId); const late = s.prep.letters.filter(l => l.asked && l.status === 'late').length; return `<div class="lv-row"><span class="school-cell">${crest(sc, 30)}<b>${esc(schoolName(sc.name))}</b></span><span class="small">${avatar(app.interview?.story?poi.name:poi.id, 18)} ${esc(personName(poi))}</span><span class="small">${getLanguage() === 'zh' ? '12 月 15 日' : 'Dec 15'} · ${t(app.effort)}</span><span class="small"><small class="app-label">${t('Letters')}</small>${late ? t('{n} late', { n: late }) : t('on time')}</span><span>${tag(sealed(app) ? t('update waiting') : t(app.status), sealed(app) ? 'warn' : app.status === 'admitted' ? 'ok' : app.status === 'rejected' ? 'bad' : app.status === 'interview' ? 'warn' : 'info')}</span><span>${callButton(s,app)}</span></div>`; }).join('')}</div>`;
}

export function offers(s, ui) {
  const waiting = s.applications.filter(a => a.waitlisted && !a.resolved);
  return `${header(s, ui, t('GradApply — Offers'), t('{n} offer(s). Visit days in April. Decide by April 15; the deadline is real and the weather is not.', { n: s.offers.length }), waiting.length ? btn(t('Wait for the waitlist ({n}) →', { n: waiting.length }), 'wait-april', { cls: 'continue', title: t('Resolve waitlists. About one in three moves.') }) : '')}
  <div class="row" style="margin-bottom:8px">${s.applications.map(a => { const sc = schools.find(x => x.id === a.schoolId); return tag(`${schoolName(sc.name)}: ${sealed(a) ? t('update waiting') : t(a.status)}`, sealed(a) ? 'warn' : a.status === 'admitted' ? 'ok' : a.status === 'waitlisted' ? 'warn' : 'bad'); }).join('')}</div>
  ${cycleComplete(s) && ui.guideOff ? btn(nextStep(s).label, 'close-cycle', { cls: 'primary' }) : ''}
  ${s.offers.map(id => { const sc = schools.find(x => x.id === id); const app = s.applications.find(a => a.schoolId === id); const funding = app?.funding === 'fellowship' ? t('first-year fellowship') : app?.funding === 'RA' ? t('research assistantship') : t('teaching assistantship'); return group(`${esc(schoolName(sc.name))} — ${t('{s}/mo stipend · rent {r} · {f} · {p} prelim', { s: money(sc.stipend), r: money(sc.rent), f: funding, p: sc.structure === 'exam' ? t('exam-style') : t('project-style') })}`, `<div class="row" style="margin-bottom:6px">${crest(sc, 40)}<span class="small muted">“${esc(t(crestMotto(sc)))}” · ${esc(t(sc.tagline))}</span></div><div class="cols two">${s.advisors.filter(a => a.schoolId === id).map(a => { const v = s.threads[`${a.id}:visit`]; return `<div class="offer-card ${a.id === app?.poiId ? 'poi' : ''}"><div class="advisor-card">${avatar(a.id, 48)}<div><b>${t('Prof. {name}', { name: a.name })}</b> ${a.id === app?.poiId ? tag(t('your POI'), 'info') : ''}<div class="small muted">${esc(topics[a.topic])} · ${t('lab of {n}', { n: a.labSize })}${a.fellowship ? ` · ${t('fellowship attached')}` : ''}</div><div class="traits" style="margin-top:4px">${['ambition', 'prestige', 'connections', 'funding'].map(k => `<span>${t(k)}<b title="${band(a[k])}">${dots(a[k])}</b></span>`).join('')}</div></div></div><blockquote>${esc(a.comment)}</blockquote>${a.revealed || a.known?.length ? `<ul class="hint-list">${a.hints.slice(0, a.revealed).map(h => `<li>${t('A student')}: “${esc(t(h))}”</li>`).join('')}${(a.known || []).map(k => `<li>${t('You learned: {fact}.', { fact: k })}</li>`).join('')}</ul>` : ''}<div class="row" style="margin-top:6px">${btn(v?.done ? t('Visit notes') : t('Talk to the professor'), 'ga-thread', { id: `${a.id}:visit`, cls: 'small' })}${btn(a.revealed >= a.hints.length ? t('Students have said enough') : t('Ask a current student (−4)'), 'ask-student', { id: a.id, cls: 'small', disabled: a.revealed >= a.hints.length || s.player.stats.energy < 4 })}${btn(t('Reply to this offer'), 'offer-open', { id: sc.id, cls: 'small primary', attrs: `data-advisor="${esc(a.id)}"` })}</div></div>`; }).join('')}</div>`); }).join('') || `<p class="muted">${t('No offers yet.')} ${waiting.length ? t('The waitlist is your last hope, and it is a chair in a hallway.') : ''}</p>`}`;
}

export function gradApply(s, ui) {
  const sealedLeft = unopened(s).length > 0;
  const tab = sealedLeft ? 'interviews'
    : s.phase === 'admissions' && ui.gaTab === 'interviews' ? 'interviews' : s.phase;
  return { prep: prepare, application: programs, interviews: status, admissions: offers }[tab](s, ui);
}

function callDialog(s,app) {
  const v=app.interview,poi=s.advisors.find(a=>a.id===app.poiId);
  const q=v.done?null:interviewStep(app);
  const active=q && interviewTurn(s,app);
  const you=v.story?playerName(s):t('You');
  const self=v.story?avatar(s.player.name,26):esc(String(you)[0] || 'Y');
  const title=v.story?['MeetMe',active?.heading || t('Transcript'),schoolName(schools.find(x=>x.id===app.schoolId)?.name)].join(' · '):
    t('MeetMe — interview with Prof. {name}',{name:personName(poi)});
  // A single thread can have two hosts. Resolve each turn from its own
  // position, including the two preparation entries, never the active host.
  function turn(row,index) {
    const x=row?interviewTurn(s,app,index):active;
    const who=x?x.byline+' · '+x.heading:lastName(poi?.name || '');
    const them=x?.them || (row?say(s,row.them,row.i18nThem):q.them);
    const answer=row?`
      <div class="tl-msg you"><div><span class="tl-who">${esc(you)}</span><p>${esc(x?.you || say(s,row.you,row.i18nYou))}</p></div><span class="tl-av you-av">${self}</span></div>
      <p class="tl-beat">${esc(x?.reply || say(s,row.reply,row.i18nReply))}</p>`:'';
    return `<div class="tl-turn${row?'':' open'}">
      <div class="tl-msg them"><span class="tl-av">${avatar(x?.seed||poi?.id,26)}</span><div><span class="tl-who">${esc(who)}</span><p>${esc(them)}</p></div></div>
      ${answer}</div>`;
  }
  const log=v.questions.map(turn).join('')+(q?turn(null,v.step):'');
  const choices=q?`<div class="choices">${q.options.map((o,i)=>{
    const hint=o.hint || (o.check?t('{what} check',{what:t(o.check.skill || o.check.stat)}):t('safe'));
    return `<button class="btn choice" data-action="interview" data-id="${esc(o.id)}" data-target="${esc(app.schoolId)}" data-hotkey="${i+1}"><span><kbd>${i+1}</kbd></span><span><b>${esc(o.label)}</b><small>${esc(hint)}</small></span><span class="arrow">→</span></button>`;
  }).join('')}</div>`:`<p class="small muted">${t('The call ends. “We’ll be in touch.” They will be in touch in March.')}</p>`;
  return dialog(esc(title),'chat',`<div class="thread"><div class="thread-log">${log}</div></div>`,choices);
}

export function threadDialog(s, ui) {
  const key = ui.thread; if (!key) return '';
  const [id, kind] = key.split(':');
  const you = t('You');
  if (kind === 'interview') {
    const app=s.applications.find(a=>a.schoolId===id);
    return app?.interview?callDialog(s,app):'';
  }
  const a = s.advisors.find(x => x.id === id); if (!a) return '';
  const th = s.threads[key];
  if (kind === 'email') {
    const opts = !th ? emailOpeners.map(o => ({ id: o.id, label: o.label, cost: o.cost, check: o.check })) : th.stage === 1 && !th.done ? emailFollowUps[th.followUp].map(o => ({ id: o.id, label: o.label, cost: o.cost })) : [];
    return dialog(t('Mail — Prof. {name}', { name: a.name }), 'mail', `<div class="thread">${avatar(a.id, 64)}<div class="thread-log">${(th?.messages || [{ from: 'them', text: t('(no messages yet — choose a template below; the wording is yours in spirit)') }]).map(m => `<div class="msg ${m.from === 'you' ? 'mine' : 'advisor'}"><span class="av">${m.from === 'you' ? 'Y' : esc(a.name[0])}</span><div><div class="who"><b>${m.from === 'you' ? you : t('Prof. {name}', { name: lastName(a.name) })}</b></div><p>${esc(entryText(s, m))}</p></div></div>`).join('')}</div></div>`,
      opts.length ? `<div class="choices">${opts.map((o, i) => `<button class="btn choice" data-action="email" data-id="${o.id}" data-target="${a.id}" data-hotkey="${i + 1}" ${s.player.stats.energy < o.cost ? 'disabled' : ''}><span><kbd>${i + 1}</kbd></span><span><b>${esc(o.label)}</b><small>${t('−{n} Energy', { n: o.cost })}${o.check ? ` · ${t('{what} check', { what: t(o.check.skill) })}` : ''}</small></span><span class="arrow">→</span></button>`).join('')}</div>` : `<p class="small muted">${th?.done ? t('Thread closed. Faculty inboxes are finite.') : ''}</p>`);
  }
  if (kind === 'student') {
    if (!th) return '';
    const opts = th.done ? [] : studentOpeners.filter(o => !th.asked.includes(o.id));
    return dialog(t('Chat — {student} ({name}’s lab)', { student: th.student, name: lastName(a.name) }), 'chat', `<div class="thread">${avatar(th.student, 64, { bg: '#e8dfc8' })}<div class="thread-log">${th.messages.map(m => `<div class="msg ${m.from === 'you' ? 'mine' : ''}"><span class="av">${m.from === 'you' ? 'Y' : esc(th.student[0])}</span><div><div class="who"><b>${m.from === 'you' ? you : esc(th.student)}</b></div><p>${esc(entryText(s, m))}</p></div></div>`).join('')}</div></div>`,
      opts.length ? `<div class="choices">${opts.map((o, i) => `<button class="btn choice" data-action="student" data-id="${o.id}" data-target="${a.id}" data-hotkey="${i + 1}" ${s.player.stats.energy < o.cost ? 'disabled' : ''}><span><kbd>${i + 1}</kbd></span><span><b>${esc(o.label)}</b><small>${t('−{n} Energy', { n: o.cost })} · ${t('mostly true')}</small></span><span class="arrow">→</span></button>`).join('')}</div>` : `<p class="small muted">${t('“Gotta run — group meeting.” The twelve minutes are up.')}</p>`);
  }
  if (kind === 'visit') {
    const opts = th?.done ? [] : visitQuestions.filter(q => !(th?.asked || []).includes(q.id));
    return dialog(t('Visit day — Prof. {name}’s office', { name: a.name }), 'portal', `<div class="scene-strip office"><div class="s-window"></div><div class="s-shelf"></div><div class="s-desk"></div><div class="s-plant"></div><div class="portrait-avatar">${avatar(a.id, 96, { bg: 'transparent' })}</div><span class="scene-caption">${t('VISIT DAY')} · ${esc(schoolName(schools.find(x => x.id === a.schoolId).name).toUpperCase())}</span></div><div class="thread-log" style="max-height:200px">${(th?.messages || [{ from: 'them', text: t('“Thanks for coming out. The weather is not usually like this.” The weather is exactly like this.') }]).map(m => `<div class="msg ${m.from === 'you' ? 'mine' : 'advisor'}"><span class="av">${m.from === 'you' ? 'Y' : esc(a.name[0])}</span><div><div class="who"><b>${m.from === 'you' ? you : t('Prof. {name}', { name: lastName(a.name) })}</b></div><p>${esc(entryText(s, m))}</p></div></div>`).join('')}</div>`,
      opts.length ? `<div class="choices">${opts.map((q, i) => `<button class="btn choice" data-action="visit" data-id="${q.id}" data-target="${a.id}" data-hotkey="${i + 1}" ${s.player.stats.energy < 3 ? 'disabled' : ''}><span><kbd>${i + 1}</kbd></span><span><b>${esc(q.label)}</b><small>${t('−3 Energy · reveals something true')}</small></span><span class="arrow">→</span></button>`).join('')}</div>` : `<p class="small muted">${t('They walk you to the elevator. The elevator is slow. It gives you time to decide nothing.')}</p>`);
  }
  return '';
}
const dialog = (title, ic, body, actions) => `<div class="modal"><section class="dialog" role="dialog" aria-modal="true"><div class="titlebar"><span class="tb-title">${icon(ic, 16)}<span>${title}</span></span><span class="tb-controls">${btn('<i class="glyph">×</i>', 'close-thread', { cls: 'tb-btn', title: t('Close') })}</span></div><div class="body">${body}${actions}</div><div class="buttons">${btn(t('Close'), 'close-thread', { attrs: 'data-default="1"' })}</div></section></div>`;
