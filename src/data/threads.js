// Conversation templates for the application phase: emails to prospective advisors,
// student intros, interviews, and visit-day questions. `outcomes` are weighted; `reply: null` is silence.
export const emailOpeners = [
  { id: 'generic', label: 'Send a standard intro email', text: 'Dear Professor {last}, I\'m applying for a PhD in {topic}. Do you expect to take new students? I\'d appreciate a chance to hear more about your group\'s work.', cost: 3,
    outcomes: [{ w: 6, reply: 'Thanks for your interest. Please apply through the department website. Sent from my phone.', effect: {} }, { w: 2, reply: 'Thanks for reaching out. {openingsLine} Mention our research area in your statement so the committee can route your file.', effect: { fit: .05, openings: true } }, { w: 2, reply: null }] },
  { id: 'specific', label: 'Question an assumption in their paper', text: 'Dear Professor {last}, I tried your method for {topic} without the assumption in Section 4. My results look different. Could I send you a plot to check whether I misunderstood it?', cost: 5, check: { skill: 'research', difficulty: 55 },
    success: [{ w: 5, reply: 'Good question. We tried it. I can explain what happened on a call if you have 15 minutes. I\'d rather not put it in writing.', effect: { fit: .1, hint: true, followUp: 'call' } }, { w: 4, reply: 'Interesting. One of my students is working on something close to this. Apply and I\'ll look for your file.', effect: { fit: .07 } }, { w: 1, reply: null }],
    failure: [{ w: 5, reply: 'Thanks for reaching out. Please apply through the portal.', effect: {} }, { w: 3, reply: 'Section 4 says the opposite, actually. Good luck with your applications.', effect: { fit: -.02 } }, { w: 2, reply: null }] },
  { id: 'student', label: 'Ask to talk to a current student', text: 'Dear Professor {last}, would it be possible to speak briefly with a current student in your lab about their experience?', cost: 3,
    outcomes: [{ w: 5, reply: 'Sure. I\'ve cc\'d {student}, who very kindly volunteered. This is how they find out.', effect: { student: true } }, { w: 4, reply: 'The students are swamped right now. If you\'re admitted, there\'s a student panel at the visit weekend.', effect: {} }, { w: 1, reply: null }] },
  { id: 'openings', label: 'Ask about openings and funding', text: 'Dear Professor {last}, are you accepting new PhD students this cycle, and is funding available for incoming students?', cost: 2,
    outcomes: [{ w: 6, reply: '{openingsLine} Funding is {fundingWord}.', effect: { openings: true } }, { w: 3, reply: 'I\'ll know more when the grant decisions come in February. Apply and we\'ll see.', effect: {} }, { w: 1, reply: null }] },
];
export const emailFollowUps = {
  call: [
    { id: 'call_yes', label: 'Book the 15-minute call', cost: 4, reply: 'Eight minutes into your fifteen-minute slot, the professor logs on. You learn that {hint}. At 3:15 sharp, “Apply. I\'ll look for your name.”', effect: { fit: .05, hint: true } },
    { id: 'call_no', label: 'Apply first, follow up later', cost: 0, reply: '“Sounds good.” In faculty email, that\'s a handwritten letter.', effect: { fit: .01 } },
  ],
};
export const studentOpeners = [
  { id: 'lab', label: 'What is the lab actually like?', cost: 2, reveal: 'caring' },
  { id: 'meet', label: 'How often do you meet one-on-one?', cost: 2, reveal: 'meetings' },
  { id: 'last', label: 'Why did the last student leave?', cost: 3, reveal: 'toxicity' },
  { id: 'plan', label: 'Do you get a project or figure out your own?', cost: 2, reveal: 'management' },
];
export const studentFlavor = ['Honestly? ', 'Off the record: ', 'Between us — ', 'Depends on the week, but ', 'Everyone will tell you the same thing: '];

