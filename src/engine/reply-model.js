// Extend Buddy without changing the model that selected saved outing IDs.
// Use its actual speaker and situation embeddings and its recurrent matrix.
// Only the added cue, phrase embeddings and output rows are trained here.
import { phrases,replyBank,replyTopics } from '../data/buddy-replies.js';
import { prompt,step } from './buddy-language.js';

export const dimension=phrases.length+replyTopics.length;
export function beginReply(base,topic,voice) {
  let hidden=new Float64Array(base.size);
  for(const id of prompt(replyBank[topic][0],voice)) hidden=step(base,id,hidden);
  return hidden;
}
export function attachReplies(base,weights) {
  if(!base || weights?.version!==1 || weights.size!==base.size ||
    !Number.isFinite(weights.scale) || weights.scale<=0 || typeof weights.bytes!=='string') return;
  const {size,recurrent}=base;
  const data=atob(weights.bytes);
  if(data.length!==size*(dimension+phrases.length)) return;
  const values=Float32Array.from(data,ch=>(ch.charCodeAt(0)-128)*weights.scale);
  return {size,recurrent,embedding:values.subarray(0,size*dimension),output:values.subarray(size*dimension)};
}
