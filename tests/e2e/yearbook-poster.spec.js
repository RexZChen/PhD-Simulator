import { readFile,writeFile } from 'node:fs/promises';
import { test, expect } from '@playwright/test';

async function prepare(page,seed) {
  await page.goto('/');
  await page.evaluate(async seed=>{
    const {drawApplicant}=await import('/src/engine/state.js');
    const {prepareRun}=await import('/src/engine/game.js');
    const {enterJourney,journeyMoment,choosePage}=await import('/src/engine/journey.js');
    const {bookPages}=await import('/src/ui/yearbook-copy.js');
    const {setAppLanguage}=await import('/src/i18n/apply.js');
    const {yearbookCanvas,downloadYearbook}=await import('/src/ui/yearbook-poster.js');
    const start=enterJourney(prepareRun(drawApplicant(seed)),'story');
    let s=start;
    for(let i=0;i<160 && !s.ending;i++) s=choosePage(s,journeyMoment(s).options[0].id);
    if(!s.ending) throw new Error('Unfinished run');
    window.printTest={s,start,bookPages,setAppLanguage,yearbookCanvas,downloadYearbook};
  },seed);
}

test.describe('A single yearbook print',()=>{
  test.use({viewport:{width:390,height:844},isMobile:true,hasTouch:true});

  test('a phone tap saves the current spread without turning the page',async({page,context})=>{
    await prepare(page,1);
    await page.evaluate(async()=>{
      const {emptyMeta,saveRun}=await import('/src/engine/save.js');
      const meta=emptyMeta();
      Object.assign(meta.settings,{lang:'zh',sound:false,quiet:true});
      const result=saveRun(localStorage,window.printTest.s,meta);
      if(result.error) throw new Error(result.error);
    });
    await page.reload();
    await page.locator('[data-action="journey-last"]').tap();
    await page.locator('.b-next[data-action="journey-turn"]').tap();
    const mail=page.locator('[data-sheet="mail"]');
    await expect(mail).toBeVisible();
    await context.setOffline(true);
    const pending=page.waitForEvent('download');
    await mail.locator('[data-action="keep-yearbook"]').tap();
    const file=await pending;
    expect(file.suggestedFilename()).toBe('phd-simulator-yearbook-02-mail.png');
    const png=await readFile(await file.path());
    expect([png.readUInt32BE(16),png.readUInt32BE(20)]).toEqual([1080,1620]);
    await expect(mail).toBeVisible();
  });

  test('each spread downloads its own full-size PNG locally in both languages',async({page,context},info)=>{
    await prepare(page,1);
    const network=[];
    page.on('request',req=>{if(/^https?:/.test(req.url())) network.push(req.url());});
    await context.setOffline(true);
    for(const lang of ['en','zh']) {
      const {images,stable,clean}=await page.evaluate(lang=>{
        const {s,bookPages,setAppLanguage,yearbookCanvas,downloadYearbook}=window.printTest;
        setAppLanguage(lang);
        const original=JSON.stringify(s);
        const images=bookPages(s).map(({kind},i)=>{
          let url,filename;
          document.addEventListener('click',e=>{
            e.preventDefault();
            url=e.target.href;
            filename=e.target.download;
          },{once:true,capture:true});
          const result=downloadYearbook(s,i);
          if(!url?.startsWith('data:image/png;base64,') || result!==filename) throw new Error('Missing synchronous PNG link');
          if(url!==yearbookCanvas(s,i).toDataURL()) throw new Error('Downloaded a different page');
          return {kind,filename,data:url.split(',')[1]};
        });
        return {images,stable:JSON.stringify(s)===original,clean:!document.querySelector('a[download*="yearbook"]')};
      },lang);
      expect(stable && clean).toBe(true);
      expect(images.map(i=>i.kind)).toEqual(['cover','mail','work','time','market','life','atlas','timeline','reply','final']);
      const distinct=new Set();
      for(const [i,{kind,filename,data}] of images.entries()) {
        expect(filename).toBe('phd-simulator-yearbook-'+String(i+1).padStart(2,'0')+'-'+kind+'.png');
        const png=Buffer.from(data,'base64');
        expect(png.subarray(0,8).toString('hex')).toBe('89504e470d0a1a0a');
        expect([png.readUInt32BE(16),png.readUInt32BE(20)]).toEqual([1080,1620]);
        distinct.add(data);
        await writeFile(info.outputPath('ybprint-'+kind+'-'+lang+'.png'),png);
      }
      expect(distinct.size).toBe(images.length);
    }
    expect(network).toEqual([]);
  });

  test('a three-digit rank, long lines and every date stay legible in the PNG',async({page},info)=>{
    // This applicant finishes with five dated memories and rank 214.
    await prepare(page,21);
    for(const lang of ['en','zh']) {
      const {issues,market}=await page.evaluate(lang=>{
        const {s,bookPages,setAppLanguage,yearbookCanvas}=window.printTest;
        setAppLanguage(lang);
        const issues=[];
        let market;
        const proto=CanvasRenderingContext2D.prototype,draw=proto.fillText;
        const compact=text=>String(text).replace(/\s/g,'');
        const ink=[];
        proto.fillText=function(text,x,y,w) {
          if(this.canvas.width===1080) {
            const m=this.measureText(text);
            const left=x-m.actualBoundingBoxLeft,right=x+m.actualBoundingBoxRight;
            const top=y-m.actualBoundingBoxAscent,bottom=y+m.actualBoundingBoxDescent;
            if(left<1 || right>=1080 || top<1 || bottom>=1620 || m.width>w+2)
              issues.push(['clipped',text,left,right,top,bottom]);
            for(const other of ink) {
              if(Math.min(right,other.right)-Math.max(left,other.left)>4 &&
                 Math.min(bottom,other.bottom)-Math.max(top,other.top)>4)
                issues.push(['overlap',other.text,text]);
            }
            ink.push({text,left,right,top,bottom});
          }
          return draw.apply(this,arguments);
        };
        try {
          bookPages(s).forEach((card,i)=>{
            ink.length=0;
            const canvas=yearbookCanvas(s,i);
            if(card.kind==='market' && /^#\d{3}$/.test(card.big)) market=canvas.toDataURL().split(',')[1];
            const expected=[card.label,card.title,card.body,card.big,card.echo,
              ...(card.rows||[]).flatMap(r=>[r.text,r.date]),...(card.stats||[]).flatMap(([,v,l])=>[v,l])];
            const copy=compact(ink.map(r=>r.text).join(''));
            for(const word of expected) if(word!=null && !copy.includes(compact(word))) issues.push(['missing',word]);
          });
        } finally {proto.fillText=draw;}
        return {issues,market};
      },lang);
      expect(issues).toEqual([]);
      expect(market).toBeTruthy();
      await writeFile(info.outputPath('ybprint-rank-'+lang+'.png'),Buffer.from(market,'base64'));
    }
  });

  test('a typed name stays out of the picture, stored ending and portrait',async({page})=>{
    await prepare(page,131);
    const result=await page.evaluate(()=>{
      const {s,start,bookPages,yearbookCanvas,downloadYearbook}=window.printTest;
      const locked=yearbookCanvas(start)===null && downloadYearbook(start)===null;
      const drawn=yearbookCanvas(s).toDataURL();
      s.drawn=false;
      const hidden=yearbookCanvas(s).toDataURL();
      function print(name) {
        s.player.name=name;
        s.ending={id:'legacy',title:'Saved by '+name,text:'The file belongs to '+name+'.'};
        return bookPages(s).map((_,i)=>yearbookCanvas(s,i).toDataURL());
      }
      const one=print('i');
      delete s.drawn;
      s.originalForm={name:'A private name'};
      const manual=print(s.originalForm.name);
      s.drawn=true;
      const two=print('Another private name');
      return {locked,anonymous:drawn!==hidden,private:one.every((url,i)=>url===manual[i] && url===two[i]),noCampus:!s.program};
    });
    expect(result).toEqual({locked:true,anonymous:true,private:true,noCampus:true});
  });
});
