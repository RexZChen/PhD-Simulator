import { schools, topics } from '../../data/catalog.js';
import { schoolName } from '../../i18n/companies.js';
import { campus } from '../../data/campus.js';
import { applicationCost } from '../../engine/apply.js';
import { t } from '../../i18n/index.js';
import { avatar, crest } from '../avatars.js';
import { btn, esc, group, money } from '../helpers.js';

function back(s) {
  return s.phase === 'ending' ? btn(t('Back to transcript'), 'open', { app:'dashboard' })
    : btn(t('Back to GradApply'), 'open', { app:'gradapply' });
}

// Before matriculation there is no campus insurance, rent contract or lab.
// The first budget is the one the player is spending down right now.
export function applicantBudget(s, vitals) {
  const { money:balance } = s.player.stats;
  const fee = applicationCost(s,'generic',false).money;
  const shopping = ['prep','application'].includes(s.phase);
  const planning = shopping ? `<p>${t('Four more applications cost {cost} in base fees. That leaves {balance} before tests and processing fees.',
    { cost:money(4*fee), balance:money(balance-4*fee) })}</p>` : '';
  const applications = s.applications.filter(a=> a.opened && a.status === 'admitted');
  const offers = applications.map(a=>{
    const sc = schools.find(x=>x.id === a.schoolId);
    return group(esc(sc.name), `<p>${t('Stipend/mo')} ${money(sc.stipend)} · ${t('Rent/mo')} ${money(sc.rent)}</p>
      <b>${t('{amount} left before tax, groceries and insurance.',{amount:money(sc.stipend-sc.rent)})}</b>`);
  }).join('');
  return `<section class="applicant-life"><h1>${t('Life.exe')} · ${t('Application season')}</h1>
    <div class="cols two"><div>${group(t('In the account'),`<h2>${money(balance)}</h2>
      <p>${t('On the card')} · ${money(s.debt || 0)}</p>
      <p>${t('Base application fees this cycle')} · ${s.applications.length} × ${money(fee)} = ${money(s.applications.length*fee)}</p>
      ${planning}
      ${s.phase === 'prep' && !s.prep?.waiverRolled ? btn(t('Tests & fees'), 'open', { app:'gradapply', attrs:'data-section="logistics"' }) : ''}`)}
      ${offers}</div><div>${group(t('Vitals'),vitals)}<p>${t('No student ID yet. The university gym is looking forward to your mandatory contribution.')}</p></div></div>
    <div class="row">${back(s)}${btn('Campus Wire','open',{app:'browser'})}</div></section>`;
}

// One post at a time, with the applicant's field first. Paging through the
// student forum doesn't spend Energy or draw from the admissions RNG.
export function campusWire(s, ui) {
  const field = s.player.profile.topic;
  const match = sc => s.advisors.some(a => a.schoolId === sc.id && a.topic === field);
  const rotate = rows => {
    if (!rows.length) return rows;
    const cut = (s.seed >>> 0) % rows.length;
    return rows.slice(cut).concat(rows.slice(0,cut));
  };
  const list = [...rotate(schools.filter(match)), ...rotate(schools.filter(sc=>!match(sc)))];
  const index = Math.max(0, list.findIndex(sc => sc.id === ui.campusId));
  const sc = list[index], post = campus[sc.id];
  const who = s.advisors.filter(a=>a.schoolId === sc.id);
  const paging = (label,offset) => btn(label,'campus-post',{id:list[(index+offset+list.length)%list.length].id});
  const visit = ['prep','application'].includes(s.phase)
    ? btn(s.phase === 'prep' ? t('See faculty') : t('View in GradApply'),'open',
      { app:'gradapply', cls:'primary', attrs:`data-school="${sc.id}"` }) : '';
  const comments = [[t('Local resident'), post?.city], [t('Anonymous TA'), post?.gripe], [t('Sixth year'), post?.tell]];
  return `<div class="browser-chrome"><div class="address"><span class="url sunken">news://campus.wire/cs/${sc.id}</span></div></div>
    <section class="campus-wire">
      <header><b>Campus Wire</b><small>${t('Student posts')} · ${index+1} / ${list.length}</small></header>
      <nav>${paging(t('← Previous'),-1)}${paging(t('Next post →'),1)}</nav>
      <article><div class="wire-school">${crest(sc,46)}<div><h2>${esc(schoolName(sc.name))}</h2>
        <small>${who.map(a=>esc(topics[a.topic])).join(' · ')}</small></div></div>
        <p>${esc(t(sc.tagline))}</p><b>${t('Stipend/mo')} ${money(sc.stipend)} · ${t('Rent/mo')} ${money(sc.rent)}</b></article>
      ${comments.filter(([,body])=>body).map(([name,body],i)=>`<div class="wire-comment">
        ${avatar(sc.id+i,34)}<div><b>${esc(name)}</b><p>${esc(t(body))}</p></div></div>`).join('')}
      <footer>${visit}${btn(t('Money'), 'open',{app:'life'})}${back(s)}</footer>
    </section>`;
}
