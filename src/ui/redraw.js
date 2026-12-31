import { backgrounds,topics } from '../data/catalog.js';
import { canDive,diyFields } from '../engine/redraw.js';
import { tradition,origin,countryNames } from '../data/tradition.js';
import { familyMeans } from '../engine/elsewhere.js';
import { t } from '../i18n/index.js';
import { tr,local } from './reader-text.js';
import { esc } from './helpers.js';

const labels={
  origin:['Home country','来自哪里'],background:['Before the PhD','之前的经历'],topic:['Field','研究方向'],
  household:['Household','家庭状况'],tradition:['A date to keep','留给自己的日子'],means:['Family finances','家境'],
  strength:['Strong suit','擅长什么'],publications:['Prior paper','入学前有论文'],firstGen:['First-generation student','第一代大学生'],
  ambition:['Plans','将来的打算'],
};
const options={
  origin:countryNames,
  means:{tight:['Little to spare','家里也比较紧'],ordinary:['Getting by','普通家庭'],business:['Family business','有家族企业']},
  household:{alone:['On my own','独居'],partner:['Together','和伴侣一起'],partnerFar:['Long distance','异地恋'],
    kids:['With a child','有孩子'],parent:['Caring for a parent','照顾父母']},
  tradition:{lunar:['Lunar holidays','农历节日'],iftar:['Breaking the fast','斋月开斋饭'],shabbat:['Shabbat dinner','安息日晚餐'],
    choir:['Choir practice','教堂唱诗班'],potluck:['Community dinners','邻里聚餐'],call:['A call home','家里的电话'],solo:['No standing plans','不特定']},
  ambition:{undecided:['Still looking','没想好'],academic:['Faculty','教职'],industry:['Industry','业界']},
  strength:{research:['Research','研究'],coding:['Coding','编程'],math:['Math','数学'],writing:['Writing','写作'],
    communication:['Communication','表达'],networking:['Networking','社交'],teaching:['Teaching','教学']},
};
const yesNo={yes:['Yes','是'],none:['No','否'],no:['No','否']};
const describe=(id,value)=>id==='background'?t(backgrounds[value].name):id==='topic'?t(topics[value]):
  local((options[id]||yesNo)[value]);

export function diveLink(s,scene) {
  if(!['motivation','route0'].includes(scene.key) || !canDive(s)) return '';
  const count=s.journey.dives||0;
  const btn=(act,text)=>'<button type="button" class="j-draw-link" data-action="journey-'+act+
    '" data-turn="'+esc(scene.token)+'">'+text+'</button>';
  return '<div class="j-dives">'+btn('dive',tr('↻ Draw again','↻ 跳水重抽'))+
    (count<3?'<small>'+tr('Customize after '+(3-count)+' more '+(count===2?'draw':'draws'),
      '再跳 '+(3-count)+' 次可自定义')+'</small>':btn('custom',tr('Customize applicant','自定义申请人')))+'</div>';
}

export function customForm(s,scene) {
  const x=s.player.profile;
  const current={...x,origin:origin(s),means:familyMeans(s),tradition:tradition(s),
    strength:s.originalForm?.strength||'research'};
  const rows=Object.entries(diyFields).map(([id,values])=>{
    const choices=values.map(v=>'<option value="'+v+'" '+(current[id]===v?'selected':'')+'>'+
      esc(describe(id,v))+'</option>').join('');
    return '<label>'+local(labels[id])+'<select name="'+id+'">'+choices+'</select></label>';
  });
  return '<form id="j-create" data-turn="'+esc(scene.token)+'"><p class="j-note">'+
    tr('Three withdrawals. The admissions office has made you an editor.',
      '第三次撤回申请以后，招生办给你开通了编辑权限。')+'</p>'+
    '<label>'+tr('Name (blank for a suggested name)','名字（留空自动匹配背景）')+'<input autocomplete="off" name="name" maxlength="40" placeholder="'+
    tr('Match my background','留空自动匹配背景')+'" value="'+esc(s.player.name)+'"></label>'+
    '<div class="j-fields">'+rows.join('')+'</div><button class="j-go" type="submit">'+
    tr('Open this file','打开这份档案')+' →</button></form>';
}
