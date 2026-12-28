import { companions, vetFees, replacement, petTitles } from '../data/pets.js';
import { chapter, tr, local } from './reader-text.js';

function shelter(kind) {
  const {name,adoption,monthly}=companions[kind];
  return [tr('Take '+name[0]+' home',kind==='dog'?'领养小狗“大修”':'领养橘猫“主任”'),
    tr(`$${adoption} now · $${monthly}/mo${kind==='dog'?' + walks':''}`,
      `今天 $${adoption} · 每月 $${monthly}${kind==='dog'?'，每天遛狗':''}`)];
}

export function petView({key,info}) {
  const title=local(petTitles[key]);
  if(key==='roommate')
    return chapter('lab',title,tr('The custodian is moving. Chair, the orange cat on your desk, needs a home. So does a pup named Major. Short for Major Revision.',
      '保洁阿姨要搬家了。你桌上那只橘猫“主任”，还有一条叫“大修”的小狗，都在找领养。房东说，只能有一位。'),{
      post:tr('Pass the flyer around','帮忙转发领养启事'),
      cat:shelter('cat'),dog:shelter('dog'),
    },tr('By the mailboxes','信箱旁的公告栏'));
  const other=info?.name;
  if(key==='walk') return chapter('lab',title,tr('One run left. You reach for the laptop. Major puts a leash on top of it. The two of you have a standing appointment.',
    '还剩一轮实验。你刚伸手去拿电脑，大修把牵引绳放在了键盘上。这个会，六点准时开。'),{
    walk:tr('Go for the walk. The run can wait.','先下楼遛狗，实验晚点跑'),
    pay:tr('Book a walker · $25','请人代遛 · $25'),
    friend:tr(`Ask ${other} to take this lap`,`问问 ${other} 能不能帮忙遛一圈`),
  },tr('Recurring · Daily','每天重复'));
  if(key==='vet') return chapter('lab',title,tr('Major skipped dinner and breakfast. The vet has a cancellation right in the middle of your seminar. Or you can pay for an evening visit.',
    '大修晚饭没吃，早饭也没碰。兽医那边有人退号，正好撞上研讨会。晚上也能看，得加钱。'),{
    now:tr(`Miss the seminar · $${vetFees.now}`,`翘掉研讨会，马上去 · $${vetFees.now}`),
    split:tr(`Cab to the vet. ${other} takes notes · $${vetFees.split}`,`打车去，请 ${other} 帮记笔记 · $${vetFees.split}`),
    late:tr(`Book the evening slot · $${vetFees.late}`,`挂晚上的号 · $${vetFees.late}`),
  },tr('Animal clinic','动物诊所'));
  return chapter('lab',title,key==='monitor'?tr('There used to be a monitor between Chair and the window. An unsupervised three minutes has improved the view.',
    '以前主任看窗外，得绕过外接显示器。你去倒了杯水。现在视野开阔了。'):
    tr('The monitor goes black. There are two tiny punctures in the cable. Chair is washing the evidence off one paw.',
      '外接屏一黑。线材上两排小牙印。主任正在舔爪子，神态自若。'),{
    buy:tr(`Replace it · $${replacement[key]}`,`买个新的 · $${replacement[key]}`),
    wait:tr('Borrow one from the lab tomorrow','明天再去实验室借'),
    friend:tr(`Ask if ${other} has a spare`,`问问 ${other} 家里有没有备用的`),
  },tr('Home office','居家办公'));
}
