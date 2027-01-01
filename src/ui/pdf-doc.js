// A deliberately small offline PDF writer. Each page contains the same
// illustration shown in the game and a searchable transcript of its printed
// lines. No save JSON, system font files, browser timestamps or network calls.
const encode=text=>new TextEncoder().encode(text);
const hex=(n,width=2)=>n.toString(16).padStart(width,'0').toUpperCase();
const unicode=str=>str.split('').map(ch=>hex(ch.charCodeAt(0),4)).join('');
const pdfString=s=>'<FEFF'+unicode(s)+'>';
const decimal=n=>String(Math.round(n*1000)/1000);
const pts=1/3;
const pageW=360,pageH=540;

function builder() {
  const objects=[null];
  const reserve=()=>objects.push(null)-1;
  const set=(n,body)=>{objects[n]=Array.isArray(body)?body:[body];};
  const add=body=>{const n=reserve();set(n,body);return n;};
  const stream=(data,dict='')=>{
    const bytes=typeof data==='string'?encode(data):data;
    return add(['<< '+dict+' /Length '+bytes.byteLength+' >>\nstream\n',bytes,'\nendstream']);
  };
  function finish(root,info) {
    const parts=[],offsets=[];
    let size=0;
    function put(item) {
      const bytes=typeof item==='string'?encode(item):item;
      parts.push(bytes);
      size+=bytes.byteLength;
    }
    put('%PDF-1.7\n');
    put(new Uint8Array([37,226,227,207,211,10]));
    for(let id=1;id<objects.length;id++) {
      if(!objects[id]) throw new Error('Unfilled PDF reference');
      offsets.push(size);
      put(id+' 0 obj\n');
      for(const row of objects[id]) put(row);
      put('\nendobj\n');
    }
    const start=size;
    put('xref\n0 '+objects.length+'\n0000000000 65535 f \n');
    for(const n of offsets) put(String(n).padStart(10,'0')+' 00000 n \n');
    put('trailer\n<< /Size '+objects.length+' /Root '+root+' 0 R /Info '+info+' 0 R >>\nstartxref\n'+start+'\n%%EOF\n');
    return new Blob(parts,{type:'application/pdf'});
  }
  return {reserve,set,add,stream,finish};
}

// Small Type 3 subsets give invisible characters a full Unicode mapping,
// even for a Chinese yearbook on a laptop without Chinese fonts. The JPEG
// provides the visible glyphs. Each searchable line is aligned to its
// measured position, so selection, copy and find still work in readers.
function textLayer(doc) {
  const blank=doc.stream('1000 0 d0');
  const chunks=[],codes=new Map();
  function code(char) {
    if(!codes.has(char)) {
      if(codes.size%240===0) chunks.push([]);
      const n=chunks.length-1,byte=chunks[n].push(char);
      codes.set(char,{font:n,byte});
    }
    return codes.get(char);
  }
  function text({text,x,y,w,height}) {
    const letters=[...text];
    if(!letters.length || !w || !height) return '';
    const scale=w/letters.length/height;
    let out='BT 3 Tr '+decimal(scale)+' 0 0 1 '+decimal(x*pts)+' '+decimal(pageH-y*pts)+' Tm ';
    let current=null;
    for(const ch of letters) {
      const {font,byte}=code(ch);
      if(font!==current) {
        if(current!==null) out+='> Tj ';
        out+='/F'+font+' '+decimal(height*pts)+' Tf <';
        current=font;
      }
      out+=hex(byte);
    }
    return out+'> Tj ET\n';
  }
  function font(chars,index) {
    const pairs=chars.map((ch,i)=>'<'+hex(i+1)+'> <'+unicode(ch)+'>');
    let cmap='/CIDInit /ProcSet findresource begin\n12 dict begin\nbegincmap\n'+
      '/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def\n'+
      '/CMapName /YearbookUnicode'+index+' def\n/CMapType 2 def\n'+
      '1 begincodespacerange\n<00> <FF>\nendcodespacerange\n';
    while(pairs.length) {
      const part=pairs.splice(0,100);
      cmap+=part.length+' beginbfchar\n'+part.join('\n')+'\nendbfchar\n';
    }
    cmap+='endcmap\nCMapName currentdict /CMap defineresource pop\nend\nend';
    const toUnicode=doc.stream(cmap);
    const names=chars.map((_,n)=>'/g'+(n+1));
    const glyphs=names.map(name=>name+' '+blank+' 0 R').join(' ');
    return doc.add('<< /Type /Font /Subtype /Type3 /Name /F'+index+
      ' /FontBBox [0 -220 1000 850] /FontMatrix [0.001 0 0 0.001 0 0] /CharProcs << '+glyphs+' >>'+
      ' /Encoding << /Type /Encoding /Differences [1 '+names.join(' ')+'] >>'+
      ' /FirstChar 1 /LastChar '+chars.length+' /Widths ['+chars.map(()=>1000).join(' ')+']'+
      ' /Resources << >> /ToUnicode '+toUnicode+' 0 R >>');
  }
  const dictionary=()=>chunks.map((chars,i)=>'/F'+i+' '+font(chars,i)+' 0 R').join(' ');
  return {text,dictionary};
}

