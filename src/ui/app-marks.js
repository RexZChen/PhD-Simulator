// The same artwork is used on the launcher, in headers and on tiny DM badges.
// The gradient lives on the SVG box itself. No fragment ids to collide when
// the same app is visible in the dock and on several notifications at once.
const marks={
  dash:{
    tile:['#ffbd50','#f5502b','#be1936'],
    ink:`<path fill="#fff5cb" d="M7 22h19v4H7zm4 9h12v4H11zm4 9h9v4h-9z"/>
      <path d="M30 27v-6a9 9 0 0 1 18 0v6" fill="none" stroke="#fff9db" stroke-width="4"/>
      <path d="M23 23h32l-2 27a4 4 0 0 1-4 3H28a4 4 0 0 1-4-3z" fill="#fff9db"/>
      <path d="M31 34v2a8 7 0 0 0 16 0v-2" stroke="#d63522" stroke-width="4" stroke-linecap="round" fill="none"/>`
  },
  // Overlook. Sunrise in the inbox.
  outlook:{
    tile:['#71f0ff','#0985f8','#1632b7'],
    ink:`
      <path fill="#0536ac" opacity=".58" d="M8 28 28 14q4-3 8 0l20 14v20a6 6 0 0 1-6 6H14a6 6 0 0 1-6-6z"/>
      <path fill="#0c4cbd" d="M8 25 28 11q4-3 8 0l20 14-24 20z"/>
      <path fill="#ffd558" d="M18 29a14 14 0 1 1 28 0v11H18z"/>
      <path fill="#fff09f" d="M18 29a14 14 0 0 1 25-8 15 15 0 0 0-22 8z"/>
      <path fill="#ff993c" d="M18 28h28v12H18z"/>
      <path fill="#fff" d="M11 10h3v3h3v3h-3v3h-3v-3H8v-3h3zm38 3h4v4h-4z"/>
      <path fill="#c6f2ff" d="M8 24 32 40 56 24v22a5 5 0 0 1-5 5H13a5 5 0 0 1-5-5z"/>
      <path fill="#8ad2ff" d="M56 24v22a5 5 0 0 1-5 5H13l19-11z"/>
      <path fill="#418fea" d="m8 25 24 15 24-15v5L32 46 8 30z"/>
      <path fill="#fff" d="m9 49 17-13 6 4 6-4 17 13q-1 2-4 2H13q-3 0-4-2z"/>
      <path fill="#f3ffff" d="m8 23 24 15 24-15v4L32 42 8 27z"/>`
  },
  // LabChat. A late reply and its heart reaction.
  slack:{
    tile:['#ffffff','#fffaff','#c7d8f6'],
    ink:`
      <path fill="#46275b" opacity=".18" d="M8 25a12 12 0 0 1 12-12h11a12 12 0 0 1 12 12v2a13 13 0 0 1 13 13v17l-10-5H31a12 12 0 0 1-12-11l-11 5z"/>
      <path fill="#00b6a7" d="M7 23a13 13 0 0 1 13-13h11a13 13 0 0 1 0 26H18L7 43z"/>
      <path fill="#22d2bc" d="M7 24a14 14 0 0 1 14-14h8l-9 10a14 14 0 0 1-13 4z"/>
      <path fill="#008eb5" d="M18 36a14 16 0 0 1 14-16h12v10l-9 6z"/>
      <path fill="#035577" d="M14 18h4v5h-4zm9 0h4v5h-4z"/>
      <path fill="#ffac17" d="M44 11h4V7h5v4h4v5h-4v4h-5v-4h-4z"/>
      <path fill="#642ab4" d="M19 36a13 13 0 0 1 13-13h12a13 13 0 0 1 13 13v19l-11-6H32a13 13 0 0 1-13-13z"/>
      <path fill="#904beb" d="M19 36a13 13 0 0 1 13-13h12a13 13 0 0 1 11 6q-18-3-34 14-2-3-2-7z"/>
      <path fill="#fff" d="M27 33h5v5h-5zm9 0h5v5h-5zm9 0h5v5h-5z"/>
      <path fill="#f33769" d="M9 46h4v2h2v-2h4v5h-2v2h-2v2h-2v-2h-2v-2H9z"/>`
  },
  // OpenRegret. Reviewer Two has a pencil.
  openreview:{
    tile:['#ffac72','#ef3248','#9b0733'],
    ink:`
      <path fill="#70052f" opacity=".4" d="M12 17q0-5 5-5h19l10 10v28q0 6-6 6H17q-5 0-5-5z"/>
      <path fill="#fff9ee" d="M12 14q0-5 5-5h19l10 10v29q0 5-5 5H17q-5 0-5-5z"/>
      <path fill="#ffc5ba" d="M36 9v7q0 4 4 4h6z"/>
      <path fill="#ffe1d8" d="m12 49 33-27v27q0 4-4 4H17q-4 0-5-4z"/>
      <path fill="#9c1640" d="M18 18h13v4H18zm0 8h20v3H18zm0 7h12v3H18z"/>
      <path fill="#ff5264" d="M18 42h4v-3h4v3h3v3h-5v-2h-2v2h-4z"/>
      <g transform="translate(49 21) rotate(37)">
        <path fill="#920c35" d="M-5 4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v25l-6 9-6-9z"/>
        <path fill="#613045" d="M-5 0h10v27l-5 9-5-9z"/>
        <path fill="#ffdcaa" d="M-5 26H5l-3 6h-4z"/>
        <path fill="#ffae1b" d="M-5 6H5v21L0 25l-5 2z"/>
        <path fill="#ffe467" d="M-5 6h5v19l-5 2z"/>
        <path fill="#87133c" d="M-5 1a3 3 0 0 1 3-3h4a3 3 0 0 1 3 3v5H-5z"/>
        <path fill="#fff" d="M-5 5H5v3H-5z"/>
      </g>`
  },
  // Gaggle Scholar. A goose in full academic regalia.
  scholar:{
    tile:['#adf0ff','#558cff','#3433b8'],
    ink:`
      <path fill="#242782" opacity=".48" d="M14 30q0-11 12-11t12 11v9q0 5 5 5 8 1 11 12H21q4-6 4-15-10-1-11-11z"/>
      <path fill="#fff" d="M14 29q0-12 12-12t12 12v8q0 5 5 5 8 1 11 12H20q5-6 5-15-10-1-11-10z"/>
      <path fill="#bfebff" d="M25 39q6 0 9-5v7q0 6 7 6t13 7H20q5-6 5-15z"/>
      <path fill="#ff9a17" d="M6 32q5 0 9-5l5 8q-8 4-14 1z"/>
      <path fill="#ffcf43" d="M6 32q5 0 9-5l4 6H6z"/>
      <path fill="#152657" d="M21 27h5v5h-5z"/>
      <path fill="#243470" d="M15 16h27v10q-12-6-27 0z"/>
      <path fill="#0f1748" d="m5 15 24-9 24 9-24 9z"/>
      <path fill="#36468e" d="M5 15 29 6l24 9-24-3z"/>
      <path fill="#ffce3c" d="M28 14h23v13h-3V17H28zM47 26h5v4h2v5h-9v-5h2z"/>
      <path fill="#fff1a7" d="M27 13h5v4h-5zm20 13h5v3h-5z"/>`
  },
  // LockedIn. A padlock wearing its interview tie.
  linkedin:{
    tile:['#3ccdf2','#0776b8','#00366f'],
    ink:`
      <path fill="#023767" opacity=".5" d="M18 29v-5a14 14 0 0 1 28 0v5h1q6 0 6 6v16q0 6-6 6H17q-6 0-6-6V35q0-6 6-6z"/>
      <path fill="#fff" d="M18 29v-8a14 14 0 0 1 28 0v8h-7v-8a7 7 0 0 0-14 0v8z"/>
      <path fill="#a3d8f5" d="M18 22h7v7h-7zm21 0h7v7h-7z"/>
      <path fill="#fff" d="M11 32q0-6 6-6h30q6 0 6 6v16q0 6-6 6H17q-6 0-6-6z"/>
      <path fill="#cfefff" d="M11 49q0 5 6 5h30q6 0 6-6V36q-19 9-42 13z"/>
      <path fill="#8cc4e8" d="M16 26h32L32 45z"/>
      <path fill="#07528b" d="M16 26h32L32 40z"/>
      <path fill="#01427b" d="m29 35 6 0 3 12-6 5-6-5z"/>
      <path fill="#ffb534" d="M26 26h12l-3 8h-6z"/>
      <path fill="#ffe378" d="M26 26h6v8h-3z"/>`
  },
  // Campus parking. Even the check-engine light gets a vote.
  car:{
    tile:['#497fb5','#202f50','#090f25'],
    ink:`
      <path fill="#00091e" opacity=".6" d="M8 37h48v13q0 5-6 5H14q-6 0-6-5z"/>
      <path fill="#a1fff1" d="M9 35H20v14a3 3 0 0 1-3 3h-5a3 3 0 0 1-3-3zm35 0h11v14a3 3 0 0 1-3 3h-5a3 3 0 0 1-3-3z"/>
      <path fill="#2abacd" d="M7 25h10v6h-7q-3 0-3-3zm40 0h10v3q0 3-3 3h-7z"/>
      <path fill="#69f0dc" d="M8 36q0-5 5-8l5-12q1-3 6-3h16q5 0 6 3l5 12q5 3 5 8v7q0 4-5 4H13q-5 0-5-4z"/>
      <path fill="#2abacd" d="M8 32q23 7 48 0v11q0 4-5 4H13q-5 0-5-4z"/>
      <path fill="#132449" d="M18 28l4-11h20l4 11zM22 40h20l-3 5H25z"/>
      <path fill="#326392" d="M18 28l4-11h15L26 28z"/>
      <path fill="#fff6ae" d="M12 34h9v5h-9zm31 0h9v5h-9z"/>
      <path fill="#fff" d="M12 34h5v5h-5zm31 0h5v5h-5z"/>`
  },
  // Pet.app. The paw print left on a manuscript.
  pet:{
    tile:['#ffdd67','#ff9028','#ed4b23'],
    ink:`
      <path fill="#aa3617" opacity=".4" d="M16 45q10-16 16-16t16 16q5 11-7 11l-9-2-9 2q-12 0-7-11z"/>
      <g fill="#fff9de">
        <ellipse cx="24" cy="17" rx="6" ry="8" transform="rotate(-12 24 17)"/>
        <ellipse cx="40" cy="17" rx="6" ry="8" transform="rotate(12 40 17)"/>
        <ellipse cx="13" cy="30" rx="5.5" ry="7.5" transform="rotate(-25 13 30)"/>
        <ellipse cx="51" cy="30" rx="5.5" ry="7.5" transform="rotate(25 51 30)"/>
        <path d="M16 42q10-16 16-16t16 16q5 11-7 11l-9-2-9 2q-12 0-7-11z"/>
      </g>
      <path fill="#ff6374" d="M25 36h5v2h4v-2h5v6h-2v2h-3v2h-4v-2h-3v-2h-2z"/>`
  },
  // Life. CRT and pulse.
  life:{
    tile:['#96ffd7','#1cb09c','#046968'],
    ink:`
      <rect x="7" y="13" width="50" height="43" rx="7" fill="#09575a"/>
      <rect x="7" y="10" width="50" height="43" rx="7" fill="#ffeac8"/>
      <rect x="7" y="10" width="50" height="38" rx="7" fill="#fff9e8"/>
      <rect x="11" y="14" width="42" height="29" rx="4" fill="#11354a"/>
      <path fill="#225466" d="M11 18q0-4 4-4h30L11 37z"/>
      <path fill="#fa6077" d="M15 18h5v2h4v-2h5v5h-2v2h-3v2h-4v-2h-3v-2h-2z"/>
      <path d="M12 32h14l4-6 4 9 5-14 3 9h10" fill="none" stroke="#74ffbe" stroke-width="3.5"/>
      <path fill="#db9756" d="M14 46h13v3H14z"/>
      <path fill="#138b82" d="M45 46h5v4h-5z"/>`
  },
  // Trip. A boarding pass and its tear-off stub.
  trip:{
    tile:['#95fbff','#08a3e6','#2049af'],
    ink:`
      <path fill="#fff" opacity=".42" d="M0 26h8v-6h8v-4h10v17H0zm64 8h-7v-5h-7v16h14z"/>
      <g transform="rotate(-19 32 32)">
        <rect x="7" y="18" width="50" height="34" rx="5" fill="#142962" opacity=".4"/>
        <rect x="7" y="15" width="50" height="34" rx="5" fill="#fffbea"/>
        <path fill="#ffc047" d="M44 15h8q5 0 5 5v24q0 5-5 5h-8z"/>
        <path fill="#c17d24" d="M48 21h5v3h-5zm0 5h5v4h-5zm0 6h5v2h-5zm0 4h5v7h-5z"/>
        <path fill="#0952a2" d="M12 25h3l4 4h6l-4-9h5l7 9h4q5 3 0 6h-4l-7 9h-5l4-9h-6l-4 4h-3l1-7z"/>
      </g>`
  },
  // Bin. One more decision letter.
  bin:{
    tile:['#e7d2ff','#9174d3','#412985'],
    ink:`
      <g transform="rotate(-16 32 25)">
        <rect x="15" y="10" width="34" height="24" rx="3" fill="#ff8090"/>
        <path fill="#fff1d2" d="M15 12q0-2 3-2h28q3 0 3 2L32 24z"/>
        <path d="m27 14 10 10m0-10L27 24" fill="none" stroke="#d51d55" stroke-width="4"/>
      </g>
      <path fill="#422777" opacity=".6" d="M14 30h36l-3 23q0 4-5 4H22q-5 0-5-4z"/>
      <path fill="#f3f5ff" d="M14 27h36l-3 23q0 4-5 4H22q-5 0-5-4z"/>
      <path fill="#c5cdfd" d="M14 27h36l-3 23q0 4-5 4H27l19-21H15z"/>
      <rect x="10" y="24" width="44" height="6" rx="3" fill="#fff"/>
      <path d="m23 35 1 12m8-12v12m9-12-1 12" fill="none" stroke="#7358af" stroke-width="4" stroke-linecap="round"/>`
  },
  // Patent. A lightbulb with a pixel filament.
  patent:{
    tile:['#fff086','#ffb920','#ef691b'],
    ink:`
      <path fill="#c7591a" opacity=".48" d="M16 27a16 16 0 1 1 32 0q0 7-8 17v9l-4 4h-8l-4-4v-9q-8-10-8-17z"/>
      <path fill="#fffde6" d="M16 24a16 16 0 1 1 32 0q0 7-8 17H24q-8-10-8-17z"/>
      <path fill="#ffe78a" d="M21 25a11 11 0 1 1 22 0q0 7-6 13H27q-6-6-6-13z"/>
      <path fill="#ed781d" d="M24 24h5v5h6v-5h5v6h-4v4h-2v8h-4v-8h-2v-4h-4z"/>
      <path fill="#3b3250" d="M23 41h18v9l-5 5h-8l-5-5z"/>
      <path fill="#847196" d="M23 45h18v3H23z"/>
      <path fill="#fffbea" d="M5 22h7v4H5zm47 0h7v4h-7zM11 8h4v4h-4zm38 0h4v4h-4z"/>`
  },
};

function mark(id,size) {
  const {tile:[light,base,dark],ink}=marks[id];
  const glaze=`radial-gradient(ellipse at 18% 0%,${light},transparent 60%),linear-gradient(145deg,${base} 30%,${dark})`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 64 64" aria-hidden="true" focusable="false" style="border-radius:24%;background:${glaze}">
    ${ink}
    <path d="M0 16C0 7 7 0 16 0h32c9 0 16 7 16 16-1-8-8-14.5-16-14.5H16C8 1.5 1 8 0 16z" fill="#fff" opacity=".46"/>
    <path d="M0 48c0 9 7 16 16 16h32c9 0 16-7 16-16-1 8-8 13.5-16 13.5H16C8 61.5 1 56 0 48z" fill="#11174a" opacity=".25"/>
  </svg>`;
}

export const appLogo=id=>mark(id,64);
export const appMark=id=>mark(id,26);
