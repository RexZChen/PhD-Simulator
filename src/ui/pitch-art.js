// Tiny two-ink drawings on the index cards. All coordinates use the same
// 32-unit square so the drawing stays legible in a narrow hand of cards.
const mug='M7 11h15v11q0 5-7 5h-1q-7 0-7-5z M22 13h3q7 4 0 8h-3 M11 7l1-4m5 4 1-4';
const chat='M4 5h24v16H15l-7 6 1-6H4z M9 12h14M9 16h9';
const face='M16 4a12 12 0 1 1-1 0zm-5 9h.4m9.2 0h.4M10 19q6 6 12 0';
const pause='M16 4a12 12 0 1 1-1 0zM12 12v8m8-8v8';
const graph='M8 5h4v4H8zM21 5h4v4h-4zM5 22h4v4H5zm16 0h4v4h-4zM12 7h9m-11 2L7 22m16 0V9M9 24h12';
const phone='M8 3h16v26H8zM13 6h6M10 23h12m-7 3h2';
const clip='M8 6h16v22H8zM12 4h8v5h-8zM12 14h8m-8 5h8m-8 5h4';
const burst='M13 2l1 7-10-4 5 9-7 4 9 2-1 8 7-6 7 6-1-9 7-4-9-3 3-8-7 5z';
const keys='M2 7h28v18H2zM7 12h1m4 0h1m4 0h1m4 0h2M8 16h1m4 0h1m4 0h1m4 0h1M9 20h14';
const repeat='M5 16a11 11 0 0 1 19-8l3 4m0-7v7h-7M27 16a11 11 0 0 1-19 8l-3-4m0 7v-7h7';
const signal='M3 11q13-12 26 0M8 16q8-8 16 0m-12 5q4-4 8 0m-5 4h2M5 4l22 24';
const clock='M16 5a12 12 0 1 1-1 0zm0 5v8l5 3M5 4 2 7M27 4l3 3';
const symbols={
  robotics:[
    mug,'M16 3C10 3 6 15 6 19a10 9 0 0 0 20 0C26 15 22 3 16 3z M9 19q1 5 5 5',
    'M3 9l13-6 13 6v14l-13 6L3 23zM3 9l13 7 13-7m-13 7v13m-5-23 13 6v6',
    'M12 4h9v5H12z M12 9 8 24q0 5 16 0L21 9 M10 19h12M15 6h.1m3 0h.1',
  ],
  ml:[
    'M7 7h18v18H7zM12 12h8v8h-8zm-2-9v4m6-4v4m6-4v4M10 25v4m6-4v4m6-4v4M3 10h4m-4 6h4m-4 6h4m18-12h4m-4 6h4m-4 6h4',
    'M5 15 4 4l9 6q3-1 6 0l9-6-1 11q4 12-11 12T5 15zm6 1v2m10-2v2m-6 3h2M2 20h6m-6 5 6-2m16-3h6m-6 3 6 2',
    'M5 15h22v12H5z M11 19h10M10 12l-2-6 13-3 2 9M12 8l3 2 4-4',
    'M14 26V9q1-3 3 0l1 8 7-1q4 2 2 7l-4 6H14l-6-7q1-3 6 0M10 14a8 8 0 1 1 12-1',
  ],
  systems:[
    'M4 5h24v9H4zm0 13h24v9H4zM8 9h1m4 0h1m6 0h4M8 22h1m4 0h1m6 0h4',
    'M3 11h6v10H3zm9 0h6v10h-6zm9 0h6v10h-6zM8 6h18l-3-3M5 26h15',
    'M5 7h21v19H5zM8 3h15M10 13h11m-11 5h7m3 4h3',
    'M7 12q-8 5-1 10h4M5 13q1-9 9-8 7-5 12 6 8 5 1 11h-3M11 15a6 2 0 1 0 12 0 6 2 0 1 0-12 0v10a6 2 0 0 0 12 0V15m-12 5a6 2 0 0 0 12 0',
  ],
  nlp:[
    face,'M5 10h22v16H5zM16 5v5m-2-6h4M9 15v2m14-2v2m-11 5h8M2 15v5m28-5v5',
    'M4 19 10 5l6 14m-9-5h7M18 10h12m-6-4v4m4 1q-2 12-12 16m4-13q2 8 9 12',
    clip,
  ],
  theory:[
    graph+' M11 9l10 13', 'M7 4h4v4H7zm0 10h4v4H7zm0 10h4v4H7zM21 4h4v4h-4zm0 10h4v4h-4zm0 10h4v4h-4zM11 6l10 10m-10 0 10-10M11 26h10',
    'M5 23h4v4H5zm18-18h4v4h-4zM7 23V7h10v13h8V9m-11 7 3 4 3-4',graph+' M16 3v5m0 5v5m0 5v5',
  ],
  hci:[
    'M3 5h4l4 15h14l4-11H8m5 16a2 2 0 1 0 .1 0m10 0a2 2 0 1 0 .1 0',
    'M13 4a9 9 0 1 1-.1 0M20 20l8 8',
    'M4 6h24v22H4zM4 12h24M10 3v6m12-6v6M11 20l4 4 7-8',clip,
  ],
};
const issues={
  robotics:['M21 8a6 6 0 1 1-.1 0M21 3v2m10 9h-2M11 14h2M3 26l12-6m-8 9 10-6m6 5 2-5', 'M16 3C15 9 6 16 6 20a10 9 0 0 0 20 0c0-4-9-11-10-17zM10 20q0 5 5 5','M5 11h7l2-4h5l2 4h6v13H5zm11 2a4 4 0 1 0 .1 0M2 5v4m28 16v4',burst],
  ml:['M5 5h22v22H5zM10 10h.2M21 10h.2M16 16h.2M10 22h.2M21 22h.2','M3 5h13l13 13-11 11L3 14zm5 4h1m5 7 7 7m0-7-7 7',clip,'M4 4v23h24M8 11l6 6 3-5 10 9m-6 0h6v-6'],
  systems:[burst,signal,clock,'M16 2v28M4 9l24 14M4 23 28 9M12 6l4 4 4-4m0 20-4-4-4 4M4 16l7-3-1-6m18 9-7 3 1 6'],
  nlp:['M16 4a12 12 0 1 1-.1 0z M10 11l4 2m4 0 4-2M11 20q6 3 11-2',chat+' M3 3l26 24',chat+' M17 25h11l1 3',face],
  theory:[graph+' M13 4l6 7m0-7-6 7', graph+' M13 14h6m-6 4h6',repeat,graph+' M11 9l10 13M21 10l-11 12'],
  hci:[keys,phone,pause,'M4 13h5l8-7v20l-8-7H4zm17-2q5 5 0 10m4-14q9 9 0 18'],
};
const methods=[
  'M12 4a9 9 0 1 1-.1 0M19 20l9 9M8 13l3 3 5-6', repeat,
  'M4 4v23h24M9 23v-6h3v6zm6 0V9h3v14zm6 0V5h3v18z',
  'M16 3a9 9 0 0 1 6 16l-2 4h-8l-2-4A9 9 0 0 1 16 3zM12 26h8m-6 3h4m-2-7v-7l-4-4m4 4 4-4',
];

