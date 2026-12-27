// npm run train:buddy. Trains only on the game's authored parallel dialogue.
// Deterministic, CPU only, no Python, downloads, game saves or external service.
import { writeFileSync } from 'node:fs';
import { random } from '../src/engine/probability.js';
import { topics, examples, tokens, inputs, voices, prompt, step, logit, unpack } from '../src/engine/buddy-language.js';

const rng = { rng:98 }, size = 24;
const matrix = rows => Float64Array.from({ length:rows*size },()=> (random(rng)-.5)*.4);
const model = {size, embedding:matrix(inputs), recurrent:matrix(size), output:matrix(tokens.length)};
const data = topics.flatMap(topic => examples[topic].map((row, i) => [...prompt(topic,i%voices), ...row]));

// Teacher forcing: predict each successive phrase from the speaker, situation
// and previous phrases. Optimize cross entropy through the whole conversation.
function fit(sequence, rate) {
  const hidden = [new Float64Array(size)];
  for (let i=0; i<sequence.length-1; i++) hidden.push(step(model,sequence[i],hidden.at(-1)));
  const dh = hidden.map(()=>new Float64Array(size));
  let loss = 0;
  for (let i=2; i<sequence.length; i++) {
    const scores = tokens.map((_,j)=>logit(model,hidden[i],j));
    const max = Math.max(...scores), exp = scores.map(v=>Math.exp(v-max));
    const sum = exp.reduce((a,b)=>a+b,0);
    loss -= Math.log(exp[sequence[i]]/sum);
    for (let j=0; j<scores.length; j++) {
      const gradient = exp[j]/sum - (j === sequence[i] ? 1 : 0);
      for (let k=0; k<size; k++) {
        dh[i][k] += gradient * model.output[j*size+k];
        model.output[j*size+k] -= rate * gradient * hidden[i][k];
      }
    }
  }
  const dr = new Float64Array(size*size);
  for (let i=hidden.length-1; i>0; i--) {
    for (let j=0; j<size; j++) {
      const gradient = dh[i][j] * (1-hidden[i][j]**2);
      model.embedding[sequence[i-1]*size+j] -= rate * gradient;
      for (let k=0; k<size; k++) {
        dh[i-1][k] += model.recurrent[j*size+k] * gradient;
        dr[j*size+k] += gradient * hidden[i-1][k];
      }
    }
  }
  for (let i=0; i<dr.length; i++) model.recurrent[i] -= rate * Math.max(-1,Math.min(1,dr[i]));
  return loss/3;
}
for (let epoch=0; epoch<100; epoch++) {
  for (let i=data.length-1; i>0; i--) {
    const j = Math.floor(random(rng)*(i+1));
    [data[i], data[j]] = [data[j], data[i]];
  }
  const loss = data.reduce((sum,row) => sum + fit(row,.045/(1+epoch/35)),0) / data.length;
  if ([0,24,49,99].includes(epoch)) console.log('epoch',epoch+1,'mean training loss',loss.toFixed(3));
}
const values = [...model.embedding,...model.recurrent,...model.output];
const scale = Math.max(...values.map(Math.abs))/127;
const bytes = Buffer.from(values.map(x => Math.round(x/scale)+128)).toString('base64');
const packed = { version:1, size, scale, bytes };
if (!unpack(packed)) throw new Error('Model shape mismatch');
const json = JSON.stringify(packed)+'\n';
writeFileSync(new URL('../src/data/buddy-model.json',import.meta.url),json);
console.log(data.length,'dialogues,',tokens.length,'phrase tokens,',values.length,'int8 parameters,',json.length,'bytes');
