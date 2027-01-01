import { chapter, tr, local } from './reader-text.js';

const titles={
  car:['Click. Click.','咔哒。咔哒。'],
  breakin:['The missing backpack','背包不见了'],
  low:['Four tries','第四遍'],
  bus:['Arriving now','车辆即将进站'],
  leak:['4:06 a.m.','凌晨四点零六分'],
};

export const setbackName=p=>p?.kind==='setback'?local(titles[p.key]):'';

export function setbackView(s,scene) {
  const title=setbackName(scene);
  const {own,price}=scene.info;
  const cost=s.player.stats.money<price
    ? tr('$'+price+' · balance goes on the card','$'+price+' · 不够的部分刷信用卡')
    : '$'+price;
  switch(scene.key) {
    case 'car': return chapter('rain',title,
      (own?tr('Your $1,100 car won’t start.','你花 1,100 美元买的那辆车打不着火了。'):
        tr('You got a ride to the supermarket. Now the old hatchback won’t start.','搭顺风车来超市，回去时那辆老两厢车打不着火了。'))+
      tr(' Roadside assistance is free. The wait is three hours.\nNaturally, this is the week ice cream was on sale.',
        '免费救援还要等三个小时。\n偏偏今天冰淇淋买一送一。'),{
        wait:tr('Wait three hours for the truck','等救援车'),
        nearby:[tr('Pay for a jump-start across the street','请对面的修车铺来搭电'),cost],
      },tr('Grocery run','超市停车场'));
    case 'breakin': return chapter('lab',title,tr(
      'Someone broke into your apartment. Your backpack and laptop are gone. The last backup of your work is from last night.',
      '住处进了贼，背包连同里面的电脑一起没了。还好，研究资料昨晚刚备份过。'),{
        loan:[tr('Borrow a laptop from the library','去图书馆借台电脑'),tr('Free · pick it up after lunch','免费 · 午饭后才能取')],
        replace:[tr('Buy a refurbished laptop from campus surplus','买一台学校淘汰下来的翻新机'),cost],
      },tr('Student services','学生服务中心'));
    case 'low': return chapter('home',title,tr(
      'For weeks, even putting on shoes to go out for coffee has felt like a lot. A friend sends a photo of their dog. You type “those ears!!” and erase it for the fourth time.',
      '这几周，连穿鞋下楼买杯咖啡都觉得累。朋友发来一张小狗的照片。你打了句“耳朵都立起来啦”，又删了。第四遍。'),{
        clear:tr('Take the afternoon off','推掉下午的事，歇半天'),
        one:tr('Fix one figure and call it a day','今天只改一张图'),
      },tr('Tuesday afternoon','周二下午'));
    case 'bus': return chapter('rain',title,tr(
      'The 6C isn’t running today. On the transit app a little bus rounds the corner, drives right through you and keeps going.',
      '6C 路今天停运。地图上的小巴士倒还在跑，径直穿过了你站的位置。'),{
        transfer:[tr('Take the longer bus route','坐绕远的那班'),tr('Two transfers','换两趟车')],
        cab:[tr('Call a cab to campus','打车去学校'),cost],
      },tr('Campus Transit','校车动态'));
    case 'leak': return chapter('home',title,tr(
      'A drop from the ceiling hits the space bar. You move the laptop.\nThe landlord texts back at seven. “Someone will be there between 8 and 5.”',
      '天花板漏水，正好滴在空格键上。你把电脑挪开了。\n七点，房东回了消息。“师傅今天来，早八到晚五之间。”'),{
        stay:tr('Stay home to let them in','留在家里等人来修'),
        campus:tr('Let maintenance use their key while I’m in lab','我去学校，允许师傅自行进屋维修'),
      },tr('Apartment maintenance','公寓报修'));
  }
}
