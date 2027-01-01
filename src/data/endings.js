// What you end up as. Twelve outcomes, each written in the register of the fired/quit endings:
// the institution is absurd, the person never is, and nobody is called a failure.
export const trackEndings = {
  tenure_track: {
    title: "Assistant Professor",
    text: "The dean sends a welcome letter. The department sends your startup budget. A line marked “one graduate student” costs considerably more than you remember receiving as a graduate student. You ask where the difference goes and get a link to a forty-page PDF.\n\nAt your first recruiting meeting a senior asks, “How many years of funding can you actually guarantee?” You know exactly why they said “actually.” You turn your laptop around and go through the numbers together.",
  },
  teaching_faculty: {
    title: "Teaching Professor",
    text: "Your first course comes with a Canvas site cloned from last fall. Three links are dead and the syllabus tells everyone to drop by a man’s office two states away. The chair calls this a light prep. You spend Labor Day fixing it.\n\nAt office hours a student shows you a solution that looks nothing like the answer key. You try it twice on the whiteboard. It works. You give them full credit, then go back through eighty papers looking for everyone else you owe five points.",
  },
  postdoc: {
    title: "Postdoctoral Researcher",
    text: "Your new PI draws a timeline on the board. The paper goes out here, the grant starts there, and somebody should have preliminary data by March. You add a line where your contract ends. It cuts straight through the experiment.\n\nThree weeks into the postdoc you ask for a morning off to work on faculty applications. Your PI offers to read your research statement. You open the file, change “I will defend in May” to “I defended in May,” and go for a very long walk.",
  },
  national_lab: {
    title: "Staff Scientist",
    text: "Your badge opens the front door. A second badge opens the lab. To get an account on the instrument you need a signature from a man on leave until October. A technician gives you the extension of the person who actually handles it. You write that one down.\n\nThe first time a pump dies at the lab, you ask which grad student usually stays late to fix it. A woman in safety glasses says, “Me. I’m on overtime.” She hands you a form to order a spare while she’s in there.",
  },
  industry_research: {
    title: "Research Scientist",
    text: "There are enough GPUs to run every experiment you cut from your dissertation. A product manager asks which result would make the team delay the release. You circle one row. The cluster finishes the job in the time it used to take to get off the waitlist.\n\nYou write up the result and send it to the team. By Friday it’s in the next build. Six weeks later legal gets back to you about the paper. Could you please remove the sentence explaining what the company does?",
  },
  product_eng: {
    title: "Software Engineer",
    text: "Your first ticket has four steps to reproduce a bug. Step three works fine on your machine. By lunch you’ve tracked down the old version that breaks it. During standup you explain why the bug is interesting. Nobody disputes this. They would also like it fixed.\n\nYour first code review comes back with a dozen comments. You brace for a lost weekend. One comment says “nit,” ten are from a bot, and the last one is a teammate asking if you want to pair on the test after lunch.",
  },
  quant: {
    title: "Quantitative Researcher",
    text: "Your first backtest makes enough money to endow a chair at your old department. A colleague leans over and checks the box marked “Include transaction costs.” There goes the chair. You spend the rest of the week getting back to zero.\n\nOne evening you catch a subtle leak in a dataset the whole team uses. It’s the cleanest result you’ve had in years. You’d love to tell your old lab about it. At dinner you settle for telling them the office has a pretty good dental plan.",
  },
  founder: {
    title: "Cofounder",
    text: "The demo takes eleven minutes. The potential buyer has exactly one question. “Can I export it to Excel?” You try to steer the conversation back to the algorithm. They open a spreadsheet to show you why they need the button.\n\nYou put payroll on the calendar as a recurring event. Your cofounder points out that you can only afford four occurrences. By Friday the export button works. You call the buyer back, skip the slides, and ask who can sign a purchase order.",
  },
  soft_money: {
    title: "Research Scientist, university",
    text: "The university lists you as a research scientist. Two students need help with the code you maintain, a collaborator wants a release by Friday, and the grant paying your salary ends in June. The department website has you under “Permanent Staff.”\n\nOn the renewal form you have to estimate the impact of the software. You start counting citations. Then you search your inbox for “Sorry to bother you, but is the server down?” and add an entire page of labs to the list.",
  },
  abroad: {
    title: "Faculty or researcher, outside the US",
    text: "To set up direct deposit you need a local bank account. To get a local bank account you need a letter from payroll. A colleague walks you over to an office that isn’t listed anywhere on the website. Fifteen minutes later you’re both getting coffee.\n\nThe old lab sends a recurring invite for two in the morning, your time. You nearly accept out of habit. Instead you propose alternating who gets the lousy slot. Your former PI replies, “Oh wow. Is that what time it is there?”",
  },
  policy: {
    title: "Research Fellow",
    text: "Your first policy brief is due Thursday. It has to fit on two pages. You ask what happens on Friday. Someone is voting on the budget. You go back to your draft, cut the literature review, and move the dollar figure up from page nine.\n\nAt the hearing an aide flips straight to a footnote and asks whether the estimate holds for rural counties. It doesn’t. You spend lunch working out a range with her. For once you get to find out what the person asking the question plans to do with the answer.",
  },
  unplaced: {
    title: "Kept on File",
    text: "You finish the PhD with no signed offer. The university gives you thirty days to move your email and about six hours before the alumni office asks for a donation. You forward the job applications to a personal address first.\n\nA friend texts, “Any news?” You type the paragraph about the market you’ve been giving people at parties, then delete it. “Nothing yet. Do you still know someone on that team in Boston?” They send back a name and ask for your résumé.",
  },
};

