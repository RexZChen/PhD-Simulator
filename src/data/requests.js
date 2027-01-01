// Advisor requests: tasks that arrive in Lab Chat with a due date. Doing them costs Energy now;
// ignoring them costs relationship later. Tone scales with the advisor's traits and pressure.
export const requests = [
  { id: 'figure', kind: 'figure', due: 1, weight: 1.2, cost: { energy: 4 }, reward: { satisfaction: 4, writingQuality: 2 }, penalty: { satisfaction: -5 }, conditions: { hasProject: true, minProgress: 20 },
    text: ['Can you redo Figure 2 with the color scale from the paper I sent? Sorry, the other paper I sent.', 'Fig 3 needs error bars. And a different y-axis. And, ideally, a different result.'] },
  { id: 'baseline', kind: 'experiment', due: 1, weight: 1.1, cost: { energy: 6, progress: -2 }, reward: { evidence: 5, satisfaction: 5 }, penalty: { satisfaction: -6, pressure: 4 }, conditions: { hasProject: true, minProgress: 25 },
    text: ['We need one more baseline before Thursday. Should be quick.', 'Can you run the same comparison on the second dataset? While you’re in there, maybe the third?'] },
  { id: 'slides', kind: 'slides', due: 1, weight: 1, cost: { energy: 5 }, reward: { satisfaction: 6, readiness: 3, academicCapital: 2 }, penalty: { satisfaction: -6 }, conditions: {},
    text: ['Can I get 5–6 slides on your project for my talk at {company}? Tonight would be great. Tomorrow at the latest.', 'I’m presenting to the department chair. Can you send me 3 slides that make your project sound finished?'] },
  { id: 'review', kind: 'review', due: 2, weight: .9, cost: { energy: 6 }, reward: { trust: 4, skill: { research: 1 } }, penalty: { trust: -4 }, conditions: { minMonth: 3 },
    text: ['Can you review these two papers for me? Due Sunday. Good training.', 'Can you take these two reviews this weekend? Be kinder than they were to us.'] },
  { id: 'help_student', kind: 'help', due: 1, weight: .8, cost: { energy: 5, progress: -2 }, reward: { trust: 3, labBond: 8 }, penalty: { satisfaction: -4, labBond: -4 }, conditions: { minLabSize: 6 },
    text: ['{labmate} can’t get the pipeline to run. Can you spend a couple days debugging it together this week?', 'Please help {labmate} get their eval running. Their deadline is before yours.'] },
  { id: 'grant', kind: 'writing', due: 1, weight: .8, cost: { energy: 5 }, reward: { trust: 6 }, penalty: { satisfaction: -5, trust: -2 }, conditions: { maxFunding: 75 },
    text: ['Can I get two paragraphs on your project for the grant renewal by Friday? Make it sound like we planned this.', 'Please write up your results for the proposal. We can put them under “Preliminary.” Very preliminary.'] },
  { id: 'demo', kind: 'demo', due: 1, weight: .7, cost: { energy: 4 }, reward: { academicCapital: 3, satisfaction: 4 }, penalty: { satisfaction: -4 }, conditions: { hasProject: true, minProgress: 40 },
    text: ['Can you demo for the visitors from {company} on Wednesday? Have a recording ready in case they ask to see it work twice.', 'The dean is touring the lab. Please have something on the screen that moves.'] },
  { id: 'read', kind: 'reading', due: 1, weight: .9, cost: { energy: 3 }, reward: { trust: 2, skill: { research: 1 } }, penalty: { trust: -3 }, conditions: {},
    text: ['Can you read this before we meet tomorrow? It’s short. Only 34 pages.', 'I found a 2009 dissertation that might’ve beaten us to it. Read Chapters 3–6 before we meet?'] },
  { id: 'reschedule', kind: 'schedule', due: 1, weight: .9, cost: { energy: 3, stress: 4 }, reward: { satisfaction: 3 }, penalty: { satisfaction: -3 }, toxicPenalty: { satisfaction: -6, conflict: 3 }, conditions: { minCadence: 'monthly' },
    text: ['Can we move our meeting to Sunday at 9 p.m.? Only slot I’ve got this week.', 'Moved our meeting to Thursday at 7:30 a.m. Bring the numbers. I’ll bring coffee.'] },
  { id: 'email', kind: 'email', due: 1, weight: 1, cost: { energy: 2 }, reward: { trust: 2 }, penalty: { trust: -3, satisfaction: -2 }, conditions: {},
    text: ['Can you reply to our collaborators ASAP? They think we ghosted them. (We did.)', 'Can you answer the email from {company}? Be friendly. Please don’t agree to any more deliverables.'] },
  { id: 'seeds', kind: 'experiment', due: 2, weight: 1, cost: { energy: 8 }, reward: { evidence: 8, reproducibility: 6, satisfaction: 4 }, penalty: { satisfaction: -6, pressure: 4 }, conditions: { hasProject: true, minProgress: 45 },
    text: ['Rerun everything with five random seeds. Reviewers will ask, and they’ll be right.', 'One seed is a lucky day. Can you get me results for five seeds by Monday?'] },
  { id: 'ablation', kind: 'experiment', due: 2, weight: .9, cost: { energy: 6 }, reward: { evidence: 6, satisfaction: 3 }, penalty: { satisfaction: -5 }, conditions: { hasProject: true, minProgress: 40 },
    text: ['Can you run the ablation we discussed? Take out the new component and see how much worse it gets.', 'Run the model without each component in turn. We should probably check which part of our contribution actually contributes.'] },
  { id: 'related', kind: 'writing', due: 2, weight: .8, cost: { energy: 5 }, reward: { writingQuality: 5, satisfaction: 3 }, penalty: { satisfaction: -4 }, conditions: { hasProject: true, minDraft: 20 },
    text: ['Related Work looks thin. Can you add 20 citations? Make sure we cover the area chair’s group. Twice.', 'Related Work reads like we invented the field. Can you cite at least three people who’d disagree?'] },
  { id: 'cover', kind: 'teaching', due: 1, weight: .6, cost: { energy: 6 }, reward: { trust: 5, skill: { teaching: 2 } }, penalty: { satisfaction: -5 }, conditions: { season: 'teaching' },
    text: ['Can you cover my lecture Thursday? I’m traveling. The slides are mostly done. Ignore the dates.', 'Can you teach my undergrad class next week? Eighty minutes. I’ve already told them we’ll have a guest speaker.'] },
  { id: 'babysit', kind: 'experiment', due: 1, weight: .9, cost: { energy: 5, stress: 3 }, reward: { satisfaction: 5, evidence: 3 }, penalty: { satisfaction: -5 }, conditions: { hasProject: true, minProgress: 30, topicsIn: ['ml', 'nlp', 'robotics', 'systems'] },
    text: ['Can you keep an eye on the runs this weekend? Just check every few hours. Overnight too.', 'Please watch the sweep and restart any jobs that crash. Based on last time, set an alarm for 3 a.m.'] },
  { id: 'letter_draft', kind: 'writing', due: 1, weight: .5, cost: { energy: 4 }, reward: { academicCapital: 3, trust: 2 }, penalty: { trust: -2 }, conditions: { months: [10, 11, 12, 1] },
    text: ['Can you draft your fellowship letter and send it over? I’ll add adjectives.', 'Please write a first draft of your own recommendation. Be generous but plausible. I’ll sign it.'] },
];
export const requestById = Object.fromEntries(requests.map(r => [r.id, r]));

export const pushbackLines = {
  success: ['“…Fine. Next week, then.”', '“OK. Not urgent.” It was, apparently, not urgent.', '“Good point.” Two words you will frame.'],
  failure: ['“I need this. Please.”', '“If you want to be competitive—”', '“This is part of the job.”'],
};
export const declineLines = { mild: ['“Understood.”', '“OK. Noted.”'], sharp: ['“Noted.” One word, no period, somehow.', '“I see.” Two words. A door closing.'] };
export const expireLines = ['“Did you see my message?”', '“?”', '“Following up on the below.”', '“Still waiting on this.”'];

// Indexed for translation: lines picked from here are stored in the run by reference.
import { registerCatalog } from '../i18n/index.js';
registerCatalog('requests', requests);
