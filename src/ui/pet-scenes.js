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
      '保洁阿姨要搬家，托你替橘猫“主任”和小狗“大修”找个家。你的房东只准养一只。'),{
      post:tr('Pass on both and share the flyer','自己不养，帮忙转发领养启事'),
      cat:shelter('cat'),dog:shelter('dog'),
    },tr('By the mailboxes','信箱旁的公告栏'));
  const other=info?.name;
  if(key==='walk') return chapter('lab',title,tr('One run left. You reach for the laptop. Major puts a leash on top of it. The two of you have a standing appointment.',
    '还剩一轮实验。六点整，大修把牵引绳放在了键盘上。它是你唯一从不拖堂的领导。'),{
    walk:tr('Walk Major before the next run','先去遛大修，回来再跑实验'),
    pay:tr('Hire a dog walker · $25','请人代遛 · $25'),
    friend:tr(`Ask ${other} to walk Major`,`请 ${other} 帮忙遛大修`),
  },tr('Recurring · Daily','每天重复'));
  if(key==='vet') return chapter('lab',title,tr('Major skipped dinner and breakfast. The vet has a cancellation right in the middle of your seminar. Or you can pay for an evening visit.',
    '大修晚饭没吃，早饭也没碰。兽医那边有人退号，正好撞上研讨会。晚上也能看，得加钱。'),{
    now:tr(`Skip the seminar for the vet · $${vetFees.now}`,`缺席研讨会，马上带大修去看病 · $${vetFees.now}`),
    split:tr(`Take a cab. ${other} takes notes · $${vetFees.split}`,`打车去诊所，请 ${other} 帮记笔记 · $${vetFees.split}`),
    late:tr(`Book the evening vet visit · $${vetFees.late}`,`先开完会，晚上加钱看病 · $${vetFees.late}`),
  },tr('Animal clinic','动物诊所'));
  return chapter('lab',title,key==='monitor'?tr('There used to be a monitor between Chair and the window. You spent three minutes in the bathroom. Chair has a much better view now.',
    '主任看窗外总被显示器挡住。你去倒杯水的工夫，它解决了这个问题。显示器脸朝下，碎了一地。'):
    tr('The monitor goes black. There are two tiny punctures in the cable. Chair is washing the evidence off one paw.',
      '外接屏突然黑了。你从桌底捡出两截显示器线，每截都有一排小牙印。主任正在舔爪子。'),{
    buy:tr(`Buy a replacement · $${replacement[key]}`,`自费买新的 · $${replacement[key]}`),
    wait:tr('Borrow one from the lab tomorrow','今晚收工，明天找实验室借'),
    friend:tr(`Ask if ${other} has a spare`,`先问 ${other} 借个备用的`),
  },tr('Home office','居家办公'));
}