// The exits: the ways a run stops that are not a job title. Each one gets the same courtesy as the
// track endings — the system is the absurd thing, the person is not, and nobody here is a failure.
// Called through a function so the strings go through t() at the moment they are read, which is how
// they re-translate when the language is switched mid-run.
import { t } from '../i18n/index.js';
// Ordinary departures have a next page, without promising a salary, a cure, or a return.
export const ordinaryExitEpilogues = {
  abd: 'You back up the code, the notes, and all six drafts of the dissertation. For the first time in years you can call the folder “Archive” without adding a reminder to open it again on Monday.',
  master: 'The registrar wants twelve dollars for proof of your master’s degree. You pay it, open your résumé, and give the project you spent two years on a little more room than the degree.',
  industry: 'At lunch someone at the new job asks about grad school. You give the thirty-second version. They nod and ask if anyone’s shown you how to get reimbursed for the move.',
  burnout: 'On Tuesday you still check the time at 2:55. By three you’d usually be in lab meeting, trying to remember what you did all week. Today you put your phone back down.',
  advisor: 'The transfer form asks you to name your next advisor. You skip that box and ask the department two questions. How much funding comes with you? Who gets to keep working on the paper?',
  no_offer: 'You put the statements, the school list, and every version of your CV in a folder marked with the year. A friend asks what you’re doing next. You tell them what you’re doing Saturday.',
  fail: 'You ask the committee for its decision in writing and pick up a copy of your transcript. You want a record of what you finished here, too.',
  startup: 'Your first user asks where to click to undo a mistake. There’s no button for that. You watch them do the whole task over, then move “Undo” to the top of the list.',
};
export const exitEndings = () => ({
  burnout: [t('Burnout Exit'), t('You leave the program to look after your health. The withdrawal form asks when you expect to be back. You leave that box blank.')],
  startup: [t('Startup Escape'), t('You leave the program to try selling the product. Your first sales call is Monday.')],
  advisor: [t('Advisor Breakdown'), t('You and your advisor are done working together. The department wants a transfer form. You want to know who’s paying you next month.')],
  industry: [t('Industry Escape'), t('You accept the job, hand off the lab files, and check which pieces of your own work you’re allowed to take with you.')],
  master: [t('Mastered Out'), t('You leave with a master’s. The registrar updates your degree, and you take “expected” off the education line of your résumé.')],

  inherit: [t('Managing Director'), t('Nine days later you’re back home running the family business. Forty-one people, a warehouse, and a payroll spreadsheet your dad updates by hand. You automate it in a week. He checks the first run with a calculator and finds a mistake.\n\nYou sit down with him and trace it to a rule about overtime nobody thought to write down. You spend the next two years finding those rules. It feels a lot like doing research, except you know all forty-one people who care whether you get the answer right.\n\nYou send your old department money for a scholarship. They offer to put your name on it. You ask them to put “Fifth Year” on it instead. You remember exactly when the guaranteed funding ran out.')],

  hospital: [t("Medical Withdrawal"), t("You choose to leave this programme and make room for care. The office records a withdrawal date. Your completed work does not disappear, even though the student portal puts it behind a different tab.\n\nThere are practical questions about money, housing, and what support continues. Those need answers; they do not need to become a story about your discipline. This run ends here. It does not decide whether you return to study, change direction, or need more time.")],

  posthumous: [t("In Memoriam"), t("The department sends a notice, and the people who knew you receive it in different places. There is work left unfinished. There are also relationships, conversations, and ordinary days that no publication list records.\n\nThe notice has a place for your name and your affiliation. It has much less room for what people remember. The institutional record is not the whole life.")],

  institution: [t("Stepping Away for Care"), t("You choose medical withdrawal rather than returning to the same workload. The support office helps you record the next steps. The department still asks for an expected completion date; for once, you leave that field unanswered.\n\nLeaving the programme does not resolve everything, and returning is not a condition of having recovered. Your care and your future continue beyond what this transcript can record.")],

  perpetual: [t('The Institution'), t('Year seven. Then eight, and the ones after that stop having numbers.\n\nYou know where the master key is kept, which radiator makes the noise, how to get a purchase order through in a day, and the name of every person who has cried in the fourth-floor kitchen since 2029. Three faculty have arrived and two have left. The first-years assume you are staff and you have stopped correcting them because the correction takes longer than the conversation.\n\nThe dissertation is done. It has been done for a while. What is not done is the sentence where you say it is done, because the day after that sentence you are a person with a doctorate and no building, and this building is the only place on earth where the thing you are best at is legible.\n\nEverybody in this hallway thinks you are stuck. What you actually are is at home, in a way that will end anyway when the grant does. It ends in the spring. You are fine. You were always going to be fine — you just wanted to be here when it happened.')],

  spinout: [t('Founder, and the University Owns a Piece'), t('The round closes in September and you are, on paper, the chief executive of a company built on a method you invented in a windowless room in year three.\n\nThe cap table is the honest document. The university has a slice, because you assigned it on day one in a stack of enrolment forms nobody read to you and which you had no ability to negotiate. Your advisor has a slice roughly the size of the one you kept, for a board seat, a name on a website, and — to be completely fair — one introduction that was worth more than any quarter of your own work. Everybody was delighted for you throughout. Nobody was lying.\n\nWhat nobody tells you: the research was the easy part. It was hard, but it was the part you knew how to do. Now it is hiring, and payroll, and a customer who wants a feature that is scientifically uninteresting and commercially decisive, and you say yes, and you are right to say yes, and something in you notices.\n\nFour years on it is a real company with forty people in it, or it is a good story and a soft landing. You cannot know which for a while yet. Either way you have done the thing the whole degree was secretly training you for, which is to hold something that does not exist yet in your head for years without external evidence that it should. Nobody else can do that. It is the only part of this that was ever yours alone, and it is the part no cap table has a line for.')],
  deported: [t('Removed'), t('You get thirty days and you use nine of them. The lab helps you pack. Someone drives you to the airport at four in the morning and neither of you says very much, and the goodbye at the barrier is the worst two minutes of the entire six years and lasts about eleven seconds.\n\nThe work is not confiscated. That is the thing nobody expects: it is on a laptop and in a repository and in your head, and none of those are subject to the order. Your advisor keeps you on the paper. It goes in from an address in another country and it is accepted and your affiliation line reads differently and means the same.\n\nWhat you actually lose is the room — the corridor conversation, the whiteboard, being ten metres from the person who knows the answer. That is not recoverable and there is no version of this where it is. So you rebuild it. It takes four years and it is somewhere else and it is smaller and it is yours, and there is a student in it now who is on a visa, and you are extremely careful with them in ways you never explain.')],
});
