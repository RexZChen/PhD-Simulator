// Pick a whole name rather than mixing two unrelated names. A shared
// meal is part of the biography, not a way to infer someone's beliefs.
// Some families use a local name, others carry a name across borders.
// The English file uses given name first, the translated file the order
// appropriate to the name. Keep the stream independent of the simulation.
import { pick } from '../engine/probability.js';

const files={
  us:{
    home:['Nora Hayes','Cameron Ward','Tessa Palmer','Miles Foster','Leona Brooks','Evan Spencer'],
    lunar:['Wesley Wu','Joyce Tang','Eric Han','Vivian Nguyen'],
    iftar:['Amira Mahmoud','Yasin Qureshi','Leila Rahman','Zain Carter'],
    shabbat:['Naomi Levine','Eli Kaplan','Maya Cohen','Ariella Rosen'],
    choir:['Esther Cole','Noah Turner','Ruth Parker','Gabriel Lewis'],
  },
  cn:{
    home:['Zhiqiu Shen','Siyuan Gu','Yining Xu','Wenbo Liang','Mingyue Lin','Ziheng Luo'],
    iftar:['Jingyi Ma','Yunfei Hui','Ruoning Bai','Yuan Ma'],
    shabbat:['Yining Jin','Siyuan Zhao','Maya Shen'],
    choir:['Muen Xu','Yinuo Liang','Jiaen Lin','Wenbo Gu'],
  },
  in:{
    home:['Mira Nair','Rohan Patel','Ananya Iyer','Neel Joshi','Kiran Menon','Aditi Rao'],
    lunar:['Isha Tang','Kevin Wong','Riya Chen'],
    iftar:['Sana Khan','Bilal Ansari','Ayesha Mir','Imran Shaikh'],
    shabbat:['Sarah Reuben','Ezra Benjamin','Hannah Isaac'],
    choir:['Joel Mathew','Maria Varghese','Esther Dsouza','Noel Thomas'],
  },
  kr:{
    home:['Jisoo Han','Minjun Kang','Yejin Choi','Hyunwoo Kwon','Eunji Yoon','Jiho Seo'],
    iftar:['Hana Han','Yasin Kang','Amira Kwon'],
    shabbat:['Naomi Choi','Eli Han','Leah Seo'],
    choir:['Hana Yoon','Yohan Kang','Eunji Seo','Yejin Han'],
  },
  br:{
    home:['Luiza Ribeiro','Caio Almeida','Beatriz Lima','Thiago Mendes','Marina Duarte'],
    lunar:['Lucas Wu','Lara Lin','Renato Kim'],
    iftar:['Samira Haddad','Rami Nasser','Leila Almeida'],
    shabbat:['Raquel Levy','Bento Cohen','Lia Ribeiro'],
    choir:['Gabriel Souza','Clara Almeida','Rafael Lima','Isabel Rocha'],
  },
  mx:{
    home:['Lucia Vega','Emilio Cortes','Renata Solis','Diego Molina','Natalia Rojas'],
    lunar:['Diego Chen','Renata Lee','Elena Wong'],
    iftar:['Karim Vargas','Nour Rojas','Samir Molina'],
    shabbat:['Sara Levy','Daniel Katz','Raquel Moreno'],
    choir:['Maria Cortes','Gabriel Rojas','Rafael Ortiz','Isabel Vega'],
  },
  ca:{
    home:['Camille Gagnon','Owen Mitchell','Evelyn Roy','Laurent Bouchard','Adele Caron'],
    lunar:['Chloe Wong','Nathan Chan','Wesley Tran','Alice Lam'],
    iftar:['Hiba Khan','Yasin Rahman','Sana Malik'],
    shabbat:['Leah Greenberg','Ezra Katz','Maya Levy'],
    choir:['Gabrielle Roy','Theo Bouchard','Esther Mitchell'],
  },
  de:{
    home:['Maja Weber','Lukas Fischer','Finn Becker','Lena Krause','Johanna Weiss'],
    lunar:['Lena Chen','Lukas Nguyen','Mai Tran'],
    iftar:['Elif Yilmaz','Emir Kaya','Derya Demir'],
    shabbat:['Noam Stein','Mira Adler','Eli Weiss'],
    choir:['Jonas Berger','Clara Schmidt','Matthias Klein'],
  },
  jp:{
    home:['Haruka Mori','Sota Fujita','Aoi Takeda','Ren Ishida','Misaki Arai'],
    lunar:['Yuna Lin','Ren Chen','Hana Mori'],
    iftar:['Hana Fujita','Rami Mori','Mariam Arai'],
    shabbat:['Rina Ishida','Noam Takeda','Sara Mori'],
    choir:['Maria Arai','Yuna Fujita','Ren Mori'],
  },
  ng:{
    home:['Chidi Eze','Amaka Obi','Tola Adeyemi','Seyi Lawal','Adaeze Okafor'],
    lunar:['Chidi Chen','Grace Wu','Kemi Chan'],
    iftar:['Amina Bello','Musa Ibrahim','Hauwa Sani','Zainab Lawal'],
    shabbat:['Daniel Eze','Hannah Obi','Ezra Okafor'],
    choir:['Chisom Okafor','Grace Adeyemi','Emeka Eze','Samuel Obi'],
  },
  uk:{
    home:['Freya Clarke','Theo Hughes','Alice Bennett','Ellis Morgan','Isla Campbell'],
    lunar:['Alice Cheung','Oliver Lau','Chloe Chan'],
    iftar:['Zara Hussain','Ahmad Khan','Amin Malik'],
    shabbat:['Daniel Goldstein','Naomi Levy','Leah Rosen'],
    choir:['Joel Clarke','Ruth Hughes','Oliver Bennett'],
  },
  other:{
    home:['Ines Costa','Niko Popov','Elena Marin','Tariro Moyo','Sofia Costa'],
    lunar:['Mai Nguyen','Wei Lim','Yuna Kim'],
    iftar:['Sami Mansour','Amina Farah','Zain Khalil'],
    shabbat:['Leah Mizrahi','Maya Katz','Noam Levi'],
    choir:['Maria Costa','Samuel Marin','Grace Moyo'],
  },
};

export function applicantName(seed,country,tradition) {
  const options=files[country] || files.other;
  return pick({rng:(seed^0x53656174)>>>0},options[tradition] || options.home);
}
