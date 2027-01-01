import { companyText } from './companies.js';
// Display names belong to the view. A sentence may be localized long
// after it was stored, or when the person in it has moved away.
import { getLanguage } from './index.js';
import { given as castGiven, family as castFamily, keynotes } from './zh/people.js';
import { applicantGiven, applicantFamily, nativeGiven } from './zh/applicants.js';
const given={...castGiven,...applicantGiven};
const family={...castFamily,...applicantFamily};

const raw=who=>typeof who==='string'?who:typeof who?.name==='string'?who.name:'';
const chairFamily=Object.fromEntries(Object.entries(keynotes).map(([name,label])=>
  [name.split(' ')[1],label.split('·')[1]]));
const lookup=(table,key)=>Object.hasOwn(table,key)?table[key]:key;
const prefix=/^(Prof\.|Professor|Dr\.) +/;
const honorific=title=>title==='Dr.'?'博士':title?'教授':'';
const parts=who=>raw(who).replace(prefix,'').split(' ');
export function givenName(who) {
  const name=parts(who)[0];
  const full=raw(who).replace(prefix,'');
  if(getLanguage()==='zh' && Object.hasOwn(keynotes,full)) return keynotes[full].split('·')[0];
  return getLanguage()==='zh'?lookup(given,name):name;
}
export function familyName(who) {
  const name=parts(who).at(-1);
  return getLanguage()==='zh'?(Object.hasOwn(chairFamily,name)?chairFamily[name]:lookup(family,name)):name;
}

function chinese(name) {
  const title=name.match(prefix)?.[1];
  const full=name.replace(prefix,'');
  if(Object.hasOwn(keynotes,full)) return keynotes[full]+honorific(title);
  if(title && Object.hasOwn(chairFamily,full)) return chairFamily[full]+honorific(title);
  const [a,b,...rest]=parts(name);
  if(!rest.length) {
    if(Object.hasOwn(nativeGiven,a) && Object.hasOwn(applicantFamily,b)) return family[b]+given[a]+honorific(title);
    if(Object.hasOwn(given,a) && Object.hasOwn(family,b)) return given[a]+'·'+family[b]+honorific(title);
    if(!b && Object.hasOwn(family,a)) return family[a]+honorific(title);
    if(!b && Object.hasOwn(given,a)) return given[a]+honorific(title);
  }
  return name;
}
export const personName=(who,lang=getLanguage())=>lang==='zh'?chinese(raw(who)):raw(who);

// newName() registers a drawn applicant before any other names. An
// explicit form entry can even look exactly like a member of the cast.
const generated=s=>!!s?.player?.name && !s.originalForm?.name &&
  s.namesUsed?.[0]===s.player.name && s.advisors?.[0]?.name!==s.player.name;
export const playerName=s=>generated(s)?personName(s.player):raw(s?.player);

// Only fixed dictionary keys enter this expression. Never compile a
// custom name or any other text from a save as part of a regexp.
const first=Object.keys(given).join('|'),last=Object.keys(family).join('|');
const visitors=Object.keys(keynotes).join('|'),chair=Object.keys(chairFamily).join('|');
const honor='(?:Prof\\.|Professor|Dr\\.) +';
const candidates=new RegExp('(?<![A-Za-zÀ-ž0-9_@#./+-])(?:(?<=\\p{Script=Han}) )?('+
  '(?:'+honor+')?(?:(?:'+visitors+')|(?:'+first+') +(?:'+last+')|'+first+'|'+last+'|'+chair+'))'+
  '(?![A-Za-zÀ-ž0-9_@/+-]|\\.\\w)(?: (?=\\p{Script=Han}))?','gu');
const hasCandidate=new RegExp('(?:'+first+'|'+last+'|'+visitors+'|'+chair+')','u');
const institution=/^(?:Bellhaven Laboratories|Juniper (?:Bay|Valley|University)|Granville Island|Dev (?:Tools|Mode|Team|Server))\b/i;
const identity=value=>value;

const list=arr=>Array.isArray(arr)?arr:[];

