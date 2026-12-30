import { schools } from '../data/catalog.js';
import { fridays } from '../data/story.js';
import { echoFacts } from '../data/echoes.js';
import { trackEndings } from '../data/endings.js';
import { lifeAfter } from '../data/elsewhere.js';
import { destinations } from '../data/placements.js';
import { buddy } from '../engine/buddy.js';
import { t } from '../i18n/index.js';
import { tr, local, prof } from './reader-text.js';

const prior=s=>s.story?.echo;
const school=id=>schools.find(a=>a.id===id)?.name;
const selectable=(scene,id)=>scene.options.some(o=>o.id===id);

// The little mark belongs on one actual offer. A previous admission can
// never reveal an unopened envelope or tell us how a waitlist will resolve.
export function wasMyOffer(s,scene,id) {
  const old=prior(s);
  if(scene.kind!=='offer' || id!==old?.schoolId) return false;
  const offered=scene.options.find(o=>o.id===id)?.detail;
  if(!offered) return false;
  const f=old.facts;
  if(!f) return true; // Older bookmarks recorded the campus alone.
  return !!f.advisor && f.advisor===offered.advisor?.id &&
    f.again===!!s.flags.secondCycle && f.april===!!s.april;
}

const marked={
  fund:{
    apply:['You applied in your own name.','你投了自己的奖学金。'],
    help:['You wrote the grant section.','你帮导师写了本子。'],
    paper:['You kept the night for your figure.','那晚，你留给了自己的图。'],
  },
  internSearch:{
    tell:['You told your advisor first.','你先告诉了导师。'],
    private:['You kept the interview off the lab calendar.','那场面试没写进组里的日历。'],
    pass:['You gave the summer to the paper.','那个夏天，你留给了论文。'],
  },
  rupture:{
    repair:['You asked to try again.','你决定再谈一次。'],
    file:['You took it to the department.','你找了系里。'],
  },
  referral:{
    call:['You let them make the call.','你让导师打了那通电话。'],
    own:['You sent it yourself.','你自己按了发送。'],
  },
  direction:{
    academic:['You started an academic portfolio.','你开始准备教职材料。'],
    industry:['You wanted to try industry.','你想先试试业界。'],
    open:['You left this box blank.','这一栏，你留了白。'],
  },
  photoExit:{
    eat:['You shared the last slice.','你和同门分了蛋糕。'],
    list:['You started a new list.','你又列了张清单。'],
    rest:['You shut the laptop.','你合上电脑，回家了。'],
  },
};

// These hints recall the previous action only. Even a failed plan is a
// choice the player made. Its result belongs exclusively to the epilogue.
export function decisionEcho(s,scene) {
  const old=prior(s);
  if(!old) return '';
  const f=old.facts;
  const kind=scene.kind;
  if(kind==='motivation') return tr('“'+t(old.title)+'”. What brings you back?',
    '「'+t(old.title)+'」。这趟打算图点什么？');
  if(kind==='route') {
    const route=s.flags.secondCycle?(f?.again && old.route):f?f.first:old.route;
    if(!route || !selectable(scene,route)) return '';
    return route==='rent'?tr('You put rent first.','你先算了房租。'):tr('You chose the lab first.','你优先选了导师。');
  }
  if(kind==='friday') {
    const i=s.story.choices.length;
    const id=old.choices[i];
    if(!selectable(scene,String(id)) || (i && old.choices[i-1]!==s.story.choices[i-1])) return '';
    if(f && (i!==0 && i!==4 || !f.peer || f.peer!==buddy(s)?.name || old.schoolId!==s.story.joined?.schoolId)) return '';
    return local(fridays[i]?.options[id]?.label);
  }
  if(!f) return '';
  if(kind==='term' && scene.key==='term0' && old.schoolId===s.program?.id && f.advisor===s.advisor?.id) {
    const choice=f.terms[0];
    if(choice==='sprint' && selectable(scene,'sprint')) return tr('You gave your Saturdays to the paper.','你把周六交给了论文。');
    if(['kept','lost'].includes(choice) && selectable(scene,'movie')) return tr('You made plans to see the film.','你打算去看那场电影。');
    return '';
  }
  let id;
  if(kind==='direction') id=f.direction;
  else if(kind==='photoExit') id=f.photo;
  else if(Object.hasOwn(f.meetings,kind)) {
    const [advisor,choice]=f.meetings[kind];
    if(advisor===s.advisor?.id) id=choice;
  }
  return id && selectable(scene,id)?local(marked[kind][id]):'';
}

function destination(id) {
  if(!id?.startsWith('phd_')) return '';
  const role=id.slice(4);
  if(Object.hasOwn(trackEndings,role)) return t(trackEndings[role].title);
  const [path,end]=role.split('_');
  return local(lifeAfter[path]?.choices[end]?.[1]);
}

