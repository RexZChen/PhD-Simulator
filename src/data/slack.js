// Being in a channel rather than reading one. Reactions cost nothing and mean something;
// replies are optional, because most messages do not need one and pretending otherwise is
// what makes a chat sim feel like a quiz.

// The six that actually get used in a lab, and what using them says about you.
export const reactions = [
  { id: 'plus1', glyph: '👍', label: 'Acknowledge', effects: { labBond: 1 } },
  { id: 'heart', glyph: '❤️', label: 'Warmth', effects: { labBond: 3, hope: 1 }, personality: 'peoplePleaser' },
  { id: 'laugh', glyph: '😂', label: 'Laugh', effects: { labBond: 2, stress: -1 } },
  { id: 'sob',   glyph: '😭', label: 'Solidarity', effects: { labBond: 2, stress: -2 } },
  { id: 'eyes',  glyph: '👀', label: 'Noted', effects: { labBond: 1 } },
  { id: 'fire',  glyph: '🔥', label: 'Hype them up', effects: { labBond: 3, confidence: -1 }, personality: 'networker' },
];
export const reactionById = id => reactions.find(r => r.id === id) || null;

// A reply to one specific message, rather than to the channel. Most messages get none of these,
// which is the point: you choose the ones worth answering.
export const replyKinds = {
  crisis_ack: {
    id: 'crisis_ack', label: 'Thank them and skip the work update', energy: 0,
    drafts: ['Thanks for checking in. I\'m going to leave the work stuff for another day.'],
    effects: {}, quietReply: true,
    replies: ['Of course. No need to reply.'],
  },
  support: {
    id: 'support', label: 'Send a supportive reply', energy: 1,
    drafts: [
      'oof. want to sit somewhere and talk about literally anything else?',
      'fwiw you’re being a lot harder on yourself than anybody here would be',
      'this was me last spring. it got better. happy to sit with you through the part where it sucks.',
    ],
    effects: { labBond: 6, hope: 2, energy: -1 }, personality: 'peoplePleaser',
    replies: ['“thanks. needed that.”', 'A heart pops up under your message. You let it be enough.', '“yeah. ok. thanks.” The typing dots come and go a few times.'],
  },
  help: {
    id: 'help', label: 'Offer to take a look tonight', energy: 4,
    drafts: [
      'send it over? i can take a look tonight. my code and i need some time apart',
      'pretty sure i did this in march. give me 20 min to find the commit',
      'want a second set of eyes? mine still work for about another hour',
    ],
    effects: { labBond: 9, energy: -4, evidence: 2 },
    replies: ['You have the file in ninety seconds. They\'d already drafted the email.', '“you are a lifesaver.” Forty minutes later, you send the file back with comments.', '“oh no i couldn\'t.” An hour later you get a link and edit access.'],
  },
  joke: {
    id: 'joke', label: 'Crack a joke in the thread', energy: 0,
    drafts: [
      'have you tried turning the entire research direction off and on again',
      'counterproposal: we simply inform the conference we’re on pacific time. next year.',
      'calling this a positive result until somebody checks the sign',
    ],
    effects: { labBond: 4, stress: -3 }, personality: 'cynic',
    replies: ['Three reactions in twenty seconds. Somebody pins it to the channel.', '“i hate that this helped.”', 'Somebody replies with a photo of the broken chair. The caption reads “tenured.”'],
  },
  ask: {
    id: 'ask', label: 'Check in on them', energy: 2,
    drafts: [
      'hey, how are you holding up? like for real',
      'third cluster rant this week. you doing ok?',
      'coffee? we can go somewhere that doesn’t have a little sign asking us to descale it',
    ],
    effects: { labBond: 8, energy: -2, stress: -2 },
    replies: ['They tell you. You spend a long time just listening.', '“fine! why?” Six minutes later, “ok not fine.”', '“i\'m ok. thanks for asking.” You believe the second part.'],
  },
  boast: {
    id: 'boast', label: 'Slip in your own good news', energy: 1,
    drafts: [
      'unrelated but that thing i’ve been stuck on for three weeks finally worked at 1 am',
      'minor announcement: the baseline reproduces. major announcement if you’re me.',
    ],
    effects: { labBond: 2, confidence: 5, hope: 3 }, personality: 'networker',
    replies: ['Four reactions. A senior student wants to know how you did it. That\'s the one you save.', '“nice!!” The conversation immediately returns to the printer.', 'Nine minutes of silence. Then a 👍 from your advisor at Gate C17.'],
  },
};
export const replyKindById = id => replyKinds[id] || null;

