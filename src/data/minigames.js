// Scenes that hand control to a real-time minigame, and the pressure beats around meetings.

export const lectureLines = {
  intro: 'Two hours of required coursework. Your paper is due in nine days. Write while the professor faces the board. Look up before they turn around.',
  great: 'You finish most of a section. Somewhere in there, convexity finally clicks.',
  good: 'One new paragraph. One new theorem. You can explain the paragraph.',
  poor: 'Your paper still says “Insert figure here.” So do your lecture notes.',
  caught: 'The third time you get called on, the professor waits for you to close the laptop. So does your entire cohort. Enjoy this memory at 3 a.m. for the rest of your life.',
};

// When the advisor does not accept your first answer.
export const pushbacks = [
  { id: 'timeline', text: '“What day can you send it?” Your PI opens the calendar.',
    options: [
      { id: 'date', label: 'Give a date I can actually make', effects: { trust: 6, satisfaction: 5, pressure: 4 }, line: 'You ask for two extra weeks. Your PI sends a calendar invite before you finish the sentence.' },
      { id: 'soon', label: 'Say “soon” and leave the date open', effects: { satisfaction: -6, trust: -3 }, line: '“Is that this semester’s soon or last semester’s soon?”' },
      { id: 'their', label: 'Agree to my PI’s deadline', effects: { satisfaction: 8, stress: 10, pressure: 8 }, line: 'Your PI gets the date they wanted. You cancel your weekend plans in the elevator.' },
    ] },
  { id: 'evidence', text: '“Can I see the full table?” Your PI swivels the laptop toward you.',
    options: [
      { id: 'show', label: 'Show every result, including the worst one', effects: { trust: 8, evidence: 4, confidence: 3 }, line: 'Your PI points to the worst result. “Good. Now we know which experiment to run.”' },
      { id: 'partial', label: 'Show only the best results', effects: { satisfaction: 4, trust: -5 }, line: '“What happened to column C?” You forgot to hide the column letters.' },
      { id: 'later', label: 'Promise to email the data after the meeting', effects: { satisfaction: -4, stress: 5 }, line: '“Tonight works.” It’s 6 p.m. Your PI has a very flexible definition of business hours.' },
    ] },
  { id: 'why', text: '“Who has this problem?” Your PI has heard the method twice.',
    options: [
      { id: 'defend', label: 'Give a real example of who needs it', effects: { confidence: 6, novelty: 4, trust: 4 }, line: 'Four sentences in, your PI uncaps the marker. “Put that in the introduction.”' },
      { id: 'honest', label: 'Admit I’m having doubts about the topic', effects: { hope: -4, trust: 6, scope: -6 }, line: 'Your PI crosses out half the proposal. For once, a meeting makes the project smaller.' },
      { id: 'freeze', label: 'Go back to the methods slide', effects: { confidence: -6, satisfaction: -5, stress: 7 }, line: 'You explain the method a third time. Your PI checks the clock. You both learn something about the runtime.' },
    ] },
  { id: 'more', text: '“I’m not seeing a full paper here yet. What else can you run?”',
    options: [
      { id: 'scope', label: 'Offer one more experiment and set a date', effects: { scope: 6, evidence: 5, satisfaction: 6, energy: -4 }, line: 'One more experiment, due Friday. You get it in writing.' },
      { id: 'push', label: 'Argue the current results are enough', effects: { confidence: 4 }, check: true, line: 'You point to the second baseline. Your PI draws a line through “more experiments.”' },
      { id: 'fold', label: 'Agree to run the whole list', effects: { scope: 12, energy: -8, satisfaction: 5, stress: 8 }, line: 'You agree to the whole list. Your PI remembers a fourth item.' },
    ] },
];

export const hesitationLines = [
  '“Take your time.” Your PI checks the clock twice.',
  'Your PI takes the silence as a yes and starts assigning dates.',
  'You finally have an answer. Your PI is already on the next slide.',
];
