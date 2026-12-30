// Conversation templates for the application phase: emails to prospective advisors,
// student intros, interviews, and visit-day questions. `outcomes` are weighted; `reply: null` is silence.
export const emailOpeners = [
  { id: 'generic', label: 'Express interest (the template everyone sends)', text: 'Dear Professor {last}, I am a prospective PhD applicant deeply interested in your lab’s work on {topic}. I would be grateful for the opportunity to discuss potential openings.', cost: 3,
    outcomes: [{ w: 6, reply: 'Thank you for your interest in our lab. Please apply through the official portal. — Sent from my phone', effect: {} }, { w: 2, reply: 'Thanks for reaching out. {openingsLine} Mention our research area in your statement so the committee can route your file.', effect: { fit: .05, openings: true } }, { w: 2, reply: null }] },
  { id: 'specific', label: 'Ask a specific question about their recent paper', text: 'Dear Professor {last}, I read your recent paper on {topic} and wondered whether the approach still holds when the assumptions in Section 4 are relaxed. I have a small experiment suggesting it might not.', cost: 5, check: { skill: 'research', difficulty: 55 },
    success: [{ w: 5, reply: 'Good question. We tried that; it fails for a reason I will not put in an email. Happy to do a 15-minute call if you like.', effect: { fit: .1, hint: true, followUp: 'call' } }, { w: 4, reply: 'Interesting — that is close to what a student here is looking at. Please apply; I will look for your file.', effect: { fit: .07 } }, { w: 1, reply: null }],
    failure: [{ w: 5, reply: 'Thanks for reaching out. Please apply through the portal.', effect: {} }, { w: 3, reply: 'Section 4 says the opposite, actually. Good luck with your applications.', effect: { fit: -.02 } }, { w: 2, reply: null }] },
  { id: 'student', label: 'Ask to be introduced to a current student', text: 'Dear Professor {last}, would it be possible to speak briefly with a current student in your lab about their experience?', cost: 3,
    outcomes: [{ w: 5, reply: 'Sure — cc’ing {student}, who has kindly agreed. (They did not agree; they will reply anyway.)', effect: { student: true } }, { w: 4, reply: 'Our students are very busy this term. Please apply through the portal; visit days include student panels.', effect: {} }, { w: 1, reply: null }] },
  { id: 'openings', label: 'Ask about openings and funding', text: 'Dear Professor {last}, are you accepting new PhD students this cycle, and is funding available for incoming students?', cost: 2,
    outcomes: [{ w: 6, reply: '{openingsLine} Funding is {fundingWord}.', effect: { openings: true } }, { w: 3, reply: 'It depends on grants I will hear about in February. Apply and we will see.', effect: {} }, { w: 1, reply: null }] },
];
export const emailFollowUps = {
  call: [
    { id: 'call_yes', label: 'Yes — schedule the call', cost: 4, reply: 'The call is fifteen minutes and starts eight minutes late. You learn that {hint}. At the end: “Apply. I’ll be looking for your name.”', effect: { fit: .05, hint: true } },
    { id: 'call_no', label: 'Apply first, follow up later', cost: 0, reply: 'They reply “Sounds good.” Two words, which for faculty is a paragraph.', effect: { fit: .01 } },
  ],
};
export const studentOpeners = [
  { id: 'lab', label: 'What is the lab actually like?', cost: 2, reveal: 'caring' },
  { id: 'meet', label: 'How often do you meet with them?', cost: 2, reveal: 'meetings' },
  { id: 'last', label: 'What happened to the last student who left?', cost: 3, reveal: 'toxicity' },
  { id: 'plan', label: 'Do projects have a plan, or a vibe?', cost: 2, reveal: 'management' },
];
export const studentFlavor = ['Honestly? ', 'Off the record: ', 'Between us — ', 'Depends on the week, but ', 'Everyone will tell you the same thing: '];

