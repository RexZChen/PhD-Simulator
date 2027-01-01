const c = (id, text, hint, effects = {}, extra = {}) => ({ id, text, hint, effects, ...extra });
export default [
  { id: 'burnout', title: 'The cursor keeps blinking', category: 'life', scene: 'home', probability: 1, cooldown: 6, urgent: true, conditions: { minStress: 78 },
    text: ['You have read the same paragraph six times. It has not become a different paragraph. This may need more than coffee.', 'You cry in the stairwell, efficiently, between two meetings. You are getting good at it. That is the problem.'],
    choices: [c('leave', 'Take a month to recover', 'Rest and slow down temporarily.', { energy: 20, stress: -22, hope: 6 }, { flags: { recovery: true }, personality: 'boundarySetter' }),
      c('continue', 'Ask my PI for support while I continue', 'The response depends on your PI.', { stress: -5, energy: 8 }, { advisorResponse: true }),
      c('exit', 'Withdraw from the program', 'End this run on your own terms.', {}, { ending: 'burnout' })] },
  { id: 'conflict', title: 'This arrangement is no longer working', category: 'advisor', scene: 'office', speaker: 'advisor', probability: 1, cooldown: 5, urgent: true, conditions: { minConflict: 70 },
    text: 'Another meeting ends with neither of you agreeing on what was agreed. The graduate director has a form for this. It is called “Change of Advisor,” and it has a “reason” field with 200 characters.',
    choices: [c('mediate', 'Ask the grad director to mediate', 'Try to reduce the conflict and continue.', { energy: -8 }, { check: { skill: 'communication', difficulty: 55 }, successEffects: { conflict: -30, trust: 8 }, failureEffects: { conflict: 5, hope: -5 }, successText: 'A three-way meeting. Awkward, useful, and the first agenda in months.', failureText: '“We take these matters seriously.” A calendar invite for six weeks from now.' }),
      c('exit', 'End the advising relationship and leave', 'End this run after the breakdown with your PI.', {}, { ending: 'advisor' })] },
  { id: 'missed_deadline', title: 'The deadline passed', category: 'advisor', scene: 'office', speaker: 'advisor', probability: 1, scheduledOnly: true, cooldown: 0,
    text: ['The {venue} deadline came and went. {advisor} does not mention it in the meeting. That is how you know it is being mentioned.', '“We missed {venue}.” {advisor} says “we” the way an airline says “we” about a delay.'],
    choices: [c('own', 'Admit we missed it and suggest another venue', 'See if your PI will back the new plan.', { energy: -2 }, { check: { stat: 'confidence', difficulty: 50 }, successEffects: { trust: 3, pressure: -6 }, failureEffects: { satisfaction: -8, pressure: 6 }, successText: '“Fine. But the next one is real.” They are all real.', failureText: '“I need to see more urgency.” You have nothing but urgency; it just does not compile.', target: true }),
      c('quiet', 'Quietly aim for the next deadline', 'The pressure stays.', { satisfaction: -5, pressure: 4, stress: 3 },
        { target: true, personality: 'cynic',
          draft: { to: 'To: {advisor}', subject: 'the deadline', body: 'Hi {advisor} — we are not going to make it. I would rather say that now than at 3am on the day.\n\nWhat I have is' } })] },
];