// Pass a role along with each canonical name. Interviewers, former
// advisors and referees are remembered even before or after joining a lab.
// Prefer someone's current role if they appear in more than one place.
function roster(s) {
  const people=[];
  const add=(role,who)=>{ if(raw(who)) people.push([role,raw(who).replace(prefix,'')]); };
  for(const faculty of list(s.advisors)) add('advisor',faculty);
  for(const teacher of list(s.prep?.letters)) add('advisor',teacher);
  for(const peer of list(s.peers)) add('advisor',peer?.labOf);
  for(const former of list(s.formerAdvisors)) add('advisor',former);
  add('advisor',s.supervision?.mentor);
  for(const writer of list(s.letters?.asked)) add(writer?.kind==='committee'?'office':'advisor',writer?.person||writer);
  for(const contact of list(s.contacts)) add(contact?.kind==='prof'?'office':'friend',contact);
  for(const member of list(s.committee)) add('office',member);
  add('office',s.flags?.independentChair);
  for(const friend of [...list(s.labmates),...list(s.peers)]) add('friend',friend);
  add('friend',s.fired);
  add('advisor',s.advisor);
  if(generated(s)) add('player',s.player);
  return people;
}

// A journal can display hundreds of paragraphs from the same run. Build
// the two text matchers once, without attaching anything to the save.
// The key includes the actual names and roles in case the desktop edited
// an existing run in place or a player renamed a paper.
let lastCast;
function credits(s) {
  const people=roster(s);
  const own=generated(s)?'':raw(s.player);
  const exact=[own,s.originalForm?.name,...list(s.projects).map(p=>p?.title)].filter(x=>typeof x==='string' && x);
  const names=list(s.namesUsed).filter(name=>typeof name==='string');
  const stories=!!s.journey?.objectives;
  const key=JSON.stringify([people,own,names,stories,exact]);
  if(lastCast?.key!==key) lastCast={key,people,own,names,stories,exact};
  return lastCast;
}

export function castTranslator(s) {
  if(getLanguage()!=='zh' || !s?.player) return identity;
  const cast=credits(s);
  return cast.translate ||= translator(cast);
}

function translator({people,own,names,exact}) {
  const known=new Set(names);
  for(const [,name] of people) known.add(name);
  for(const name of known) if(name.includes(' ')) for(const word of name.split(' ')) known.add(word);
  if(own) {
    known.delete(own);
    for(const word of own.split(' ')) known.delete(word);
  }
  const protectedText=exact.filter(x=>/[A-Z]/.test(x));
  return value=>{
    if(typeof value!=='string' || !/[A-Z]/.test(value)) return value;
    return value.replace(candidates,(match,token,index)=>{
      const name=token.replace(prefix,'').replace(/ +/g,' ');
      if(!known.has(name)) return match;
      const at=index+match.indexOf(token);
      if(institution.test(value.slice(at))) return match;
      if(protectedText.some(t=>{
        const start=value.lastIndexOf(t,at);
        return start!==-1 && at<start+t.length;
      })) return match;
      if(Object.hasOwn(chairFamily,name) && token===name) {
        if(/^ ?(?:教授|老师|博士)/.test(value.slice(at+token.length))) return chairFamily[name];
        if(!Object.hasOwn(given,name)) return match;
      }
      return chinese(token);
    });
  };
}
export const castText=(s,value)=>getLanguage()==='zh' && typeof value==='string' && hasCandidate.test(value)?castTranslator(s)(value):value;

