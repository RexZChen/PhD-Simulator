// An original four-voice score. Each bar lists a bass chord followed by
// eighth-note melody slots. A dash holds the note, a dot lets the room breathe.
// The two short notes answering a long one keep coming back, even after the vote.
const harmony={
  D:[38,54,57,61,64], D6:[38,54,57,59,64], Ds:[38,55,57,62,64],
  F:[42,52,57,61,64], F7:[42,53,58,61,64], B:[35,54,57,62,66],
  G:[43,54,59,62,69], E:[40,55,59,62,66], A:[45,55,59,62,64],
  A7:[45,55,57,61,64], C:[36,52,55,59,62], Cx:[37,52,55,59,64],
  H:[35,54,58,61,64], L:[40,52,56,62,66], Gm:[43,55,58,62,64],
};

const piece=(title,bpm,style,notation,beats=4)=>({
  title,bpm,style,beats,
  bars:notation.trim().split('|').map(row=>{
    const [chord,...line]=row.trim().split(/\s+/);
    return {chord:harmony[chord],line:line.map(x=>Number(x)||x)};
  }),
});

export const score={
  cover:piece(['Under Ordinary Circumstances','一切正常的话'],90,'swing',`
    D   69 - . 66 73 71 - . | F   64 - - . 69 . 66 - | G   71 - . 69 66 - 62 . | A   64 - . . . 61 62 64 |
    B   66 - - 69 73 71 . . | E   67 - 64 . 71 . 69 - | Ds  62 . 67 69 - . 64 . | A7  61 - . . 64 - . .
  `),
  desk:piece(['Office Hours','随时来找我'],96,'desk',`
    G   . 66 71 - . . 69 . | F   64 - . . 61 64 . 69 | E   67 - . 64 62 . . . | D   . . . 62 64 - 66 . |
    G   59 . 66 71 - . . . | B   69 - . . 66 - 62 . | E   64 . 67 - . 66 . 62 | A7  61 - . . . . 57 . |
    C   . 64 67 - . 71 . . | D   69 - 66 . . . 64 - | E   62 . . . 59 . 66 67 | F   69 - . 64 61 . . . |
    G   . . 59 . 66 - 64 . | A   62 - . . 69 . . 64 | D6  66 - - . . 62 . . | D6  . . . . 57 . 61 62
  `),
  field:piece(['Poster Tube, Carry-on','海报筒算一件随身行李'],116,'walk',`
    D6  69 . 71 74 - 76 . 74 | A7  73 - . 69 . 64 67 . | F   66 . 69 73 - . 69 . | B   71 - . . 66 62 . 59 |
    E   64 - 67 . . 71 74 . | A   76 . 74 71 - 69 . . | G   67 - . 62 66 . 71 - | A7  69 - . . . 61 64 67
  `),
  friends:piece(['Two Forks','两把叉子'],93,'waltz',`
    D   66 - 64 69 - . | F   61 - . 64 . . | G   62 - 66 71 - . | Gm  70 - . 67 . . |
    D6  69 - . 66 62 . | E   64 - . 66 67 . | A7  61 . . 64 . 69 | D   62 - - . . .
  `,3),
  crunch:piece(['Anywhere on Earth','地球上最后一个时区'],128,'rush',`
    B   66 . . 71 73 . 74 . | G   71 - . 66 . 62 66 . | E   67 . . 71 74 . 76 . | F7  73 - . . 70 . 66 . |
    B   62 . . 66 71 - . 69 | L   68 . 66 64 . . 62 . | G   59 . . 62 66 . 69 . | F7  70 . 66 . . . 61 .
  `),
  wait:piece(['Still Under Review','仍在审理中'],62,'hush',`
    B   . . 66 . . . . . | G   . . . . 62 66 . . | Cx  . . 64 . . . . . | F7  . . . . . . 61 . |
    E   59 . . . . . 62 . | C   . . . 64 . . . . | G   . . 66 . . . 59 . | A   . . . . . . . .
  `),
  exam:piece(['Room 214','请你先出去一下'],84,'vigil',`
    E   . . 67 - . 66 62 . | Cx  . . . . 64 - . . | H   . . 66 - . 64 61 . | B   . . . . 62 - . . |
    C   . . 64 . 67 - . 71 | E   . . . . 66 - 62 . | Gm  . . 67 . . 64 . . | F7  61 - . . . . . .
  `),
  night:piece(['End of the Line','末班车不回实验室'],72,'rain',`
    B   66 - . 62 61 59 . . | G   . . . 59 62 - . . | E   64 - . . 62 59 . . | F   61 - . . . . 57 . |
    G   59 - . 62 66 - . . | F   64 . . . 61 57 . . | C   55 - . . 59 . 62 - | A   . . . . 57 - . .
  `),
  after:piece(['Monday, Unscheduled','周一，暂无日程'],76,'dawn',`
    D   69 - . 66 73 71 - . | F   . . 64 - . 61 62 . | G   59 - . 62 66 - . . | Gm  67 - - . . . 64 . |
    B   66 - . 62 61 59 - . | E   64 - . 67 . . 66 . | A7  64 . 61 - . . . 57 | D6  62 - - - . . . .
  `),
};
