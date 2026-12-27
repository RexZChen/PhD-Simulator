// A small recurrent language model. Tokens denote aligned phrases, not
// individual characters. The two languages always describe the same outing.
import { exchanges, invitations } from '../data/buddy.js';

export const topics = Object.keys(exchanges);
export const voices = 4;
export const tokens = [];
export const examples = {};
const phrase = (en,zh) => tokens.push([en,zh]) - 1;
const offers = Object.fromEntries(Object.entries(invitations).map(([id,[,en,zh]]) => [id,phrase(en,zh)]));
export const inviteFor = Object.fromEntries(Object.entries(offers).map(([key,id])=>[id,key]));
for (const [topic, {lines}] of Object.entries(exchanges)) {
  examples[topic] = lines.map(([a,zhA,b,zhB,offer]) => [phrase(a,zhA),phrase(b,zhB),offers[offer]]);
}
export const inputs = tokens.length + topics.length + voices;
export const prompt = (topic, voice) => [tokens.length + topics.length + voice, tokens.length + topics.indexOf(topic)];

// h[t] = tanh(embedding[token] + recurrent * h[t-1]).
// The same forward pass is used by the trainer and the browser.
export function step(model, token, previous) {
  const { size, embedding, recurrent } = model;
  const hidden = new Float64Array(size);
  for (let i=0; i<size; i++) {
    let value = embedding[token*size+i];
    for (let j=0; j<size; j++) value += recurrent[i*size+j] * previous[j];
    hidden[i] = Math.tanh(value);
  }
  return hidden;
}

export function logit(model, hidden, token) {
  let score = 0;
  for (let i=0; i<model.size; i++) score += hidden[i] * model.output[token*model.size+i];
  return score;
}

export function unpack(weights) {
  const { size, scale, bytes } = weights;
  if (weights.version !== 1 || size !== 24 || !(scale > 0) || !Number.isFinite(scale)) return null;
  const packed = atob(bytes);
  if (packed.length !== size*(inputs+size+tokens.length)) return null;
  const values = Float32Array.from(packed, ch => (ch.charCodeAt(0)-128)*scale);
  return { size, embedding:values.subarray(0,size*inputs),
    recurrent:values.subarray(size*inputs,size*(inputs+size)), output:values.subarray(size*(inputs+size)) };
}