function result(a,b) {
  if(a.degree!==b.degree) {
    if(a.degree==='applicant') return tr('Last time, admissions was the last chapter. This time you made the class list.',
      '上次，故事停在申请季。这次，点名册上有你了。');
    if(b.degree==='applicant') return tr('In the other copy, there was a September on campus.','另一份档案里，有一个开学的九月。');
    if(b.degree==='phd') return tr('This copy has a doctoral diploma tucked inside.','这回，文件夹里多了一张博士学位证。');
    if(a.degree==='phd') return tr('The other copy has a doctorate in it.','另一份档案里，夹着一张博士学位证。');
    if(b.degree==='ms') return tr('This time you took home a master’s.','这回，你带走了硕士学位。');
  }
  const old=destination(a.ending);
  if(old && a.ending!==b.ending) return tr(`The other draft ended with “${old}.”`,`上次，最后一行写着「${old}」。`);
  if(a.region!==b.region && Object.hasOwn(destinations,a.region) && Object.hasOwn(destinations,b.region)) {
    const from=local(destinations[a.region]),to=local(destinations[b.region]);
    return tr(`The address changed from “${from}” to “${to}.”`,`去向一栏，从「${from}」改成了「${to}」。`);
  }
  if(a.degree==='applicant' && b.degree==='applicant') return tr('Two copies of the statement. Neither has a campus address.',
    '两份个人陈述，都没能填上校园地址。');
  if(old && a.ending===b.ending) return tr('The last line is the same.','最后一行，和上次一样。');
  return '';
}

function office(s,a,b) {
  const old=prior(s).schoolId,now=s.story.joined?.schoolId;
  if(!old || !now) return '';
  if(old!==now && school(old) && school(now))
    return tr(`You started at ${school(old)} last time and ${school(now)} this time.`,
      `入学第一站，从 ${school(old)} 换成了 ${school(now)}。`);
  if(!a.advisor || !b.advisor) return '';
  const faculty=id=>s.advisors.find(advisor=>advisor.id===id);
  if(a.advisor!==b.advisor && faculty(a.advisor) && faculty(b.advisor))
    return tr(`Same school. You started with ${prof(faculty(a.advisor))} then, ${prof(faculty(b.advisor))} now.`,
      `同一所学校，上回进了 ${prof(faculty(a.advisor))} 的组，这回进了 ${prof(faculty(b.advisor))} 的组。`);
  if(a.changed!==b.changed) return b.changed?
    tr('This time the first and last advisors on file have different names.','这回，入学和离校时的导师栏写着两个名字。'):
    tr('Last time your advisor changed. This time the first and last names match.','上回换了导师。这回，导师栏起初和最后是同一个名字。');
  if(a.school!==b.school && school(a.school) && school(b.school))
    return tr(`The last campus was ${school(a.school)} then, ${school(b.school)} now.`,
      `最后一所学校，上次是 ${school(a.school)}，这回是 ${school(b.school)}。`);
  if(a.school && b.school && (a.school===old)!==(b.school===now))
    return b.school===now?tr('Last time, the school on your student ID changed.','上回，学生证上的校名变了。'):
      tr('This time your last student ID bears a different school name.','这回，最后一张学生证上换了校名。');
  return '';
}

function ordinary(s,a,b) {
  const old=prior(s).choices[0],now=s.story.choices[0];
  const before=a.terms[0],after=b.terms[0];
  if(before==='lost' && after==='kept') return tr('This time you have a ticket stub for the film you missed.','上回没看成的电影，这次留下了票根。');
  if(before==='sprint' && after==='kept') return tr('Last time you worked Saturdays. This time there’s a cinema ticket in the drawer.',
    '上回的周六用来赶论文。这回，抽屉里多了一张电影票。');
  if(before==='kept' && after==='sprint') return tr('Last time there was a film. This time the paper got your Saturdays.',
    '上回还有场电影。这回，论文占了周六。');
  if(old===1 && now===0) return tr('Last time you went upstairs. This time you sat down for lunch.','上回你上了楼。这回，你坐下来吃了午饭。');
  if(old===0 && now===1) return tr('Last time you sat down for lunch. This time you took the stairs.','上回你坐下来吃了午饭。这回，你拿起本子上了楼。');
  if(a.sunday==='send' && b.sunday==='walk') return tr('Last time you sent a Sunday update. This time you went for a walk.',
    '上回周日你还在发周报。这回，你出去走了走。');
  const [then,nowCount]=[a,b].map(f=>f.terms.filter(x=>x==='sprint').length);
  if(then!==nowCount && a.terms.some(Boolean) && b.terms.some(Boolean))
    return tr(`You scheduled weekend writing for ${then} term${then===1?'':'s'} last time, ${nowCount} this time.`,
      `「周末赶论文」，上回选了 ${then} 次，这回选了 ${nowCount} 次。`);
  if(old===0 && now===0 && a.peer && b.peer) {
    const [first,second]=[a.peer,b.peer].map(name=>name.split(' ')[0]);
    if(a.peer===b.peer) return tr(`Both calendars say lunch with ${first} at 12:04 on Friday.`,`两份日历里，周五 12:04 都留给了 ${first}。`);
    if(first!==second) return tr(`Friday, 12:04. Lunch with ${first} then, ${second} now.`,`周五 12:04，上回的饭搭子是 ${first}，这回是 ${second}。`);
  }
  return '';
}

export function endingEcho(s) {
  const old=prior(s);
  if(!old || s.phase!=='ending' || !s.ending) return '';
  const a=old.facts,b=echoFacts(s);
  if(!a || !b) return tr(`Last time, the file ended with “${t(old.title)}.”`,`上次，最后一行写着「${t(old.title)}」。`);
  return [result(a,b),office(s,a,b),ordinary(s,a,b)].filter(Boolean).join('\n');
}
