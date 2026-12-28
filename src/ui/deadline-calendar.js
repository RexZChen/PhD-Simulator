import { calendarOf, daysIn, firstWeekday } from '../data/calendar.js';
import { journeyMoment } from '../engine/journey.js';

// A paper calendar pinned beside the monitor. Read the actual scene to
// preserve a manually selected venue, including a draft reopened from a save.
export function drawCalendar(p,s) {
  if(!s?.journey?.active) return;
  const scene=journeyMoment(s);
  if(scene.kind!=='deadline') return;
  const {day,by}=scene.info.occasion;
  const {month,year}=calendarOf(s.month,s);
  const start=firstWeekday(s.month,s);
  const count=daysIn(s.month,s);
  const ink='#282341',paper='#ffe8c1',turquoise='#10716e',red='#b53539';
  const x=244,y=75;
  const {r,box,oval,type}=p;
  box(x+1,y+2,76,69,'#17192a99');
  box(x-1,y-1,76,69,ink);
  r(x,y,74,67,'#b07563');
  r(x,y,74,65,paper);
  r(x,y,74,10,'#b64747');
  r(x,y,74,1,'#ffb271');
  r(x,y+9,74,1,'#8e3841');
  type(x+23,y+3,year+'.'+String(month).padStart(2,'0'),'#fff5cd');
  for(const a of [6,14,57,65]) {
    r(x+a,y,4,5,ink);
    r(x+a+1,y-2,2,6,'#7a7187');
    r(x+a+1,y-1,1,4,'#ffdda0');
  }
  for(let i=0;i<7;i++) {
    const left=x+5+i*10;
    if(i===3) {
      r(left,y+11,1,5,ink);r(left+2,y+11,1,5,ink);r(left+1,y+13,1,2,ink);
    } else type(left,y+11,'SMTWTFS'[i],i===0||i===6?red:ink);
  }
  r(x+2,y+17,70,1,'#d7ad87');
  const step=46/Math.ceil((start+count)/7);
  for(let i=1;i<=count;i++) {
    const k=start+i-1,col=k%7;
    const cx=x+6+10*col,cy=y+18+Math.floor((Math.floor(k/7)+.5)*step);
    const marked=i===day||i===by;
    if(i===day) oval(cx,cy,4,3,turquoise);
    if(i===by) box(cx-4,cy-3,9,7,red,1);
    if(i===day && i===by) r(cx-3,cy+3,7,1,turquoise);
    type(cx-(i>9?3:1),cy-2,String(i),marked?'#fff5cf':col===0||col===6?'#9e4545':ink);
  }
}