// Each person keeps a single role across prose, the reader's phone,
// receipts and past chapters. A name from a save is always a plain string.
// Match the longest credit first (e.g. Prof. Ada Yarrow before Ada) and only
// colour a surname like Page if it has an actual academic title.
const common=new Set(['May','Hope','Will','Summer','June','Page','Field','Park','Bell','West','Gold','Frost','Slate','Rook']);
const englishEdge=/[A-Za-zÀ-ž0-9_@/+#-]/u;
const english=/[A-Za-zÀ-ž]/u;
export function castHighlights(s) {
  const cast=credits(s||{});
  return cast.find ||= highlighter(cast);
}

function highlighter({people,exact,stories}) {
  const tokens=new Map();
  const add=(name,role)=>{
    if(!name || role && (name.length<2 || common.has(name))) return;
    if(!tokens.has(name[0])) tokens.set(name[0],new Map());
    tokens.get(name[0]).set(name,role);
  };
  const person=(who,role)=>{
    const name=raw(who).replace(prefix,'');
    if(!name || !/^[A-Za-zÀ-ž]+(?:[- ][A-Za-zÀ-ž]+)*$/u.test(name)) return;
    const pair=name.split(' ');
    const alias=chinese(name);
    add(name,role);
    add(alias,role);
    if(pair.length>1) {
      add(pair[0],role);
      if(alias!==name) add(alias.split('·')[0],role);
    }
    if(role==='friend') return;
    const last=pair.at(-1);
    add(last,role);
    if(role==='player') {
      add('Dr. '+last,role);
      add('Dr. '+name,role);
    } else {
      add('Prof. '+last,role);
      add('Professor '+last,role);
      add('Prof. '+name,role);
    }
    const label=Object.hasOwn(nativeGiven,pair[0])?family[last]||last:alias.split('·').at(-1);
    if(label!==name && alias!==name) add(label,role);
    const cn=alias===name?last:label;
    for(const ending of (role==='player'?['博士']:['老师','教授','博士'])) {
      add(cn+ending,role);
      add(cn+' '+ending,role);
      if(pair.length>1 && alias!==name) add(alias+ending,role);
    }
  };
  for(const name of Object.keys(keynotes)) {
    add(name,'office');
    add(keynotes[name],'office');
  }
  for(const [role,name] of people) person(name,role);
  for(const name of ['Tyler','泰勒']) add(name,'friend');
  if(stories) {
    for(const name of ['阿黎','Ari']) add(name,'friend');
    for(const name of ['老莫','Mo']) add(name,'home');
  }
  for(const title of exact) add(title,null);
  for(const [key,choices] of tokens) tokens.set(key,[...choices].sort(([a],[b])=>b.length-a.length));
  return value=>{
    const spans=[];
    for(let i=0;i<value.length;i++) {
      const row=tokens.get(value[i]);
      if(!row) continue;
      for(const [name,role] of row) {
        if(!value.startsWith(name,i)) continue;
        const end=i+name.length;
        if(english.test(name[0]) && (englishEdge.test(value[i-1]||'') || value[i-1]==='.' || institution.test(value.slice(i)))) continue;
        if(english.test(name.at(-1)) && (englishEdge.test(value[end]||'') || /^\.\w/.test(value.slice(end)))) continue;
        spans.push({start:i,end,role});
        i=end-1;
        break;
      }
    }
    return spans;
  };
}

// Desktop views and past messages also include names assembled before
// local aliases existed. Visit visible strings only, never the serialized
// markup, ids, form values, English bylines, avatar seeds or save data.
// Use inline bdi in the reader to preserve the original element hierarchy
// including controls where span, b or strong already has a layout meaning.
const skip='textarea,script,style,code,svg,[contenteditable],option:not([value]),[data-original],.dialog.saves,.backup-preview';
export function localizePeople(root,s) {
  if(!s?.player) return;
  const reader=root.querySelector('.reader');
  const zh=getLanguage()==='zh';
  if(!reader && !zh) return;
  const translate=castTranslator(s);
  const mark=reader && castHighlights(s);
  const keep=zh && credits(s).exact;
  const doc=root.ownerDocument;
  const walker=doc.createTreeWalker(reader||root,NodeFilter.SHOW_TEXT);
  const marked=[];
  for(let n=walker.nextNode();n;n=walker.nextNode()) {
    if(!/\S/.test(n.data) || !mark && !/[A-Z]/.test(n.data)) continue;
    if(n.parentElement.closest(skip) || zh && n.parentElement.closest('[lang="en"]')) continue;
    const text=translate(zh ? companyText(n.data,keep) : n.data);
    if(text!==n.data) n.data=text;
    if(!mark || n.parentElement.closest('[class^=ink-],option')) continue;
    const spans=mark(text);
    if(spans.some(a=>a.role)) marked.push([n,text,spans]);
  }
  // Replacing nodes during a TreeWalker traversal would end the walk at
  // the first name. Walk once, then update only text which has names.
  for(const [node,text,spans] of marked) {
    let pos=0;
    const fragment=doc.createDocumentFragment();
    for(const {start,end,role} of spans) {
      if(!role) continue;
      if(start>pos) fragment.append(text.slice(pos,start));
      const label=doc.createElement('bdi');
      label.className='ink-'+role;
      label.textContent=text.slice(start,end);
      fragment.append(label);
      pos=end;
    }
    if(pos<text.length) fragment.append(text.slice(pos));
    node.replaceWith(fragment);
  }
}
