// The one who does not finish.
//
// Every lab has one and nobody writes it down. Somebody who was at the next desk for three years
// is told, in a meeting you are not in, that this is not working out — and then the lab does not
// discuss it. Not out of cruelty: out of the specific self-protective silence of people who have
// just watched something happen to somebody who is exactly like them.
//
// The arc runs across years on purpose, because that is the honest shape of it. The tell comes
// first and you do not read it as a tell. Then it happens. Then the room closes over it in about
// nine days. And then, much later, the only question that was ever actually yours: whether you are
// still in touch, which is a thing that requires you to do something and almost nobody does.
//
// The payoff is the point. Keeping in touch turns them into a contact in your network — a real one,
// with their own trajectory, who is out there doing well — and years later that is worth more than
// anything you got from the person who let them go.
const c = (id, text, hint, effects = {}, extra = {}) => ({ id, text, hint, effects, ...extra });

export default [
  { id: 'fired_tell', title: 'They have stopped coming in', category: 'lab', scene: 'lab', speaker: 'narrator',
    actor: { type: 'labmate' }, probability: .34, once: true, cooldown: 99,
    conditions: { minMonth: 16, maxMonth: 54, minBond: 40 },
    text: ['{labmate} is back after nine days away. Their jacket never left the chair. “Does the handbook say they have to give you a written warning first?” You look it up that night.',
      '{labmate} loses their weekly meeting. Then the 4 a.m. emails start. At lab meeting they put up the same slide as last time. Nobody points it out.'],
    choices: [
      c('ask', 'Ask if they’re doing OK', 'Give them a chance to talk.', { energy: -3, labBond: 8, stress: 4 },
        { watchFired: true, followUps: [{ id: 'fired_told', delay: 3 }],
          result: '“Yeah, I’m fine.” Forty seconds later they tell you what happened. It pours out so fast you wonder how long they’ve been waiting for someone to ask.' }),
      c('cover', 'Cover for them at lab meeting', 'Take some pressure off them at your expense.', { energy: -6, stress: 6, labBond: 10, satisfaction: -4 },
        { watchFired: true, followUps: [{ id: 'fired_told', delay: 3 }],
          result: 'You tell the lab they’re waiting on your numbers. Close enough. You buy them three weeks without learning what’s wrong.' }),
      c('nothing', 'Give them space', 'Stay out of the conversation for now.', { stress: 3 },
        { watchFired: true, followUps: [{ id: 'fired_told', delay: 3 }],
          result: 'Four days to your deadline. You tell yourself they’ll ask if they want help. It’s easier to believe that with your headphones on.' }),
    ] },

  { id: 'fired_told', title: 'It is not working out', category: 'lab', scene: 'lab', speaker: 'narrator',
    scheduledOnly: true, once: true, cooldown: 99, conditions: { minMonth: 16 },
    text: '“Not a good fit.” {fired} comes out of the office with a departure date and the option of a master’s. They head straight for the stairwell. The next meeting starts on time.',
    choices: [
      c('stairwell', 'Go sit with them in the stairwell', 'You don’t need a speech.', { energy: -4, stress: 8, hope: -4, labBond: 6 },
        { firesLabmate: true, followUps: [{ id: 'fired_room', delay: 1 }], achievement: 'thestairwell',
          result: 'You find them on the stairs, apologizing to you for crying. You sit with them for twenty minutes. Years later they’ll thank you for staying. Neither of you remembers a word you said.' }),
      c('desk', 'Go back to my desk', 'Give them some privacy.', { stress: 10, hope: -6, labBond: -4 },
        { firesLabmate: true, followUps: [{ id: 'fired_room', delay: 1 }],
          result: 'You stare at the terminal for eleven minutes. Then you get two solid hours of work done. That’s the part that bothers you later.' }),
      c('advisor', 'Ask my PI what happened', 'Hear the version they’re willing to share.', { energy: -4, stress: 6 },
        { firesLabmate: true, followUps: [{ id: 'fired_room', delay: 1 }], achievement: 'askedwhy',
          check: { rel: 'trust', difficulty: 46 },
          successEffects: { trust: 4, hope: -4 }, failureEffects: { satisfaction: -5, stress: 6 },
          successText: '“Three years without a first-author paper. I couldn’t get them to tell me what was wrong.” Your PI sounds sorry. You wonder who was supposed to ask sooner.',
          failureText: '“That is between me and them.” Correct, professional, and it lands as a door closing. You have also just told them you are the kind of person who asks.' }),
    ] },

  { id: 'fired_room', title: 'Nobody mentions it', category: 'lab', scene: 'lab', speaker: 'narrator',
    scheduledOnly: true, once: true, cooldown: 99, conditions: { minMonth: 16 },
    text: '“{firedFirst} has decided to pursue other opportunities.” Your PI moves on to hyperparameters. Nobody asks what happened to {fired}. Even the meeting notes skip straight to the learning rate.',
    choices: [
      c('say', 'Bring up their departure at lab meeting', 'Make room for an awkward conversation.', { stress: 10, energy: -3, labBond: 12, satisfaction: -6 },
        { achievement: 'saidthename', personality: 'boundarySetter',
          result: '“Can we talk about what happened to {fired}?” Four people stare at the table. “Fair question,” says your PI. No answer. Two people thank you privately afterward.' }),
      c('slack', 'Check in with the lab by private message', 'Talk without your PI in the channel.', { labBond: 8, stress: 4 },
        { result: 'For a week, a three-person group chat is the only place you can talk about what happened. Then deadlines hit and it goes quiet.' }),
      c('agenda', 'Stick to the meeting agenda', 'Keep the focus on research.', { stress: 6, hope: -5 },
        { result: 'You suggest a change to the learning rate. It’s a good suggestion. By the end of the meeting you’re the only one still looking at the empty chair.' }),
    ] },

  // Much later. This is the whole arc.
  { id: 'fired_after', title: 'You could just message them', category: 'peer', scene: 'home', speaker: 'narrator',
    scheduledOnly: false, once: true, cooldown: 99, probability: .55,
    prerequisites: ['labmateFired'], conditions: { minMonth: 30 },
    text: 'You find their initials in a code comment. The script they wrote has run every day since they left. You still have their number. Four words in the text box, thumb over Send.',
    choices: [
      c('message', 'Send a “How are you doing?” text', 'Get back in touch after a long silence.', { energy: -2, hope: 8, stress: -6 },
        { keepsFired: true, achievement: 'sentit',
          result: 'Nine minutes later they text back. They’re doing the same research at a company that loves their work. “Best thing that ever happened to me. How’s Chapter 3?” They remember the title.' }),
      c('draft', 'Save the message as a draft', 'Leave the door open without reaching out yet.', { stress: 6, hope: -4 },
        { flags: { firedUnsent: true },
          draft: { to: 'To: {fired}', subject: '(no subject)', body: 'hey — long time. I was in the pipeline today and your initials are still in a comment in there and it still works.\n\nHow are you? Genuinely.\n\n' },
          result: 'You leave the text in drafts. All the way through graduation, every time you scroll past their name, the app still says “Draft.”' }),
      c('let', 'Decide against reaching out', 'Let the connection fade.', { stress: -2, hope: -3 },
        { result: 'You put your phone away. About once a year for the next decade it’ll occur to you that you could’ve sent that text.' }),
    ] },
];