// Which replies a given message invites. Most invite none.
export function repliesFor(text = '') {
  const t = text.toLowerCase();
  const out = [];
  if (/stuck|broke|failed|reject|error|again|why does|cannot|can't|lost|died|crash/.test(t)) out.push('help');
  if (/sorry|rough|tired|exhausted|awful|hate|quit|leaving|cry|worst|alone/.test(t)) out.push('support', 'ask');
  if (/printer|chair|fridge|cluster|gpu|coffee|snack|smell|parking|wifi/.test(t)) out.push('joke');
  if (/accept|got in|passed|defended|congrat|offer|landed/.test(t)) out.push('support', 'boast');
  if (/\?$/.test(text.trim())) out.push('help');
  if (!out.length && /\b(i|my|we)\b/.test(t)) out.push('joke');
  return [...new Set(out)].slice(0, 3);
}

// Direct messages with people who are not your advisor.
export const dmOpeners = {
  senior: [
    { id: 'how_did_you', stage: 'qualifier', label: 'Ask how they passed the qualifier', energy: 2,
      draft: 'can i ask you about the prelim somewhere my entire cohort can\'t see it',
      reply: '“I failed the first time.” A link arrives. The folder is called Prelim, Actually Useful.',
      effects: { readiness: 8, labBond: 6, hope: 4 } },
    { id: 'proposal_scope', stage: 'proposal', label: 'Ask how to narrow your proposal', energy: 2,
      draft: 'prelim’s over. how do i keep my proposal from turning into every project i’ve ever thought about?',
      reply: '“One slide on your claim. One on what\'s out of scope. They\'ll spend twenty minutes debating slide two.” They send a sample outline with three chapters crossed out.',
      effects: { readiness: 6, labBond: 5, confidence: 3 } },
    { id: 'defense_edges', stage: 'defense', label: 'Ask which defense questions to rehearse', energy: 2,
      draft: 'passed my proposal. what did your committee ask at the defense that you hadn’t practiced?',
      reply: '“Know where the result breaks. My committee spent half an hour on a footnote.” You practice saying “That\'s outside my claim” without adding “sorry.”',
      effects: { readiness: 6, labBond: 5, confidence: 4 } },
    { id: 'advisor_read', label: 'Ask what your advisor really means', energy: 2,
      draft: 'you\'ve worked with them for four years. is “interesting” good or do i need to start over?',
      reply: '“Interesting means no. A week of silence means they\'re thinking. A paper forwarded at 2 a.m. means cancel your plans.”',
      effects: { labBond: 7, satisfaction: 2, evidence: 2 } },
  ],
  postdoc: [
    { id: 'method', label: 'Ask the question you\'ve been sitting on', energy: 2,
      draft: 'i’ve been too embarrassed to ask this for two weeks so here goes',
      reply: '“Oh, nobody writes that part down.” Forty minutes at the whiteboard. You take a picture for the next person.',
      effects: { evidence: 6, progress: 5, labBond: 5, confidence: 4 } },
    { id: 'after', label: 'Ask for job market advice', energy: 2,
      draft: 'how bad was the job market for you? trying to get a number i can budget around',
      reply: '“Apply to more places than feels dignified. Ask for letters in August. By October everyone\'s writing twelve.”',
      effects: { career: 8, labBond: 5, hope: -2 } },
  ],
  peer: [
    { id: 'compare', label: 'Admit you\'re behind on the reading', energy: 1,
      draft: 'be honest. how much of the reading are we actually doing',
      reply: '“A third? I\'ve been faking the rest since September.” You can both retire the phrase “as I recall from the appendix.”',
      effects: { peerBond: 8, stress: -6, hope: 3 } },
    { id: 'vent', label: 'Vent about the week in private', energy: 1,
      draft: 'can i complain for a sec in a place that doesn’t have 47 members',
      reply: 'They send back a worse story and a photo of their desk at 11 p.m. By midnight you\'re both laughing.',
      effects: { peerBond: 7, stress: -8 } },
  ],
  phantom: [
    { id: 'check', label: 'Check on a quiet labmate', energy: 2,
      draft: 'hey, haven’t seen you around in a bit. how are you doing? no rush to reply',
      reply: 'Two days later, “honestly, not great. working on it. thanks for asking.” They show up at group meeting the next week.',
      effects: { labBond: 10, hope: 4, energy: -2 } },
  ],
};
export const DM_NOTE = 'This goes to one person. Nobody else in the lab sees it.';
