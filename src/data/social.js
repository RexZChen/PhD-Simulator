// Things the player can say in the lab and cohort channels. Small effects, real cooldowns —
// the point is that the channels are somewhere you act, not a wall you read.
// `draft` is typed into the composer before the message is posted.

export const channelActions = {
  general: [
    {
      id: 'offer_help', label: 'Offer to check a draft before deadline', cooldown: 6,
      draft: 'anyone submitting this week? i can check a figure or a proof tonight. yes this is a real offer',
      cost: { energy: 4 }, effects: { labBond: 8, hope: 3 }, personality: 'peoplePleaser',
      reply: () => 'Two people react. One of them takes you up on it at 11 p.m.',
    },
    {
      id: 'cluster', label: 'Complain about the cluster', cooldown: 4,
      draft: 'whoever is running the job called final_final_v2 on all eight GPUs: i respect the ambition and i will find you.',
      cost: {}, effects: { stress: -5, labBond: 4 },
      reply: () => 'Four reactions in ninety seconds. Nobody admits to the job. The job keeps running.',
    },
    {
      id: 'coffee', label: 'Invite the lab out for coffee', cooldown: 5,
      draft: 'coffee run in ten. accepting orders until i get to the elevator',
      cost: { energy: 2 }, effects: { labBond: 6, stress: -4, money: -12 },
      reply: () => 'Three people come along. Four minutes in, someone changes the subject to rent. Somehow that\'s a break.',
    },
    {
      id: 'ask_lab', label: 'Ask how to answer a reviewer', cooldown: 6,
      draft: 'reviewer wants a baseline with no public code. anyone ever get out of this without writing a second paper?',
      cost: { energy: 2 }, effects: { labBond: 5, evidence: 4, writingQuality: 2 },
      reply: () => 'The senior student answers with three sentences that would have saved you a week.',
    },
  ],
  cohort: [
    {
      id: 'study', label: 'Organize a study group', cooldown: 6, conditions: { season: 'teaching' },
      draft: 'pset tonight? 9 in the seminar room. i have leftover colloquium chips',
      cost: { energy: 4 }, effects: { peerBond: 8, coursework: 6 }, personality: 'networker',
      reply: () => 'Five people say yes. Three show up. Problem four is still unsolved at midnight, but collectively.',
    },
    {
      id: 'commiserate', label: 'Vent about the qualifier', cooldown: 5,
      draft: 'does anyone have a rubric for the prelim or do we find out which personality traits they were grading afterward',
      cost: {}, effects: { stress: -6, peerBond: 6, hope: 2 },
      reply: () => 'Eleven replies, zero rubrics. At least it isn\'t just you.',
    },
    {
      id: 'market', label: 'Ask who\'s applying for jobs', cooldown: 8, conditions: { minMonth: 44 },
      draft: 'anyone else on the market this year? want to compare notes on which places have ever replied to an email?',
      cost: { energy: 2 }, effects: { peerBond: 6, career: 6, academicCapital: 2 },
      reply: () => 'A private thread forms within the hour. It is more useful than any careers seminar.',
    },
    {
      id: 'rent', label: 'Compare rent with your cohort', cooldown: 10,
      draft: 'what’s everybody paying in rent? trying to figure out if my landlord’s a crook or just using the city average',
      cost: {}, effects: { peerBond: 4, hope: -2 },
      reply: () => 'The range is wider than you expected. You are, it turns out, in the middle. This is somehow worse.',
    },
  ],
};

