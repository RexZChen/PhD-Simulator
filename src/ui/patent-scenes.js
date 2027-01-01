import { tr, local, chapter, paperTitle } from './reader-text.js';
import { responseOdds } from '../engine/patent.js';
import { PATENT } from '../data/patent.js';
import { past } from '../data/degree.js';
import { filingTitle } from './patent-index.js';

const titles = {
  patentDisclosure: ['Could we patent this?', '这篇论文，能申请专利吗？'],
  patentExplain: ['“What does it do?”', '“这东西到底能干什么？”'],
  patentUse: ['One potential customer', '谁会用它？'],
  patentClaims: ['How much can we claim?', '专利要保护到哪一步？'],
  patentAction: ['All 14 claims rejected', '14 条权利要求，全驳回了'],
  patentDecision: ['The patent decision', '专利申请结果'],
};
export const patentTitle = p => local(titles[p.kind]);

const optionText = {
  plain: [['Explain it in two sentences', '用两句大白话讲明白'], ['Clearer draft', '写清关键步骤']],
  precise: [['Walk through the exact definition', '把技术定义逐字讲一遍'], ['More precise draft · Stress +4', '措辞更准 · 压力 +4']],
  defer: [['Accept the attorney’s summary', '直接采用律师的概括'], ['Save time, risk missing a detail', '省时间，可能漏掉关键点']],
  use: [['Pitch three uses for the invention', '现场想三个应用场景'], ['Add examples · Career +3', '补上实例 · 职业发展 +3']],
  honest: [['Say we haven’t found a customer yet', '如实说还没找到用户'], ['Leave the box blank · Stress +3', '这栏先空着 · 压力 +3']],
  ask: [['Ask what worked in earlier applications', '请律师举个以前获批的例子'], ['Learn from a case · Career +4', '参考先例 · 职业发展 +4']],
  push: [['Rewrite both claims with the attorney', '跟律师一起改这两条'], ['Stronger case · Stress +4', '大幅补强申请 · 压力 +4']],
  sign: [['Sign the current draft', '直接签这版'], ['Quickest route to filing', '省精力，尽快走流程']],
  advisor: [['Ask my PI to check both claims', '请导师帮忙把关'], ['Another reader · PI approval rises', '多个人检查 · 导师满意度提高']],
  fight: [['Show how our method differs, claim by claim', '逐条写清我们和旧专利的区别'], ['Stress +6', '压力 +6']],
  lawyer: [['Let the attorney write the whole reply', '全交给律师答复'], ['Stress +3', '压力 +3']],
  narrow: [['Limit protection to our exact experiment', '缩小范围，只保护这套实验方案'], ['Career −3', '职业发展 −3']],
};

function labels(s, info) {
  return Object.fromEntries(info.options.map(opt => {
    const [main, hint] = optionText[opt.id];
    const bits = [];
    if (!info.after) bits.push(tr('Energy −', '精力 −') + -opt.effects.energy, local(hint));
    if (opt.odds != null) {
      const rate = Math.round(responseOdds(s.patent, opt) * 100);
      bits.push(tr(rate + '% chance of a grant', '获批概率 ' + rate + '%'));
    }
    return [opt.id, [local(main), bits.join(' · ')]];
  }));
}

