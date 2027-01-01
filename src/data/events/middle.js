// The middle years.
//
// Months 18 to 48: after the prelim, before the job market. It is the longest stretch of a PhD and
// it had the thinnest event pool — measured over 120 runs, a third of everything a player saw in
// this band was something they had already seen, the worst repeat rate of any period in the game.
//
// It is also the stretch with the least external structure. Year one has coursework and a cohort;
// year six has a deadline and a market. Years three and four have a project, an advisor, and a very
// long corridor. So these are not milestones — they are the texture of a long middle: the drift,
// the comparison, the competence arriving without anyone mentioning it, and the specific loneliness
// of being the only person on earth who knows what you are working on.
const c = (id, text, hint, effects = {}, extra = {}) => ({ id, text, hint, effects, ...extra });
const MID = { minMonth: 18, maxMonth: 50 };
export default [

  // ── The decision nobody schedules ──────────────────────────────────────────────────────────
  //
  // Nothing in a PhD tells you when to stop collecting results and start deciding what the story
  // is. The people who finish in five years are the ones who decided early and then defended the
  // decision; the people who finish in eight are the ones who kept waiting to be told. There is no
  // form for it, no committee meeting, no email. So there is no prompt for it here either: this
  // scene is `scheduledOnly` and the only way to reach it is to notice a line in the Manager that
  // nothing draws attention to. Finding it is the mechanic.
  { id: 'thesis_decide', title: 'What ties the papers together?', category: 'research', scene: 'lab',
    probability: 1, scheduledOnly: true, once: true, cooldown: 99,
    text: ['You spread your drafts across a table. You could explain each one. The proposal committee will want one sentence that explains why they add up to a PhD.',
      'Three ideas on the whiteboard. Two already connect. The interesting one is out there by itself. You need a way to turn all this into a dissertation.'],
    choices: [
      c('question', 'Build the thesis around one question', 'Keep the papers that help answer it.', { hope: 8, readiness: 6, energy: -4, confidence: 5 },
        { decidesThesis: 'question', personality: 'independent', achievement: 'decidedit',
          result: 'Four hours to write one sentence. You can already cut two projects that don’t answer it.' }),
      c('method', 'Apply one technique to several problems', 'A clear structure. Methods can go out of style.', { hope: 6, readiness: 5, energy: -4 },
        { decidesThesis: 'method', personality: 'perfectionist', achievement: 'decidedit',
          result: 'One method, three applications. You sketch out a table of contents before the method can go out of date.' }),
      c('artefact', 'Build one system across the chapters', 'Be ready to explain what building it taught you.', { hope: 7, readiness: 4, energy: -5, progress: 5 },
        { decidesThesis: 'artefact', personality: 'grinder', achievement: 'decidedit',
          result: 'You draw the system and label each part with a chapter number. There’s your outline, assuming the parts ever talk to each other.' }),
      c('later', 'Wait for the next result before deciding', 'Postpone choosing a thesis direction.', { stress: -3 },
        { flags: { deferredThesis: true },
          result: 'You take a picture of the board. The next result should help. So should the next one after that.' }),
    ] },


  // ── What the optional answers actually buy ─────────────────────────────────────────────────
  // Each of these exists only for a player who told the questionnaire something. Answering
  // "rather not say" costs nothing and removes nothing except these particular conversations.
  { id: 'opt_the_question', title: 'The question you came here with', category: 'research', scene: 'lab',
    probability: .55, once: true, cooldown: 99, conditions: { minMonth: 26, maxMonth: 52, whyHere: ['question'] },
    text: 'Three years in, you’ve written about everything except the question that got you here. Nobody’s funded it. You can still say it in one sentence.',
    choices: [
      c('go', 'Spend a month on my original question', 'No grant is paying for this detour.', { energy: -12, progress: -8, novelty: 14, hope: 12, satisfaction: -4 },
        { flags: { workedOnIt: true }, personality: 'independent',
          result: 'Four weeks later, no answer. You did find the reason nobody’s been able to answer it yet.' }),
      c('fold', 'Add the question to my current study', 'Make room for it without changing projects.', { novelty: 6, progress: 4, hope: 4 },
        { result: 'You change one experiment. A little of the project is yours again.' }),
      c('later', 'Save it for after graduation', 'Keep the current project on track.', { hope: -4, stress: -3 },
        { result: 'You put it in a folder called “later.” It has nine neighbors.' }),
    ] },
  { id: 'opt_prove_it', title: 'Who am I doing this for?', category: 'life', scene: 'home',
    probability: .5, once: true, cooldown: 99, conditions: { minMonth: 30, whyHere: ['prove'] },
    text: 'You came here to prove somebody wrong. You open a draft of an email telling them how it’s going. Halfway through you wonder if you still need them to know.',
    choices: [
      c('own', 'Pick a reason of my own to finish', 'Give yourself a goal that doesn’t depend on their reaction.', { hope: 10, confidence: 8, stress: -8 },
        { result: 'You try to describe the next thing you want to do. For the first time in a while you forget to imagine their reaction.' }),
      c('tell', 'Send them an update', 'Let them see how far you’ve come.', { energy: -3, hope: 6 },
        { result: 'They understand about a fifth of it and are proud of all of it. Turns out that’s a pretty good ratio.' }),
      c('still', 'Admit I still want to prove them wrong', 'An effective, exhausting reason to work late.', { stress: 5, confidence: 4, hope: -3 },
        { personality: 'grinder', result: 'Here you are at 11 p.m., still arguing with someone who isn’t in the room. You get back to work.' }),
    ] },
  { id: 'opt_partner_far', title: 'Two cities', category: 'life', scene: 'home',
    probability: .5, cooldown: 10, conditions: { minMonth: 14, household: ['partnerFar'], hasPartner: true, notFlag: 'relationshipChanged' },
    text: ['One flight every six weeks. A shared calendar. Both of you are keeping track of whose turn it is to buy the ticket.',
      'Your partner asks how long you’ll be living in two cities. You start to say “after the next paper.” You’ve tried that answer.'],
    choices: [
      c('go', 'Book a weekend flight to see my partner', 'Spend $480 and get two days together.', { money: -480, energy: -4, hope: 10, stress: -8 }, { flags: { social: true } }),
      c('plan', 'Agree on dates to live in the same city', 'Have the harder conversation now.', { energy: -4, stress: -6, hope: 6 },
        { flags: { twoBodyPlan: true }, result: 'Two hours and a spreadsheet later you have dates to work toward. At least now you’re arguing about the same calendar.' }),
      c('work', 'Stay here and work all weekend', 'Make progress. Miss another visit.', { progress: 8, draft: 5, hope: -6 }, { personality: 'grinder' }),
    ] },
  { id: 'opt_small_child', title: 'Day care closes at six', category: 'life', scene: 'home',
    probability: .55, cooldown: 8, conditions: { minMonth: 10, household: ['kids'] },
    text: ['Day care closes at six. The lab orders dinner at seven and calls it a perk. You have a deadline.',
      'Your kid’s sick again. By dinner you’re already behind on the paper. A new meeting invite comes in for 5:30.'],
    choices: [
      c('fence', 'Leave in time for pickup every day', 'Keep evenings for family. Research slows down.', { energy: 4, stress: -6, progress: -5, hope: 6 },
        { personality: 'boundarySetter', result: 'You leave at 5:50. Eventually people stop scheduling you for six. Two other parents start leaving on time too.' }),
      c('nights', 'Catch up after bedtime', 'Make progress at the expense of sleep.', { energy: -9, progress: 8, health: -3, stress: 5 },
        { personality: 'grinder', result: 'Nine to one, four nights a week. You can tell which paragraphs you wrote after midnight.' }),
      c('say', 'Tell the lab when I need to leave', 'See if they’ll move the late meetings.', { energy: -2 },
        { check: { advisor: 'caring', difficulty: 45 },
          successEffects: { satisfaction: 6, trust: 8, stress: -10 }, failureEffects: { satisfaction: -4, stress: 5 },
          successText: '“Then we do not schedule things after five.” Said once, in front of the lab, and it holds for three years because they said it in front of the lab.',
          failureText: '“Of course, whatever you need.” The Thursday meeting stays at five thirty.' }),
    ] },
  { id: 'opt_parent_care', title: 'The call from home', category: 'life', scene: 'home',
    probability: .5, cooldown: 9, conditions: { minMonth: 12, household: ['parent'] },
    text: 'The fourth call this month starts with “Don’t worry, it’s not an emergency.” Your parent needs help with appointments. You’re nine hundred miles away.',
    choices: [
      c('go', 'Spend a week helping at home', '$380 and a week away from research.', { money: -380, energy: -6, progress: -8, hope: 8, stress: -6 },
        { result: 'A week driving to appointments and sitting in waiting rooms. It’s good to be there in person.' }),
      c('systems', 'Arrange regular help back home', '$220 to get local support in place.', { energy: -6, money: -220, stress: -8 },
        { flags: { careSystems: true }, result: 'A pill organizer, a neighbor with a spare key, a calendar everybody can see. For once the next appointment is covered.' }),
      c('carry', 'Keep handling each call as it comes', 'No travel costs. No break from the worry.', { stress: 9, hope: -5, energy: -3 }, { result: 'Nobody in the lab knows. You start keeping your phone face up during meetings.' }),
    ] },
  { id: 'opt_fraud', title: 'The 2 a.m. fraud investigation', category: 'life', scene: 'home',
    probability: .5, cooldown: 9, conditions: { minMonth: 16, fear: ['fraud'] },
    text: 'At 2 a.m. you become certain that everyone else understands the field and the admissions committee made one clerical error. You.',
    choices: [
      c('evidence', 'Look through the work I’ve finished', 'Check the evidence before passing judgment.', { energy: -3, confidence: 8, stress: -8 },
        { result: 'A paper, a talk, four citations, a second-year who asks you for help. The case against you looks weaker in daylight.' }),
      c('say', 'Tell a labmate I feel like a fraud', 'Find out how common this is.', { energy: -2, hope: 8, stress: -9 },
        { labBond: 5, result: '“Oh, constantly.” They say it like you asked if the printer jams. You can breathe again.' }),
      c('work', 'Keep working until the feeling passes', 'Make progress. Lose sleep.', { energy: -7, progress: 6, stress: 4, health: -2 }, { personality: 'grinder' }),
    ] },
  { id: 'opt_dealbreaker', title: 'When would I call it quits?', category: 'divergence', scene: 'home',
    probability: .6, once: true, cooldown: 99, conditions: { minMonth: 30, minStress: 62, dealbreaker: ['health', 'money', 'meaning'] },
    text: 'Before starting the PhD, you wrote down what would make you leave. You’re getting uncomfortably close to it.',
    choices: [
      c('hold', 'Stick to my original limit', 'Protect the boundary you set before starting.', { hope: 8, stress: -12, energy: 6, progress: -4 },
        { flags: { heldTheLine: true }, personality: 'boundarySetter', achievement: 'heldtheline',
          result: 'You stop short of the limit. Whoever wrote that note had slept more recently than you have.' }),
      c('move', 'Give myself more leeway', 'Stay the course. Accept a little more strain.', { stress: 6, hope: -4, progress: 6 },
        { personality: 'grinder', result: 'You give yourself an inch. You start to see how this could become a habit.' }),
      c('reread', 'Reread the note I wrote before grad school', 'Check why the limit mattered to you.', { energy: -2, hope: 5, confidence: 4 },
        { result: 'You were wrong about one thing in that note. The other two still matter.' }),
    ] },

  // ── The year the money went ────────────────────────────────────────────────────────────────
  // Fired in 100% of runs at month 0 before this: `urgent` bypasses the probability roll and there
  // were no conditions at all, so the scene about losing your funding arrived before you had any.
  // A grant not renewing is a real and common thing; it happens in the middle years, to about a
  // third of students, and never in the first term.
  { id: 'ra_lost', title: 'The renewal did not come through', category: 'advisor', scene: 'office', speaker: 'advisor', urgent: true,
    probability: 1, once: true, cooldown: 99,
    conditions: { minMonth: 16, maxMonth: 54, maxFunding: 54 },
    text: ['{advisor} closes the door. “The grant didn’t renew. I can cover your RA through May. After that, the department has a TA spot for you. Same money.” Nobody mentions the hours.',
      'You spot it in the spreadsheet first. Your research funding ends in May. Next to your name for the fall, two new letters. TA.'],
    choices: [
      c('thanks', 'Thank my PI for finding a TA position', 'Keep your stipend and take the teaching load.', { satisfaction: 6, trust: 6, hope: -4 },
        { hardTa: true, result: 'Your PI spent three weeks lining up the TA spot. Someone at another school learned their grant was gone on payday.' }),
      c('ask', 'Ask how teaching affects graduation', 'Keep your funding. Find out what it costs in time.', { energy: -2, stress: 4 },
        { hardTa: true, result: '“Realistically? Another year.” So much for the same money.' }),
      c('other', 'Ask which other labs have RA funding', 'Risk telling your PI you’re looking elsewhere.', { stress: 6, satisfaction: -6 },
        { hardTa: true, flags: { lookedElsewhere: true },
          result: 'Your PI names two people and offers to call. The next meeting is a little different now that you’ve both pictured you leaving.' }),
      c('loan', 'Borrow $11,000 to keep my research time', 'Skip the extra teaching. Take on debt.', { stress: 8, hope: 4, money: 11000 },
        { hardTa: true, flags: { hardTaLoan: true }, personality: 'riskTaker',
          result: 'Eleven thousand dollars buys back a year of research. The interest rate assumes you’ve already graduated.' }),
    ] },
  { id: 'ta_hell_grading', title: 'Two hundred and forty problem sets', category: 'department', scene: 'campus',
    probability: .8, cooldown: 3, conditions: { flag: 'hardTA' },
    text: ['The other TA’s gone quiet. The professor’s at a workshop. “Use your judgment.” You have 240 problem sets and rapidly deteriorating judgment.',
      'Question 3 is worth two points. Two hundred and forty students have found 240 ways to lose one of them.'],
    choices: [
      c('rubric', 'Build a rubric, then grade in batches', 'Four hours up front to save twenty.', { energy: -7, teaching: 4, stress: -4 },
        { result: 'Four hours to build the rubric. It saves you twenty over the semester. The next TA will get it as “just a little template.”' }),
      c('careful', 'Write individual feedback on every paper', 'Better teaching, less research time.', { energy: -12, teaching: 7, progress: -4, hope: 3 },
        { skill: { teaching: 1 }, result: 'Eleven hours. Two students email to thank you for the feedback. Your folder of nice emails now has four things in it.' }),
      c('fast', 'Mark answers right or wrong and move on', 'Finish fast. Leave students guessing.', { energy: -3, teaching: -2, stress: 3 },
        { personality: 'cynic', result: 'Ninety minutes. Nobody checks. A student asks what they missed, and you have to work it out again.' }),
    ] },
  { id: 'ta_hell_research', title: 'You open the project file', category: 'research', scene: 'lab',
    probability: .8, cooldown: 3, conditions: { flag: 'hardTA' },
    text: 'Your first look at the project in five weeks. It takes nineteen minutes to remember what the variables mean. Office hours start in one minute.',
    choices: [
      c('hour', 'Block off one research hour every week', 'Keep the project moving through the teaching load.', { energy: -4, progress: 5, stress: -4 },
        { flags: { defendedHour: true }, personality: 'boundarySetter',
          result: 'One hour a week is just enough to remember what you were trying to do when you sit down next Friday.' }),
      c('none', 'Pause research until teaching lets up', 'Save energy. Lose ground on the project.', { energy: 3, progress: -6, hope: -5 },
        { result: 'Seventeen hours of teaching, nine of grading. You close the file and give yourself the evening.' }),
      c('nights', 'Do research late at night', 'Catch up at the expense of your health.', { energy: -10, progress: 9, stress: 9, health: -5 },
        { personality: 'grinder', result: 'For six weeks it works. By March, the first two hours of every morning are a write-off.' }),
    ] },
  { id: 'ta_hell_seen', title: 'A gap in your research record', category: 'department', scene: 'campus',
    probability: .6, cooldown: 5, conditions: { flag: 'hardTA' },
    text: ['A committee member stops you in the hall. “I haven’t seen any new work from you since the fall.” They have no idea how many hours you’re teaching.',
      'Someone on your committee asks if the project stalled. You could start with the lost grant or the stack of problem sets in your bag.'],
    choices: [
      c('explain', 'Explain why my funding switched to teaching', 'Give the committee context for a slow year.', { energy: -2, career: 3 },
        { flags: { taOnRecord: true },
          result: 'They didn’t know. They write it down. When somebody asks about the gap later, one person in the room has an answer.' }),
      c('shrug', 'Brush it off and change the subject', 'No awkward conversation. No explanation on record.', { hope: -4, stress: 3 },
        { result: 'The conversation ends easily. When someone looks at your CV, all they’ll see is a quiet year.' }),
      c('ask', 'Ask them to raise it with the department', 'See if a faculty member will speak up for you.', { energy: -3, stress: 4 },
        { check: { rel: 'satisfaction', difficulty: 50 },
          successEffects: { energy: 8, progress: 5, hope: 6 }, failureEffects: { hope: -3 },
          successText: 'They do. There is a partial RA line for the spring from a teaching-relief fund nobody had mentioned. It is one course lighter and one course is enormous.',
          failureText: 'They mean to. Term ends. It is a genuinely busy building and this was, for them, one corridor conversation.' }),
    ] },

  // ── The boulder rolls back ─────────────────────────────────────────────────────────────────
  { id: 'next_project', title: '“So what’s next?”', category: 'advisor', scene: 'office', speaker: 'advisor',
    probability: 1, scheduledOnly: true, cooldown: 0,
    text: ['The paper’s out. Your PI asks, “So what do you actually want to work on next?” For eleven minutes you got to be a person who’d finished something.',
      '“Now that that’s done…” Half a second goes by. That was your vacation. “What’s the next project?”'],
    choices: [
      c('ready', 'Pitch the idea I’ve been thinking about', 'Get your PI interested in a question of your own.', { novelty: 8, satisfaction: 8, confidence: 6, hope: 4, energy: -3 },
        { result: 'You’ve been thinking about it for three weeks. By the time you finish explaining it, you’re both at the whiteboard.' }),
      c('blank', 'Admit I haven’t thought that far ahead', 'An honest answer. Your PI wants a plan.', { stress: 6, satisfaction: -4, hope: -2 },
        { result: '“Of course. Take your time.” Nine days later you get an email with the subject “Next project?”' }),
      c('rest', 'Ask for a month off between projects', 'Try to get a real break.', { energy: 14, stress: -14, hope: 8, satisfaction: -3 },
        { flags: { askedForTime: true }, personality: 'boundarySetter', achievement: 'askedforamonth',
          result: '“Take two weeks.” You spend the first four days trying to remember what you used to do on Saturdays.' }),
      c('their', 'Ask my PI to pick the next project', 'Get moving quickly. Give up some independence.', { progress: 8, dependency: 8, satisfaction: 6, novelty: -4 },
        { result: 'They’ve had a project ready for two weeks. It’s a good one. You’d still like to pick the next one.' }),
    ] },
  // ── The work itself ────────────────────────────────────────────────────────────────────────
  { id: 'mid_reread', title: 'You reread your own code from year one', category: 'research', scene: 'lab', probability: 0.62, cooldown: 9, conditions: { ...MID },
    text: ['You open a function you wrote nineteen months ago. You know exactly why the author made every bad decision. You remember being very proud of this code.',
      'A variable called tmp2. A comment that says “fix this.” A commit message that says “ok.” Git blame has one suspect.'],
    choices: [
      c('rewrite', 'Rewrite the old function', 'Spend the day on code you can trust.', { energy: -7, coding: 4, reproducibility: 6, progress: 2 }, { skill: { coding: 1 }, result: 'Four hours and eighty fewer lines. You finally understand the problem you were trying to solve in year one.' }),
      c('wrap', 'Put a wrapper around it and move on', 'Get moving now. Risk a mess next time.', { energy: -2, progress: 5, reproducibility: -4 }, { personality: 'grinder', result: 'It runs. You’ve promoted a temporary fix to a permanent dependency.' }),
      c('note', 'Compare it with what I write now', 'Give yourself credit for getting better.', { hope: 6, confidence: 5 }, { result: 'You used to think this was your best code. For once you can actually measure how much you’ve learned.' }),
    ] },
  { id: 'mid_dead_branch', title: 'Eleven weeks on a branch that goes nowhere', category: 'research', scene: 'lab', probability: 0.67, cooldown: 10, conditions: { ...MID, minProgress: 25 },
    text: ['Eleven weeks on the same idea. It still makes sense on the whiteboard. Your last nine days of experiments have been remarkably consistent about its prospects.',
      'The experiment has failed four different ways. Your next lab update has four bullets and no results.'],
    choices: [
      c('kill', 'Stop this line of experiments', 'Cut your losses after eleven weeks.', { energy: -3, stress: -8, hope: -4, progress: 4 }, { skill: { research: 1 }, personality: 'boundarySetter', result: 'You archive the branch and cancel the remaining jobs. The cluster sends you twelve emails about it.' }),
      c('onemore', 'Try one more configuration', 'Spend a little more time on a long shot.', { energy: -8, stress: 6, progress: -3 }, { personality: 'perfectionist', result: 'New settings. Same answer. The queue is ready whenever you are.' }),
      c('salvage', 'Write up the negative result', 'Save future experiments even if it never gets published.', { energy: -5, evidence: 7, writingQuality: 3 }, { result: 'You write down every setup that failed. In year five somebody suggests trying one. You send the link.' }),
    ] },
  { id: 'mid_scooped_partial', title: 'Somebody published half of it', category: 'research', scene: 'lab', probability: 0.60, cooldown: 11, conditions: { ...MID, minProgress: 25 },
    text: 'Tuesday’s new preprint covers the first half of your paper. A group you know did it differently. Annoyingly, they did it well.',
    choices: [
      c('cite', 'Cite them and focus on what’s new', 'See if the remaining contribution stands on its own.', { energy: -5, novelty: 5, writingQuality: 4, hope: -3 },
        { check: { skill: 'research', difficulty: 50 }, successEffects: { confidence: 5, progress: 4 }, failureEffects: { stress: 6, scope: 6 },
          successText: 'The new introduction is half as long. You can finally explain what your paper adds in a sentence.',
          failureText: 'With half the paper gone, the rest looks thin. You spend two weeks trying to bulk it up.' }),
      c('race', 'Rush out the second half', 'Prioritize speed over polish.', { energy: -12, stress: 12, draft: 14, progress: 6, reproducibility: -6 }, { personality: 'riskTaker' }),
      c('email', 'Email the other group about collaborating', 'See if they’d rather compare notes than race.', { energy: -3, academicCapital: 4 },
        { check: { skill: 'networking', difficulty: 48 }, successEffects: { hope: 8, career: 4 }, failureEffects: { hope: -3 },
          successText: 'They reply in four hours. “We were wondering when you’d reach out.” They want to coordinate.',
          failureText: 'No reply. You check the spelling of their names one last time and get back to work.' }),
    ] },
  { id: 'mid_reviewer2', title: 'You are Reviewer 2 now', category: 'review', scene: 'home', probability: 0.64, cooldown: 8, conditions: { ...MID, minAccepted: 1 },
    text: ['{advisor} forwards three papers for you to review “for practice.” The deadline is Sunday. You’re practicing doing your PI’s service work.',
      'Your first official review. The paper’s just OK. You catch yourself typing “It is unclear to this reviewer.”'],
    choices: [
      c('generous', 'Write a detailed, constructive review', 'Spend time on suggestions the authors can use.', { energy: -8, writingQuality: 5, academicCapital: 3 },
        { skill: { writing: 1 }, result: 'Three hours for two changes the authors could actually make before the deadline. You’d have loved to get a review like that.' }),
      c('fast', 'Submit a score and a short review', 'Finish in ninety minutes.', { energy: -3, stress: -2 },
        { personality: 'cynic', result: 'Weak reject. Four sentences. Submitted at 11:52 on Sunday. Now you know how those reviews happen.' }),
      c('harsh', 'Give them the Reviewer 2 treatment', 'Vent some frustration at the authors’ expense.', { energy: -4, stress: -6, hope: -3 },
        { personality: 'cynic', achievement: 'reviewer2', result: 'Eleven satisfying minutes later you read it back in the voice of the reviewer who wrecked your week.' }),
    ] },

  // ── The long corridor ──────────────────────────────────────────────────────────────────────
  { id: 'mid_undergrad_asks', title: 'An undergraduate asks what you do', category: 'department', scene: 'campus', probability: 0.67, cooldown: 8, conditions: { ...MID },
    text: 'An undergrad is thinking about a PhD. “So what do you actually do all day?” You have forty seconds until the elevator arrives.',
    choices: [
      c('honest', 'Describe a typical day, rough parts included', 'Give them a look behind the recruiting pitch.', { energy: -2, hope: 3 },
        { result: 'You mention the months when nothing works. They ask, “Who helps you when that happens?” Good question.' }),
      c('sell', 'Focus on what I love about research', 'Leave out the worst weeks.', { energy: -2, academicCapital: 2 },
        { result: 'You give the department website’s answer. They look excited. You remember reading that website.' }),
      c('reflect', 'Try to explain my actual project', 'Test the elevator pitch in an elevator.', { stress: 4, hope: -2, novelty: 4 },
        { result: 'You get three sentences in before the doors open. The next floor arrives before you finish defining the problem.' }),
    ] },
  { id: 'mid_cohort_thins', title: 'Your cohort is smaller than it was', category: 'peer', scene: 'campus', probability: 0.62, cooldown: 12, conditions: { minMonth: 22, maxMonth: 50 }, actor: { type: 'peer' },
    text: ['Orientation photo, eleven people. Seven still enrolled. You know where all four went. Two have better jobs than anyone in the department.',
      'The cohort chat’s been quiet since February. Somebody posts a job opening. Six reactions, zero replies. You scroll up to the welcome message and count names.'],
    choices: [
      c('reach', 'Text the friend I miss most', 'Catch up for a couple of hours.', { energy: -4, hope: 6, stress: -6 }, { peerBond: 8, result: 'They are fine. Genuinely fine, and doing something they like, and it takes forty minutes of talking before either of you admits you were worried the other one had judged them.' }),
      c('count', 'Count how many of us left', 'Look at the numbers behind the recruiting pitch.', { hope: -7, stress: 6, career: 3 }, { personality: 'cynic', result: 'Four out of eleven, at month twenty-six. You look up whether that is normal. It is normal. That is somehow not the reassurance it sounds like.' }),
      c('nothing', 'Put the group chat away', 'Give yourself a break from comparing.', { stress: -2 }, { result: 'You do not have the capacity this month, and knowing that about yourself is not nothing.' }),
    ] },
  { id: 'mid_wedding', title: 'Wedding season on a stipend', category: 'life', scene: 'home', probability: 0.64, cooldown: 10, conditions: { ...MID },
    text: ['Four messages this week. A promotion, a baby, a mortgage, a wedding invitation. You’re splitting rent with two roommates and trying to decide if you can afford the wedding.',
      'Your college friend sends a wedding invitation. You look up their new job title, then their salary. It’s 11 p.m. That was a mistake.'],
    choices: [
      c('go', 'Spend $420 to go to the wedding', 'Celebrate with friends. Lose a weekend of work.', { money: -420, energy: -4, hope: 9, stress: -8 }, { flags: { social: true }, result: 'You have a genuinely good time and nobody asks you when you finish, except one person, who asks kindly, and you answer honestly and it is fine.' }),
      c('skip', 'Send congratulations and stay in the lab', 'Make progress. Miss a milestone.', { progress: 6, draft: 4, hope: -5 }, { personality: 'grinder', result: 'You get real work done. The photographs appear on Sunday and you look at them for longer than you meant to.' }),
      c('reframe', 'Compare my stipend with a full-time salary', 'Work out what the degree is costing you.', { hope: -3, confidence: 5, career: 3 },
        { result: 'Six years of lower income for a thing almost nobody gets to do. Written down, it is a defensible trade and it does not feel like one in a week with four messages in it.' }),
    ] },
  { id: 'mid_expertise', title: 'You are the person who knows', category: 'lab', scene: 'lab', probability: 0.62, cooldown: 9, conditions: { minMonth: 24, maxMonth: 50 },
    text: ['A second-year asks a question. You answer in eleven seconds without looking anything up. Two years ago that took you a week of reading.',
      '“Ask {first}. That’s their specialty,” says {advisor}. Two years ago you didn’t know that specialty existed.'],
    choices: [
      c('teach', 'Walk them through the solution', 'Spend an hour helping a junior student.', { energy: -5, teaching: 5, labBond: 6, hope: 4 }, { skill: { teaching: 1 }, achievement: 'mentor', result: 'You spend an hour at the board. They come back next week with a harder question.' }),
      c('point', 'Send them the relevant documentation', 'Help in four minutes and get back to work.', { energy: -1, stress: -1 }, { result: 'Four minutes and a link. They didn’t know that page existed. Your good deed for the day.' }),
      c('notice', 'Take a minute to appreciate what I know', 'Enjoy being the person people ask.', { confidence: 8, hope: 6, readiness: 4 },
        { result: 'At some point in the last two years you became the expert. Apparently there’s no email for that.' }),
    ] },

  // ── The advisor, at length ─────────────────────────────────────────────────────────────────
  { id: 'mid_forgot', title: '“Why did you do it that way?”', category: 'advisor', scene: 'office', speaker: 'advisor', probability: 0.67, cooldown: 7, conditions: { ...MID },
    text: ['“Why are you using that data split?” Your PI picked it in March. You know exactly which email proves it.',
      '{advisor} enthusiastically suggests the approach you spent six weeks ruling out in the spring. You still have the email.'],
    choices: [
      c('email', 'Pull up the email from last spring', 'Settle it with a timestamp. Tact helps.', { energy: -3 },
        { check: { rel: 'trust', difficulty: 55 }, successEffects: { trust: 4, confidence: 4 }, failureEffects: { satisfaction: -5, conflict: 4 },
          successText: '“Oh, we did agree on that.” Your PI laughs. The email saves you a week.',
          failureText: 'You find the email. You’re right. Halfway through reading it aloud, you start to wish you’d stopped at the subject line.' }),
      c('redo', 'Redo the work the way my PI wants', 'Avoid an argument. Repeat the work.', { energy: -6, progress: -5, stress: 4 }, { personality: 'peoplePleaser', result: 'You do it again. It gives the same answer it gave in March. Nobody remembers this happening, including, eventually, you.' }),
      c('doc', 'Start a shared log of decisions', 'Spend two minutes a week preventing reruns.', { energy: -2, reproducibility: 5, stress: -5 }, { flags: { decisionsFile: true }, result: 'One shared document, dated entries, one line each. It will resolve nine arguments over the next three years and neither of you will ever mention that it is doing that.' }),
    ] },
  { id: 'mid_their_idea', title: 'My PI just pitched my idea', category: 'advisor', scene: 'office', speaker: 'advisor', probability: 0.57, cooldown: 12, conditions: { minMonth: 20, maxMonth: 50, minProgress: 18 },
    text: 'At lab meeting, your PI has a new idea “we should look at.” You pitched it in November at your one-on-one. They seem genuinely excited to hear it for the first time.',
    choices: [
      c('claim', 'Remind my PI I pitched it in November', 'Try to get credit in front of the group.', { energy: -2 },
        { check: { skill: 'communication', difficulty: 54 }, successEffects: { confidence: 6, satisfaction: 4, trust: 3 }, failureEffects: { conflict: 5, satisfaction: -4 },
          successText: '“Oh, that was yours?” By the end of the meeting they’ve said your name twice.',
          failureText: 'You meant it as a reminder. It comes out like an accusation. Everyone’s looking at you.' }),
      c('let', 'Volunteer to run the project', 'Get the project. Let the credit slide.', { progress: 6, satisfaction: 4, confidence: -4 }, { personality: 'peoplePleaser', result: 'You get to work on it, with their enthusiasm behind it, which is worth more than the credit and costs a specific thing you will feel in year five.' }),
      c('write', 'Email a recap with my original notes', 'Put your contribution on record privately.', { energy: -3, academicCapital: 3, confidence: 3 }, { result: 'A short email: "Following up on the direction from November — here is the plan." Dated, attributed, unaggressive. This is the entire technique and nobody teaches it.' }),
    ] },
  { id: 'mid_praise_landed', title: 'Unsolicited positive feedback', category: 'advisor', scene: 'office', speaker: 'advisor', probability: 0.52, cooldown: 12, conditions: { ...MID, minSatisfaction: 46 },
    text: 'Your PI stops you in the hall. “I really liked how you explained that comparison on page eight.” They read all the way to page eight.',
    choices: [
      c('take', 'Say thanks and leave it at that', 'Let yourself enjoy the compliment.', { hope: 10, confidence: 8, stress: -6 }, { result: 'You say thanks. You manage to get all the way down the hall without adding “but.”' }),
      c('deflect', 'Point out what still needs work', 'Downplay the praise.', { hope: 2, confidence: -2 }, { personality: 'perfectionist', result: 'You name three problems with the page. Your PI was apparently just trying to say something nice.' }),
      c('ask', 'Ask which part worked best', 'Learn what to repeat in the next draft.', { hope: 6, writingQuality: 4, readiness: 3 }, { result: 'Turns out it was the example you almost cut. You put a star next to it.' }),
    ] },

  // ── Money, admin, and the building ─────────────────────────────────────────────────────────
  { id: 'mid_desk_move', title: 'The lab is moving offices', category: 'department', scene: 'campus', probability: 0.57, cooldown: 14, conditions: { ...MID },
    text: 'The department is moving you again. Two weeks, one roll of tape, four boxes of papers you haven’t touched since orientation. Also, one desk by a window.',
    choices: [
      c('purge', 'Recycle the old printouts', 'Carry fewer boxes. Say goodbye to year one.', { energy: -4, stress: -6, hope: 3 }, { result: 'Two boxes to recycling, including every printed paper you highlighted in year one and never read again. The highlighting was the reading. You knew that.' }),
      c('window', 'Make a case for the window desk', 'Get daylight. Risk annoying a labmate.', { energy: -3, stress: 4, hope: 6 }, { labBond: -3, personality: 'riskTaker', result: 'You get it. Somebody else does not. This will matter to your mood for two years, which is an embarrassing amount, and it is true.' }),
      c('whatever', 'Give everyone else first pick', 'Stay on good terms. Probably lose the window.', { energy: -2, labBond: 4, hope: -3 }, { personality: 'peoplePleaser', result: 'You end up next to the printer. For twenty-six months you will be the person who knows the printer.' }),
    ] },
  { id: 'mid_reimbursement', title: 'The reimbursement from March', category: 'department', scene: 'portal', probability: 0.62, cooldown: 7, conditions: { ...MID },
    text: ['Travel reimbursement, $411. Filed in March. Rejected in May. Resubmitted in June. Current status in the portal, “Pending Pending.”',
      'Travel wants your original boarding pass before it releases the $411. The original boarding pass was an app.'],
    choices: [
      c('chase', 'Call the travel office and follow up', 'Three emails and a call for $411.', { energy: -4, stress: 3, money: 411 }, { result: 'Paid in eleven days after you cc the department administrator, who was the answer the entire time and whom nobody told you about.' }),
      c('drop', 'Drop the reimbursement claim', 'Give up $411. Get Tuesday back.', { stress: -4, hope: -3 }, { personality: 'boundarySetter', result: 'You write it off. It is the correct decision at your hourly rate and it will annoy you at intervals for a year.' }),
      c('advisor', 'Ask my PI to contact the travel office', 'Cash in a favor to get your $411.', { energy: -1, money: 411, satisfaction: -3 }, { result: 'One email from your PI and you get paid Thursday. In this building a faculty title is worth $411 in about nine minutes.' }),
    ] },
  { id: 'mid_ta_again', title: 'You are teaching again', category: 'department', scene: 'campus', probability: 0.62, cooldown: 10, conditions: { ...MID, season: 'teaching' },
    text: ['Your assignment says “two sections.” The professor adds office hours and 240 problem sets. There’s been no corresponding change to the number two.',
      'The professor has nineteen years of advice on how to teach this class. It arrives the Friday before the first lecture.'],
    choices: [
      c('good', 'Build two really good sections', 'Spend research time on better teaching.', { energy: -10, teaching: 8, progress: -6, hope: 5 }, { skill: { teaching: 1 }, result: 'Your evaluations are the best in the department and no committee in your future will ever ask to see them.' }),
      c('minimum', 'Cover the required material and stop there', 'Keep some time for research.', { energy: -5, teaching: 2, progress: 3 }, { personality: 'grinder', result: 'It is fine. Nobody complains. Two students who would have caught fire do not, and you will never know which two.' }),
      c('swap', 'Ask another TA to trade assignments', 'Call in a favor. Risk a no.', { energy: -3, satisfaction: -4, progress: 5 }, { check: { rel: 'satisfaction', difficulty: 58 }, successEffects: { stress: -8 }, failureEffects: { stress: 6, conflict: 3 }, successText: 'They find someone. You do not ask what it cost them to find someone.', failureText: '“Everyone is teaching this term.” Everyone is teaching this term.' }),
    ] },

  // ── The middle of the middle ───────────────────────────────────────────────────────────────
  { id: 'mid_why_again', title: 'A Tuesday in year three', category: 'life', scene: 'lab', probability: 0.67, cooldown: 8, conditions: { minMonth: 26, maxMonth: 46 },
    text: ['The project’s fine. Funding’s fine. You’ve been at your desk for two hours and the only thing you’ve opened is a granola bar.',
      'You remember being excited enough to apply here. You can’t remember what you were excited about.'],
    choices: [
      c('walk', 'Take an hour outside before lunch', 'Feel vaguely delinquent. Come back rested.', { energy: 8, stress: -10, hope: 5 }, { personality: 'boundarySetter', result: 'Nobody notices. Nobody was ever going to notice. You have been performing presence for an audience that does not exist.' }),
      c('reread', 'Reread my statement of purpose', 'Check what the applicant wanted.', { hope: 6, novelty: 4, confidence: -2 },
        { result: 'You were wrong about six things and right about one. That’s still why you’re here. You’d forgotten until you opened the PDF.' }),
      c('push', 'Stay at my desk and get some work done', 'Make progress. Burn through some energy.', { energy: -6, progress: 6, stress: 5, hope: -3 }, { personality: 'grinder', result: 'You get two hours of real work done after the two empty ones, which is how most days in year three actually go and nobody says so.' }),
    ] },
  { id: 'mid_advisor_human', title: 'My advisor seems distracted', category: 'advisor', scene: 'office', probability: 0.54, cooldown: 12, conditions: { ...MID },
    text: ['Three cancellations, a two-word email and a meeting your PI barely remembers. You’ve spent a week trying to figure out what you did.',
      'Between comments on your figures, your PI mentions that their dad’s sick. Then they go right back to the figures.'],
    choices: [
      c('space', 'Give my PI space for a few weeks', 'Lose some momentum on your project.', { progress: -4, stress: 3, trust: 8, satisfaction: 5 }, { result: 'You handle your own work for six weeks and do not ask for anything. They notice. They do not say so for about a year, and then they do.' }),
      c('ask', 'Ask how my PI is doing', 'Offer an opening. They may keep it private.', { energy: -2 },
        { check: { advisor: 'caring', difficulty: 50 }, successEffects: { trust: 12, satisfaction: 8, hope: 5 }, failureEffects: { satisfaction: -3, stress: 3 },
          successText: 'They tell you a little and then change the subject. Your next meeting starts with “How are you?” This time you both answer.',
          failureText: '“Fine, fine. Can you pull up the plot again?” You pull up the plot.' }),
      c('own', 'Set my own research plan for now', 'Move ahead without waiting for feedback.', { energy: -6, progress: 8, confidence: 7, dependency: -8 }, { personality: 'grinder', result: 'Six weeks of no supervision turn out to be the most productive six weeks of the degree, which is a fact you will find annoying for years.' }),
    ] },
  { id: 'mid_conference_alone', title: 'You go to the talk alone', category: 'peer', scene: 'campus', probability: 0.57, cooldown: 9, conditions: { ...MID },
    text: 'A visiting speaker in your exact area. Nobody else from the lab comes, because everybody has a deadline, because everybody always has a deadline.',
    choices: [
      c('question', 'Ask a question during Q&A', 'Speak up in front of forty people.', { energy: -3 },
        { check: { stat: 'confidence', difficulty: 52 }, successEffects: { confidence: 8, academicCapital: 5, hope: 4 }, failureEffects: { confidence: -5, stress: 5 },
          successText: 'They say "that is a good question" and mean it, and answer for two minutes, and find you afterwards.',
          failureText: 'It comes out backwards. They answer a question you did not ask. You sit down at approximately the speed of light.' }),
      c('after', 'Introduce myself after the talk', 'Try for a one-on-one conversation.', { energy: -4, academicCapital: 4, novelty: 4 },
        { result: 'Eleven minutes by the coffee urn. They tell you which of their results they do not believe, which is a thing people only say standing up, in person, to one other person.' }),
      c('leave', 'Head out when the talk ends', 'Keep the ideas. Skip the introductions.', { energy: -2, readiness: 2, novelty: 2 }, { result: 'A good talk, absorbed, and no trace of you in the room. This is the default and it is why the corridor matters more than the talk.' }),
    ] },
];
