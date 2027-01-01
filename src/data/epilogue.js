import { careerBeats } from './career-epilogue.js';
// Commencement, the market, and the twenty years after. Employers are invented; salaries are
// fabricated but sit in the right neighbourhood of the real ones, which is its own joke.

// Lines that go on the CV during the commencement animation, in order.
export const cvSections = [
  { id: 'education', label: 'Education', weight: 6 },
  { id: 'publications', label: 'Publications', weight: 34 },
  { id: 'citations', label: 'Citations', weight: 16 },
  { id: 'talks', label: 'Talks and service', weight: 12 },
  { id: 'teaching', label: 'Teaching', weight: 10 },
  { id: 'awards', label: 'Awards', weight: 8 },
  { id: 'funding', label: 'Funding', weight: 12 },
  { id: 'people', label: 'References', weight: 12 },
];

// The years after. `when` is years post-graduation; conditions filter by what happened.
export const epilogueBeats = [
  ...careerBeats,
  { id: 'family_celebration', when: 1, needs: 'familyCelebration', from: 'system',
    subject: 'Still want that graduation photo?',
    text: 'Your degree is official. Your family wants to celebrate back home. Your uncle can still get the room and says he has “a very good camera now.” It\'s his phone.',
    choices: [
      { id: 'go', label: 'Go home for the graduation photo', line: 'Your uncle hands someone his phone and adjusts your hood. Six tries to get the whole family’s eyes open. Zero requests to upload a PDF.', effects: { hope: 12 } },
      { id: 'later', label: 'Celebrate by phone and visit later', line: 'Your family puts you on speakerphone. Halfway through the toasts you hear your uncle say, “I think you muted the doctor.”', effects: { hope: 4 } },
    ] },
  {
  "id": "hooding",
  "when": 1,
  "weight": 9,
  "needs": "deferredCeremony",
  "from": "advisor",
  "subject": "Are you coming back in May?",
  "text": "We need a head count for the May hooding ceremony by Friday. You're already a doctor, so this one's optional. Travel and time off are up to you.",
  "choices": [
    {
      "id": "come",
      "label": "Come back for hooding",
      "line": "You rent a gown and fall in line behind someone you remember as “the Bayesian networks guy.” Your hood goes on backward. Of course that's the photo your family keeps.",
      "effects": {
        "hope": 10,
        "trust": 4
      }
    },
    {
      "id": "skip",
      "label": "Skip hooding and have the hood mailed",
      "line": "Your advisor asks for your new address. A week later, six years of graduate education arrive in a box marked FRAGILE.",
      "effects": {
        "hope": 10,
        "capital": 4
      }
    },
    {
      "id": "later",
      "label": "Ask when you can walk next",
      "line": "The office sends the next registration date. You put it on your calendar and leave the reminder off.",
      "effects": {
        "hope": 10,
        "trust": 4
      }
    }
  ]
},
  { id: 'orphan_paper', when: 2, weight: 3, needs: 'abandoned',
    from: 'advisor', subject: 'Remember that project you shelved?',
    text: '{labmate} ran the experiment you never got around to. The paper\'s in at {venue}. You\'re second author. Could you check the proofs by next week?\n\nCome if you can. In a thrilling development for both of us, I no longer have to approve your airfare.',
    choices: [
      { id: 'go', label: 'Pay your own way to the conference', line: 'You book the flight without a purchase order. After twenty minutes at the poster you find your advisor in their natural habitat, next to the coffee urn.', effects: { hope: 10, citations: 6 } },
      { id: 'cant', label: 'Email your congratulations', line: 'You write a long note about the experiment and why it mattered to you. Your advisor forwards it to the student, who keeps it.', effects: { hope: 5, citations: 3 } },
    ] },
  { id: 'citation_years_later', when: 3, weight: 3,
    from: 'system', subject: 'Your work was cited',
    text: 'A lab you\'ve never heard of cites the paper you wrote at three in the morning and spent the next year apologizing for. They call it “the standard treatment.”',
    choices: [{ id: 'ok', label: 'Read the paper that cited yours', line: 'Their method beats yours. On page three they explain why yours made it possible.', effects: { hope: 12, citations: 12 } }] },
  {
  "id": "coffee",
  "when": 2,
  "weight": 4,
  "from": "advisor",
  "subject": "Back on campus?",
  "text": "Are you around campus this month? Our good coffee machine's still broken. The new place across from the library charges six dollars for a pretty decent four-dollar coffee.",
  "choices": [
    {
      "id": "yes",
      "label": "Meet your old advisor for coffee",
      "line": "You talk about the lab, then about your lives. At the end you both stand up and walk out. Nobody assigns you anything.",
      "effects": {
        "hope": 6,
        "trust": 4
      }
    },
    {
      "id": "busy",
      "label": "Catch up by email",
      "line": "You send a quick update and ask how the lab's doing. Coffee can wait until you're in town.",
      "effects": {
        "hope": 6,
        "capital": 4
      }
    }
  ]
},
  { id: 'review_request', when: 1, weight: 4,
    from: 'venue', subject: 'Invitation to review',
    text: '{venue} would like your expert opinion. Apparently you\'ve made it. The certificate comes as four anonymous PDFs, all due Friday.',
    choices: [
      { id: 'careful', label: 'Spend four hours on detailed feedback', line: 'You cite page numbers, explain the low score, and spell out what would change your mind. Somewhere a second-year gets to eat dinner.', effects: { hope: 10, capital: 6 } },
      { id: 'fast', label: 'Knock out a review in 40 minutes', line: 'At 11:40 p.m. you click Submit. On the other side of the deadline, somebody gets “would benefit from additional experiments.”', effects: { capital: 3 } },
    ] },
  { id: 'advisor_life', when: 4, weight: 3,
    from: 'advisor', subject: 'News',
    text: '{advisorNews}',
    choices: [{ id: 'reply', label: 'Send your old advisor a long reply', line: 'You write three paragraphs. No status update, no attachment, no apology for the late reply. It turns out you like writing to them.', effects: { hope: 10, trust: 8 } }] },
  {
  "id": "student_email",
  "when": 5,
  "weight": 5,
  "from": "stranger",
  "subject": "Was the PhD worth it?",
  "text": "Hi, I found your page through one of your papers. I'm applying this year. Every professor I've asked says it's worth it. Could you tell me what it was like for you?",
  "choices": [
    {
      "id": "honest",
      "label": "“Yes, I'd do it again.”",
      "line": "You name the work you'd do again and the terms you'd negotiate first. You tell them to ask a current student what the lab pays in July.",
      "effects": {
        "hope": 12
      },
      "final": true
    },
    {
      "id": "different",
      "label": "“I wouldn't do it twice.”",
      "line": "You tell them what you loved and what it cost. Their next question is a good one. “What should I ask before I accept?”",
      "effects": {
        "hope": 12
      },
      "final": true
    },
    {
      "id": "short",
      "label": "Walk them through a typical week",
      "line": "You write out your schedule, your funding, and the questions you wish you'd asked. You leave in the part about grading on Sunday.",
      "effects": {
        "hope": 12
      },
      "final": true
    }
  ]
},
  {
  "id": "labmate_news",
  "when": 3,
  "weight": 3,
  "from": "labmate",
  "subject": "I found our old messages",
  "text": "It's {labmate}. I was wiping my old laptop and found our chat. We both sounded so confident at group meeting. In here we had twelve consecutive messages about a paper jam.",
  "choices": [
    {
      "id": "reply",
      "label": "Ask what your labmate's up to now",
      "line": "They send a photo from their new place. You zoom in to see what's on the fridge.",
      "effects": {
        "hope": 10
      }
    }
  ]
},
  { id: 'patent_granted', when: 3, weight: 4, needs: 'patentPending',
    from: 'system', subject: 'US 12,4XX,XXX B2 — Notice of Allowance',
    text: 'Patent office update, forwarded twice. Claims 1, 4 and 11 survived. You defended all three from a grocery store parking lot. The office lists your advisor first, then you.\n\nAn eleven-year-old policy calls the 70/30 split “equitable.” A company wants to talk about a $41,000 license. If they sign, $12,300 of that is yours.',
    choices: [
      { id: 'frame', label: 'Frame the patent notice', line: 'You hang it in the hallway. The university spent $38,000 on attorneys. You spent the four best weekends of year four on the phone with them. Only one of those expenses has a line in the budget.', effects: { hope: 8, capital: 6 } },
      { id: 'ask', label: 'Ask who decided on 70/30', line: 'The licensing office replies in eleven minutes, quoting the policy number twice. Nine years later a postdoc asks you the same question. You know the policy number by heart.', effects: { hope: 4, capital: 8 } },
      { id: 'nothing', label: 'File the patent with your diploma', line: 'By spring the company has stopped returning calls. No check. You look up the patent once in a while. Still there, still granted, still your name on it.', effects: { hope: 6 } },
    ] },
  {
  "id": "the_book",
  "when": 2,
  "weight": 2,
  "from": "self",
  "subject": "Your first student",
  "text": "A first-year comes in with an idea and spends the first two minutes telling you why it's probably terrible. You know this opening.",
  "choices": [
    {
      "id": "listen",
      "label": "Ask what result would change their mind",
      "line": "You write the claim on the board. “What could we find that would make you think you were wrong?” They take the marker.",
      "effects": {
        "hope": 5,
        "capital": 3
      }
    },
    {
      "id": "scope",
      "label": "Pick one experiment for next week",
      "line": "One week, one experiment, a list of things that can wait. The student takes a photo of the board. You email the list too. You remember how much you wanted things in writing.",
      "effects": {
        "hope": 3,
        "capital": 5
      }
    }
  ],
  "tracks": [
    "tenure_track"
  ]
},
];

export const advisorNews = [
  'I got tenure. Eleven years and two appeals. The dean misspelled my name in the announcement.',
  'I\'m on sabbatical somewhere I don\'t speak the language. I\'ve finished four books. Fiction. All four of them.',
  'We had a baby. Turns out I\'ve been capable of leaving the building at five this whole time.',
  'They made me department chair. If anyone ever asks you to “give back to the department,” ask how many hours a week first.',
  'I\'m retiring next year. Forty-one students. I remember every project and most of the arguments.',
  'The lab moved. Your old office is a server closet now. At least they finally fixed the AC.',
];