export function patentView(s, scene) {
  const { kind, info } = scene;
  const title = patentTitle(scene);
  if (kind === 'patentDisclosure') {
    const cut = 100 - PATENT.advisorShare;
    return chapter('letter', title, tr(
      'Your paper got in. Tech Transfer wants an invention disclosure. Three meetings before filing. If anyone pays, your PI gets ' + PATENT.advisorShare + '% of the inventors’ share. You get ' + cut + '%.',
      '论文录用了。学校问你要不要把方法申请专利。提交发明说明后，还得开三次会。将来真有人付许可费，发明人收益里导师拿七成，你拿三成。'), {
      file: [tr('Send the invention disclosure', '提交发明说明，启动专利流程'), tr('Energy −5 · Career +5', '精力 −5 · 职业发展 +5')],
      read: [info.startup ? tr('File and ask about a startup too', '交发明说明，顺便打听创业的事') :
        tr('Read the royalty policy before filing', '读完收益分配条款再提交'),
        tr('Energy −4 · Read the fine print', '精力 −4 · 先看清分成条款')],
      ignore: [tr('Keep the paper and skip the patent', '只发表论文，不申请专利'), tr('No follow-up meetings', '不用再开这三场会')],
    }, paperTitle(info.project.title));
  }
  if (kind === 'patentDecision') return resultView(s, info);
  const options = labels(s, info);
  if (kind === 'patentAction') {
    const late = info.after ? tr('The letter followed you to your new address. ', '毕业后，信转寄到了新地址。') : '';
    return chapter('letter', title, late + tr(
      'The examiner says a 1998 patent already covers this. “Non-final,” the attorney points out. You can still respond. How much of the invention do you want to defend?',
      '审查员说，1998 年就有人申请过类似专利。律师把“非最终驳回”圈了出来。还能申辩，你想保住多大范围？'),
    options, tr('US Patent Office · Draft strength ', '美国专利局 · 申请材料强度 ') + s.patent.quality + '/4');
  }
  const number = s.patent.meeting + 1;
  const kicker = tr('Tech Transfer · Meeting ', '技术转移办公室 · 第 ') + number + '/' + PATENT.meetings;
  if (kind === 'patentExplain') return chapter('vroom', title, tr(
    'The attorney shares your diagram. “Could you explain this without using any of the words on it?” You erase the first three sentences of your answer.',
    '律师共享了你的原理图。“能不用图上那些术语讲一遍吗？”你默默删掉了准备好的前三句话。'), options, kicker);
  if (kind === 'patentUse') return chapter('office', title, past(s, 'patentExplain')?.choice === 'defer' ? tr(
    'A second attorney reads the summary you approved. “So it makes computers faster?” You spend half the call correcting that. Then comes the question about customers.',
    '第二位律师照着你上次点头通过的概要念：“所以，是让电脑跑得更快？”纠正完已经过去半小时。对方接着问，谁会用它？') : tr(
    '“Who would pay to use this?” You name three labs. The attorney opens a field labeled “Potential customers.” You know the grant balances of all three.',
    '“谁愿意花钱用？”你报了三个实验室的名字。律师点开“潜在客户”那一栏。你刚好知道这三家还剩多少经费。'), options, kicker);
  const name=filingTitle(s.patent);
  return chapter('office', title, tr(
    'Draft four is titled “'+name+'.” Claim 1 covers anything with an on switch. Claim 7 barely covers your setup if you move the laptop.',
    '第四稿叫《'+name+'》。第一条宽得连电饭锅都在保护范围内。第七条窄到你的笔记本换张桌子就不算。'), options, kicker);
}

function resultView(s, { outcome, filed }) {
  const title = filed ? filingTitle(s.patent) : paperTitle(s.patent.project?.title) || tr('Tech Transfer', '技术转移办公室');
  if (outcome === 'granted') return chapter('letter', tr('Patent granted', '专利获批'), s.patent.responded === 'narrow' ?
    tr('The certificate arrives in a cardboard tube. The patent protects your exact setup. You could probably fit the whole market for it in the tube too.',
      '证书装在硬纸筒里寄来了。专利只保护你那一套实验配置。潜在客户名单估计也能塞进这个筒里。') :
    tr('The certificate arrives in a cardboard tube addressed to your PI. The department forwards it to you with a sticky note. “Please return tube.”',
      '证书寄给了导师，系里再转给你。金印、红丝带，还有张便签：“纸筒用完请还回系办。”'), {
    frame: tr('Frame the certificate', '把证书裱起来'), ask: tr('Ask whether anyone owes me royalties', '问问我能不能分到许可费'),
  }, title);
  return chapter('letter', filed ? tr('Application abandoned', '学校放弃了专利申请') : tr('The file is closed', '这次没有递交申请'),
    filed ? tr('The examiner still objects. The university won’t pay for another round. Scholar keeps the application on your profile, with “abandoned” in the status field.',
      '审查员还是不同意。学校不愿再付一轮律师费，决定放弃申请。学术主页保留了这份申请，状态写着“已放弃”。') :
      tr('You graduated before the last meeting. The university closed the file without submitting an application. Your paper is still out there.',
        '会还没开完，你先毕业了。学校把材料归档，没有正式递交申请。论文还在。'), {
      ...(filed ? { list: tr('List it as an application on my CV', '在简历上注明是专利申请') } :
        { keep: tr('Save the plain-language summary', '留下通俗版的发明说明') }),
      archive: tr('Archive the correspondence', '归档来往邮件'),
    }, title);
}
