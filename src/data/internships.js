// Internships. Applications open every August; whether you actually go is decided by a
// person who has a reason to want you here. The excuses are drawn from the real calendar.

// Seven summers. The deltas land at the end of it, and one of them takes research away.
export const internTypes = {
  research: { id: 'research', label: 'Research intern · publishing lab', salary: 8500,
    blurb: 'Twelve weeks on a problem close to your dissertation. A staff scientist has already agreed to read a draft. In writing.',
    skills: { research: 6, coding: 1, writing: 3, communication: 2, networking: 2 },
    career: 8, capital: 6, paperChance: .45, sponsors: true, advisorLike: 14, mentorSenior: 78, returnBias: .06 },
  sde: { id: 'sde', label: 'Software engineering intern · big tech', salary: 11000,
    blurb: 'Ship a feature. Get paged about the feature. Get a hoodie in the size they had left.',
    skills: { research: -5, coding: 8, writing: -1, communication: 2, networking: 1 },
    career: 14, capital: 0, paperChance: .02, sponsors: true, advisorLike: -10, mentorSenior: 44, returnBias: .18 },
  mle: { id: 'mle', label: 'Machine learning engineer intern', salary: 10000,
    blurb: 'Read three papers, then explain to a product manager why the fastest model came in third.',
    skills: { research: 1, coding: 5, math: 1, communication: 2, networking: 1 },
    career: 11, capital: 1, paperChance: .18, sponsors: true, advisorLike: -2, mentorSenior: 55, returnBias: .15 },
  natlab: { id: 'natlab', label: 'National lab summer associate', salary: 5200,
    blurb: 'You recognize the project description. It\'s basically chapter three with a federal travel policy.',
    skills: { research: 5, coding: 2, math: 3, writing: 2, networking: 2 },
    career: 3, capital: 7, paperChance: .35, usPersonOnly: true, advisorLike: 10, mentorSenior: 72, returnBias: -.05 },
  startup: { id: 'startup', label: 'Software intern · early-stage startup', salary: 6000,
    blurb: 'There are four engineers. By lunch you\'ll have all four of their jobs.',
    skills: { research: -2, coding: 6, communication: 3, networking: 3 },
    career: 12, capital: 0, paperChance: .08, sponsors: false, advisorLike: -4, mentorSenior: 40, returnBias: .10 },
  quant: { id: 'quant', label: 'Quant research intern · trading firm', salary: 19000,
    blurb: 'Two rounds of timed mental math. Then a summer finding mistakes worth more than your stipend.',
    skills: { research: -8, coding: 4, math: 6, writing: -1 },
    career: 10, capital: 0, paperChance: 0, sponsors: true, advisorLike: -22, mentorSenior: 50, returnBias: .12 },
  teaching: { id: 'teaching', label: 'Teach Intro to Programming this summer', salary: 1800,
    blurb: 'Nine students, your own section, and a window you can open without filing a work order.',
    skills: { research: 1, writing: 2, communication: 5, teaching: 8, networking: 2 },
    career: 2, capital: 3, paperChance: .05, onCampus: true, advisorLike: 8, mentorSenior: 60, returnBias: null },
};

// What your advisor says, and why. Every {token} is filled from the actual run.
export const hijackLines = {
  deadline: [
    '“And {venue}? We submit in July. Are you going to put unpublished results on a company laptop? Want to run that by their legal team?”',
    '“I\'ve had you down for {venue} since March. It\'s due in July. When were you going to tell me you\'re out all July?”',
    '“{venue} closes on the fourteenth. I checked your onboarding schedule. You\'re in ‘Living Our Values’ until five.”',
  ],
  rebuttal: [
    '“Who\'s writing the July rebuttal for {project}? I can\'t even tell which column in your spreadsheet is the one we put in the paper.”',
    '“The reviews for {project} come out during your internship. Are you going to argue with Reviewer 2 from the back of a bus to a team-building ropes course?”',
    '“Sure, the camera-ready for {project} takes four hours. How many hours does your manager give you for another employer\'s deadlines?”',
  ],
  owed: [
    '“I\'ve owed you comments on {project} since April. If I don\'t see you every Tuesday, we\'ll both find out in September that I still owe you comments.”',
    '“Send me {project} before you go. I have six papers in a folder called Almost There. One of the first authors just got tenure.”',
  ],
  venue: [
    '“I put {venue} on the summer calendar. Apparently I should\'ve sent a meeting invite to the first author.”',
    '“{venue} is due this summer. Three months with no teaching, no classes and no committee meetings. You\'d trade that for a daily stand-up?”',
  ],
  milestone: [
    '“Your {milestone} is in August. You\'ll prep after work? Last year\'s intern got through one slide. It was the title slide.”',
  ],
  none: [
    '“Summer\'s when I get my students back from the department. I get three months. Now you want to give those to somebody else?”',
    '“Four students of mine did internships. Two came back and never really picked up their projects again. I didn\'t guess the right two.”',
    '“I\'m worried about momentum.” You ask which deadline is at risk. Your advisor checks the date on a wall calendar from last year.',
    '“Is this about money?” This from the person who signs your timesheet.',
  ],
};

