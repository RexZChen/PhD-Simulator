// Group meeting.
//
// Measured across 120 runs: `group_present` fired an average of 7.8 times per run in the middle
// years, up to 17 times, in 94% of runs — one scene, every time, more often than any other event in
// the game by a factor of two. It was the single largest source of "this is repeating."
//
// The slot is right; the content was one item. These are the other things that happen when it is
// your turn, and the ones that happen when it is not.
const c = (id, text, hint, effects = {}, extra = {}) => ({ id, text, hint, effects, ...extra });
export default [

  // ── Sisyphus ───────────────────────────────────────────────────────────────────────────────
  // The compliment is real and it is aimed at the room. Both of those are true and neither
  // cancels the other; that is the register this whole game is written in.
  { id: 'group_praise_public', tone: 'supportive', title: 'Before we start', category: 'lab', scene: 'lab', probability: 1, scheduledOnly: true, cooldown: 2,
    conditions: { flag: 'acceptPraise' },
    text: ['“Before we start, {first} got a paper into {venue}.” Four seconds of applause. “That’s how you see a project through.” The second sentence comes with eye contact for everyone else.',
      '“{first} got into {venue}.” Your advisor slows down on the name. “Submitting matters.” Two people make a note. One is definitely not writing “Congratulations.”',
      '“Everyone, {venue} for {first}!” Applause. “A good venue. Anyone here could do it.” The compliment is yours. The next sentence belongs to somebody else.'],
    choices: [
      c('take', 'Smile and take the applause', 'Enjoy four whole seconds of professional recognition.', { hope: 8, confidence: 8, satisfaction: 4 },
        { flags: { acceptPraise: false }, result: 'For four seconds you just stand there grinning. Tomorrow you can worry about the lab’s publication rate.' }),
      c('deflect', 'Name the labmates who helped', 'Share the credit and win the room.', { hope: 4, confidence: 3 },
        { flags: { acceptPraise: false }, labBond: 10,
          result: 'You thank the two people who fixed the bug at 2 a.m. They get a bigger round of applause than you did.' }),
      c('uncomfortable', 'Ignore the dig at the rest of the lab', 'Keep the compliment. Leave your PI’s point hanging.', { hope: 2, confidence: 4, satisfaction: -2 },
        { flags: { acceptPraise: false }, personality: 'cynic',
          result: 'You write the venue in your notebook. Your PI’s comparison with everybody else doesn’t make the minutes.' }),
    ] },

  // ── The round-the-table ────────────────────────────────────────────────────────────────────
  // The one everybody actually dreads: no slides, no warning, thirty seconds each, out loud, in
  // front of the room. What you have is what you have, and the room can tell in about four words.
  // Gated on whether the month actually produced anything, so it is the game's own record that
  // decides whether this is a fine Tuesday or the worst nine minutes of the term.
  { id: 'group_round_thin', title: '“Quick updates, everyone.”', category: 'lab', scene: 'lab', probability: 1, scheduledOnly: true, cooldown: 4,
    conditions: { minMonth: 6, maxProgress: 34 },
    text: ['Thirty seconds each. No slides. You’re seventh in a room of nine. Enough time to rehearse four versions of “I have nothing.”',
      '{advisor} starts at the other end of the table. You have two weeks of debugging, zero results and six people to go.'],
    choices: [
      c('own', 'Admit I have no new results', 'A brief, uncomfortable gamble.', { energy: -3, stress: 6 },
        { check: { stat: 'confidence', difficulty: 52 },
          successEffects: { trust: 6, confidence: 5, stress: -8, satisfaction: 2 },
          failureEffects: { confidence: -8, satisfaction: -6, stress: 10, hope: -5 },
          successText: '“Nothing this week. The pipeline broke on Tuesday.” {advisor} nods and moves on. Six seconds. You lost two nights of sleep over six seconds.',
          failureText: 'You use the word “unfortunately” three times. {advisor} says “Right.” You spend the next six updates inspecting a staple.',
          presented: true }),
      c('inflate', 'Pitch the debugging as a breakthrough', 'Hope nobody asks for a number.', { energy: -4, hype: 4 },
        { check: { skill: 'communication', difficulty: 58 },
          successEffects: { satisfaction: 4, confidence: 2 },
          failureEffects: { satisfaction: -8, confidence: -7, conflict: 3, stress: 9 },
          successText: 'You say “infrastructure improvements.” Eight people nod. The ninth helped you debug it.',
          failureText: '“So what’s the number?” You explain the setup again. “Right. So what’s the number?”',
          presented: true, personality: 'riskTaker' }),
      c('deflect', 'Give one sentence and pass the mic', 'A short, forgettable update.', { energy: -2, satisfaction: -2 },
        { presented: true, result: 'Eleven words. {advisor} waits a second in case there’s a twelfth. There isn’t.' }),
    ] },
  { id: 'group_round_strong', title: 'Thirty seconds on the clock', category: 'lab', scene: 'lab', probability: 1, scheduledOnly: true, cooldown: 4,
    actor: { type: 'labmate' }, conditions: { minMonth: 6, hasEditableProject: true, minProgress: 55 },
    text: 'Round the table, thirty seconds each. You have enough work behind {project} to explain the approach and what still needs checking. {labmate} closes their laptop to listen. The timer is less considerate.',
    choices: [
      c('plain', 'Explain the method and its limits briefly', 'Finish on time. A bold move at a lab meeting.', { energy: -2, satisfaction: 6, confidence: 7 },
        { presented: true, labBond: 2, result: 'You finish in twenty seconds. {advisor} asks what’s next. You answer with two seconds to spare.' }),
      c('long', 'Take three minutes to explain the details', 'Borrow two and a half minutes from the next speaker.', { energy: -5, satisfaction: 3, hype: 4 },
        { presented: true, labBond: -3, result: 'Three minutes later you wrap up. The next speaker quietly deletes six slides.' }),
      c('credit', 'Invite {labmate} to challenge the plan', 'Get a second opinion and work better together.', { energy: -2, satisfaction: 4, confidence: 3 },
        { presented: true, labBond: 8, bond: 10, result: '“What if that assumption fails?” asks {labmate}. You both reach for the marker.' }),
    ] },
  { id: 'group_public_correction', title: 'A correction from the front row', category: 'lab', scene: 'lab', probability: 1, scheduledOnly: true, cooldown: 6,
    conditions: { minMonth: 10, minToxicity: 42, hasEditableProject: true, minProgress: 20 },
    text: ['Two minutes in, {advisor} cuts you off. “That doesn’t follow.” Six people who’ve been checking email suddenly take an interest in your work.',
      'Halfway through your explanation of {project}, {advisor} says, “That can’t be right.” You haven’t checked yet. Neither have they.'],
    choices: [
      c('check', 'Check the disputed step on screen', 'Settle it now. Everyone gets to watch.', { energy: -5, stress: 12 },
        { check: { skill: 'research', difficulty: 55 },
          successEffects: { confidence: 12, trust: 8, satisfaction: 6, stress: -8 },
          failureEffects: { confidence: -10, satisfaction: -8, stress: 8 },
          successText: 'You put the assumption back on screen and walk through it. {advisor} says “Fine. Good.” You briefly consider asking for that in writing.',
          failureText: 'You find a gap in the argument. Useful discovery. You wish you’d made it on a smaller screen.',
          presented: true }),
      c('note', 'Promise to check it after the meeting', 'Keep the claim open until you verify it.', { energy: -2, stress: 4, satisfaction: -2 },
        { presented: true, result: 'You jot down the objection and move on. The claim is still unverified, but now you know exactly what to check.' }),
      c('fold', 'Agree with my PI and skip ahead', 'End the debate without checking the evidence.', { energy: -1, stress: -3, confidence: -6, novelty: -3 },
        { presented: true, personality: 'peoplePleaser', result: '“You’re probably right.” Click. Nobody checked, but that’s the version going in the notes.' }),
    ] },
  { id: 'group_laughed_at', title: 'Somebody laughs', category: 'lab', scene: 'lab', probability: 1, scheduledOnly: true, cooldown: 8,
    conditions: { minMonth: 10, maxProgress: 40, minLabSize: 6 },
    text: 'You say what you have been working on. A senior student laughs — one short one, through the nose, at the back — and then says “sorry, sorry, carry on.” Nobody else reacts and everybody heard it.',
    choices: [
      c('carry', 'Keep presenting', 'Get through the update. Wonder about it later.', { energy: -3, confidence: -5, stress: 6 },
        { presented: true, result: 'You finish the update. The senior student checks their phone. Nobody asks about the interruption. {advisor} asks about the baseline.' }),
      c('name', 'Ask what’s funny', 'Call them on it in front of everyone.', { energy: -3, stress: 8 },
        { check: { stat: 'confidence', difficulty: 60 },
          successEffects: { confidence: 10, labBond: -2, satisfaction: 3 },
          failureEffects: { conflict: 6, labBond: -6, stress: 8, confidence: -4 },
          successText: 'They go red. “Nothing, sorry.” By the coffee maker afterward you get a second apology, this time in full sentences.',
          failureText: 'It comes out a little sharp. Now {advisor} has two people to talk to after lab meeting.',
          presented: true }),
      c('after', 'Ask them privately after the meeting', 'Find out what happened without an audience.', { energy: -3, stress: -2 },
        { bond: 4, presented: true, result: 'They show you the text that made them laugh. “Terrible timing. Sorry.” You wish you’d known ninety seconds earlier.' }),
    ] },
  { id: 'group_nobody_read', title: 'Nobody read it', category: 'lab', scene: 'lab', probability: 1, scheduledOnly: true, cooldown: 3,
    conditions: { hasEditableProject: true, minDraft: 20 },
    text: ['You open the current draft of {project}. “Has anyone had a chance to read this?” A pause. The first question is “sorry, remind me what this is?”',
      'The draft is on the screen. Around the table, people start reading the opening at the same time. The meeting has acquired a live loading bar.'],
    choices: [
      c('walk', 'Give the group a full walkthrough', 'Spend the meeting bringing everyone up to speed.', { energy: -6, readiness: 4 },
        { check: { skill: 'communication', difficulty: 48 }, successEffects: { confidence: 5, writingQuality: 4, satisfaction: 3 }, failureEffects: { stress: 5, confidence: -3 },
          successText: 'By slide four they are with you, and the questions in the last ten minutes are worth the first twenty.',
          failureText: 'You are re-explaining the setup at minute eighteen of a thirty-minute slot.', presented: true }),
      c('one', 'Ask if the opening makes the problem clear', 'Get feedback on one thing they can read now.', { energy: -3, writingQuality: 5, hype: 2 },
        { presented: true, result: 'You ask if the first paragraph makes them care. It’s the one question everyone can answer without turning the page.' }),
      c('rebook', 'Ask to meet again after they’ve read it', 'Keep the hour. No feedback or new date yet.', { stress: -2, energy: 2 }, { personality: 'boundarySetter', result: 'Everyone agrees to read the draft before the next meeting. No new time is booked. Everyone closes their calendar.' }),
    ] },

  { id: 'group_someone_else', title: '{labmate} presents', category: 'lab', scene: 'lab', probability: 1, scheduledOnly: true, cooldown: 2, actor: { type: 'labmate' },
    text: ['It is not your week. {labmate} has forty slides and a result you do not entirely believe, and there are fifty minutes left.',
      '{labmate} is presenting the thing they have been presenting for four months, with three new numbers in it.'],
    choices: [
      c('question', 'Ask about the result I’m skeptical of', 'A useful question, if you can land it gently.', { energy: -3, academicCapital: 3 },
        { bond: -3, check: { skill: 'communication', difficulty: 52 }, successEffects: { confidence: 4, satisfaction: 3 }, failureEffects: { conflict: 3, confidence: -2 },
          successText: 'You ask it kindly and precisely, and {labmate} says “yeah, that is the problem,” and the room relaxes because somebody finally said it.',
          failureText: 'It lands harder than you meant. {labmate} answers, and then does not look at you for the rest of the meeting.' }),
      c('support', 'Point out what worked well', 'Spend a little energy backing up a labmate.', { energy: -1 },
        { bond: 8, labBond: 2, result: 'You explain why one result convinced you. {labmate} stops defending the whole paper. The two of you spend ten minutes figuring out a follow-up.' }),
      c('work', 'Catch up on email under the table', 'Clear your inbox. Your PI has peripheral vision.', { energy: 2, draft: 4 },
        { bond: -4, personality: 'grinder', result: 'Forty minutes of email done. {advisor} looks over twice. You mark the rest as read.' }),
    ] },

  { id: 'group_derail', title: 'Somewhere around slide six', category: 'lab', scene: 'lab', probability: 1, scheduledOnly: true, cooldown: 4,
    text: ['Someone mentions the cluster. Twenty-five minutes later, you’re still on slide six. Nobody here runs the cluster.',
      'Someone questions a symbol on slide six. Forty minutes later, five computer scientists are arguing over the letter x.'],
    choices: [
      c('steer', 'Bring the group back to my slide', 'Try to get feedback before time runs out.', { energy: -4 },
        { check: { stat: 'confidence', difficulty: 55 }, successEffects: { readiness: 5, satisfaction: 4, progress: 3 }, failureEffects: { confidence: -4, stress: 4 },
          successText: 'You say “can we come back to slide six,” and the room does, and you get eleven real minutes.',
          failureText: 'You say it twice. The second time is audible and the meeting continues anyway.', presented: true }),
      c('ride', 'Let the debate run out the clock', 'No more presenting. No answer to your question.', { energy: 3, stress: -3 },
        { result: 'They solve a problem you don’t have. Then the next group comes in to use the room.' }),
      c('notes', 'Write down both sides of the argument', 'Look for a research question in the disagreement.', { energy: -2, novelty: 4, academicCapital: 2 },
        { personality: 'perfectionist', result: 'You write down the two definitions of “convincing evidence.” You could run a study on the difference.' }),
    ] },

  { id: 'group_visitor', title: 'A guest at lab meeting', category: 'lab', scene: 'lab', probability: 1, scheduledOnly: true, cooldown: 6, conditions: { minMonth: 8 },
    text: ['Someone is here from somewhere else. Nobody introduced them properly and everyone is presenting slightly better than usual.',
      'A candidate for a faculty position is sitting in, which means the whole lab is performing being a lab.'],
    choices: [
      c('shine', 'Tailor the talk to the visitor', 'Try to stand out. Risk losing your labmates.', { energy: -7, readiness: 5 },
        { check: { skill: 'communication', difficulty: 56 }, successEffects: { confidence: 7, academicCapital: 6, career: 4 }, failureEffects: { confidence: -6, stress: 7 },
          successText: 'The visitor catches you in the hallway with two questions and asks for your email.',
          failureText: 'You aim it at the visitor and lose the room, and the visitor was here to see the lab rather than you.', presented: true }),
      c('normal', 'Give my usual update', 'Stick to what the lab needs to hear.', { energy: -5, readiness: 4, confidence: 2 },
        { presented: true, result: 'You give your usual update. On the way out, the visitor asks {advisor} for your name.' }),
      c('after', 'Skip my slides and introduce myself later', 'Try for a one-on-one conversation.', { energy: -4, academicCapital: 4 },
        { result: 'Twenty minutes by the coffee maker. You learn more about their research than you would have from four seminars.' }),
    ] },

  { id: 'group_reading', title: 'Reading group, and nobody read', category: 'lab', scene: 'lab', probability: 1, scheduledOnly: true, cooldown: 5,
    text: 'The paper was thirty-one pages and it was circulated on Friday. The person who chose it has read it. The person who chose it is you.',
    choices: [
      c('teach', 'Walk everyone through the paper', 'Turn your prep into a teaching hour.', { energy: -6, teaching: 4, readiness: 4, academicCapital: 3 },
        { skill: { teaching: 1 }, result: 'Teaching it clears up the section you’d been hoping nobody would ask about.' }),
      c('argue', 'Start with a critique of the paper', 'Get straight to the argument. Check your quotes.', { energy: -4, novelty: 5 },
        { check: { skill: 'research', difficulty: 54 }, successEffects: { confidence: 6, evidence: 3, satisfaction: 3 }, failureEffects: { confidence: -4, conflict: 2 },
          successText: 'The objection is real and the room gets there with you, and two people go back and read it properly that night.',
          failureText: 'You attack a claim the paper does not make. Somebody has the PDF open and finds the sentence.' }),
      c('cancel', 'Ask everyone to read it before we meet again', 'Save the discussion for next time.', { energy: 3, stress: -3 },
        { labBond: 3, result: 'Six calendars open. Someone asks which section to read. You get a little wild and say “all of it.”' }),
    ] },

  { id: 'group_your_turn_again', title: 'It is your turn again', category: 'lab', scene: 'lab', probability: 1, scheduledOnly: true, cooldown: 3, conditions: { minMonth: 14 },
    text: ['The deck opens to a familiar title. There is one new figure. The figure is good and it is one figure.',
      'The calendar says “update.” The project has not consulted the calendar. You have one new figure and a slot long enough for an entire story.'],
    choices: [
      c('honest', 'Admit I only have one new figure', 'Risk a hard question. Get help if it lands well.', { energy: -3 },
        { check: { stat: 'trust', difficulty: 45 }, successEffects: { trust: 5, satisfaction: 3, stress: -5 }, failureEffects: { satisfaction: -5, pressure: 5 },
          successText: '“Fine. What is in the way?” Twenty minutes on the actual obstacle, which is the most useful group meeting of the term.',
          failureText: '“That is all?” {advisor} waits. Someone turns back to the figure, looking for a second result that is not there.', presented: true }),
      c('stretch', 'Stretch one figure across four slides', 'Look productive. Hope nobody counts the axes.', { energy: -5, hype: 5, readiness: 3 },
        { presented: true, personality: 'riskTaker', result: 'Same plot, four crops. It works so well you’re a little worried you’ll do it again.' }),
      c('negative', 'Show the experiment that didn’t work', 'Save somebody else a week of trying it.', { energy: -5, evidence: 6, novelty: 3 },
        { presented: true, labBond: 4, result: 'Two people were about to try the same thing. You just saved the lab forty hours. Try entering that under Publications.' }),
    ] },
];
