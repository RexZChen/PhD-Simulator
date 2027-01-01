import { deskTitle, getLanguage, t } from '../i18n/index.js';
import { paperLetters } from '../data/story.js';
import { scratchStrip,openNow } from './scratch.js';
import { reviewView } from '../engine/paper.js';
import { dateLabel } from '../engine/state.js';
import { esc, btn } from './helpers.js';
import { icon } from './icons.js';
import { campusSky } from './window.js';

const tr=(en,zh)=>getLanguage()==='zh'?zh:en;
const attemptLabel = n => tr(`Submission #${n}`,`第 ${n} 次投稿`);

// Do not even put a letter, an achievement, or a spoiler in the underlying
// DOM. This screen can survive going offline and reopening the application.
export function sealedDesk(s,quiet) {
  const papers=paperLetters(s);
  const title=tr('Decision available','有一封论文决定信');
  const label=openNow(papers.length);
  const entries = papers.map(({project,attempt,file})=>
    `<div class="paper-slip"><small>${esc(file.venue)} · ${attemptLabel(attempt)}</small>
      <h2>${esc(deskTitle(project.title))}</h2></div>`).join('');
  return `<div class="desktop reading-mail ${quiet?'quiet':''}"><div class="modal">
    <section class="dialog paper-packet" role="dialog" aria-modal="true" aria-labelledby="packet-title">
      <div class="titlebar"><span class="tb-title">${icon('mail',16)} OpenRegret</span><span class="tb-right">${esc(dateLabel(s))}</span></div>
      <div class="body">
        <div class="night-sky">${campusSky(s)}<div><small>${esc(s.player.name)}</small><h2 id="packet-title">${title}</h2></div></div>
        <div class="packet-desk">${entries}
          <p>${tr('The preview ends at “We are”.','锁屏上的预览只显示到“我们很”。')}</p>
          ${scratchStrip(papers,btn(`${icon('mail',20)} ${label}`,'story',{id:'read-paper',cls:'primary',attrs:'data-default="1"'}))}
        </div>
      </div>
    </section>
  </div></div>`;
}

export function reviewNotes(reviewers) {
  if (!reviewers?.length) return '';
  const scores=reviewers.map(r=>Number(r.score)).join(' / ');
  return `<details class="story-reviews">
    <summary>${tr('Reviews','审稿意见')} · ${scores}</summary>
    ${reviewers.map((r,i)=>{
      const view=reviewView(r,i);
      return `<blockquote><strong>${esc(view.name)} · ${Number(r.score)}/10</strong> ${esc(view.text)}</blockquote>`;
    }).join('')}
  </details>`;
}

export function paperReceipt(s) {
  if (!s.story?.mail?.open) return '';
  return paperLetters(s).map(({project,attempt,file}) => {
    const no = file.outcome.endsWith('Reject');
    const line=no
      ? (attempt===1 ? tr('You leave the tab open. Someone will have to tell the coauthors.', '你关了邮件，又打开了。还得想想怎么告诉合作者。')
        : tr('The manuscript number changed. The first paragraph didn’t.', '稿件编号换了，第一段没换。'))
      : (attempt>1 ? tr(`${attempt} submissions. One line on the CV.`,`投了 ${attempt} 次。在简历上占一行。`)
        : tr('You read the subject twice before forwarding it.', '转发之前，你把邮件标题读了两遍。'));
    return `<section class="paper-receipt ${no?'returned':'accepted'}" role="status">
      <small>OpenRegret · ${esc(file.venue)} · ${attemptLabel(attempt)}</small>
      <h3>${esc(t(file.outcome))}</h3>
      <b>${esc(deskTitle(project.title))}</b><p>${line}</p>${reviewNotes(file.reviewers)}
    </section>`;
  }).join('');
}