export function printContext(canvas,lines) {
  const c=canvas.getContext('2d',{alpha:false});
  if(!lines) return c;
  const write=c.fillText.bind(c);
  c.fillText=(value,x,y,maxWidth)=>{
    const text=String(value),width=c.measureText(text).width,w=Math.min(width,maxWidth??Infinity);
    const height=Number(c.font.match(/([\d.]+)px/)?.[1])||30;
    const pos=x-(c.textAlign==='right'?w:c.textAlign==='center'?w/2:0);
    if(w>0 && text.trim()) lines.push({text,x:pos,w,height,y:y+(c.textBaseline==='middle'?height*.32:0)});
    if(maxWidth===undefined) write(value,x,y);
    else write(value,x,y,maxWidth);
  };
  return c;
}

export function yearbookDocument({language,title}) {
  const doc=builder();
  const catalog=doc.reserve(),pages=doc.reserve(),fonts=doc.reserve(),links=[];
  const transcript=textLayer(doc);
  function page(canvas,lines,heading) {
    const url=canvas.toDataURL('image/jpeg',.952);
    if(!url.startsWith('data:image/jpeg;base64,')) throw new Error('Cannot encode image');
    const data=Uint8Array.from(atob(url.slice(url.indexOf(',')+1)),ch=>ch.charCodeAt(0));
    const image=doc.stream(data,'/Type /XObject /Subtype /Image /ColorSpace /DeviceRGB /BitsPerComponent 8 '+
      '/Width '+canvas.width+' /Height '+canvas.height+' /Filter /DCTDecode');
    const content=doc.stream('q '+pageW+' 0 0 '+pageH+' 0 0 cm /Print Do Q\n'+lines.map(transcript.text).join(''));
    const id=doc.add('<< /Type /Page /Parent '+pages+' 0 R /MediaBox [0 0 '+pageW+' '+pageH+'] '+
      '/Resources << /XObject << /Print '+image+' 0 R >> /Font '+fonts+' 0 R >> /Contents '+content+' 0 R >>');
    links.push({id,heading});
  }
  function finish() {
    if(!links.length) throw new Error('Empty yearbook');
    doc.set(fonts,'<< '+transcript.dictionary()+' >>');
    const outline=doc.reserve(),entries=links.map(()=>doc.reserve());
    for(const [i,{id,heading}] of links.entries()) {
      doc.set(entries[i],'<< /Title '+pdfString(heading)+' /Parent '+outline+' 0 R'+
        (i?' /Prev '+entries[i-1]+' 0 R':'')+(entries[i+1]?' /Next '+entries[i+1]+' 0 R':'')+
        ' /Dest ['+id+' 0 R /Fit] >>');
    }
    doc.set(outline,'<< /Type /Outlines /Count '+links.length+' /First '+entries[0]+' 0 R /Last '+entries.at(-1)+' 0 R >>');
    doc.set(pages,'<< /Type /Pages /Count '+links.length+' /Kids ['+links.map(x=>x.id+' 0 R').join(' ')+'] >>');
    doc.set(catalog,'<< /Type /Catalog /Pages '+pages+' 0 R /PageLayout /SinglePage /Lang '+pdfString(language)+
      ' /Outlines '+outline+' 0 R /ViewerPreferences << /DisplayDocTitle true >> >>');
    const info=doc.add('<< /Title '+pdfString(title)+' /Creator (PhD Simulator) >>');
    return doc.finish(catalog,info);
  }
  return {page,finish};
}
