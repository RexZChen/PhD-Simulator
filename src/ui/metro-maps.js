// Schematic city close-ups. The national map holds the geographic pins.
// On these neighborhood sketches we deliberately make room for fingers.
import { tr } from './reader-text.js';

const plans={
  boston:{
    pins:{brandeis:[102,284],tufts:[540,88],harvarsity:[501,227],mitt:[678,297],bu:[579,441],northeastern:[733,518]},
    water:'M810 -40 795 100 862 151 822 240 947 302 918 358 813 345 843 407 774 453 866 471 898 620 H1030 V-40Z',
    river:'M-40 351 Q140 410 269 317 T412 302 Q484 232 530 308 T683 363 Q764 341 797 378 L840 380',
    green:'M312 0 361 114 455 138 498 0M142 439 284 401 361 513 225 640H127Z',
    line:'M60 284 297 284 389 193 501 227 536 259 642 259 678 297 759 377 733 518',
    places:[[89,210,'Waltham','沃尔瑟姆'],[685,208,'Cambridge','剑桥'],[406,476,'Allston','奥尔斯顿'],[866,551,'Boston','波士顿']],
  },
  sfbay:{
    pins:{ucsf:[246,221],brrkeley:[557,106],stanfurd:[453,456],sjsu:[719,511]},
    water:'M-50 -40H338L355 77 342 128 278 149 345 173 359 228 474 320 564 336 603 409 520 388 458 376 389 302 340 297 232 154 181 246 230 328 235 391 305 431 280 596H-50ZM376 -36 458 68 458 155 508 269 390 216 361 131Z',
    river:'M472 89 373 133 278 150',
    line:'M246 221 326 296 453 456 503 500 719 511 638 353 557 260 557 106',
    green:'M629 0 796 115 831 237 712 261 629 147ZM283 512 373 463 478 629H314Z',
    places:[[116,146,'San Francisco','旧金山'],[686,91,'Berkeley','伯克利'],[453,535,'Palo Alto','帕洛阿尔托'],[853,500,'San José','圣何塞']],
  },
  socal:{
    pins:{uclost:[167,197],uscry:[349,269],caltek:[439,104],irvine:[582,473],riverside:[877,253]},
    water:'M-20 247 137 274 176 361 247 406 331 397 406 485 460 527 550 630 H-20Z',
    river:'M266 0 312 101 302 184 413 301 364 443',
    line:'M167 197 251 197 349 269 441 179 439 104M349 269 582 473 691 471 877 253',
    green:'M-20 129 162 122 287 71 498 85 587 138 835 92 940 -40H-20Z',
    places:[[580,100,'Pasadena','帕萨迪纳'],[206,307,'Los Angeles','洛杉矶'],[847,332,'Riverside','河滨'],[715,502,'Irvine','尔湾']],
  },
  nyc:{
    pins:{columbiad:[431,109],nyuniverse:[374,432],newyikes:[694,351]},
    water:'M379 -20 228 351 111 564 247 640 367 603 318 548 486 314 595 238 673 198 632 148 551 240 482 312 372 470 293 537 303 454 482 -20ZM807 -20 613 167 737 187 1010 42V-20Z',
    green:'M441 178 494 199 436 330 387 309Z M743 420 809 384 846 485 786 495Z',
    line:'M431 109 377 225 364 353 374 432 447 358 531 358 619 274 694 351',
    places:[[178,189,'New Jersey','新泽西'],[630,92,'Harlem','哈莱姆'],[753,289,'Queens','皇后区'],[335,352,'Manhattan','曼哈顿'],[559,536,'Brooklyn','布鲁克林']],
  },
  triangle:{
    pins:{duke:[386,106],unc:[145,300],ncsu:[789,478]},
    water:'M135 640 93 523 228 484 270 396 307 476 410 480 284 517 257 580Z',
    river:'M0 123Q135 57 354 227T647 167Q809 92 984 199',
    green:'M498 218 579 214 609 358 452 384 400 277Z M743 124 865 92 998 206 889 246Z',
    line:'M145 300 267 300 386 106 538 106 538 313 654 313 789 478 235 478 145 300',
    places:[[148,373,'Chapel Hill','教堂山'],[264,101,'Durham','达勒姆'],[513,275,'RTP','三角研究园'],[792,554,'Raleigh','罗利']],
  },
  dmv:{
    pins:{georgetown:[159,465],maryland:[411,321],hopkins:[752,87]},
    water:'M1019 71 929 59 874 142 795 208 893 226 863 284 765 310 851 353 721 397 790 475 748 591 879 622 987 558 930 435 1024 350Z',
    river:'M-38 347Q149 376 228 488 T434 514Q467 579 478 641',
    green:'M83 171 292 147 364 222 195 293 63 248Z M502 403 582 376 663 572 577 566Z',
    line:'M159 465 267 465 411 321 521 321 752 87',
    places:[[171,543,'Georgetown','乔治敦'],[405,242,'College Park','大学公园'],[621,65,'Baltimore','巴尔的摩'],[286,408,'DC','华盛顿']],
  },
  chicago:{
    pins:{northwestern:[474,91],uchicago:[601,501]},
    water:'M516 -26 590 120 566 211 629 273 594 343 695 514 749 620H1030V-26Z',
    river:'M167 -20 283 187 345 270 434 331 611 313 M112 598 294 517 295 460 434 331',
    green:'M93 77 225 138 260 304 115 216Z M538 292 584 305 560 181 513 168Z',
    line:'M474 91 474 226 545 301 545 436 601 501',
    places:[[348,90,'Evanston','埃文斯顿'],[473,373,'The Loop','卢普区'],[440,513,'Hyde Park','海德公园'],[802,263,'Lake Michigan','密歇根湖']],
  },
};

export const metroPin=(group,id)=>plans[group].pins[id];
export function metroArt(group) {
  const {water,river,green,line,places}=plans[group];
  const blocks=Array.from({length:10},(_,i)=>`M${88*i-88} -160V920 M-120 ${79*i-100}H1220`).join('');
  return `<rect width="1000" height="600" fill="#284355"/><path transform="rotate(-11 500 300)" d="${blocks}" fill="none" stroke="#38566a" stroke-width="8"/>
    <path d="${green}" fill="#34665d"/><path d="${river}" fill="none" stroke="#102c48" stroke-width="22"/>
    <path d="${water}" fill="#102c48" stroke="#538299" stroke-width="3"/>
    <path d="${line}" fill="none" stroke="#9cd7cd" opacity=".8" stroke-linejoin="round" stroke-width="5" stroke-dasharray="9 10"/>
    <g font-size="31" font-weight="650" fill="#edf6fa" text-anchor="middle" paint-order="stroke" stroke="#11263d" stroke-width="6">
      ${places.map(([x,y,en,zh])=>`<text x="${x}" y="${y}">${tr(en,zh)}</text>`).join('')}
    </g><text x="970" y="575" font-size="26" text-anchor="end" fill="#d2e0f0">${tr('Sketch map','示意图')}</text>`;
}
