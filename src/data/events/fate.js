// The endings nobody plans for, and the ones you cannot argue with.
//
// These interruptions arise from the run, but the player still has choices about what follows.
// The institution is the target of the satire; illness is not a verdict on a person.
const c = (id, text, hint, effects = {}, extra = {}) => ({ id, text, hint, effects, ...extra });
export default [
  // ── The one where the money calls ──────────────────────────────────────────────────────────
  { id: 'family_business', title: 'A phone call at an unusual hour', category: 'life', scene: 'home',
    probability: .32, once: true, cooldown: 99, conditions: { minMonth: 14, background: ['industry', 'changer'] },
    text: ['You can hear your dad turn the page. He’s written this call out in advance. Business is good, he’s ready to retire, and the accountant keeps asking who takes over. Dad would like it to be you.',
      '“It’s not an emergency,” your mom says twice. The family business needs someone with your last name to take over. You’re in a windowless office overseas writing Related Work.'],
    choices: [
      c('take', 'Leave to run the family business', 'End this run and take over back home.', {}, { ending: 'inherit' }),
      c('refuse', 'Turn down the family business', 'Keep the PhD. Expect another call.', { hope: 8, confidence: 6, stress: 6, satisfaction: 2 }, { flags: { refusedInheritance: true }, personality: 'grinder', achievement: 'saidnotomoney' }),
      c('defer', 'Ask my family for two more years', 'Stay in school for now. They’ll need an answer later.', { stress: -4, money: 4200, hope: -3 }, { flags: { inheritanceDeferred: true } }),
    ] },
  { id: 'family_business_return', title: 'Two years, as agreed', category: 'life', scene: 'home',
    probability: .55, once: true, cooldown: 99, conditions: { flag: 'inheritanceDeferred', minMonth: 38 },
    text: 'Two years ago, you asked for time. Nobody’s called to remind you. The accountant is drafting a plan to close the business. About forty people work there. Some have known you since you were born.',
    choices: [
      c('take', 'Go home and take over the business', 'Leave the PhD. End this run.', {}, { ending: 'inherit' }),
      c('stay', 'Stay in school and let the business close', 'Keep working toward the degree.', { hope: -10, stress: 10, money: 9000, confidence: 4 }, { personality: 'grinder' }),
    ] },

  // Sustained strain interrupts the plan; it does not determine the rest of a life.
  { id: 'ambulance', title: 'Medical leave or withdrawal?', category: 'life', scene: 'home', urgent: true,
    probability: 1, once: true, cooldown: 99, conditions: { maxHealth: 30, minLowHealthStreak: 4, minMonth: 14 },
    text: ['Your health has been low for months. Today you stop working and call student support. Their first form asks when you’ll be back. You haven’t even asked for time off yet.',
      'The health appointment and the deadline are both on your calendar. Student support sends two forms. One buys you time to recover. The other ends your enrollment. They look almost identical.'],
    choices: [
      c('recover', 'Take four weeks of medical leave', 'Get care and keep your place in the program. Care costs apply.', {}, { medicalRecovery: true,
        result: 'You choose leave, not withdrawal. You send a list of work that needs to wait. The office asks you to put the same list into its own template.' }),
      c('withdraw', 'Withdraw for medical reasons', 'End this run. Keep a record of what you completed.', {}, { ending: 'hospital' }),
      c('discharge', 'Put off leave and keep working', 'Health and stress worsen. You can revisit the plan.', { health: -6, stress: 14, hope: -8, energy: -6 },
        { flags: { signedOut: true }, result: 'You postpone the arrangement. The work stays on the calendar, along with the unresolved need for support. You can still change course.' }),
    ] },
  // Keep this id for saved runs. It now offers renewed support, never a scripted death.
  { id: 'flatline', title: 'The support plan needs another look', category: 'life', scene: 'home', urgent: true,
    probability: 1, once: true, cooldown: 99, conditions: { flag: 'signedOut', maxHealth: 14, minLowHealthStreak: 3 },
    text: 'You put off medical leave. Your health is still low, and student support says you can change your mind. The old form is closed. Naturally, there’s a form to reopen it.',
    choices: [
      c('recover', 'Take four weeks of medical leave', 'You can still get care and stay enrolled.', {}, { medicalRecovery: true,
        result: 'You accept help and arrange the leave. The previous refusal stays in an old form; it does not decide what you are allowed to ask for today.' }),
      c('withdraw', 'Withdraw for medical reasons', 'Leave the program and end this run.', {}, { ending: 'hospital' }),
    ] },
  { id: 'special_care', title: 'Making room for support', category: 'life', scene: 'home', urgent: true,
    probability: 1, once: true, cooldown: 99, conditions: { minStress: 91, maxHope: 8, minHighStressStreak: 6, minMonth: 20 },
    text: ['You’re exhausted and running low on hope. At student support, someone asks what you could stop doing for a month. You had an answer ready for “How soon can you finish?”',
      'Student support walks you through the difference between taking leave and withdrawing. The department wants a graduation date. You’re trying to get through next month.'],
    choices: [
      c('recover', 'Take four weeks off with support', 'Get care, reduce stress and stay enrolled. Care costs apply.', {}, { medicalRecovery: true,
        result: 'You choose time away from the workload. There will be another conversation about what comes next. Today, you do not have to supply the whole answer.' }),
      c('go', 'Withdraw for medical reasons', 'Leave the program and end this run.', {}, { ending: 'institution' }),
    ] },

  // ── The one where nobody notices you are still here ────────────────────────────────────────
  { id: 'perpetual', title: 'The badge still works', category: 'department', scene: 'campus', urgent: true,
    probability: 1, once: true, cooldown: 99, conditions: { minMonth: 70, maxHope: 45, notFlag: 'graduated' },
    text: 'Another extension form, two signatures, one blank for “expected completion.” You’ve put four different dates there. A first-year asks if you’re staff. Fair question. You’ve outlasted the carpet and two members of your committee.',
    choices: [
      c('stay', 'Renew my enrollment again', 'Keep studying. Your story ends here.', {}, { ending: 'perpetual' }),
      c('go', 'Hand in my badge and leave', 'Leave the program and end this run.', {}, { ending: 'quit_walk' }),
    ] },
];
