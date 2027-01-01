// Your advisor leaves before you do.
//
// The single most destabilising thing that can happen to a PhD, and the one nobody warns you about,
// because from the outside it looks like an administrative change. It is not. Your funding, your
// project, your committee, your letters and the only person on earth who has read chapter three are
// all the same person, and that person has just been told something about their own life.
//
// The register holds: they are not villains here either. They are one lap ahead, and the lap ahead
// has its own cliff.
const c = (id, text, hint, effects = {}, extra = {}) => ({ id, text, hint, effects, ...extra });
export default [
  { id: 'advisor_tenure_denied', title: 'The vote went the other way', category: 'advisor', scene: 'office', speaker: 'advisor',
    probability: .5, once: true, conditions: { stage: ['pre_tenure'] },
    text: '{advisor} shows you the denial. Their appointment ends in twelve months. The letter is precise about that and remarkably quiet about the students.\n\nThere is no transfer offer yet. Today you can discuss a plan, or start again with another advisor here.',
    choices: [
      c('follow', 'Ask to be considered for a future move', 'Signal interest. No transfer commitment yet.', { trust: 8, hope: 3, energy: -4 },
        { flags: { followingAdvisor: true }, result: '“I will keep you in the conversation.” You ask to see the actual funding and transfer terms before deciding. For now, your school and your deadlines stay the same.' }),
      c('stay', 'Stay and find a new advisor here', 'Start a fresh advising relationship.', { stress: 12, energy: -8, hope: -4 },
        { newAdvisor: true, personality: 'boundarySetter' }),
      c('finish', 'Keep writing while I weigh my options', 'Make progress now. No promise of early graduation.', { stress: 10, energy: -10, progress: 10, draft: 10 },
        { requiresEditableProject: true, flags: { racingClock: true }, personality: 'grinder', result: 'You narrow the next section and revise it together. That is one piece of work done, not a waiver of your remaining degree requirements.' }),
    ] },

  { id: 'advisor_retires', title: 'The retirement paperwork', category: 'advisor', scene: 'office', speaker: 'advisor',
    probability: .45, once: true, cooldown: 99, conditions: { minMonth: 18, stage: ['late', 'mid_career'] },
    text: '“The emeritus appointment is effective now.” {advisor} slides over a form. It names a successor. It does not say who will read the draft.',
    choices: [
      c('coadvise', 'Ask my retiring PI to keep reading drafts', 'Get a new primary advisor and keep the old one involved.', { energy: -6 },
        { retirement: 'coadvise', check: { rel: 'satisfaction', difficulty: 52 },
          successEffects: { trust: 10, hope: 10, stress: -8 }, failureEffects: { hope: -6, stress: 10 },
          successText: 'A local faculty member becomes your official advisor. Your retiring PI will still read drafts and meet monthly if you ask. The form only has space for one name.',
          failureText: 'A local faculty member becomes your advisor. Your retiring PI can’t promise regular check-ins. You keep your work. Now to explain three years of context to a new reader.',
          successAchievement: 'keptemeritus' }),
      c('inherit_lab', 'Take the funded handoff', 'Keep the project moving with its records intact.', { energy: -10, stress: 8, progress: 12, academicCapital: 6 },
        { retirement: 'handover', requiresEditableProject: true, achievement: 'labinheritor',
          result: 'The agreement names your project, a local successor, and an end date. Keep the records usable and your base RA pay continues with no TA duty. You save the signed copy.' }),
      c('transfer', 'Switch to another advisor here', 'Start fresh with no extra commitments.', { stress: 10, energy: -8 },
        { retirement: 'local',
          result: 'Your new advisor asks for the draft and the deadline list. The work carries over. Whether you mean the same thing by “nearly done” will take another meeting.' }),
    ] },

  { id: 'advisor_industry', title: 'A company you have heard of', category: 'advisor', scene: 'office', speaker: 'advisor',
    probability: .4, once: true, cooldown: 99, conditions: { minMonth: 12, minAmbition: 55 },
    text: 'Your PI is taking a two-year leave for an industry job. Nobody says the salary out loud. Everybody’s looked it up. Thursday’s lab meeting has one agenda item. Who’s going to supervise you?',
    choices: [
      c('follow_intern', 'Take the summer internship with my PI', 'Remote advising until the paid internship next June.', { energy: -6, stress: 4 },
        { advisorInternship: true, flags: { advisorIndustry: true, remoteAdvisor: true }, cadence: 'down', personality: 'riskTaker',
          result: 'The offer from {company} has dates, a salary, and {advisor} in the mentor field. You accept. Until June, your meetings are by video. The badge photograph can wait.' }),
      c('remote', 'Keep my PI as a remote advisor', 'Keep the relationship. Expect slower feedback.', { stress: 6, hope: -2 },
        { flags: { remoteAdvisor: true }, cadence: 'down',
          result: 'You agree to meet less often, by video. The next invitation includes two time zones. Nobody has promised a faster reply to the draft.' }),
      c('reassign', 'Accept a new advisor on campus', 'Join a PI with an existing group and agenda.', { stress: 10, energy: -6 },
        { newAdvisor: true }),
    ] },

  { id: 'advisor_moves', title: 'They are being recruited', category: 'advisor', scene: 'office', speaker: 'advisor',
    probability: .4, once: true, cooldown: 99, conditions: { minMonth: 14, maxMonth: 50 },
    text: 'A bigger startup package. A start date next month. {advisor} puts the offer beside your draft.\n\nThe department will honor your completed work. The moving bill is yours.',
    choices: [
      c('move', 'Move to the new university with my PI', 'Pay a $1,600 deposit. Move next month on the terms above.', { hope: 4, stress: 14, energy: -10, trust: 6, satisfaction: 4 },
        { relocate: true,
          result: 'You sign and pay the deposit. Your labmates have signed too; the lab is going together. The files will copy quickly. Packing the kitchen is a separate research problem.' }),
      c('stay_here', 'Stay here with my PI advising remotely', 'Same campus and rent. Fewer meetings, now on video.', { stress: 6, hope: -2 },
        { flags: { remoteAdvisor: true }, cadence: 'down',
          result: 'You keep your registration and housing. Meetings move online and happen less often. The shared doc in the invite is your new whiteboard.' }),
      c('newlocal', 'Stay and switch to a local advisor', 'Keep your address. Rebuild the relationship.', { stress: 10, energy: -8 },
        { newAdvisor: true }),
    ] },

  { id: 'advisor_dies', title: 'The email goes out at 7:40 a.m.', category: 'advisor', scene: 'campus', noMeme: true,
    probability: .12, once: true, cooldown: 99, conditions: { minMonth: 20, stage: ['late', 'mid_career'] },
    text: 'The chair emails at 7:40 a.m. Your advisor has died. There’s a number for counseling. At eleven the lab gathers in the meeting room. Someone brought pastries. Their handwriting is still on the whiteboard. Nobody picks up the eraser.',
    choices: [
      c('committee', 'Ask the committee to help me finish', 'See who can step in to support you.', { energy: -8, stress: 12, hope: -6 },
        { check: { rel: 'satisfaction', difficulty: 45 },
          successEffects: { hope: 10, trust: 8, stress: -10 }, failureEffects: { hope: -10, stress: 12 },
          successText: 'Two committee members offer to share the reading. A colleague agrees to become advisor of record. You leave with a name and a meeting time. That is enough to put in the calendar today.',
          failureText: 'The chair assigns you an advisor. Nobody else has time to help read drafts. You open a new email and start explaining the project from the beginning.',
          newAdvisor: true }),
      c('finish_it', 'Continue the paper we started together', 'Work on the draft with a new advisor.', { energy: -14, stress: 10, draft: 18, writingQuality: 10, hope: 4 },
        { newAdvisor: true, requiresEditableProject: true, flags: { finishedForThem: true }, achievement: 'finishedforthem',
          result: 'You write the acknowledgement before returning to the abstract. The draft moves forward. Their name stays on it; submission and the reviewers are still ahead.' }),
      c('leave', 'Leave the program after the loss', 'End this run.', {}, { ending: 'advisor' }),
    ] },
];
