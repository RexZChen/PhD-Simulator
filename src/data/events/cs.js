// The things that are specific to a US computer-science PhD.
//
// Every discipline has a shape and this one's is a conference calendar: a deadline in a timezone
// that exists so that nobody has to sleep, a preprint server that decides priority before any
// committee does, a rebuttal you write into a window where the scores move in front of you, and a
// publication list that is half other people's papers with your name fourth on them.
//
// Alongside it, the two things the institution reliably does to you — the letter each April that
// says satisfactory, and, if you arrived on an F-1, a fortnight in September where the number you
// need to be paid cannot be applied for until you have been in the country long enough to need it.
//
// Nothing here is a joke about academia. These are load-bearing facts of the degree, written as
// the scenes in which a person meets them for the first time.
const c = (id, text, hint, effects = {}, extra = {}) => ({ id, text, hint, effects, ...extra });
export default [

  // ── The calendar ───────────────────────────────────────────────────────────────────────────
  { id: 'cs_aoe', title: 'Anywhere on Earth', category: 'crunch', scene: 'lab', probability: .8, weight: 5, cooldown: 6,
    conditions: { tempo: 'week', crunch: 'deadline' },
    text: ['It’s 11:40 p.m. Your abstract is blank. Someone checks the deadline. Anywhere on Earth! The lab will now set its sleep schedule by Baker Island. Population zero.',
      'The countdown says 27:41:06. Someone draws the International Date Line on a pizza box. A first-year asks why {venue} wants an abstract a week before the paper. You look at the results you’ve already promised and haven’t run.'],
    choices: [
      c('extra', 'Keep writing until the AoE cutoff', 'Fifteen extra hours of work. Guess who’s staying up.', { draft: 9, evidence: 4, energy: -10, stress: 8 },
        { personality: 'grinder',
          result: 'Nine hours on related work, four on a figure nobody asks about, two on a bug. Those last two hours saved the paper.' }),
      c('abstract', 'Register a rough abstract now', 'You can edit it until the full paper deadline.', { energy: -4, stress: -3 },
        { check: { skill: 'writing', difficulty: 48 },
          successEffects: { draft: 6, writingQuality: 4, confidence: 4 }, failureEffects: { stress: 7, hype: 5 },
          successText: 'Six sentences and a title registered at 11:58. Two sentences make it all the way to the final version. A departmental record.',
          failureText: 'Your abstract promises a general framework. Your current draft supports a method. Congratulations on adding “rewrite abstract” to paper week.' }),
      c('midnight', 'Stick to local midnight and go home', 'Trade a little polish for sleep.', { energy: 7, stress: -7, draft: -2 },
        { personality: 'boundarySetter',
          result: 'You submit at 11:52 local time. At breakfast you mute the sixteen messages that start with “one last thing.”' }),
    ] },

  { id: 'cs_preprint', title: 'Post it or hold it', category: 'research', scene: 'lab', urgent: true, probability: 1, once: true, cooldown: 99,
    conditions: { minMonth: 12, minDraft: 60, targetSoon: true },
    text: 'Two other groups are close. {advisor} wants the preprint online tonight to prove you got there first. The {venue} anonymity rules take four paragraphs to avoid saying what happens if a reviewer Googles your title.',
    choices: [
      c('post', 'Post the preprint tonight', 'The date is public. So is your name.', { energy: -3, stress: -4, hope: 6, academicCapital: 4, career: 3 },
        { flags: { arxivPosted: true }, personality: 'riskTaker',
          result: 'At 12:14 a.m., v1 goes live. By Thursday, the typo in your abstract is on a slide in Zurich. Five weeks later the other groups post better results. Your timestamp still stands.' }),
      c('hold', 'Wait for the reviews', 'Protect anonymity. Risk getting scooped.', { stress: 7, hope: -3 },
        { check: { skill: 'research', difficulty: 55 },
          successEffects: { stress: -8, confidence: 5 }, failureEffects: { hope: -10, stress: 12, novelty: -9 },
          successText: 'Nobody posts first. The paper goes out for review. In every future lab debate you’ll point to these four sleepless weeks as proof that waiting works.',
          failureText: 'Three weeks later another group posts your idea with a weaker experiment and a better title. They have a timestamp. You have a PDF on your laptop.' }),
      c('policy', 'Ask the program chairs about the rules', 'Get a ruling in writing.', { energy: -3, stress: -5, career: 2 },
        { result: 'Six hours later the chairs confirm you can post the paper but shouldn’t promote it during review. You save the email. Three years from now someone will ask again.' }),
    ] },

  { id: 'cs_reviewer3', title: 'Reviewer 3 has not opened it', category: 'crunch', scene: 'home', probability: .9, weight: 3, cooldown: 8,
    conditions: { tempo: 'week', crunch: 'rebuttal' },
    text: 'Reviewer 3 gave you 2/10 for missing a paper that came out nine days after submission. Your rebuttal went in Tuesday. Discussion closes Friday. Their row still says “Last viewed —.” There’s a Contact Area Chair button.',
    choices: [
      c('refresh', 'Refresh the review page', 'See if the read receipt changed.', { energy: -5, stress: 9, progress: -4 },
        { result: 'Forty refreshes Wednesday. Twenty-six Thursday. Same score. Same blank row. On Friday the department sends a survey asking where your research time goes.' }),
      c('ac', 'Flag the dates for the area chair', 'Stick to the facts. Delete all adverbs.', { energy: -3, stress: 4 },
        { check: { skill: 'communication', difficulty: 58 },
          successEffects: { hope: 7, stress: -8, career: 2 }, failureEffects: { stress: 9, hope: -5 },
          successText: 'You send the dates and the paragraph. “Noted, thanks.” The score inches up to a 3 before decisions. Nobody explains why.',
          failureText: '“All reviews will be considered in the discussion.” You spend your weekend trying to tell a genuine assurance from a canned response.' }),
      c('close', 'Close the tab until decisions come out', 'Get the next few hours of your life back.', { stress: -9, energy: 6, progress: 6 },
        { personality: 'boundarySetter',
          result: 'You stay logged out for six weeks. The most productive decision you make this month will never appear on your annual report.' }),
    ] },

  // ── The publication list is half other people's papers ─────────────────────────────────────
  { id: 'cs_fourth_name', title: 'The fourth name', category: 'research', scene: 'home', probability: .7, weight: 4, once: true, cooldown: 99,
    conditions: { minMonth: 30, maxMonth: 62 },
    text: 'An email from another lab says “accepted!!” You open the PDF to find out which paper. There you are, fourth author. Section 5 is three weeks of your second year, right down to the axis labels. They did change the colors.',
    choices: [
      c('cv', 'Add the paper to my CV', 'You did the work. Take the credit.', { career: 4, academicCapital: 4, hope: 5 },
        { result: 'Line nine, between two papers you led. A search committee skimming your CV sees four publications. A committee reading closely sees your three weeks of work.' }),
      c('reply', 'Ask about joining the follow-up study', 'See if this leads to another collaboration.', { energy: -3, career: 3 },
        { check: { skill: 'networking', difficulty: 48 },
          successEffects: { hope: 7, academicCapital: 5 }, failureEffects: { hope: -3 },
          successText: 'Within an hour you have a follow-up experiment and an offer of second authorship. That’s a pretty good email.',
          failureText: 'They send a thumbs-up. You wait four days to admit that was the whole reply.' }),
      c('order', 'Figure out why I’m fourth', 'Reverse-engineer the lab’s author order.', { stress: 5, career: 2, hope: -4 },
        { personality: 'cynic',
          result: 'The first three spots make sense. Fourth could mean contribution, alphabetical order, or who came to mind while filling out the form. You close the PDF.' }),
    ] },

  // ── The one thing the institution reliably says to you ─────────────────────────────────────
  { id: 'cs_annual_review', title: 'The letter that says satisfactory', category: 'department', scene: 'portal',
    forced: true, probability: 1, cooldown: 11, conditions: { months: [4], minMonth: 12 },
    text: ['Nine days after the faculty meeting, your annual review arrives. “Satisfactory.” {advisor} checked the first of three boxes. You’d love to know how close you came to “satisfactory with concerns.”',
      '{advisor} forwards your annual review without comment. “Progress satisfactory. Expected completion as discussed.” Neither of you has discussed it. A classmate gets the same letter with one extra sentence about the prelim.'],
    choices: [
      c('file', 'File the review and get back to work', 'You cleared this year’s check.', { stress: -3, hope: -2 },
        { result: 'You file it. In year five you’ll read the whole set in ninety seconds. At least one typo makes it through all five years.' }),
      c('meaning', 'Ask {advisor} about the other ratings', 'Learn what triggers a warning.', { energy: -2 },
        { check: { rel: 'trust', difficulty: 48 },
          successEffects: { trust: 4, readiness: 4, stress: -5 }, failureEffects: { satisfaction: -3, stress: 4 },
          successText: '“With concerns means the department asks me to set a date. Unsatisfactory means they set it for me.” Nine seconds. Somehow that didn’t make the handbook.',
          failureText: '“It’s a formality.” So was that mandatory meeting on your calendar.' }),
      c('write', 'Draft my own progress report', 'Give the faculty something specific to quote.', { energy: -5, career: 3, readiness: 4, stress: -3 },
        { flags: { wroteMyReview: true },
          result: 'A page on what worked, what didn’t and what comes next. Three of your sentences turn up in the official review.' }),
    ] },

  // ── The real shape of it ───────────────────────────────────────────────────────────────────
  { id: 'cs_four_people', title: 'The four people', category: 'research', scene: 'campus', probability: .7, weight: 4, once: true, cooldown: 99,
    conditions: { minMonth: 30, maxMonth: 60 },
    text: 'Four people could tell you if Chapter 3 is right. Two are on your committee. One reviewed the paper anonymously. The fourth took an industry job and stopped checking their .edu account. You’ve spent three years getting this good. Now you’d settle for one reader.',
    choices: [
      c('email', 'Send the chapter to the industry expert', 'They might still check that inbox.', { energy: -2, hope: 4 },
        { check: { skill: 'networking', difficulty: 52 },
          successEffects: { hope: 10, stress: -8, career: 3 }, failureEffects: { hope: -5, loneliness: 6 },
          successText: 'Nine days later, at 12:30 a.m., you get four paragraphs, three serious objections, and “I miss this. Don’t tell anyone.” You save the email.',
          failureText: 'They have a sprint, a manager and a two-year-old. Nine days later your PDF is still unread.' }),
      c('write', 'Revise with that expert in mind', 'Anticipate their objections, even if they never read it.', { energy: -6, writingQuality: 6, draft: 5, loneliness: 3 },
        { result: 'You rewrite the chapter to answer their objections in order. It’s your best chapter. The one person you wrote it for will probably never read it.' }),
      c('undergrad', 'Explain it to someone outside the field', 'Find out which steps you’re skipping.', { energy: -4, stress: -6, confidence: 4 },
        { skill: { teaching: 1 },
          result: 'A second-year follows about a third of your explanation. “Wait, why does that happen?” Forty minutes at the board and you finally know what Chapter 3 is about.' }),
    ] },

  // ── The two seconds ────────────────────────────────────────────────────────────────────────
  { id: 'cs_two_seconds', title: 'The two seconds', category: 'career', scene: 'home', probability: .8, weight: 4, once: true, cooldown: 99,
    conditions: { flag: 'returnOffer', minMonth: 24 },
    text: 'You ask for more startup money. Two seconds of silence. “That’s fair.” They find another $40,000. You’d spent a week practicing that question. They spent the two seconds writing down your number.',
    choices: [
      c('again', 'Ask about signing bonus and start date', 'See what else they can move.', { energy: -3, confidence: 5 },
        { check: { skill: 'communication', difficulty: 56 },
          successEffects: { career: 6, hope: 6, confidence: 6 }, failureEffects: { stress: 6, hope: -3 },
          successText: 'You ask about the start date, bonus, and team. Two change today. Four months later HR emails about the third. Someone actually wrote it down.',
          failureText: '“That’s the top of our range for this level.” You keep the $40,000 and retire your negotiating voice.' }),
      c('tell', 'Share my offer numbers with two classmates', 'Help them negotiate their own offers.', { energy: -1, hope: 5 },
        { peerBond: 8, personality: 'boundarySetter',
          result: 'You share base pay, signing bonus, and stock refreshers. In February a classmate uses your numbers to get $9,000 more. Six years of seminars and nobody thought to cover this.' }),
      c('accept', 'Accept the revised offer', 'Lock in the extra $40,000.', { stress: -8, career: 4, hope: 4 },
        { result: 'You sign on Thursday. Eighteen months later a coworker tells you it was below the median for your level. You’d still sign. Next time you’ll ask.' }),
    ] },

  // ── The second game, in the first fortnight ────────────────────────────────────────────────
  { id: 'cs_ten_days', title: 'The arrival checklist', category: 'life', scene: 'campus',
    forced: true, probability: 1, once: true, cooldown: 99, conditions: { international: true, maxMonth: 1 },
    text: 'Payroll needs a form from the international office. The international office needs a form from payroll. The orientation slide says “We’re here to help.” It doesn’t say which building.',
    choices: [
      c('queue', 'Bring my documents to the office', '$14 in bus fare and an afternoon in line.', { energy: -6, stress: -6, money: -14 },
        { result: 'You sort the documents into two piles. Your checklist gets shorter. Payday stays right where it was, dangerously close to rent day.' }),
      c('office', 'Call the international office for help', 'Explain the mix-up and save the fare.', { energy: -3, stress: 6 },
        { check: { skill: 'communication', difficulty: 46 },
          successEffects: { stress: -8, hope: 4 }, failureEffects: { stress: 10, hope: -5 },
          successText: 'A staffer sends the forms in the right order. All three contradictory checklists sport the same university seal.',
          failureText: 'They send you a link to the page you called about. At least the hyperlink works.' }),
      c('borrow', 'Spend $260 on essentials first', 'Settle in now. The forms still need doing.', { stress: 8, money: -260, hope: -4 },
        { personality: 'grinder', result: 'You spend $260 on basics. The forms can wait until after dinner. You have dinner now.' }),
    ] },

  { id: 'cs_speak_screen', title: 'The teaching practice screening', category: 'department', scene: 'campus',
    forced: true, probability: 1, once: true, cooldown: 99, conditions: { international: true, minMonth: 1, maxMonth: 5 },
    text: '{school} wants you to teach a sorting algorithm to two staff members and a camera. They’ll score how easy you are to follow. It’s practice. Your TA assignment and paycheck stay the same.',
    choices: [
      c('slow', 'Explain the algorithm step by step', 'Practice giving clear instructions.', { energy: -3 },
        { check: { skill: 'communication', difficulty: 45 },
          successEffects: { confidence: 7, career: 2, hope: 5 }, failureEffects: { stress: 9, confidence: -6, hope: -5 },
          successText: 'Your audience follows every step. The feedback tells you exactly which example made it click.',
          failureText: '“How did you get from step two to step three?” Fair. You did that part in your head.',
          flags: { accentCourse: 'onFail' } }),
      c('perform', 'Teach the room and ignore the camera', 'Rely on your teaching skills. More tiring.', { energy: -5, stress: 6 },
        { check: { skill: 'teaching', difficulty: 52 },
          successEffects: { confidence: 6, hope: 4, skill: { teaching: 1 } }, failureEffects: { stress: 8, confidence: -4 },
          successText: 'You ask if the example makes sense. One evaluator puts down the clipboard and starts working it out. For a minute you forget about the camera.',
          failureText: 'Someone asks how you split the list. You skipped that step. The video captures the resulting silence in HD.' }),
      c('ask', 'Ask what the evaluators look for', 'Get the criteria before you try again.', { energy: -2, stress: -4, hope: 3 },
        { result: 'They want a clear sequence, an example, and a way to tell if your students get it. You ask how they score that last one. Both evaluators check the form.' }),
    ] },
];
