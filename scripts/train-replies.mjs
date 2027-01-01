// npm run train:replies. Train the additional bilingual DMs on authored
// examples only. Leave the old Buddy probabilities and all save IDs intact.
import { writeFileSync } from 'node:fs';
import weights from '../src/data/buddy-model.json' with {type:'json'};
import { random } from '../src/engine/probability.js';
import { step,logit,unpack,voices } from '../src/engine/buddy-language.js';
import { attachReplies,beginReply,dimension } from '../src/engine/reply-model.js';
import { cue,replyTopics,replyRows,phrases } from '../src/data/buddy-replies.js';

const base=unpack(weights),{size,recurrent}=base,rng={rng:3904};
const matrix=n=>Float64Array.from({length:size*n},()=>(random(rng)-.5)*.4);
const model={size,recurrent,embedding:matrix(dimension),output:matrix(phrases.length)};
const corpus=replyTopics.flatMap(topic=>replyRows[topic].map(([a,b],i)=>
  [beginReply(base,topic,i%voices),cue(topic),a,b]));

function fit([before,cue,a,b],rate) {
  const first=step(model,cue,before);
  const second=step(model,a,first);
  const grad=new Float64Array(size);
  let loss=0;
  // Train the two predictions backwards through the frozen recurrence.
  for(const [x,h,target] of [[a,second,b],[cue,first,a]]) {
    const scores=phrases.map((_,j)=>logit(model,h,j));
    const max=Math.max(...scores),exp=scores.map(v=>Math.exp(v-max));
    const sum=exp.reduce((n,x)=>n+x,0);
    loss-=Math.log(exp[target]/sum);
    for(let i=0;i<exp.length;i++) {
      const delta=exp[i]/sum-(i===target?1:0);
      for(let j=0;j<size;j++) {
        const pos=i*size+j;
        grad[j]+=delta*model.output[pos];
        model.output[pos]-=rate*delta*h[j];
      }
    }
    const prev=new Float64Array(size);
    for(let j=0;j<size;j++) {
      const g=grad[j]*(1-h[j]**2);
      model.embedding[x*size+j]-=rate*g;
      for(let k=0;k<size;k++) prev[k]+=g*recurrent[j*size+k];
    }
    grad.set(prev);
  }
  return loss/2;
}
for(let epoch=1;epoch<=180;epoch++) {
  for(let i=corpus.length-1;i>0;i--) {
    const j=Math.floor(random(rng)*(i+1));
    [corpus[i],corpus[j]]=[corpus[j],corpus[i]];
  }
  const loss=corpus.reduce((sum,row)=>sum+fit(row,.07/(1+epoch/45)),0)/corpus.length;
  if(epoch===1 || epoch%60===0) console.log('epoch',epoch,'training loss',loss.toFixed(3));
}
const values=[...model.embedding,...model.output],scale=Math.max(...values.map(Math.abs))/127;
const bytes=Buffer.from(values.map(x=>Math.round(x/scale)+128)).toString('base64');
const packed={version:1,size,scale,bytes};
if(!attachReplies(base,packed)) throw new Error('Bad output shape');
const json=JSON.stringify(packed)+'\n';
writeFileSync(new URL('../src/data/reply-weights.json',import.meta.url),json);
console.log(corpus.length,'dialogues,',values.length,'additional int8 parameters,',json.length,'bytes');
