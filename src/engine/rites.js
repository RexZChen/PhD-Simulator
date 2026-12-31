import { connection, past, took, transcript } from '../data/degree.js';
import { objectiveRun } from '../data/objectives.js';
import { lastPage, quickRead } from '../data/journey.js';
import { effects } from './state.js';
import { decision, narrate } from './terms.js';
import { circumstance } from './callbacks.js';

// The questions in 214 change. The instructions outside the door never do.
export const riteKinds=['fileCheck','eve','corridor','photoExit','sunday'];

export function fileCheck(s) {
  if(objectiveRun(s) || s.milestones.prelim || s.leaveWeeks || past(s,'fileCheck') ||
     s.month<s.milestones.prelimMonth-3 || s.month>=s.milestones.prelimMonth) return;
  const f=transcript(s);
  const items=[];
  if(f.teaching) items.push('mark');
  if(f.gpa<3) items.push('marks');
  if(!f.example) items.push('sample');
  if(items.length) return decision('fileCheck',[...items,'submit'],f);
}

export function prepareRoom(s) {
  if(s.milestoneKind!=='defense') return;
  const prev=lastPage(s);
  if(prev?.kind==='exam' && prev.ref==='waiting' && prev.month===s.month)
    return decision('corridor',['wait','phone'],prev);
  if(!past(s,'eve') && !quickRead(s))
    return decision('eve',['snacks','slides','sleep']);
}

export function returnToRoom(s) {
  const page=lastPage(s);
  if((page?.kind==='corridor' || page?.kind==='exam' && page.key==='defense') &&
     page.ref==='pass' && s.milestones.defense==='pass' && !past(s,'photoExit'))
    return decision('photoExit',['eat','list','rest'],{month:page.month});
}

export function firstSunday(s,b) {
  if(!past(s,'photoExit') || past(s,'sunday') || !past(s,'letterHome') || b.when<1) return;
  const elapsed=s.epilogue?.done.at(-1)?.year||0;
  const overtime=s.journey.pages.filter(p=>p.choice==='sprint' || p.kind==='deadline' && p.choice==='work').length;
  return decision('sunday',['later','send','walk'],{when:Math.max(1,elapsed),overtime});
}

export const hardQuestion=(s,kind)=>circumstance(s,kind==='defense'?0x7771:0x7772)<
  (kind==='defense'?.07:.23)+(s.advisor.ambition>85?.06:0);

function check(s,p) {
  const changes={
    mark:[{energy:-8,skill:{teaching:4},trust:3},
      'You upload the last grade. The student thanks you for explaining where the two points went.',
      '你录入最后一份成绩。学生回信道谢，终于知道那两分扣在哪儿了。'],
    marks:[{coursework:9,energy:-9,progress:-6},
      'The revised assignment counts. Your GPA moves two decimal places. You take a screenshot.',
      '补交的作业算分了。你把新旧两张成绩单并排放大。小数点后第二位，动了！'],
    sample:[{readiness:6,energy:-9,stress:5},
      'You write up the failed experiment, including the part you had planned to leave out. It takes three pages.',
      '你把失败的实验写了下来，连原本想略过的部分也写了。足足三页。'],
    submit:[{stress:-3,energy:5},
      'The upload works. A green check mark is all the portal is prepared to promise you.',
      '上传成功。绿勾旁边还有一行小字。「已收到，不代表已通过。」'],
  }[p.choice];
  effects(s,changes[0]);
  narrate(s,p,...changes.slice(1));
}

function lastNight(s,p) {
  const plan={
    snacks:[{money:-36,energy:-4,loneliness:-4},
      'At the checkout you count the committee twice. Twelve cans for four people. One person only drinks water.',
      '结账时你又数了一遍委员人数。四个人，十二罐饮料。其中一个人只喝水。'],
    slides:[{energy:-17,health:-6,stress:8,readiness:4},
      'At 4:18 you move a legend two pixels to the left. At 4:26 you move it back.',
      '凌晨四点十八分，你把图例往左挪了两个像素。四点二十六分，又挪回来。'],
    sleep:[{energy:12,stress:-6,hope:4},
      'You set three alarms. You wake up before all of them.',
      '设了三个闹钟。你比它们醒得都早。'],
  }[p.choice];
  effects(s,plan[0]);
  narrate(s,p,...plan.slice(1));
}

function photograph(s,p) {
  const plan={
    eat:[{hope:9,loneliness:-10,stress:-8},
      'A friend hands you a paper plate. “You can stop smiling now.” The first photo you keep is a blurry one.',
      '朋友递来纸盘。“可以不用笑了。”你最后留下来的，偏偏是那张糊的。'],
    list:[{stress:8,energy:-6,readiness:3},
      'You type “1.” The cursor waits. It occurs to you that nobody has asked for a list.',
      '你敲下“1.”，手指在键盘上悬了半天。没人再等你列下周的计划了。'],
    rest:[{stress:-9,health:5,hope:4},
      'You leave the laptop in your bag. Halfway home, you touch the zipper to check it’s still there.',
      '电脑留在包里。走到半路，你隔着拉链摸了一下，确认它还在。'],
  }[p.choice];
  effects(s,plan[0]);
  narrate(s,p,...plan.slice(1));
}

function sunday(s,p) {
  const hadWork=took(s,'photoExit','list');
  if(p.choice==='send') {
    effects(s,{dependency:5,trust:4,hope:connection(s)>60?2:-2});
    const old=s.story.joined?.advisorId!==s.advisor?.id;
    narrate(s,p,...(old?
      ['You send an update to your last advisor. “It’s Sunday,” they write. Both of you are online.',
        '你把周报发给了带你毕业的那位导师。对方秒回，“今天周日啊。”你们俩的头像都绿着。']:
      ['“Thanks, but go enjoy your weekend.” You read the sentence twice, trying to find the task.',
        '“收到。周末愉快。”你读了两遍，又点了一下「展开全文」。真没派活。']));
    return;
  }
  if(p.choice==='walk') {
    effects(s,{stress:-10,health:5,hope:9,loneliness:-5});
    narrate(s,p,...(hadWork?
      ['You take a walk without counting the steps. By spring you can get as far as the river before checking your phone.',
        '你出去走了走，没有记步数。到春天，已经能走到河边再看手机了。']:
      ['The bakery is open on Sundays. You’ve lived here for years. You didn’t know.',
        '原来面包店星期天也营业。以前你从没在这个时间经过。']));
    return;
  }
  effects(s,{dependency:-7,hope:6,stress:-6});
  narrate(s,p,'The report sits in Drafts until Monday. On Monday you delete it. Nothing happens.',
    '周报在草稿箱里躺到了周一。周一，你把它删了。什么事也没发生。');
}

export function playRite(s,p) {
  if(p.kind==='fileCheck') return check(s,p);
  if(p.kind==='eve') return lastNight(s,p);
  if(p.kind==='photoExit') return photograph(s,p);
  if(p.kind==='sunday') return sunday(s,p);
  if(p.kind==='corridor') {
    effects(s,p.choice==='wait'?{stress:-4,loneliness:-3}:{stress:5,pressure:4});
    // The vote itself is committed by the reader after this pause. Opening
    // history in the hallway cannot reveal a verdict that hasn't happened.
    return;
  }
  throw new Error('Unknown examination scene');
}
