import weights from '../data/buddy-model.json' with { type: 'json' };
import { exchanges, invitations, outings } from '../data/buddy.js';
import { examples, inviteFor, tokens, voices, prompt, step, logit, unpack } from './buddy-language.js';
import { activePeers, activeProject, chat, effects, log, firstName } from './state.js';
import { random } from './probability.js';
import { getLanguage, t } from '../i18n/index.js';

// A damaged or unsupported model must never stop the game from loading.
let model;
try { model = unpack(weights); } catch { model = null; }
export const localLine = pair => pair[getLanguage() === 'zh' ? 1 : 0];
export const lastBuddy = s => s.chatMessages.findLast(m=>m.buddy);
export function buddy(s) {
  const peers = activePeers(s);
  const last = lastBuddy(s);
  return peers.find(p=>p.id === s.story?.tablePeer) || peers.find(p=>p.id === last?.senderId) || peers[0];
}
export function buddyTopic(s) {
  const p = activeProject(s), stats = s.player.stats;
  const story = s.story;
  if (story?.tablePeer && story.choices.length === 1 && s.month === story.lastFriday &&
      buddy(s)?.id === story.tablePeer) return story.choices[0] === 0 ? 'stayed' : 'missed';
  if (p?.status === 'Rejected') return 'rejected';
  if (p?.status === 'Accepted' && !p.prior) return 'accepted';
  if (stats.energy < 20 || stats.health < 40) return 'tired';
  if (stats.money < 450 || s.debt > 200) return 'cash';
  if (s.month === 0) return 'arrive';
  if (s.crunch?.kind || s.crunch?.type === 'prelim' || s.crunch?.type === 'defense') return 'exam';
  if (p?.kind === 'thesis') return 'thesis';
  if (p?.status === 'Submitted') return 'review';
  if (s.player.hidden.loneliness > 54) return 'homesick';
  if (s.requests.some(r=>r.status==='open') || s.relationship.conflict > 50) return 'meeting';
  return p ? 'work' : 'homesick';
}

// Constrain each step to grounded phrases for this subject. Campus anecdotes
// have a particular punchline, so keep that pair together. Other prompts can
// recombine observations. Don't immediately repeat a phrase or a whole DM.
export function generate(topic, voice, rng, past = []) {
  const rows = examples[topic], sequence = [];
  if (!model) return rows[Math.floor(random(rng)*rows.length)];
  let hidden = new Float64Array(model.size);
  for (const token of prompt(topic,voice)) hidden = step(model,token,hidden);
  for (let i=0; i<3; i++) {
    let options = [...new Set(rows.map(row=>row[i]))];
    if (i===1 && ['campus','arrive'].includes(topic)) options = [rows.find(row=>row[0]===sequence[0])[1]];
    // Prefer a new activity over a globally unique sentence. When the only
    // unseen endings are the two just offered, repeating either feels broken.
    const recent = past.slice(-2);
    const fresh = options.filter(id=>!recent.some(row=>row[i]===id));
    if (fresh.length) options = fresh;
    if (i===2) {
      const newLines = options.filter(id=>!past.some(prev=>prev[0]===sequence[0] && prev[1]===sequence[1] && prev[2]===id));
      if (newLines.length) options = newLines;
    }
    const scores = options.map(id=>logit(model,hidden,id));
    const max = Math.max(...scores);
    const probs = scores.map(score=>Math.exp((score-max)/3));
    let left = random(rng) * probs.reduce((a,b)=>a+b,0);
    const token = options.find((_,j)=>(left-=probs[j])<=0) ?? options.at(-1);
    sequence.push(token);
    hidden = step(model,token,hidden);
  }
  return sequence;
}

const post = (s, who, pair, mine, rng, extra={}) =>
  chat(s,'dm:'+who.id,mine ? s.player.name : who.name,localLine(pair),{
    mine, read:true, buddyLine:true, senderId:mine ? null : who.id, allowedReplyIds:[], i18n:{pair}, ...extra,
  },rng);
