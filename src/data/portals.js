// Three job boards, because the field cannot agree on one. Each is a different website with a
// different idea of what a person is, and you will end up with an account on all of them.

export const portals = {
  linkedout: {
    id: 'linkedout', name: 'LinkedOut', tagline: 'Find a job. Congratulate your old roommate on theirs.',
    tracks: ['product_eng', 'industry_research', 'quant', 'founder'],
    opens: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],   // industry hires all year and means it about half the time
    minMonth: 30, needsLetters: false,
    chrome: 'Your entire graduating class is humbled and excited. Two of them just bought houses.',
    empty: 'No new matches. Someone you met at orientation has posted a twelve-slide guide to handling rejection.',
    applyNote: 'Upload your résumé, then enter the same information into nine boxes. Estimated time saved by autofill: negative six minutes.',
  },
  crab: {
    id: 'crab', name: 'CRAB — Computing Research Announcement Board', tagline: 'Every faculty opening in CS. Some of these links still turn purple.',
    tracks: ['tenure_track', 'teaching_faculty', 'abroad'],
    opens: [9, 10, 11, 12],                            // the faculty season, and it is short
    minMonth: 44, needsLetters: true,
    chrome: 'Sorted by date. Last redesigned when our newest assistant professor was in preschool.',
    empty: 'Check back in September. By October you\'ll be wishing you started in August.',
    applyNote: 'Cover letter, research plan, teaching statement, diversity statement, four letters. The next department would like those as separate PDFs.',
  },
  pipeline: {
    id: 'pipeline', name: 'The Pipeline', tagline: 'Apply for a postdoc. Have your high school graduation date handy.',
    tracks: ['postdoc', 'soft_money', 'national_lab', 'policy'],
    opens: [1, 2, 3, 4, 9, 10, 11, 12],
    minMonth: 40, needsLetters: true,
    chrome: 'If you have an account at another university, you\'ll recognize the software. It won\'t recognize you.',
    empty: 'Nothing posted. Postdocs open when a PI gets funded. Refresh after the next panel meeting.',
    applyNote: 'Create an account. Confirm the account. The account already exists. Reset the password.',
  },
};

export const portalFor = track => Object.values(portals).find(p => p.tracks.includes(track)) || null;

// How much you put into one application, and what it costs.
export const efforts = {
  easy: { id: 'easy', label: 'Send a quick application', energy: 1, delta: -.05, hint: 'Spend the least energy. Your résumé goes straight into the big pile.' },
  standard: { id: 'standard', label: 'Send the standard package', energy: 4, delta: 0, hint: 'Your usual materials, with the right department in the first paragraph.' },
  tailored: { id: 'tailored', label: 'Tailor this application', energy: 9, delta: .05, hint: 'Read up on the team and explain why you\'d fit. Costs more energy and helps at screening.' },
};

// The work-authorisation question. It is two checkboxes and it decides more than the CV does.
export const AUTH_QUESTION = 'Are you legally authorized to work in the United States?';
export const SPONSOR_QUESTION = 'Will you now or in the future require sponsorship for employment visa status?';
export const SPONSOR_NOTE = 'There is no third box for “Your university sponsored my advisor, my committee, and the person who wrote this form.”';

// What comes back, and how fast. The fastest rejection you will ever receive is the honest one.
export const rejections = {
  sponsorship: [
    'Dear Applicant, we\'re unable to sponsor a visa for this position. Thank you for your interest. The email arrives 41 minutes after you applied. According to the portal, nobody has opened your CV.',
    'We can\'t move forward because of the work authorization requirements for this role. Please do not reply to this message.',
  ],
  form: [
    'Thank you for your interest in this position. We received a large number of qualified applicants and have decided to move forward with other candidates.',
    'We\'ve filled this position. You\'ll still see the listing for six weeks, including in tomorrow\'s personalized job alert.',
  ],
  screen: [
    'Thank you for taking the time to speak with us. We have decided to move forward with candidates whose experience more closely matches the role.',
    'Your application did not advance past the committee\'s first review. We received over 300 applications for one position. Your advisor calls this “useful data.”',
  ],
  onsite: [
    'Thanks for visiting. We\'ve offered the position to another candidate. Several people here asked me to say they\'d love to see you again. They meant it. You wish they hadn\'t.',
    'We offered the job to someone else. I know every chair says it was close. We spent two hours on the last vote. I thought you should know.',
  ],
  internal: [
    'The search has closed without a hire. The entire shortlist knew about the internal candidate by week two. You still had to submit original receipts for parking.',
  ],
  cancelled: [
    '“Due to changes in departmental funding, this position has been canceled. Please consider applying again next year.” The department just lost the line.',
  ],
  ghost: null,   // there is no mail. That is the entire mechanic.
};

// Interview stages, in the voice of the people running them.
export const stageLines = {
  screen: [
    'Thirty minutes on Zoom. One interviewer has your methods section annotated. The other is trying to open your CV.',
    'They scheduled the phone screen for 8 a.m. Eastern. Your alarm is set for 4:45 Pacific.',
  ],
  onsite: [
    'Two days on campus. One job talk, eleven half-hour meetings, a dinner where ordering wine feels like a test, and a chalk talk with a two-minute head start before the interruptions.',
    'Nine meetings in eleven hours. By the ninth “Can you give me a quick overview?” you have it down to the length of the elevator ride.',
  ],
  offer: [
    'They need an answer faster than they answered your last email.',
  ],
};

// When the advisor finds out you have been applying without telling them.
export const tells = {
  recruiter: 'A recruiter cc’d your advisor on a scheduling email “to make it easier for everyone.”',
  seminar: 'A professor at another school tells your advisor how much they enjoyed your job talk. Your advisor didn\'t know you gave one.',
  labmate: 'A labmate sees the Jobs tab on your laptop. By group meeting, your advisor knows.',
  referee: 'A search chair asks your advisor for a reference. That\'s how your advisor finds out you\'ve been applying.',
  calendar: 'You missed three Thursday meetings in one month. Apparently “a thing came up” has a sample size limit.',
  slip: 'You tell your advisor “when I move.” Too late to change it back to “if.”',
};

export const reactions = {
  ally: '“Why didn\'t you tell me? I\'d have made some calls.” Your advisor makes them anyway. By Friday two departments you never applied to are asking for your CV.',
  professional: '“Email me your list so I know who I\'m writing to.” A little chilly. Next month you\'re back to arguing about figure captions.',
  chill: '“I see.” For the next four weeks, every email ends with your advisor\'s full name, title, and departmental mailing address.',
  punitive: '“I had to find out from somebody else?” Weekly meetings turn into every other week. Your draft sits for nineteen days. Somewhere in those nineteen days, your advisor writes your letter.',
};

export const DISCLOSE_LINE = 'You tell your advisor you\'re applying for jobs. Ten awkward minutes now, and no more pretending you have a dentist appointment in Chicago.';
