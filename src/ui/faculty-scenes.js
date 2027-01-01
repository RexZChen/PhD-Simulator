import { schoolName } from '../i18n/companies.js';
import { tr,local,chapter,prof } from './reader-text.js';
import { lastName } from '../engine/state.js';
import { localAlly,slidesReader } from '../engine/network-echo.js';

const rounds={
  target:['One more application','最后一份申请'],
  zoom:['You’re on mute','“您静音了”'],
  visit:['The “free” hour','“自由安排一小时”'],
  letters:['Incomplete','材料不齐'],
  file:['“An exceptional pool”','“本轮申请人非常优秀”'],
  video:['A very short meeting','那场很短的面试'],
  campus:['The department has voted','系里投完票了'],
};
export const facultyName=p=>local(rounds[p.kind==='shortlist'?p.key:p.kind]);

export function facultyView(s,scene) {
  const title=facultyName(scene), f=scene.info;
  if(scene.kind==='target') {
    const us=f[0].region==='us';
    const tier={
      frontier:us?tr('Top R1','顶尖研究型大学'):tr('Flagship','顶尖研究型'),
      research:tr('Research university','研究型大学'),
      regional:tr('Regional university','地区大学'),
    };
    const labels=Object.fromEntries(f.map(target=>{
      const c=target.ally && s.contacts.find(c=>c.id===target.ally);
      const note=c?tr(`Prof. ${lastName(c.name)} is here`,`${lastName(c.name)} 老师在这里任职`):
        ({frontier:tr('Bring a plan for your lab','要写怎么建实验室'),research:tr('Show you can work independently','看你能否独立做研究'),
          regional:tr('Teaching counts','看重教学')})[target.level];
      return [target.level,[schoolName(target.org),tier[target.level]+' · '+note]];
    }));
    return chapter('lab',title,tr(
      'Time for one more tenure-track application. Three tabs open. One cover letter still begins “Dear [NAME].”',
      '还来得及为一所学校单独改教职申请。三个标签页，其中一封求职信的抬头还是“尊敬的［姓名］教授”。'),
      labels,tr('Assistant professor','长聘轨助理教授'));
  }
  const reader=slidesReader(s,f);
  if(scene.kind==='zoom') return chapter('vroom',title,reader?tr(
    `Prof. ${lastName(reader.name)} replies to your email about the slides. “Letter uploaded.” On Vroom they ask, “What would you do without your advisor?”`,
    `${prof(reader)}在改试讲稿的邮件下面回了句“信已上传”。初面第一问，“离开导师，你想做什么？”`):tr(
    'Twenty minutes on Vroom. Six little squares. “What would you do here that you couldn’t do in your advisor’s lab?”',
    '视频面试二十分钟，屏幕上六个人。“你想做什么研究，在导师组里做不了，非得来我们这儿？”'),{
      next:tr('Outline my first grant','讲我打算怎么申请第一笔经费'),
      show:s.counts.collabPapers?tr('Explain my part in our joint paper','拿合写的论文举例，讲清我做了什么'):
        tr('Describe a call I made without my PI','讲一次我独自做的研究决定'),
      teach:tr('Pitch a class I’d teach','从我想开的一门课讲起'),
    },schoolName(f.org));
  if(scene.kind==='visit') return chapter('lunch',title,tr(
    'Campus visit. Coffee at eight, job talk at ten, dean at two. The one hour marked “free” has three invitations.',
    '到校面试。八点喝咖啡，十点做报告，两点见院长。唯一写着“自由安排”的那一小时，收到了三个邀请。'),{
      lunch:tr('Get lunch with the grad students','跟博士生吃午饭'),
      board:tr('Work through a problem at the board','接着讲刚才没讲完的推导'),
      tour:tr('See how much lab space I’d get','去看实验室能放下多少设备'),
    },schoolName(f.org));
  const missing=f.packet.ids.length;
  const withheld=s.flags.withheldBy===f.packet.advisorId;
  const ally=localAlly(s,f);
  const body={
    letters:withheld?tr('All the letters are in except your advisor’s. You know that blank line from grad admissions.',
      '系统还缺导师那封信。看到空着的那一行，你就知道是怎么回事了。'):
      tr(`${missing} letters on file. The portal needs four, including one from a supervisor. Your file never reaches the search committee.`,
      `收到 ${missing} 封信。系统要求四封，含导师那一封。材料没到招聘委员会手上。`),
    file:reader?tr(
      `The portal says “Received” beside Prof. ${lastName(reader.name)}’s letter. ${f.interviews} of ${f.size} get a call. Your phone stays quiet.`,
      `${prof(reader)}的信，系统标了“已收”。${f.size} 份申请，${f.interviews} 人进初面。电话没响。`):
      tr(`${f.size} applications. ${f.interviews} video interviews. You find out they’ve started when a friend asks to borrow your webcam.`,
      `${f.size} 份申请，${f.interviews} 个初面名额。朋友来借摄像头，你才知道他们已经开始面试了。`),
    video:tr(`They’re flying out ${f.visitors} finalists. You find out when the department posts the talks on its calendar.`,
      `系里请了 ${f.visitors} 位候选人到校。你在他们系的公开日历上看到了报告名单。`),
    campus:tr('They went with someone else. The hotel asks whether you enjoyed your stay.',
      '系里选了别人。酒店来信，问您这次住得如何。'),
  }[scene.key];
  const another=scene.options.length>1;
  return chapter('letter',title,body,{
    labs:tr('Contact PIs with funded postdocs','去联系有博后经费的导师'),
    lab:ally?tr(`Ask Prof. ${lastName(ally.name)} about funded postdocs`,`托 ${prof(ally)}打听有经费的博士后岗位`):
      tr('Ask about a funded postdoc','打听有经费的博士后岗位'),
    teach:tr('Apply for teaching jobs','把教学材料转投教学岗'),
    leave:s.journey.searchFrom!=null?tr('Close this faculty search','结束这份教职申请'):another?tr('Sit out the rest of this hiring cycle','这轮不再投了'):tr('Close the tab','关掉这所学校的申请页'),
  },schoolName(f.org));
}