// The interview. It used to be three questions, identical at every school, asked by every advisor
// regardless of who they were — which is exactly wrong, because who is asking is the entire content
// of an interview. Each one now draws four from this pool, weighted by the archetype across the
// table: a Tenured Warlord asks the sweaty ones, a Rising Star asks about speed, and the kind ones
// ask what you want. `harsh` questions need toxicity or ambition; `intrusive` ones are the questions
// that are not supposed to be asked and are asked anyway, every cycle, by someone.
export const interviewQuestions = [
  { id: 'experience', them: 'Pick a project. Where did it go wrong?', options: [
    { id: 'honest', label: 'Show them the failed run', check: { skill: 'communication', difficulty: 50 }, good: .08, bad: -.03, goodReply: 'Their pen starts moving at the first mistake. “Now we’re getting somewhere.”', badReply: 'By minute five you’ve established that it failed. They’re still waiting to hear what it was.' },
    { id: 'pitch', label: 'Lead with the best result', check: { stat: 'confidence', difficulty: 55 }, good: .1, bad: -.06, goodReply: 'They ask the one question you rehearsed in the shower. Word for word.', badReply: '“Compared with what?” You look at the graph. One lonely bar.' },
    { id: 'ask', label: 'Ask what project a new student would get', check: null, good: .04, goodReply: 'Six minutes later you know your first project. You also know how to use up six minutes.' } ] },
  { id: 'compute', them: 'Suppose you had unlimited computing power. What would you do first?', options: [
    { id: 'sleep', label: '“Sleep. Then run every ablation.”', check: { skill: 'communication', difficulty: 45 }, good: .06, bad: -.04, goodReply: 'They laugh out loud. You spend March trying to estimate what one laugh is worth.', badReply: '“Right.” You check your mic. Unfortunately, it works.' },
    { id: 'scale', label: 'Scale up the best method', check: { skill: 'research', difficulty: 55 }, good: .07, bad: -.04, goodReply: '“Which one?” You name it. They make you spell it.', badReply: '“Which one?” So far you’ve only ruled things out.' },
    { id: 'eval', label: 'Check the scoring first', check: null, good: .05, goodReply: '“Good. We once spent a month getting better at a typo.”' } ] },
  { id: 'questions', them: 'Anything you’d like to ask me?', last: true, options: [
    { id: 'style', label: '“How do you supervise students?”', check: null, good: .03, reveal: 'management', goodReply: 'You take a page of notes. The gist is that {hint}.' },
    { id: 'time', label: '“How long do your students take to graduate?”', check: null, good: .02, reveal: 'toxicity', goodReply: 'A long pause, a number, a “but.” You note that {hint}.' },
    { id: 'none', label: '“That covers it. Thanks!”', check: null, good: -.03, goodReply: '“Great.” Four minutes left. They give you all four.' } ] },

  // ── What they ask when they have read the file ─────────────────────────────────────────────
  { id: 'why_me', them: 'Why this lab? I’m taking the paper on our homepage out of play.', options: [
    { id: 'real', label: 'Pick another paper and challenge a claim', check: { skill: 'research', difficulty: 58 }, good: .12, bad: -.05, goodReply: 'They lean in. “Finally. I’ve been waiting four years for someone to ask me that.”', badReply: 'You get as far as “However.” It’s a long way back to the start of that sentence.' },
    { id: 'method', label: '“I want to learn your method.”', check: { skill: 'communication', difficulty: 50 }, good: .08, bad: -.03, goodReply: '“Exactly.” They pull up a diagram. It’s already open.', badReply: 'You manage to fit a technical term into a compliment. They ask you to define it.' },
    { id: 'honest', label: '“Funding. Location. Your students smile.”', check: null, good: .05, goodReply: 'A laugh. “That’s three more real reasons than usual.”' } ] },
  { id: 'gap', them: 'There’s a gap here on your CV. What were you doing then?', harsh: true, options: [
    { id: 'plain', label: 'Give the short version', check: { stat: 'confidence', difficulty: 46 }, good: .09, bad: -.04, goodReply: 'Four sentences. They turn the page. You put down the glass you’ve been holding since hello.', badReply: 'You nail it. Then you talk for another thirty seconds. Those get written down.' },
    { id: 'spin', label: 'Describe it as a strategic break', check: { skill: 'communication', difficulty: 62 }, good: .07, bad: -.09, goodReply: 'Half true. You picked the right half to tell.', badReply: 'They mouth “personal growth” a second before you say it.' },
    { id: 'decline', label: '“I’d prefer to discuss my research.”', check: null, good: -.02, goodReply: '“Of course.” A tiny note goes in the margin.' } ] },
  { id: 'weekend', them: 'How do you feel about working weekends?', harsh: true, options: [
    { id: 'boundary', label: '“I work hard all week. I keep Sunday.”', check: { stat: 'confidence', difficulty: 52 }, good: .06, bad: -.08, reveal: 'toxicity', goodReply: '“Good. The ones who can’t say that burn out first.”', badReply: 'They take a very long sip of water. You’ve learned something too.' },
    { id: 'eager', label: '“If the work needs me, I’m there.”', check: null, good: .05, goodReply: 'They smile. You can almost hear six years of Sundays clicking into place.' },
    { id: 'turn', label: '“What do your weekends look like?”', check: { skill: 'communication', difficulty: 60 }, good: .08, bad: -.05, reveal: 'toxicity', goodReply: 'They answer. You underline one detail twice. Apparently {hint}.', badReply: 'You meant it as a question. It lands as a dare.' } ] },
  { id: 'compare', them: 'Another applicant has a paper out. Why give you the spot?', harsh: true, options: [
    { id: 'trajectory', label: 'Show how far I came in a year', check: { skill: 'communication', difficulty: 58 }, good: .11, bad: -.06, goodReply: '“Go on.” Two minutes later they’ve turned to a fresh page.', badReply: 'You say “growth” three times. They ask for one example.' },
    { id: 'concede', label: '“Fair point. May I show you one more thing?”', check: { stat: 'confidence', difficulty: 55 }, good: .09, bad: -.04, goodReply: 'They smile. You kept your cool. That was the question.', badReply: 'They think you’ve conceded the spot. You’re still trying to share your screen.' },
    { id: 'compete', label: 'Compare our work head to head', check: { skill: 'research', difficulty: 66 }, good: .06, bad: -.11, goodReply: 'You stick to the methods. They nod at one small, crucial difference.', badReply: 'You’ve just reviewed a stranger for someone who knows them well.' } ] },
  { id: 'funding_q', them: 'Would you bring any funding? A fellowship, a scholarship, anything?', options: [
    { id: 'no', label: '“No. What should I apply for?”', check: null, good: .03, goodReply: 'They name three funds you’ve never heard of. One closes in nine days.' },
    { id: 'applying', label: 'List my applications and decision dates', check: { skill: 'communication', difficulty: 45 }, good: .07, bad: -.02, goodReply: 'They circle a date. “With that one, you could pick your own project.”', badReply: 'You say “sometime in spring.” They ask if you mean this spring.' },
    { id: 'why', label: '“What would that change for me?”', check: null, good: .04, reveal: 'funding', goodReply: 'You get a look at the real budget. Turns out {hint}.' } ] },

  // ── The ones that are not supposed to be asked ─────────────────────────────────────────────
  { id: 'family', them: 'Planning to start a family during the PhD? Just asking for scheduling purposes.', intrusive: true, options: [
    { id: 'deflect', label: '“I’m planning to graduate.”', check: { stat: 'confidence', difficulty: 50 }, good: .05, bad: -.03, goodReply: 'A beat. “So, your research.” You’ve handed them a way out.', badReply: 'Neither of you speaks. The call timer keeps going.' },
    { id: 'answer', label: 'Give a personal answer', check: null, good: -.02, goodReply: 'They write it down. You’ll never see the note or get to correct it.' },
    { id: 'name', label: '“Is that an appropriate interview question?”', check: { stat: 'confidence', difficulty: 68 }, good: .04, bad: -.12, reveal: 'toxicity', goodReply: 'An immediate apology. You also learn that {hint}.', badReply: '“Of course, of course.” A polite goodbye, eleven minutes early.' } ] },
  { id: 'visa_q', them: 'You’ll need visa sponsorship, right? It affects which grants can pay you.', international: true, options: [
    { id: 'facts', label: 'Explain my status briefly', check: null, good: .04, goodReply: 'They tick one box. You know how much paperwork lives inside it.' },
    { id: 'prepared', label: 'Name the grants that can pay me', check: { skill: 'research', difficulty: 52 }, good: .1, bad: -.02, goodReply: '“Could you send me that link?” You’ve just saved their office a week.', badReply: 'Neither of you knows. Somewhere, an office is closed for lunch.' },
    { id: 'ask_back', label: '“How many international students have you advised?”', check: null, good: .03, reveal: 'caring', goodReply: 'You jot down the number and a second detail. Apparently {hint}.' } ] },
  { id: 'age', them: 'You’re starting a bit later than most. Does that worry you?', intrusive: true, options: [
    { id: 'asset', label: 'Show what those years taught me', check: { skill: 'communication', difficulty: 52 }, good: .09, bad: -.04, goodReply: '“You’d be the only one here who’s ever shipped anything.” High praise in this lab.', badReply: 'Halfway through you catch yourself apologizing for having a past.' },
    { id: 'flat', label: '“No.”', check: { stat: 'confidence', difficulty: 58 }, good: .07, bad: -.03, goodReply: 'One syllable. They move on. You wish you’d tried this sooner.', badReply: 'It was a great answer until you added “except.”' },
    { id: 'concern', label: 'Tell them what worries me', check: null, good: .02, goodReply: 'They’re kind about it. On the subject of pay they get a lot less specific.' } ] },
  { id: 'first_gen', them: 'Has anyone in your family done a PhD? Who told you what a Tuesday in a lab looks like?', options: [
    { id: 'no', label: '“No. I’d be the first.”', check: null, good: .04, reveal: 'caring', goodReply: 'Four minutes later you write down one thing. Apparently {hint}.' },
    { id: 'yes', label: '“Yes. I’ve heard some stories.”', check: { skill: 'communication', difficulty: 48 }, good: .06, bad: -.02, goodReply: '“Did they tell you what to ask me?” You turn to page two of your notes.', badReply: 'You lead with the name of their school. “And what do you want to work on?”' },
    { id: 'why_ask', label: '“Why do you ask?”', check: null, good: .05, goodReply: '“Nobody told me to ask about summer pay. I found out in June.”' } ] },

  // ── The ones a particular kind of person asks ──────────────────────────────────────────────
  { id: 'speed', them: 'The deadline’s in eleven weeks. Could you submit by then?', archetypes: ['star', 'empire', 'warlord'], options: [
    { id: 'yes', label: '“Yes.”', check: { stat: 'confidence', difficulty: 60 }, good: .09, bad: -.07, goodReply: 'They write that down. You make a mental note never to say it again.', badReply: 'You somehow put a question mark on it.' },
    { id: 'depends', label: '“What’s already done?”', check: { skill: 'research', difficulty: 54 }, good: .11, bad: -.03, goodReply: 'They describe a project that’s half done. You’ve just met your first year.', badReply: 'You ask so cautiously that it sounds like a no.' },
    { id: 'no', label: '“Probably. I wouldn’t put my name on it.”', check: null, good: -.04, reveal: 'ambition', goodReply: 'Honesty costs you. You learn that {hint}.' } ] },
  { id: 'independence', them: 'How much guidance do you want? Careful. I’ll take you at your word.', archetypes: ['ghost', 'parent', 'chaos'], options: [
    { id: 'lots', label: '“Quite a bit at first. Less as I go.”', check: null, good: .07, reveal: 'availability', goodReply: 'You compare calendars. In practice, {hint}.' },
    { id: 'little', label: '“Just point me at a problem.”', check: { skill: 'research', difficulty: 58 }, good: .08, bad: -.06, goodReply: '“Good. That’s about all I’ve got.” A relief to have that out in the open.', badReply: '“Where would you start?” You’d quite like a little guidance now.' },
    { id: 'ask', label: '“What would your students say?”', check: null, good: .05, reveal: 'management', goodReply: 'They include the complaints. You note that {hint}.' } ] },
  { id: 'money_talk', them: 'Any questions about pay? Most people wait until the first check to ask.', archetypes: ['parent', 'star'], options: [
    { id: 'summer', label: '“Do I get paid over the summer?”', check: null, good: .06, reveal: 'funding', goodReply: 'They pull up the payroll calendar. Turns out {hint}.' },
    { id: 'ta', label: '“How many terms would I teach?”', check: null, good: .05, goodReply: '“Two on paper. Three in real life.” You write down three.' },
    { id: 'fine', label: '“I’ve read the funding letter.”', check: null, good: 0, goodReply: 'Neither of you mentions fees. Only one of you knows about them.' } ] },
];

