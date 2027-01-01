// Pixel menu photos. Keep these out of the campus animation stream.
const ink='#442239',red='#f05843',rice='#fff2c0',green='#4a9d55',lemon='#ffd16a',sand='#e8904a';
export function menuArt(kind,dish) {
  let art='';
  const r=(x,y,w,h,fill)=>{art+=`<path fill="${fill}" d="M${x} ${y}h${w}v${h}h-${w}z"/>`;};
  const pill=(x,y,w,h,tint)=>{
    r(x+2,y,w-4,h,tint);r(x,y+2,w,h-4,tint);
    r(x+1,y+1,w-2,h-2,tint);
  };
  pill(5,31,42,6,'#78594438');
  if(kind==='ride') {
    pill(4,17,44,15,ink);pill(10,9,30,17,ink);pill(20,5,12,7,ink);
    r(22,7,8,2,rice);r(13,11,24,10,'#3f7a8b');r(14,11,8,5,'#acdcd7');
    r(23,11,2,9,ink);r(34,12,2,8,ink);r(40,18,3,4,ink);pill(6,19,40,11,sand);
    r(7,20,38,5,lemon);r(7,23,4,2,red);r(42,22,4,3,rice);
    for(let i=0;i<6;i++) r(i*2+20,22+i%2*2,2,2,ink);
    for(const x of [10,33]) {pill(x,26,8,9,ink);r(x+3,29,2,3,rice);}
  } else if(kind==='grocery') {
    pill(13,8,9,15,ink);pill(14,9,7,13,sand);
    r(15,10,3,2,rice);r(16,14,3,2,rice);r(17,18,3,2,rice);
    pill(22,10,11,12,red);r(28,7,2,5,green);r(25,12,3,2,rice);
    pill(31,4,7,17,green);pill(36,9,6,12,'#8dc957');r(34,7,2,10,'#b4d648');
    r(9,17,35,3,ink);r(11,20,31,14,ink);r(13,20,27,12,lemon);
    r(15,21,24,2,rice);r(20,24,2,3,ink);r(31,24,2,3,ink);r(23,28,7,1,ink);
  } else if(/burger|roll|dog|bagel|sandwich|sub|bánh mì|po’boy|cheesesteak|melt|biscuits/i.test(dish)) {
    pill(7,23,38,10,ink);pill(9,24,34,7,sand);
    pill(5,17,42,10,ink);r(9,21,35,3,'#9b4533');r(6,18,35,3,lemon);
    r(14,20,5,2,lemon);r(11,15,29,3,red);
    for(let i=0;i<6;i++) pill(6+i*6,12+i%2,9,5,green);
    pill(7,8,38,6,ink);pill(10,5,32,8,ink);r(14,3,24,6,ink);
    pill(9,9,34,4,sand);pill(11,6,30,6,sand);r(15,4,22,5,sand);
    for(let i=0;i<6;i++)r(14+i*4,7+i%2*2,2,1,rice);
  } else {
    pill(4,14,44,14,ink);pill(8,19,36,13,ink);r(15,29,22,6,ink);
    pill(7,16,38,11,'#27879a');r(11,26,30,4,'#47b9b6');r(17,30,18,3,'#27879a');
    pill(4,9,44,14,ink);pill(6,11,40,10,rice);
    const soup=/chowder|ramen|chili/i.test(dish);
    pill(9,12,34,8,soup?sand:lemon);
    for(let i=0;i<4;i++)r(13+i*5,13+i%2*3,4,3,i%2?rice:red);
    pill(27,10,11,8,rice);r(30,12,5,4,sand);
    for(let i=0;i<4;i++)r(13+i*7,11+(i*3)%7,2,3,green);
    for(let i=0;i<3;i++){r(15+i*8,4,2,4,'#b68865');r(14+i*8,2,2,3,'#d7ad83');}
  }
  return `<svg aria-hidden="true" focusable="false" viewBox="0 0 52 40" shape-rendering="crispEdges">${art}</svg>`;
}