// The interview. It used to be three questions, identical at every school, asked by every advisor
// regardless of who they were — which is exactly wrong, because who is asking is the entire content
// of an interview. Each one now draws four from this pool, weighted by the archetype across the
// table: a Tenured Warlord asks the sweaty ones, a Rising Star asks about speed, and the kind ones
// ask what you want. `harsh` questions need toxicity or ambition; `intrusive` ones are the questions
// that are not supposed to be asked and are asked anyway, every cycle, by someone.
export const interviewQuestions = [
  { id: 'experience', them: 'Walk me through a project. Where did it break?', options: [
    { id: 'honest', label: 'Show the run that failed', check: { skill: 'communication', difficulty: 50 }, good: .08, bad: -.03, goodReply: 'They uncap a pen at the first mistake. “Okay. Now we\'re talking.”', badReply: 'You\'ve spent five minutes describing a failure. You still haven\'t said what the project does.' },
    { id: 'pitch', label: 'Lead with the best result', check: { stat: 'confidence', difficulty: 55 }, good: .1, bad: -.06, goodReply: 'Word for word, they ask the question you practiced in the shower.', badReply: '“Compared with what?” You look at the graph. One lonely bar.' },
    { id: 'ask', label: 'Ask which project you\'d start on here', check: null, good: .04, goodReply: 'Six minutes later you know what you\'d be working on. Somehow you never got back to your project.' } ] },
  { id: 'compute', them: 'Let\'s say compute is free. What\'s the first thing you run?', options: [
    { id: 'sleep', label: '“Sleep. Then run every ablation.”', check: { skill: 'communication', difficulty: 45 }, good: .06, bad: -.04, goodReply: 'They laugh out loud. You spend March trying to estimate what one laugh is worth.', badReply: '“Right.” You check your mic. Unfortunately, it works.' },
    { id: 'scale', label: 'Scale up the best-performing method', check: { skill: 'research', difficulty: 55 }, good: .07, bad: -.04, goodReply: '“Which one?” You name it. They ask you to spell it for the grant they\'re writing.', badReply: '“Which one?” So far you’ve only ruled things out.' },
    { id: 'eval', label: 'Check the evaluation code first', check: null, good: .05, goodReply: '“Good. We once spent a month getting better at a typo.”' } ] },
  { id: 'questions', them: 'Anything you’d like to ask me?', last: true, options: [
    { id: 'style', label: '“How do you supervise students?”', check: null, good: .03, reveal: 'management', goodReply: 'You take a page of notes. The gist is that {hint}.' },
    { id: 'time', label: '“How long do your students take to graduate?”', check: null, good: .02, reveal: 'toxicity', goodReply: 'A long pause, a number, a “but.” You note that {hint}.' },
    { id: 'none', label: '“That covers it. Thanks!”', check: null, good: -.03, goodReply: '“Great.” The meeting ends four minutes early. Your calendar hasn\'t seen this happen before.' } ] },

  // ── What they ask when they have read the file ─────────────────────────────────────────────
  { id: 'why_me', them: 'Why this lab? You can\'t cite the paper on our homepage.', options: [
    { id: 'real', label: 'Challenge a claim in a different paper', check: { skill: 'research', difficulty: 58 }, good: .12, bad: -.05, goodReply: '“Finally. I\'ve been waiting four years for somebody to ask about that figure.”', badReply: 'They ask which figure. You\'ve memorized the abstract.' },
    { id: 'method', label: '“I want to learn your method.”', check: { skill: 'communication', difficulty: 50 }, good: .08, bad: -.03, goodReply: '“Exactly.” They pull up a diagram. It’s already open.', badReply: 'You manage to fit a technical term into a compliment. They ask you to define it.' },
    { id: 'honest', label: '“You\'re funded. I like it here. Your students smile.”', check: null, good: .05, goodReply: 'A laugh. “That’s three more real reasons than usual.”' } ] },
  { id: 'gap', them: 'I see a gap on your CV. What were you doing then?', harsh: true, options: [
    { id: 'plain', label: 'Explain the gap in a few sentences', check: { stat: 'confidence', difficulty: 46 }, good: .09, bad: -.04, goodReply: 'Four sentences. They turn the page. You finally take a sip of the water you\'ve been holding since hello.', badReply: 'You had a good answer. Then you kept talking. That\'s the part they wrote down.' },
    { id: 'spin', label: 'Explain why you planned time off', check: { skill: 'communication', difficulty: 62 }, good: .07, bad: -.09, goodReply: 'Half true. You picked the right half to tell.', badReply: 'They mouth “personal growth” a second before you say it.' },
    { id: 'decline', label: '“I’d prefer to discuss my research.”', check: null, good: -.02, goodReply: '“Of course.” A tiny note goes in the margin.' } ] },
  { id: 'weekend', them: 'How do you feel about working weekends?', harsh: true, options: [
    { id: 'boundary', label: '“I work hard all week. I keep Sundays free.”', check: { stat: 'confidence', difficulty: 52 }, good: .06, bad: -.08, reveal: 'toxicity', goodReply: '“Good. The students who can\'t say that burn out first.”', badReply: 'They take a very long sip of water. This was an informative interview.' },
    { id: 'eager', label: '“If the work needs me, I’m there.”', check: null, good: .05, goodReply: 'They smile. Somewhere, a recurring Sunday meeting just got a new invitee.' },
    { id: 'turn', label: '“What do your weekends look like?”', check: { skill: 'communication', difficulty: 60 }, good: .08, bad: -.05, reveal: 'toxicity', goodReply: 'They answer. You underline one detail twice. Apparently {hint}.', badReply: 'You meant it as a question. It lands as a dare.' } ] },
  { id: 'compare', them: 'Another applicant already has a paper. Why should we take you?', harsh: true, options: [
    { id: 'trajectory', label: 'Show a year\'s progress on one project', check: { skill: 'communication', difficulty: 58 }, good: .11, bad: -.06, goodReply: '“Go on.” Two minutes later they’ve turned to a fresh page.', badReply: 'You say “growth” three times. They ask for one example.' },
    { id: 'concede', label: '“Can I show you one more result?”', check: { stat: 'confidence', difficulty: 55 }, good: .09, bad: -.04, goodReply: 'They smile. You kept your cool. That was the question.', badReply: 'They think you’ve conceded the spot. You’re still trying to share your screen.' },
    { id: 'compete', label: 'Compare your methods with theirs', check: { skill: 'research', difficulty: 66 }, good: .06, bad: -.11, goodReply: 'You stick to the methods. They nod at one small, crucial difference.', badReply: 'You finish explaining the flaw in the other paper. “I was their advisor.”' } ] },
  { id: 'funding_q', them: 'Would you bring any funding? A fellowship, a scholarship, anything?', options: [
    { id: 'no', label: '“No. Which fellowships should I apply for?”', check: null, good: .03, goodReply: 'They name three funds you’ve never heard of. One closes in nine days.' },
    { id: 'applying', label: 'List your pending grants and decision dates', check: { skill: 'communication', difficulty: 45 }, good: .07, bad: -.02, goodReply: 'They circle a date. “With that one, you could pick your own project.”', badReply: 'You say “sometime in spring.” They ask if you mean this spring.' },
    { id: 'why', label: '“What would that change for me?”', check: null, good: .04, reveal: 'funding', goodReply: 'They turn their laptop around. Apparently {hint}.' } ] },

  // ── The ones that are not supposed to be asked ─────────────────────────────────────────────
  { id: 'family', them: 'Planning to start a family during the PhD? Just asking for scheduling purposes.', intrusive: true, options: [
    { id: 'deflect', label: '“I’m planning to graduate.”', check: { stat: 'confidence', difficulty: 50 }, good: .05, bad: -.03, goodReply: '“Right. So, your research.” You\'ve just done the interviewer a very big favor.', badReply: 'Neither of you speaks. The call timer keeps going.' },
    { id: 'answer', label: 'Tell them your family plans', check: null, good: -.02, goodReply: 'They write it down. You’ll never see the note or get to correct it.' },
    { id: 'name', label: '“Is that an appropriate interview question?”', check: { stat: 'confidence', difficulty: 68 }, good: .04, bad: -.12, reveal: 'toxicity', goodReply: 'An immediate apology. You also learn that {hint}.', badReply: '“Of course. Of course.” Your interview ends eleven minutes early.' } ] },
  { id: 'visa_q', them: 'You’ll need visa sponsorship, right? It affects which grants can pay you.', international: true, options: [
    { id: 'facts', label: 'Explain your visa status', check: null, good: .04, goodReply: 'They tick one box. You know how much paperwork lives inside it.' },
    { id: 'prepared', label: 'Name the grants that can fund you', check: { skill: 'research', difficulty: 52 }, good: .1, bad: -.02, goodReply: '“Can you send me that link?” Congratulations on your first unpaid admin assignment.', badReply: 'Neither of you knows. Somewhere, an office is closed for lunch.' },
    { id: 'ask_back', label: '“How many international students have you advised?”', check: null, good: .03, reveal: 'caring', goodReply: 'You write down the number. Then you find out that {hint}.' } ] },
  { id: 'age', them: 'You’re starting a bit later than most. Does that worry you?', intrusive: true, options: [
    { id: 'asset', label: 'Explain what you learned on the job', check: { skill: 'communication', difficulty: 52 }, good: .09, bad: -.04, goodReply: '“You’d be the only one here who’s ever shipped anything.” High praise in this lab.', badReply: 'Somehow you\'ve started apologizing for having work experience.' },
    { id: 'flat', label: '“No.”', check: { stat: 'confidence', difficulty: 58 }, good: .07, bad: -.03, goodReply: 'One syllable. They move on. You wish you’d tried this sooner.', badReply: 'It was a great answer until you added “except.”' },
    { id: 'concern', label: 'Tell them what worries you about starting late', check: null, good: .02, goodReply: 'They’re kind about it. On the subject of pay they get a lot less specific.' } ] },
  { id: 'first_gen', them: 'First PhD in your family? Who told you what grad students do all day?', options: [
    { id: 'no', label: '“No. I’d be the first.”', check: null, good: .04, reveal: 'caring', goodReply: 'Four minutes later you write down one thing. Apparently {hint}.' },
    { id: 'yes', label: '“Yes. I’ve heard some stories.”', check: { skill: 'communication', difficulty: 48 }, good: .06, bad: -.02, goodReply: '“Did they tell you what to ask me?” You turn to page two of your notes.', badReply: 'You lead with the name of their school. “And what do you want to work on?”' },
    { id: 'why_ask', label: '“Why do you ask?”', check: null, good: .05, goodReply: '“Nobody told me to ask about summer pay. I found out in June.”' } ] },

  // ── The ones a particular kind of person asks ──────────────────────────────────────────────
  { id: 'speed', them: 'The deadline’s in eleven weeks. Could you submit by then?', archetypes: ['star', 'empire', 'warlord'], options: [
    { id: 'yes', label: '“Yes.”', check: { stat: 'confidence', difficulty: 60 }, good: .09, bad: -.07, goodReply: 'They put it in the meeting notes. Those notes now qualify as a contract in this lab.', badReply: 'You somehow put a question mark on it.' },
    { id: 'depends', label: '“What’s already done?”', check: { skill: 'research', difficulty: 54 }, good: .11, bad: -.03, goodReply: 'The project is half done. You start to suspect the other half takes a year.', badReply: 'You ask so cautiously that it sounds like a no.' },
    { id: 'no', label: '“Probably. I wouldn’t put my name on it.”', check: null, good: -.04, reveal: 'ambition', goodReply: 'Honesty costs you. You learn that {hint}.' } ] },
  { id: 'independence', them: 'How much guidance do you want? Think carefully. I\'m writing this down.', archetypes: ['ghost', 'parent', 'chaos'], options: [
    { id: 'lots', label: '“Quite a bit at first. Less as I go.”', check: null, good: .07, reveal: 'availability', goodReply: 'You compare calendars. In practice, {hint}.' },
    { id: 'little', label: '“Just point me at a problem.”', check: { skill: 'research', difficulty: 58 }, good: .08, bad: -.06, goodReply: '“Good. That\'s about all I\'ve got.” It\'s nice to get the lab handbook out of the way.', badReply: '“Where would you start?” You could use a little guidance right about now.' },
    { id: 'ask', label: '“What would your students say?”', check: null, good: .05, reveal: 'management', goodReply: 'They include the complaints. You note that {hint}.' } ] },
  { id: 'money_talk', them: 'Any questions about pay? Most people wait until the first check to ask.', archetypes: ['parent', 'star'], options: [
    { id: 'summer', label: '“Do I get paid over the summer?”', check: null, good: .06, reveal: 'funding', goodReply: 'They pull up the payroll calendar. Turns out {hint}.' },
    { id: 'ta', label: '“How many terms would I teach?”', check: null, good: .05, goodReply: '“Two on paper. Three in real life.” You write down three.' },
    { id: 'fine', label: '“I’ve read the funding letter.”', check: null, good: 0, goodReply: 'Neither of you mentions fees. Only one of you knows about them.' } ] },
];