// Authored callbacks live in the same DM as generated invitations. Writing
// one never consumes this month's invitation or rolls the academic RNG.
export function tableChat(s,answer) {
  const first = s.story.choices.length === 1;
  const who = first ? buddy(s) : activePeers(s).find(p=>p.id===s.story.tablePeer);
  if (!who) return;
  if (first) s.story.tablePeer = who.id;
  const msg = [
    [['I got the recurring invite. Did you mean to set the end date to “never”?','收到例会邀请了。结束日期填“永不”，你认真的？'],
      ['We were still there at one. I left my number in case you came back.', '我们一点还在。怕你回来找不着人，就把号码留给你了。']],
    [['I circled the odd point on your plot. Keep that copy. Someone’s going to ask about it.', '我把图上那个奇怪的点圈起来了。留好这份，早晚有人要问。'],
      ['Keep that half page. The first reviewer will spend two pages asking the same question.', '留着那半页纸。第一个审稿人会用两页纸问同一个问题。']],
    [['I put your name back in the file. Someone had helpfully sorted the authors by office number.', '我把你的名字放回去了。有人好心地按办公室门牌号排了作者顺序。'],
      ['The custodian left two chairs out for next week.', '保洁员帮忙留了两把椅子，下周用。']],
    [['The lunch invoice came back. They need a list of learning outcomes.', '餐费发票退回来了。还得附一份学习成果清单。'],
      ['They asked if the room could be empty again on Tuesday. Reshoots.', '他们问周二能不能再空一次。要补拍。']],
    [['The applicant asked for your spreadsheet. I sent the version with utilities.', '那位申请者来要你的表格了。我发了算上水电的那版。'],
      ['We kept the question on the board. Nobody has had the heart to erase it.', '那个问题还留在白板上。没人舍得擦。']],
  ][s.story.choices.length-1]?.[answer];
  if (msg) post(s,who,msg,false,{rng:(s.seed^s.month^0x2028)>>>0},{friday:true,read:false});
}
const ready = (s,who,id) => s.phase === 'playing' && s.stage === 'plan' && !s.event && !s.pushback && who && who.id === id;
const unavailable = () => new Error(t('That action is unavailable.'));
// Both the decoder and the message clock use a private stream. Opening a
// conversation or changing languages must never reroll a paper or an exam.
export function sendBuddy(s,id,topic) {
  const who = buddy(s);
  if (!ready(s,who,id) || lastBuddy(s)?.month === s.month || ![buddyTopic(s),'friend','campus'].includes(topic)) throw unavailable();
  const past = s.chatMessages.filter(m=>m.buddy?.topic===topic && m.senderId===id).map(m=>m.buddy.tokens);
  const rng = { rng:(s.seed ^ Math.imul(s.month+1,0x9e3779b1) ^ (id.charCodeAt(id.length-1)<<9)) >>> 0 };
  const voice = [...who.name].reduce((n,c)=>n+c.charCodeAt(0),0)%voices;
  const seq = generate(topic,voice,rng,past);
  const pair = [0,1].map(lang=>seq.map(i=>tokens[i][lang]).join(lang ? '' : ' '));
  post(s,who,exchanges[topic].prompt,true,rng);
  post(s,who,pair,false,rng,{buddy:{topic,tokens:seq,offer:inviteFor[seq[2]]}});
}

export function outingFor(m) {
  const offer = m?.buddy?.offer;
  return Object.hasOwn(invitations,offer) ? outings[invitations[offer][0]] : null;
}
export function answerBuddy(s,id,answer) {
  const m = lastBuddy(s), who = buddy(s), activity = outingFor(m);
  if (!ready(s,who,id) || !activity || m.senderId!==id || m.month!==s.month || m.buddy.answer ||
    !['yes','later'].includes(answer)) throw unavailable();
  if (answer==='yes') {
    if (s.player.stats.energy < -(activity.effects.energy || 0) || s.player.stats.money < -(activity.effects.money || 0)) throw unavailable();
    effects(s,{...activity.effects, bond:2},who);
    const pair = activity.stayed.map(body=>firstName(who.name)+' · '+body);
    log(s,localLine(pair),false,{pair});
  }
  const reply = answer==='yes' ? ['Yes. Give me a minute.', '好，等我一下。'] : ['Another day? Thanks for asking.', '改天吧。谢谢你约我。'];
  m.buddy.answer = answer;
  post(s,who,reply,true,{rng:s.month+37},{replyTo:m.id});
}

export function validBuddy(m) {
  if (m.buddy === undefined) return true;
  const b = m.buddy;
  return !!b && Object.hasOwn(exchanges,b.topic) && Object.hasOwn(invitations,b.offer)
    && typeof m.senderId === 'string' && Array.isArray(b.tokens) && b.tokens.length===3
    && b.tokens.every(i=>Number.isSafeInteger(i) && i>=0 && i<tokens.length)
    && [undefined,'yes','later'].includes(b.answer);
}
