import { chapter,tr } from './reader-text.js';
import { lastName } from '../engine/state.js';

export const committeeName=()=>tr('The last seat','最后一个席位');
export function committeeView(s,scene) {
  const {names,ally}=scene.info;
  const label=id=>tr('Prof. '+lastName(names[id]),lastName(names[id])+' 老师');
  return chapter('office',committeeName(),tr(
    'The form says “Select a committee member.” A fifth-year leans over. “Pick someone who’ll remember the question in two years.”',
    '表格上写着“请选择一位委员”。博五的师兄探过头来。“挑个两年以后还记得自己问过什么的。”'),{
      reader:[label('reader'),tr('Returns every draft covered in pencil','交过去的草稿，每次都能收回一页铅笔字')],
      ...(ally?{ally:[label('ally'),ally.done?tr('You’ve worked together','一起做过研究'):
        ally.schoolId===s.program.id?tr('You’ve been to office hours','去办公室请教过的任课老师'):
        ally.where==='seminar'?tr('You stayed after the talk to argue about a figure','报告结束后，跟你争过一张图'):
          tr('Already knows your work','已经聊过你的研究')]}:{}),
      ...(names.star?{star:[label('star'),tr('A name everyone knows. Ten minutes free.','领域里的大牛，能挤出十分钟')]}:{}),
    },tr('Dissertation committee','博士学位委员会'));
}