// Which pool a given interview draws from, and how many.
export const INTERVIEW_QUESTIONS = 4;


export const visitQuestions = [
  { id: 'expect', label: 'What do you expect me to finish in year one?', select: a => a.ambition > 75 ? 0 : a.ambition > 50 ? 1 : 2, replies: ['“A paper by spring. Two if the first one goes well.” You wait for the laugh. They wait for your answer.', '“Learn the field, pick a question, have something to show us by summer.” You write down “something.”', '“Take your classes. Read a lot. It\'s okay to spend a few months being confused.”'], reveal: null },
  { id: 'funding', label: 'How many years of funding are covered?', select: a => a.funding > 75 ? 0 : a.funding > 45 ? 1 : 2, replies: ['“We\'re fine. Very fine.” They point to a rack of GPUs. You\'re pretty sure those can\'t pay rent.', '“Two years. After that we\'ll write some grants.” The plural pronoun is doing unpaid labor.', '“You\'d TA the first year or two.” They get through that part at prescription-ad speed.'], reveal: 'funding' },
  { id: 'after', label: 'Where did your last few students get jobs?', select: a => a.connections > 75 ? 0 : a.connections > 45 ? 1 : 2, replies: ['“Mostly faculty jobs. A few went into industry.” They name three companies. You\'ve heard of all three.', '“Some in industry, some teaching. It depends what they want.” You leave with zero names you can look up.', '“Good places.” You keep your pen poised over the page. Nothing follows.'], reveal: 'connections' },
  { id: 'stuck', label: 'What if my project stalls for six months?', select: a => a.management > 65 ? 0 : a.caring > 65 ? 1 : a.toxicity > 55 ? 2 : 3, replies: ['“We decide by a date whether to cut it. Sunk cost is not a research method.”', '“We\'d talk it through. Sometimes the idea\'s bad. Sometimes you just need a weekend off.”', '“Projects work if you work.” The room gets colder. You cross out your question about vacation.', '“We\'ll switch projects.” You ask when. “We\'ll know.”'], reveal: 'management' },
];
