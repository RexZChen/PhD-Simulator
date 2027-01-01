// Chinese stage names for the fictional cast. Some friends have a very
// convenient name for a lab (柯思码, 贾思博, 卡位). Keep them short enough
// for a contact button and distinct when only the given name is shown.
export const given={
  Ada:'艾答', Bram:'布然', Calla:'卡拉', Dev:'戴复', Elio:'艾里欧', Fenna:'芬娜',
  Gideon:'吉迪恩', Halia:'哈莉雅', Idris:'易得式', Juno:'朱诺', Kalinda:'卡琳达',
  Lior:'李奥', Maren:'马仑', Nils:'尼尔思', Odalys:'欧达莉', Petra:'佩特拉',
  Quill:'奎尔', Rune:'如恩', Saoirse:'西尔莎', Tobiah:'托比亚', Ulla:'乌拉',
  Vasco:'瓦斯科', Wren:'瑞恩', Xiomara:'希奥玛拉', Yael:'雅艾尔', Zephyr:'泽菲尔',
  Anouk:'阿努克', Bastian:'巴斯添', Cosima:'柯思码', Dorian:'多里安', Esperanza:'艾思盼莎',
  Farid:'法里德', Greta:'格蕾塔', Hollis:'霍里思', Ingrid:'英格丽', Jasper:'贾思博',
  Kavi:'卡位', Leontine:'里昂婷', Marlowe:'码洛', Nadia:'娜迪雅', Oren:'欧仁',
  Priya:'普莉雅', Rafferty:'拉斐题', Signe:'希格妮', Tamsin:'谭芯', Uriel:'尤里尔',
  Vesna:'维思娜', Wilhelmina:'薇尔米娜', Anwen:'安问', Bodhi:'博迪', Caspian:'卡思篇',
  Delphine:'戴尔芬', Emeric:'艾默里克', Fiadh:'菲娅', Gwendolyn:'格温多琳', Hektor:'赫克托',
  Ilaria:'伊拉丽雅', Joaquin:'华金', Katarzyna:'卡塔日娜', Lachlan:'拉克岚', Mirembe:'米伦贝',
  Niamh:'妮芙', Ottoline:'奥托琳', Persis:'裴思思', Quentin:'昆廷', Rosalind:'罗莎琳',
  Solveig:'索尔维', Thaddeus:'萨迪厄斯', Ursula:'厄休拉', Valentin:'瓦伦廷', Wendell:'问德尔',
  Xanthe:'桑西', Yusuf:'优素福', Zofia:'索菲娅', Anaïs:'安娜伊思', Beatrix:'碧翠丝',
  Casimir:'卡西米', Dashiell:'答希尔', Eilidh:'艾莉', Fabrizio:'发布里奇', Genoveva:'热诺维娃',
  Hyacinth:'海辛思', Isolde:'伊索德', Jarrah:'贾拉', Kestrel:'凯斯特', Ludovic:'路多维',
  Mirabel:'米拉贝尔', Nikolai:'尼可莱', Oleander:'欧利安德', Pilar:'皮拉尔', Qadira:'卡题拉',
  Ronan:'罗楠', Sunniva:'桑妮娃', Tarquin:'塔昆', Ulrik:'乌里克', Verity:'薇瑞题',
  Wolfgang:'沃夫冈', Yevgenia:'叶芙根妮',
};

