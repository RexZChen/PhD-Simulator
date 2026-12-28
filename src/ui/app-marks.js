// The same little enamel pins appear on the desktop and in the shade.
// Each is drawn on a 16-by-16 grid, with its own silhouette and palette.
const pins={
  outlook:['#9cc9fb','#ffbd6d', // open envelope, the setting sun still loading
    '<path d="M1 7h14v7H1z" fill="A"/><path d="M2 7h12l-6 5z" fill="D"/><path d="M4 5h1V3h2V2h3v1h2v2h1v2H4zM1 3h2v1H1zM14 4h2v1h-2z" fill="B"/><path d="M3 7h10L8 10z" fill="W"/>'],
  slack:['#79d9be','#ffd692', // mug with a speech bubble in the foam
    '<path d="M1 2h11v5H7L5 9V7H1z" fill="W"/><path d="M2 9h3v1h2V9h5v5h-2v1H4v-1H2z" fill="A"/><path d="M12 9h3v4h-3v-1h2v-2h-2z" fill="B"/><path d="M3 4h1v1H3zM6 4h1v1H6zM9 4h1v1H9z" fill="D"/>'],
  openreview:['#e68184','#ffd483', // a star, tentatively, on a returned paper
    '<path d="M3 1h8v2h2v12H3z" fill="W"/><path d="M4 4h5v1H4zm0 2h7v1H4zm0 2h4v1H4z" fill="D"/><path d="M9 9h5v1h1v4h-1v1H9v-1H8v-4h1z" fill="A"/><path d="M11 10h1v1h2v1h-2v2h-1v-2H9v-1h2z" fill="B"/>'],
  scholar:['#a995e3','#ffc361', // goose examining a citation chart
    '<path d="M1 13h2v2H1zm3-2h2v4H4zm3-3h2v7H7zm3-5h2v12h-2z" fill="A"/><path d="M5 8H3V7H2V3h1V2h4v1h1v3H6v4h4V9h4V7h1v5h-2v2H8v-1H6v-2H5z" fill="W"/><path d="M0 5h4v2H0zM9 14h2v2H9z" fill="B"/><path d="M4 3h1v1H4z" fill="D"/>'],
  linkedin:['#88d2f3','#ffac76', // a tie under lock and key
    '<path d="M4 8V4h1V2h2V1h3v1h2v2h1v4h-2V4h-1V3H7v1H6v4z" fill="W"/><path d="M2 7h13v8H2z" fill="A"/><path d="M3 7h11l-6 6z" fill="D"/><path d="M7 7h3v2H9v1h1v3H9v1H8v-1H7v-3h1V9H7z" fill="B"/>'],
};
export function appMark(id) {
  const [main,trim,shape]=pins[id];
  const colors={A:main,B:trim,D:'#282743',W:'#fff2d6'};
  const content=shape.replace(/fill="([ABDW])"/g,(_,key)=>`fill="${colors[key]}"`);
  return `<svg width="26" height="26" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">${content}</svg>`;
}