export function drawing(topic,step,id) {
  const shape=[symbols[topic],issues[topic],methods][step][id];
  return `<svg class="pitch-sketch" viewBox="0 0 32 32" aria-hidden="true">
    <path d="M5 17Q7 6 18 5T29 17Q28 29 11 27T5 17" fill="currentColor" opacity=".09"/>
    <path d="${shape}" stroke="currentColor" fill="none" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`;
}

export const handIcon=`<svg class="pitch-fan" viewBox="0 0 54 46" aria-hidden="true">
  <g stroke="#252742" stroke-width="1.7" stroke-linejoin="round">
    <path fill="#92dfce" d="M1 17 20 9l12 27-19 8z"/>
    <path fill="#beb0ff" d="M12 6l22-2 3 33-22 2z"/>
    <g transform="rotate(12 35 25)">
      <rect x="22" y="7" width="25" height="34" rx="3" fill="#ffcf83"/>
      <path d="M27 30h15m-15 5h11"/>
      <path d="M34 12q0 7-7 7 7 0 7 7 0-7 7-7-7 0-7-7Z" fill="#fff3cd"/>
    </g>
  </g><path fill="#fff3cd" d="m47 0 2 4 5 1-5 2-2 4-1-4-5-2 5-1z"/>
</svg>`;
