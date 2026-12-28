// Food and ordinary supplies are included once, in the existing food
// budget. These prices also appear before adoption and in the personal file.
export const companions={
  cat:{name:['Chair','主任'],adoption:180,monthly:45},
  dog:{name:['Major','大修'],adoption:230,monthly:75},
};
export const companion=s=>s.flags?.dog?companions.dog:s.flags?.cat?companions.cat:null;
export const petKinds=['roommate','petCare'];
export const petTitles={
  roommate:['One pet per apartment','每户限养一只'],
  walk:['Six means six','说好六点就六点'],
  vet:['The only opening today','今天只剩一个号'],
  cable:['Connected, no display','已连接，无信号'],
  monitor:['A very short flight','一次很短的飞行'],
};
export const vetFees={now:185,split:204,late:290};
export const replacement={monitor:155,cable:23};
