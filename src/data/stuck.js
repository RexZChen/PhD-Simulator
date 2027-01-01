// Who do you ask.
//
// Being stuck is the default state of research and the game had no verb for it. This is the verb:
// six doors, each of which is a different kind of disappointment, and one of which is occasionally
// exactly right. Which one is right depends on what kind of stuck you are, and you do not get to
// know that in advance.
//
// The design rule: no door is strictly best. The advisor is high-variance and expensive in ways
// that are not energy. The AI is fast, plausible and sometimes confidently wrong. Google is mostly
// noise with a real answer buried in it. A collaborator will help exactly as much as their name
// position deserves.

export const OBSTACLES = {
  method: { id: 'method', label: 'The method gives the wrong answer', hint: 'The code runs. The numbers make no sense.' },
  framing: { id: 'framing', label: 'You can\'t explain what\'s new', hint: 'Three paragraphs in, you\'re still introducing the introduction.' },
  bug: { id: 'bug', label: 'You can\'t find the bug', hint: 'Eleven hours in. It computed the wrong answer faster this time.' },
  scope: { id: 'scope', label: 'Too much work for this deadline', hint: 'Everything\'s marked essential. Something has to go.' },
  motivation: { id: 'motivation', label: 'You can\'t get started', hint: 'You\'ve cleaned your keyboard twice. The file\'s still closed.' },
};

// `fit` is which obstacles this door is actually good for. Everything else is a coin flip at best.
export const doors = {
  advisor: {
    id: 'advisor', label: 'Ask your advisor', icon: 'user',
    hint: 'Good for cutting scope. They might also find you a second dissertation.',
    fit: ['framing', 'scope'], energy: 3,
    good: [
      'Three weeks of staring at the same diagram. Your advisor erases one arrow in four minutes. It\'s the arrow.',
      '“You\'re asking the wrong question.” Two weeks of work go in the trash. Come spring, you\'ll know how many months that saved you.',
    ],
    bad: [
      'Your advisor gets excited and doubles the size of the project. You\'re halfway back to your desk before you remember you went in to make it smaller.',
      '“Have you tried the obvious thing?” Yes. “Try it again.” That\'s your four minutes between faculty meetings.',
      'You get a fascinating talk about your advisor\'s 2019 paper. You leave with a citation and the exact same problem.',
    ],
  },
  labmate: {
    id: 'labmate', label: 'Ask a labmate', icon: 'people',
    hint: 'Free if you can catch their attention.',
    fit: ['bug', 'method', 'scope'], energy: 2,
    good: [
      'Eleven seconds. “Check your version number.” You check. You now owe somebody a very good coffee.',
      'They had the exact same problem in March. You both stare at the empty lab wiki.',
    ],
    bad: [
      '“Huh. Weird.” They turn back to their monitor. Their terminal is just as red as yours.',
      'They suggest restarting. You lose the state you were debugging. The bug, apparently, is persistent.',
      'Two great questions and twenty minutes of undivided attention. Neither of you has a clue, but it\'s the best meeting you\'ve had all week.',
    ],
  },
  collab: {
    id: 'collab', label: 'Ask a collaborator', icon: 'chat',
    hint: 'Better odds if this is someone you\'ve worked well with before.',
    fit: ['method', 'framing'], energy: 3, needsContact: true,
    good: [
      'They\'re first author on the next paper that needs this to work. Nine minutes later you have a working script and an apology for the variable names.',
      'Twenty minutes on a screen share and they fix it live. You remember why you wanted to work with them.',
    ],
    bad: [
      '“Sounds like a plan!” You know that exclamation point. You\'ve sent it yourself.',
      'Three days later they email your question back to you and suggest adding someone to the thread.',
      'They\'re very nice about it. They\'re also on exactly zero drafts that need this fixed.',
    ],
  },
  google: {
    id: 'google', label: 'Search the web', icon: 'browser',
    hint: 'A long shot. Knowing your way around code helps.',
    fit: ['bug'], energy: 1,
    good: [
      'Page two. A blog post from 2011. The third comment fixes it. Its author has left no other trace on the internet.',
      'The issue is closed as “wontfix.” Comment 47 contains a fix. Comments 48 through 93 dispute the definition of “fix.”',
    ],
    bad: [
      'Someone asked your exact question in 2014. It\'s marked as a duplicate of an unrelated question.',
      'Nine results. Three copies of the docs, four rewrites of the docs with ads, two in a language you don\'t read.',
      'Forty minutes later you\'re qualified to teach a seminar on a slightly different problem.',
    ],
  },
  ai: {
    id: 'ai', label: 'Ask ChatPHD', icon: 'chat',
    hint: 'Fast and cheap. A convincing wrong answer can set your project back.',
    fit: ['bug', 'motivation'], energy: 1,
    good: [
      'It restates your question in plain English. You spot the bad assumption halfway through reading it.',
      'Of four suggestions, two are wrong and one is obvious. Number four would have taken you a month.',
    ],
    bad: [
      'You spend ninety minutes building around two functions that don\'t exist. The sample code has excellent comments.',
      'It tells you you\'re absolutely right. You were hoping one of you could figure out why it\'s still broken.',
      'Four searches later, you confirm that the authors exist. They might like to know they\'ve written this paper.',
    ],
  },
  sleep: {
    id: 'sleep', label: 'Stop and go home', icon: 'moon',
    hint: 'Give up a little work time tonight. You get energy back even if you\'re still stuck in the morning.',
    fit: ['motivation', 'bug'], energy: 0, restore: 6,
    good: [
      'At 6:10 a.m. you wake up knowing exactly what\'s wrong. You consider adding “eight hours of sleep” to the methods section.',
      'Halfway through shampooing your hair, you remember the one assumption you never checked.',
    ],
    bad: [
      'You spend the night debugging in your head. The only thing you shut down was the laptop.',
      'You get a full night\'s sleep. The problem is right where you left it.',
    ],
  },
};

export const doorOrder = ['advisor', 'labmate', 'collab', 'google', 'ai', 'sleep'];

export const stuckNote = 'Try a different approach if the first one fails. You get one shot at each this month.';
export const alreadyAsked = 'You have already been round this one this month.';
