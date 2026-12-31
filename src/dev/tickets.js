// Little landmarks from the corresponding scenes. Keep the gallery cheap:
// none of the simulations should run until its link is opened.
const cream='#ffe6ba',rose='#ff8e77',gold='#ffd374',navy='#202342',mint='#78dfc2',paper='#e0eeff';
const box=(x,y,w,h,fill)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`;
const path=(fill,d)=>`<path fill="${fill}" d="${d}"/>`;
const lines=(x,y,ink=navy)=>box(x,y,9,1,ink)+box(x,y+3,7,1,ink)+box(x,y+6,10,1,ink);
const face=(x,y,c)=>box(x,y,9,8,cream)+box(x,y-1,9,3,c)+box(x,y,2,4,c)+
  box(x+3,y+4,1,1,navy)+box(x+7,y+4,1,1,navy)+box(x+5,y+6,2,1,rose);
const screen=box(3,3,22,15,navy)+box(5,5,18,11,'#406479')+box(1,18,26,2,cream);
const graph=box(7,12,3,3,mint)+box(12,9,3,6,gold)+box(17,7,3,8,rose);
const letter=box(3,5,22,14,cream)+path('#d49872','M3 5h22v2h-3v2h-3v2h-3v2h-4v-2H9V9H6V7H3z')+
  path(paper,'M3 5h22v1h-4v2h-4v2h-6V8H7V6H3z');
const tick=path(mint,'M16 14h2v2h2v-2h2v-2h2v-2h2v4h-2v2h-2v2h-2v2h-2v-2h-2z');
const pages=box(5,4,16,16,'#516385')+box(7,2,16,16,cream)+lines(10,6);
const glass=box(5,9,18,5,'#335370')+box(7,9,2,5,mint)+box(17,9,2,5,mint);
const art={
  start:box(2,5,24,14,gold)+box(10,3,8,4,rose)+face(4,9,'#74434f')+lines(14,9),
  schools:path(paper,'M1 8h4V6h4V4h3V2h4v2h4v2h4v2h3v2H1zM3 11h4v7H3zm9 0h4v7h-4zm9 0h4v7h-4zM1 19h26v2H1z')+box(12,5,4,3,gold),
  interview:screen+graph,
  student:screen+face(9,7,'#713e5a')+box(17,15,5,1,mint),
  faculty:screen+face(9,7,'#dfb89e')+box(11,10,8,2,navy),
  campus:box(4,4,20,16,paper)+box(4,4,20,5,rose)+box(8,2,2,5,gold)+box(18,2,2,5,gold)+
    [6,11,16].map(x=>box(x,11,3,2,navy)+box(x,15,3,2,navy)).join(''),
  finals:pages+path(rose,'M14 13h2v-2h2V9h2V7h2V5h2v4h-2v2h-2v2h-2v2h-2v2h-4v-2h2z'),
  midterm:pages+tick,
  home:box(5,7,18,12,mint)+box(4,6,20,3,cream)+box(9,4,10,2,gold)+box(9,12,10,5,navy)+box(12,14,4,1,rose),
  bus:box(3,6,22,12,gold)+glass+box(4,16,4,4,navy)+box(20,16,4,4,navy)+box(4,15,3,2,rose)+box(22,14,3,2,cream),
  bot:box(7,2,14,7,paper)+box(3,7,22,10,mint)+box(5,9,3,2,rose)+box(7,12,14,3,navy)+box(8,14,12,7,paper)+box(11,15,1,2,navy)+box(16,15,1,2,navy)+box(13,18,3,1,navy),
  paper:letter+box(15,10,10,10,'#215857')+tick,
  prelim:letter+box(14,11,11,7,rose)+box(19,12,1,3,navy)+box(19,16,1,1,navy),
  proposal:box(2,3,24,15,cream)+box(3,4,22,13,'#295361')+graph+box(11,18,6,2,cream),
  deal:box(8,6,13,12,cream)+box(20,8,4,8,cream)+box(21,10,2,4,navy)+box(10,11,9,2,rose)+box(5,18,19,2,gold)+box(12,1,2,3,paper),
  renewal:box(2,5,24,14,paper)+box(2,8,24,3,navy)+box(5,13,5,3,gold)+box(19,13,4,3,rose),
  overtime:box(4,4,20,16,cream)+box(4,4,20,5,rose)+box(8,2,2,5,gold)+box(18,2,2,5,gold)+
    path(navy,'M10 10h8v3h-2v2h-2v3h-3v-4h2v-2h-3z'),
  defense:path(mint,'M7 9h15v7H7z')+path(navy,'M1 7h3V5h5V3h9v2h5v2h4v2h-4v2h-5v2H9v-2H4V9H1z')+
    box(13,7,11,1,gold)+box(23,7,1,9,gold)+box(22,15,3,4,gold),
};
export const ticket=id=>`<svg width="56" height="44" viewBox="0 0 28 22" shape-rendering="crispEdges" aria-hidden="true">${art[id]}</svg>`;
