// The fourth checkout replaces the paper sack in both sizes of shot.
// The handles sit behind the groceries. The folded sides and label sit
// in front of them, so an orange still drops into the open top.
export function miniTote(p,x,y,k=1) {
  const {ctx,box,r,oval,type}=p;
  const ink='#251931',cloth='#fff1ce',rim='#db4839',shade='#9b2534';
  ctx.save();
  ctx.translate(Math.round(x),Math.round(y));
  ctx.scale(k,k);
  box(-24,-40,48,40,ink,3);r(-22,-38,44,36,shade);
  for(const d of [-1,1]) {
    const u=d*10;
    r(u-2,-54,5,21,ink);r(u-1,-53,3,20,rim);
  }
  r(-10,-56,21,4,ink);r(-8,-55,18,3,rim);r(-8,-55,12,1,'#ffb082');
  oval(-13,-40,8,7,'#77ad63');oval(-16,-42,5,3,'#b1da78');
  oval(14,-40,7,7,'#fa9327');r(12,-44,3,2,cloth);
  r(15,-49,2,4,ink);oval(18,-48,3,2,'#83ba67');
  r(-22,-38,44,32,cloth);r(18,-37,4,33,'#c29b79');
  r(-23,-38,46,3,rim);r(-21,-7,42,5,shade);r(-21,-8,37,4,rim);
  for(const a of [-14,10]) {
    r(a,-37,4,30,rim);r(a,-36,1,25,'#f57842');
    for(let b=0;b<6;b++)r(a+2,-34+b*4,1,2,'#ffb08a');
  }
  type(-7,-27,'TJ',shade,2);
  r(-5,-14,10,1,rim);
  ctx.restore();
}
