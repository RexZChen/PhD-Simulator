// The same ending can be read from a bookmark, printed on a postcard,
// or shown after switching languages. Older saves have only the track id.
import { t } from '../i18n/index.js';
import { entryText, say } from '../engine/state.js';
import { trackEndings } from '../data/endings.js';
import { firstDay } from '../data/ordinary.js';
import { companyName } from '../i18n/companies.js';

export function endingCopy(s) {
  const {id='',title,text='',pairs,i18nTitle,i18nBody}=s.ending;
  const track=id.startsWith('phd_') && Object.hasOwn(trackEndings,id.slice(4)) && trackEndings[id.slice(4)];
  const stored=s.history.findLast(h=>h.text===title && h.i18n);
  const heading=pairs?.title?say(s,title,{pair:pairs.title}):
    i18nTitle?say(s,title,i18nTitle):stored?entryText(s,stored):t(title || track?.title || '');
  let body=pairs?.body?say(s,text,{pair:pairs.body}):i18nBody?say(s,text,i18nBody):t(text);
  // An old archive may have a different ending from today's script. A track
  // id alone doesn't give us permission to overwrite what the player read.
  if(track && !pairs?.body && !i18nBody && (!text || text.startsWith(track.text))) {
    const tail=text.slice(track.text.length).trim();
    const notes=tail?tail.split(/\n\s*\n/).map(p=>t(p)):[];
    body=[t(track.text),...notes].join('\n\n');
  }
  const scene=s.journey?.active && track && firstDay(s);
  if(scene) {
    const tail=body.split(/\n\s*\n/).slice(1);
    body=[say(s,'',{pair:scene}),...tail].join('\n\n');
  }
  const pd=s.jobs?.postdoc;
  if(pd && s.journey?.active && pd.first?.name) {
    const org=companyName(pd.first.name),next=companyName(s.jobs.taken?.name);
    const n=pd.months/12;
    const path=say(s,'',{pair:[
      'After '+n+(n===1?' year':' years')+' at '+org+', '+(next?'you signed with '+next+'.':'you kept looking.'),
      '你在 '+org+' 做了 '+n+' 年博后，'+(next?'之后签约了 '+next+'。':'之后决定继续找工作。'),
    ]});
    body=[body,path].join('\n\n');
  }
  return {title:heading,text:body};
}