// A surname has to stand on its own at a lectern. These include the
// pre-byline spellings, since earlier letters retain the name they used.
import { campusFaculty } from '../../data/campus-faculty.js';
export const family={
  ...campusFaculty,
  Abernathy:'艾博纳西', Brightwater:'布莱特沃', Castellane:'卡斯特兰', Duvelle:'杜维尔',
  Everhart:'艾弗哈特', Fairweather:'费维瑟', Galleyway:'改里维', Hartwick:'哈特维克',
  'Ibarra-Kane':'伊巴拉凯恩', Jorgensby:'约根斯比', Kowalczyk:'科瓦奇克', Lindqvist:'林奎思',
  Marchella:'码切拉', 'Nakashima-Roe':'中岛罗', Okonkwo:'奥孔沃', Penberton:'潘博顿',
  Quintero:'昆特罗', Rasmead:'拉斯密', Sorensen:'索仁森', Thackeryn:'萨克林',
  Underhill:'安德希尔', 'Vasquez-Holt':'瓦斯克霍特', Whitcombe:'惠特康', Xylander:'西兰德',
  Yarrow:'亚若', Zielinski:'泽林斯基', Ashdell:'艾什戴尔', Bellweather:'贝尔维瑟',
  Cordovan:'科多凡', 'Delacroix-Tan':'德拉克谭', Ellsword:'艾尔思沃', Featherstone:'费思通',
  'Grimaldi-Reed':'格里玛里德', Hollowmere:'霍洛米尔', Iversen:'艾文森', Juniper:'朱尼珀',
  Kirkbride:'柯课布莱', Lockquill:'洛克奎尔', Montclair:'蒙克莱尔', Nightingale:'奈廷格尔',
  Oyelaran:'奥耶拉兰', Pellicourt:'裴利科', Ravensworth:'雷文思', Silverthorne:'希尔弗松',
  Tremblane:'特伦布莱恩', Vantongeren:'范通根', Wexford:'韦克斯福', Zaravale:'扎拉维尔',
  Achterberg:'阿赫特伯格', Blackquill:'布莱奎尔', Carrasco:'卡拉斯科', Drummond:'德拉蒙',
  Eastwick:'伊斯维克', Fontavel:'冯塔维尔', Granville:'格兰维尔', Hawthill:'郝希尔',
  Ingersoll:'英格索', Jankowski:'扬科夫斯基', Kaczmarek:'卡茨马雷克', Lindstorm:'林思通',
  Marchbanks:'马奇班克斯', Nordstrand:'诺德斯特兰', Oleandra:'欧莉安德拉', Prendergast:'普伦德加斯',
  Quillfeather:'奎尔费瑟', Ravenscroft:'雷文斯科', Strovanek:'斯卓瓦内克', Thistlewood:'西瑟伍德',
  Umberland:'安伯兰', Vandergraaf:'范德格拉夫', Winterbourne:'温特博恩', Xanthopoulos:'桑托普洛斯',
  Yarbrook:'亚布录', Zhelezny:'热列兹尼', Applewhite:'艾普怀特', 'Brennan-Osei':'布伦南奥赛',
  Calloway:'卡洛位', Dunmore:'邓墨尔', Ehrenfeld:'艾伦菲尔德', Fitzwellen:'费词维伦',
  Goldengrove:'戈登格罗夫', Hollingsworth:'霍林斯沃', 'Ivarsen-Bell':'伊瓦森贝尔', Jamshidi:'贾姆希迪',
  Karlovassi:'卡洛瓦西', Lautenberg:'劳腾博格', Merriweather:'梅里维瑟', 'Nakamura-Lind':'中村林',
  Ostrowell:'奥斯特维尔', Pettingrove:'佩廷格洛', Quenneville:'昆维尔', Rothermere:'罗瑟米尔',
  'Sandoval-Rey':'桑多瓦雷', Trelawney:'特里劳妮', Ulvaeus:'乌尔维斯', Vanterpool:'范特普尔',
  Wollstonecraft:'沃斯通克拉', Ziegfeldt:'齐格菲尔特', Abramowicz:'阿布拉莫维', Bellhaven:'贝尔海文',
  Chaudhary:'乔达里', Delacove:'德拉科夫', Engelhardt:'恩格哈特', Farnswick:'范斯维克',
  Gallardes:'加拉德斯', Hensleigh:'亨斯利', Ivanovich:'伊万诺维奇', Jarrowby:'贾洛比',
  Duvalier:'杜瓦利耶', Galloway:'改洛维', Hartwell:'哈特维尔', Jorgenssen:'约根森',
  Marchetti:'马尔凯蒂', Pemberton:'彭博顿', Rasmussen:'拉斯穆森', Thackeray:'萨克雷',
  Ashdown:'艾什唐', Ellsworth:'艾尔思沃斯', Grimaldi:'格里马尔迪', Holloway:'霍洛威',
  Lockhart:'洛克哈特', Pellegrino:'佩莱格里诺', Tremblay:'特伦布莱', Zaragoza:'萨拉戈萨',
  Blackwood:'布莱克伍德', Fontaine:'冯丹', Hawthorne:'霍桑', Lindstrom:'林斯特罗姆',
  Stroganov:'斯特罗加诺', Yarborough:'亚博罗', Fitzwilliam:'菲茨威廉', Goldenberg:'戈登伯格',
  Ivarsson:'伊瓦松', Ostrowski:'奥斯特洛夫', Pettigrew:'佩蒂格鲁', Ziegler:'齐格勒',
  Bellingham:'贝林厄姆', Delacourt:'德拉库尔', Farnsworth:'范斯沃斯', Gallardo:'加拉多',
};

// Keynotes have their own credits. Several surnames are also ordinary
// words, so they are only recognized as pairs or with an academic title.
export const keynotes={
  'Leonie Moss':'利奥妮·莫思', 'Vic Rook':'维克·鲁克', 'Hana Bell':'哈娜·贝尔',
  'Nolan Venn':'诺兰·文恩', 'Sasha Lind':'萨莎·林德', 'Minh Park':'明·朴',
  'Nella Field':'内拉·菲尔德', 'Vera Slate':'薇拉·斯雷特', 'Ana Quill':'安娜·奎尔',
  'Yuri Mercer':'尤里·默瑟', 'Jules Page':'朱尔斯·佩几', 'Kenji Lowe':'健二·罗',
  'Alva Pratt':'阿尔瓦·普拉特', 'June Sato':'朱恩·佐藤', 'Imani Cruz':'伊玛妮·克鲁兹',
  'Miro Frost':'米罗·弗罗斯特', 'Eden West':'伊登·韦斯特', 'Lei Gold':'雷·戈尔德',
  'Sofia Webb':'索菲亚·韦布',
};