// Which pool a given interview draws from, and how many.
export const INTERVIEW_QUESTIONS = 4;


export const visitQuestions = [
  { id: 'expect', label: 'What do you expect from a first-year?', select: a => a.ambition > 75 ? 0 : a.ambition > 50 ? 1 : 2, replies: ['“A paper by the spring deadline. Two if the first one is good.” They are not joking; you check.', '“Learn the area, find a question, get a result by summer.” Reasonable, in the way that weather forecasts are reasonable.', '“Take classes. Read. Get lost a little. That is the point of the first year.”'], reveal: null },
  { id: 'funding', label: 'How is funding looking for the next few years?', select: a => a.funding > 75 ? 0 : a.funding > 45 ? 1 : 2, replies: ['“We are fine. We are very fine.” They gesture at a wall of GPUs as if it were a garden.', '“Fine for two years. After that we write more grants.” The “we” includes you.', '“You would TA the first year or two.” They say it quickly, like a side effect on a label.'], reveal: 'funding' },
  { id: 'after', label: 'Where do your students end up?', select: a => a.connections > 75 ? 0 : a.connections > 45 ? 1 : 2, replies: ['“Faculty, mostly, and a few at places you have heard of.” They name three; you have heard of all three.', '“Industry, some faculty. It depends on what they want.” A diplomatic answer, in a diplomatic voice.', '“Good places.” They do not name one. You do not ask which.'], reveal: 'connections' },
  { id: 'stuck', label: 'What happens when a project is not working?', select: a => a.management > 65 ? 0 : a.caring > 65 ? 1 : a.toxicity > 55 ? 2 : 3, replies: ['“We decide by a date whether to cut it. Sunk cost is not a research method.”', '“We talk about it. Sometimes the project is the problem; sometimes it is the week you are having.”', '“Projects work if you work.” The room gets colder.', '“We try something else.” They do not say what, or when.'], reveal: 'management' },
];