export const stanceLines = {
  bless: [
    '“Go. I did two of those. You know how I got my first job? The second one.”',
    '“Take it. Find out what they\'re stuck on. That\'s about the only thing you can bring back without violating your NDA.”',
    '“Keep a list of the problems everyone mentions and nobody\'s staffed to solve. That\'s your next three papers.”',
    '“Twelve weeks as the least experienced person in the room is worth two of my seminars. Please leave that off the course evaluations.”',
  ],
  trade: [
    '“Get {condition} out the door before you go and your summer is yours.”',
    '“Send me three lines every other Friday. Anything that tells me you remember your university password.”',
    '“Bring me back an idea, a collaborator, a problem they\'ve given up on. Leave their code there. I don\'t have a line item for attorneys.”',
  ],
  forbid: [
    '“No. I pay you for twelve months. Your appointment says you work twelve months.” You\'ve read the letter. It\'s remarkably quiet about that.',
    '“Go ahead. I can\'t promise I\'ll get to your paper this fall. I\'m just telling you what my calendar looks like.” You didn\'t realize calendars could retaliate.',
    '“Go, then. Just remember this conversation when you ask me in October why the paper\'s stuck.”',
  ],
};

// What you can say back. 'go' is always available, always works, and is never free.
export const internMoves = {
  plan: { id: 'plan', label: 'Show how you\'ll cover deadlines',
    hint: 'A clear, convincing plan helps. Writing and communication count.',
    line: 'You send a one-page schedule. Submission dates, who\'s on call, when you\'ll be online, and what you\'ll finish in September. You even remembered the time zones.',
    good: 'Your advisor reads it twice. “Okay. I can see how this could work.”',
    bad: '“I don\'t disagree with anything on here.” Your advisor hands it back. The answer hasn\'t changed.' },
  money: { id: 'money', label: 'Compare the pay with your stipend',
    hint: 'A sympathetic advisor may budge. A bad reaction makes the next meeting harder.',
    line: '“They pay ${salary} a month. My stipend is ${stipend}. You asked what I liked about the position.”',
    good: '“Oh.” Your advisor does the subtraction. “Okay. We should talk about your summer funding, too.”',
    bad: '“We all made that trade.” Your advisor did, in 1998. So did the person who bought your apartment building.' },
  connection: { id: 'connection', label: 'Name-drop your internship mentor',
    hint: 'A senior mentor helps, especially if you\'re good at making introductions.',
    line: '“I\'d be working with {mentor}. You assigned us their group\'s paper my first semester.”',
    good: '“Wait. You\'d be working with them?” Your advisor sits up. You\'ve just become a potential introduction.',
    bad: '“Never heard of them.” Your advisor spells the name correctly on the first try.' },
  ask_labmate: { id: 'ask_labmate', label: 'Ask a labmate who did an internship',
    hint: 'Find out how much research time they actually lost.',
    line: 'You find {labmate}, who interned two summers ago. “How far behind did you get? And was our advisor still mad in September?”' },
  go: { id: 'go', label: 'Accept the internship anyway',
    hint: 'You get the job. Pushing past a hard no can cost you a good letter.',
    line: '“I\'ve decided to take the internship.” You delete the next three sentences. Any of them could turn into another meeting.' },
  decline: { id: 'decline', label: 'Decline the offer and stay in the lab',
    hint: 'Your advisor will be relieved. There goes the summer paycheck.',
    line: 'Four sentences to turn it down. You wrote two paragraphs about why, then realized who you were trying to convince.' },
};

export const labmateVerdicts = {
  fair: [
    '“I hate that they were right. I spent all fall figuring out what I\'d been doing in May. Still glad I went.”',
    '“Mine gave me the same speech. I did miss a submission cycle. I\'d take the job again.”',
  ],
  unfair: [
    '“Word for word what I got. I went. We submitted in November, exactly when we were going to anyway.”',
    '“They were mad for a month. I was gone for three. Came back with a job offer. Pretty good summer.”',
  ],
};

// Coming home. What they say depends on how you left and what you brought back.
export const returnLines = {
  blessedPaper: 'You hand over the workshop paper. “This is good.” Your advisor reads the abstract again. “This is good.” That\'s as close as you\'ll get to “I was wrong.”',
  blessedNothing: '“Good summer?” “Yeah.” “Good.” For a week you keep checking your inbox for the rest of that conversation.',
  hijackedPaper: 'Your advisor reads the workshop paper for eleven silent minutes. “Well. That was a good use of the summer.” You\'re going to live off that for a year.',
  hijackedNothing: '“Good summer?” “Yeah.” “Good. So we\'re still on page five.” You open the draft. Last modified in May.',
  forbidden: 'Three weeks back and your advisor still hasn\'t asked. Today you pass in the hallway. “Learn anything?” “Yeah.” “Good.” You\'re on speaking terms again.',
  rough: 'Everybody was lovely. Nobody mentioned a return offer. At six on your last Friday, your badge stopped working while you were still inside.',
};

export const CPT_NOTE = 'CPT paperwork goes through your university. Allow three weeks and one signature from someone out until the 14th. In this game, each month of CPT comes out of a twelve-month work allowance. Check your school\'s international office for the actual rules.';

// Who is hiring. Fictional, like everything else with a payroll in this game.
export const internEmployers = {
  research: ['Hexadecimal Labs Research', 'Cloudvale Research', 'The Bramble Institute', 'Lexicon.ai Research'],
  sde: ['Cloudvale', 'Overfit Technologies', 'Latency Zero', 'Nimbus Robotics'],
  mle: ['Lexicon.ai', 'Gradient Descent LLC', 'Stochastic Parrot Inc.', 'Cloudvale Applied'],
  natlab: ['Pinebrook National Laboratory', 'Coldwater National Laboratory', 'The Feldspar Institute for Applied Science'],
  startup: ['Fathom (Series A)', 'Tesselate', 'Nine Kettles', 'Corvid Compute'],
  quant: ['Bitter Lesson Capital', 'Meridian Quantitative', 'Halberd Trading', 'Second Moment Partners'],
  teaching: [],
};
