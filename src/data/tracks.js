// The twelve things a CS PhD turns into, each named after the piece of paperwork that governs it.
// `difficulty` is the probability of being selected, nothing else. `permanence` is whether there is
// a clock: 0 = it restarts in about two years, 1 = there is one and it can end, 2 = there is none.
// `ceiling` is what the job still lets you become — leaving research is not a lower ceiling.
export const tracks = [
  {
    id: 'tenure_track', name: 'Tenure-track professor',
    subtitle: '“I just started my own lab.”',
    pitch: 'Apply to forty departments. Fly out to four. Land one job with a six-year probation period.',
    truth: 'You pick the questions and find the money to pay your students. In year six the department asks six people outside the university whether to keep you. You’ll spend a lot of time being nice to people at poster sessions.',
    difficulty: 5, permanence: 1, ceiling: 5,
    drivers: ["publications", "people", "citations", "talks", "awards"],
  },
  {
    id: 'teaching_faculty', name: 'Teaching professor or lecturer',
    subtitle: '“I actually love the teaching part.”',
    pitch: 'Give a sample lecture to a room full of professors pretending to be freshmen. Get a contract through August.',
    truth: 'Four courses, three different preps, three hundred students. In October they all want to see you at office hours. In March you find out whether the department wants to see you in September.',
    difficulty: 3, permanence: 1, ceiling: 3,
    drivers: ["teaching", "people", "talks", "publications"],
  },
  {
    id: 'postdoc', name: 'Postdoctoral appointment',
    subtitle: '“It’s a two-year thing.”',
    pitch: 'Spend two years doing research on someone else’s grant. One renewal if the money comes through.',
    truth: 'A good postdoc buys you time to write. A bad one changes the job title on your pay stub and leaves everything else exactly as it was. Either way your new PI wants your paper out by spring. Their renewal is due the week you go back on the market.',
    difficulty: 3, permanence: 0, ceiling: 4,
    drivers: ["people", "publications", "citations", "talks"],
  },
  {
    id: 'national_lab', name: 'National lab scientist',
    subtitle: '“I can’t really talk about it.”',
    pitch: 'Get the offer in March. Spend the summer on a background check. Pick up your badge in November.',
    truth: 'Work with equipment your old department could only afford to visit. Many projects here are funded for decades. Check the posting before you apply. The weapons jobs and federal fellowships on this board require US citizenship. Some open labs can hire internationally if you can wait out the paperwork.',
    difficulty: 4, permanence: 2, ceiling: 3,
    drivers: ["publications", "awards", "people", "education"],
  },
  {
    id: 'industry_research', name: 'Industry research scientist',
    subtitle: '“I still publish.”',
    pitch: 'Get the GPUs you spent three years begging for. The product team gets to pick the question.',
    truth: 'Your new teammate wrote half the papers in Chapter 2. There’s money for experiments, conferences, even interns. Ask who signs off on publication before you start. One product launch or reorg can turn your next paper into a very nice internal memo.',
    difficulty: 4, permanence: 1, ceiling: 4,
    drivers: ["publications", "citations", "people", "awards"],
  },
  {
    id: 'product_eng', name: 'Software engineering job',
    subtitle: '“You’ve used the thing I work on.”',
    pitch: 'Ship software to a million people. HR counts your entire PhD as two years of experience.',
    truth: 'You start a level above a new grad. The interview prep takes a while, especially if you last saw a balanced tree on your qualifying exam. The part you already know how to do is tracking down a bug that appears once every three weeks.',
    difficulty: 2, permanence: 1, ceiling: 4,
    drivers: ["education", "people", "publications"],
  },
  {
    id: 'quant', name: 'Quant researcher',
    subtitle: '“It’s basically the same math.”',
    pitch: 'Get through five interviews. Four test your math. One tests how you react when someone points out a mistake.',
    truth: 'You can check an idea against the market by Friday. If it works you’ll get a bonus and a very specific list of people you can’t discuss it with. Read the noncompete. It may have a longer shelf life than the idea.',
    difficulty: 4, permanence: 1, ceiling: 3,
    drivers: ["education", "awards", "publications"],
  },
  {
    id: 'founder', name: 'Startup cofounder',
    subtitle: '“It’s early, but it’s going well.”',
    pitch: 'Build a demo and find a paying customer. Your first shares vest after a year, if the company lasts that long.',
    truth: 'Monday is hiring. Tuesday is payroll. Wednesday the landlord wants a personal guarantee. By Thursday you’ve got a whole afternoon to do the research that made you start the company. You own part of the business, though it may be years before you can sell a single share.',
    difficulty: 1, permanence: 0, ceiling: 5,
    drivers: ["talks", "people", "awards", "publications"],
  },
  {
    id: 'soft_money', name: 'University research staff',
    subtitle: '“I run the lab, technically.”',
    pitch: 'Keep doing research or building software at a university. The grant pays your salary until it runs out.',
    truth: 'The lab has had three PIs in twelve years and still runs your code. You get to spend most of the week on the science. Every spring the department asks you to document why it would be inconvenient to lose you in June.',
    difficulty: 2, permanence: 0, ceiling: 3,
    drivers: ["people", "publications", "awards", "citations"],
  },
  {
    id: 'abroad', name: 'Faculty or research job abroad',
    subtitle: '“The flight’s only nine hours.”',
    pitch: 'Trade some salary for a longer contract. Check what the move means for your family and your visa.',
    truth: 'Some of these jobs are permanent years before your US classmates come up for tenure. The deciding factor might be your partner’s license, a parent who needs help, or the cost of a trip home. The old lab will continue to schedule meetings on Eastern time as a matter of principle.',
    difficulty: 3, permanence: 2, ceiling: 4,
    drivers: ["publications", "citations", "people", "talks"],
  },
  {
    id: 'policy', name: 'Science policy fellow',
    subtitle: '“I’m on the other side of the panel now.”',
    pitch: 'Spend a year at an agency or foundation. Write the two pages a staffer reads the night before a vote.',
    truth: 'You read four hundred proposals, help decide what gets funded, and get cited by absolutely nobody. The federal fellowships here require US citizenship. Foundations, think tanks, and standards groups have their own rules.',
    difficulty: 4, permanence: 0, ceiling: 4,
    drivers: ["talks", "teaching", "people", "publications", "awards"],
  },
  {
    id: 'unplaced', name: 'Graduate without an offer',
    subtitle: '“I’m still interviewing.”',
    pitch: 'Finish the degree now and keep looking after graduation.',
    truth: 'A search can close in April and make an offer in July. Rent still comes due on the first. Check how long your insurance, email, and work authorization last. Ask a recent grad how long they actually waited. That part rarely makes the department newsletter.',
    difficulty: 1, permanence: 0, ceiling: 5,
    drivers: [],
  },
];
export const trackById = Object.fromEntries(tracks.map(t => [t.id, t]));
// Academic tracks share a file; the penalty for crossing between them is asymmetric on purpose.
export const ACADEMIC = ['tenure_track', 'teaching_faculty', 'postdoc', 'soft_money', 'abroad'];