// Stage-specific conversations keep the same action identity and cooldown.
export const socialStories = {
  "commiserate": {
    "prelim": {
      "exchanges": [
        [
          "does anyone have a rubric for the prelim or do we find out which personality traits they were grading afterward",
          "Eleven replies, zero rubrics. At least it isn't just you."
        ],
        [
          "the prelim reading list grew by three papers since i hit print. can someone unplug it",
          "A classmate shares their notes. Seven entries just say “ask someone else.” The rest might save your weekend."
        ],
        [
          "practiced saying “i don’t know” without giving a five-minute talk on why i should. personal best is two minutes",
          "You practice with a classmate in an empty seminar room. By round three you can say it and stop."
        ]
      ]
    },
    "proposal": {
      "label": "Compare proposal doubts",
      "exchanges": [
        [
          "prelim done. next they want me to propose a thing nobody's done yet. feels like an escalation",
          "“Pitch one question. You don't have to fix the field.” You erase two arrows from the diagram."
        ],
        [
          "my proposal currently promises three dissertations and a minor improvement to civilization. working on scope",
          "A classmate shares the slide their committee crossed out. One big X, corner to corner. You feel better about the arrows."
        ],
        [
          "does “future work” become “proposed work” if i move it six slides earlier",
          "“Sure. What experiment would prove you wrong?” You open a blank slide."
        ]
      ]
    },
    "thesis": {
      "label": "Ask for dissertation writing tips",
      "exchanges": [
        [
          "committee approved the plan. the plan is now a folder called thesis. does anyone know how to make myself open it",
          "“Start with methods. You're allowed to figure out what your dissertation's about later.”"
        ],
        [
          "wrote the same paragraph three times today. do the discarded versions count toward the degree",
          "“No, but lunch counts as lunch.” A classmate saves you a seat. You take it."
        ],
        [
          "i have five chapters and the phrase “more generally” is all that’s holding them together",
          "Two classmates confess to the same thing with “in this context.” You trade outlines."
        ]
      ]
    },
    "deposit": {
      "label": "Ask about paperwork after the defense",
      "exchanges": [
        [
          "passed my defense. currently failing the margin check",
          "Someone posts the formatting checklist they found one rejection too late. You pin it."
        ],
        [
          "my committee calls me doctor. the submission portal calls me missing required field",
          "“Copy the title off your signed form. Even the punctuation.” You get your afternoon back."
        ],
        [
          "anyone else spending the week after defending renaming files and returning keys",
          "A grad replies from three time zones away. “Download the receipt. Trust me.”"
        ]
      ]
    }
  },
  "study": {
    "proposal": {
      "label": "Trade proposal outlines",
      "hint": "Practice the research question together · +6 Readiness",
      "conditions": {},
      "effects": {
        "peerBond": 8,
        "readiness": 6
      },
      "exchanges": [
        [
          "proposal swap? one page each. please circle the first sentence you do not believe",
          "You each cut one claim. Turns out “to our knowledge” can only do so much."
        ]
      ]
    },
    "thesis": {
      "label": "Run a mock defense with the cohort",
      "hint": "Explain the contribution aloud · +6 Readiness",
      "conditions": {},
      "effects": {
        "peerBond": 8,
        "readiness": 6
      },
      "exchanges": [
        [
          "mock defense? ten minutes each. please ask me whatever seems way too obvious to ask",
          "They ask why your comparison is fair. Your first answer is awful. That's what practice is for."
        ]
      ]
    }
  },
  "cluster": {
    "any": {
      "exchanges": [
        [
          "whoever is running the job called final_final_v2 on all eight GPUs: i respect the ambition and i will find you.",
          "Four reactions in ninety seconds. Nobody admits to the job. The job keeps running."
        ],
        [
          "at this rate i’ll get the reviews back before i get a GPU",
          "Someone has a smaller GPU free overnight. You lower the batch size and quietly delete the word “essential.”"
        ],
        [
          "cluster status page says operational. would love to have that kind of confidence",
          "The admin reacts with a tired face. You say thanks. The page still says operational."
        ]
      ]
    }
  },
  "coffee": {
    "any": {
      "exchanges": [
        [
          "coffee run in ten. accepting orders until i get to the elevator",
          "Three people come along. Four minutes in, someone changes the subject to rent. Somehow that's a break."
        ],
        [
          "leaving the building for caffeine. if you’ve been staring at the same line since lunch this is your sign",
          "Your officemate has a dog. You've shared a desk for eight months and this is the first photo you've seen. You ask for six more."
        ],
        [
          "coffee? tea? ten minutes near a window? no slides required",
          "You spend ten minutes outside and solve absolutely nothing. Everyone votes to do it again."
        ]
      ]
    }
  }
};

const hints = {
  "offer_help": "Help the lab · stronger bonds, a little hope",
  "cluster": "Vent together · less stress, stronger lab bonds",
  "coffee": "$12 · less stress, stronger lab bonds",
  "ask_lab": "After a rejection · +4 Evidence, +2 Writing quality",
  "study": "Work through the problem set · +6 Coursework",
  "commiserate": "Less stress · stronger cohort bonds",
  "market": "Compare leads · +6 Career, +2 Academic capital",
  "rent": "Compare rent · feel less alone, possibly worse off"
};
for (const actions of Object.values(channelActions)) for (const action of actions) action.hint = hints[action.id];
