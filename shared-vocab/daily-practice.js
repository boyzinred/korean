/* Daily material. Only the comprehensive run's answer history counts as exposure. */
(function (root, build) {
  if (typeof module === "object" && module.exports) module.exports = build();
  else root.DailyPractice = build();
})(this, function () {
  "use strict";

  function tested(records, through, byId) {
    const words = new Map();
    for (const [key, record] of Object.entries(records)) {
      const match = /^d(\d+):comprehensive:/.exec(key);
      if (!match || +match[1] > through || !record?.run) continue;
      const run = record.run;
      const ids = record.status === "done" ? run.ids : Object.keys(run.first || {});
      for (const id of ids || []) {
        const ko = byId.get(id)?.ko;
        if (ko) words.set(ko, Math.max(words.get(ko) ?? -1, +match[1]));
      }
    }
    return words;
  }

  const particle = (noun, pair) => noun + pair[(noun.charCodeAt(noun.length - 1) - 44032) % 28 ? 0 : 1];
  const object = noun => particle(noun, "을를");

  // Build phrases from compatible words only. Each entry carries all required headwords.
  const catalog = [];
  function add(keys, ko, en) { catalog.push({ keys, ko, en }); }
  const pairs = [
    ["모자","a hat"],["시계","a watch"],["선물","a gift"],["생일 선물","a birthday gift"],
    ["수박","a watermelon"],["사과","an apple"],["표","a ticket"],["우산","an umbrella"],
    ["구두","dress shoes"],["우유","milk"],["만화책","a comic book"],["과일","fruit"],
    ["가방","a bag"],["달걀","eggs"],["소금","salt"],["그릇","a bowl"],["교과서","a textbook"],
    ["공책","a notebook"],["귤","a tangerine"],["치마","a skirt"],["신발","shoes"],["잡지","a magazine"],
    ["바나나","a banana"],["사전","a dictionary"],["안경","glasses"],["채소","vegetables"],["티셔츠","a T-shirt"]
  ];
  for (const [noun, en] of pairs) {
    add([noun,"사다"], object(noun) + " 사다", "to buy " + en);
    if (["모자","시계","선물","생일 선물","가방","공책","교과서","티셔츠"].includes(noun))
      add([noun,"받다"], object(noun) + " 받다", "to receive " + en);
    if (["선물","생일 선물","모자","시계","공책","가방","치마","신발"].includes(noun))
      add([noun,"동생"], "동생의 " + noun, "my younger sibling’s " + en.replace(/^an? /,""));
    if (["모자","시계","선물","공책","가방","구두","신발","치마","티셔츠"].includes(noun))
      add([noun,"백화점","사다"], "백화점에서 " + object(noun) + " 사다", "to buy " + en + " at a department store");
    if (["사과","귤","과일","우유","수박","바나나","만화책"].includes(noun))
      add([noun,"좋아하다"], object(noun) + " 좋아하다", "to like " + ({사과:"apples",귤:"tangerines",수박:"watermelon",바나나:"bananas",만화책:"comic books"}[noun] || en));
  }
  const places = [["가게","the shop"],["백화점","the department store"],["시장","the market"],["은행","the bank"],["학교","school"],["서점","the bookstore"],["집","home"],["기차역","the train station"],["병원","the hospital"],["약국","the pharmacy"],["회사","work"],["식당","the restaurant"],["우체국","the post office"],["야구장","the baseball stadium"],["미용실","the hair salon"],["수영장","the pool"]];
  for (const [place, en] of places) {
    add([place,"동생","만나다"], place + "에서 동생을 만나다", "to meet my younger sibling at " + en);
    add([place,"손님","만나다"], place + "에서 손님을 만나다", "to meet a guest at " + en);
    add([place,"먼저","나가다"], place + "에서 먼저 나가다", "to be the first to leave " + en);
  }
  for (const [keys, ko, en] of [
    ["주말 공부하다","주말에 공부하다","to study on the weekend"],
    ["질문 대답하다","질문에 대답하다","to answer a question"],
    ["질문 받다","질문을 받다","to get a question"],
    ["가게 모자 사다","가게에서 모자를 사다","to buy a hat at the shop"],
    ["주말 선물 사다","주말에 선물을 사다","to buy a gift on the weekend"],
    ["동생 공부하다","동생과 공부하다","to study with my younger sibling"],
    ["여기 앉다","여기에 앉다","to sit here"],
    ["먼저 인사하다","먼저 인사하다","to say hello first"],
    ["먼저 나가다","먼저 나가다","to go out first"],
    ["먼저 들어오다","먼저 들어오다","to come in first"],
    ["먼저 떠나다","먼저 떠나다","to leave first"],
    ["동생 만나다","동생을 만나다","to meet my younger sibling"],
    ["손님 인사하다","손님에게 인사하다","to greet a guest"],
    ["손님 부탁하다","손님에게 부탁하다","to ask a guest for a favor"],
    ["손님 질문 받다","손님의 질문을 받다","to get a question from a customer"],
    ["여기 남다","여기에 남다","to stay here"],
    ["주말 만나다","주말에 만나다","to meet on the weekend"],
    ["동생 사과하다","동생에게 사과하다","to apologize to my younger sibling"],
    ["동생 헤어지다","동생과 헤어지다","to part ways with my younger sibling"],
    ["주말 여행","주말 여행","a weekend trip"],
    ["겨울 여행","겨울 여행","a winter trip"],
    ["여름 여행","여름 여행","a summer trip"],
    ["학교 공부하다","학교에서 공부하다","to study at school"],
    ["집 공부하다","집에서 공부하다","to study at home"],
    ["우산 빌리다","우산을 빌리다","to borrow an umbrella"],
    ["우산 펴다","우산을 펴다","to open an umbrella"],
    ["집 쉬다","집에서 쉬다","to rest at home"],
    ["일찍 일어나다","일찍 일어나다","to wake up early"],
    ["수업 늦다","수업에 늦다","to be late for class"],
    ["만화책 읽다","만화책을 읽다","to read a comic book"],
    ["영어 배우다","영어를 배우다","to learn English"],
    ["한국어 공부하다","한국어를 공부하다","to study Korean"],
    ["가방 바꾸다","가방을 바꾸다","to exchange a bag"],
    ["회사 일하다","회사에서 일하다","to work at the company"],
    ["소포 부치다","소포를 부치다","to mail a parcel"],
    ["된장찌개 주문하다","된장찌개를 주문하다","to order soybean paste stew"],
    ["김치찌개 주문하다","김치찌개를 주문하다","to order kimchi stew"],
    ["신발 신다","신발을 신다","to put on shoes"],
    ["신발 벗다","신발을 벗다","to take off shoes"],
    ["집 운동하다","집에서 운동하다","to exercise at home"],
    ["교실 청소하다","교실을 청소하다","to clean the classroom"],
    ["창문 열다","창문을 열다","to open the window"],
    ["창문 닫다","창문을 닫다","to close the window"],
    ["가방 찾다","가방을 찾다","to look for a bag"],
    ["지갑 잃어버리다","지갑을 잃어버리다","to lose a wallet"]
  ]) add(keys.split(" "), ko, en);

  function phrases(words, day) {
    // Stable for a study day. Prioritize newly quizzed vocabulary, rotate older combinations.
    const pool = catalog.filter(p => p.keys.every(k => words.has(k)));
    const used = new Map();
    const score = p => {
      const latest = Math.max(...p.keys.map(k => words.get(k)));
      const repeats = p.keys.reduce((sum,k) => sum + (used.get(k) || 0), 0);
      return (latest === day ? 12 : 0) - repeats * 2;
    };
    // Rotate the pool before breaking ties so older vocabulary gets another turn.
    const offset = day * 17 % (pool.length || 1);
    pool.push(...pool.splice(0,offset));
    const result = [];
    while (pool.length && result.length < 15) {
      let pick, best = -Infinity;
      for (const candidate of pool) {
        const value = score(candidate);
        if (value > best) { pick = candidate; best = value; }
      }
      pool.splice(pool.indexOf(pick),1);
      result.push(pick);
      pick.keys.forEach(k => used.set(k,(used.get(k) || 0) + 1));
    }
    return result;
  }

  // Two questions per short text. The first option in the source is the key.
  const lessons = [
    [
      ["주말에 백화점에 가요. 백화점에서 동생의 모자를 사요.", "I go to the department store on the weekend. I buy a hat for my younger sibling there.",
        ["When does the writer go shopping?","On the weekend","Every morning","On Monday"],
        ["What does the writer buy?","A hat","A watch","A book"]],
      ["동생은 집에 있어요. 저는 학교에서 공부해요.", "My younger sibling is at home. I study at school.",
        ["Who is at home?","The younger sibling","The writer","Both of them"],
        ["What happens at school?","The writer studies","The writer buys a gift","The sibling studies"]],
      ["어제 가게에서 시계를 샀어요. 친구의 생일 선물이에요.", "Yesterday I bought a watch at the shop. It’s a birthday gift for a friend.",
        ["Who is the gift for?","A friend","A younger sibling","A teacher"],
        ["Where did the writer buy the watch?","At a shop","At school","At home"]],
      ["친구가 집에 와요. 집에서 같이 공부해요.", "A friend comes to my house. We study together at home.",
        ["Who comes over?","A friend","A teacher","A customer"],
        ["Where do they study?","At home","At the library","At school"]],
      ["가게에 모자가 없어요. 백화점에 가요. 백화점에서 모자를 사요.", "The shop has no hats. I go to the department store and buy a hat there.",
        ["Why does the writer go to the department store?","The shop has no hats","The shop is closed","The hats are expensive"],
        ["Where does the writer find a hat?","At the department store","At home","At the first shop"]]
    ],
    [
      ["수업 전에 친구를 만나요. 수업 후에 집에 가요.", "I meet a friend before class. I go home after class.",
        ["What happens first?","Meeting a friend","Going home","Attending class"],
        ["Where does the writer go after class?","Home","To a café","To the library"]],
      ["손님이 들어와요. 저는 먼저 인사해요. 인사한 후에 손님이 앉아요.", "A guest comes in. I greet them first. After the greeting, the guest sits down.",
        ["Who greets the other person first?","The writer","The guest","The writer’s sibling"],
        ["What does the guest do after the greeting?","Sits down","Leaves","Buys a gift"]],
      ["주말에 동생을 만나요. 동생을 만나기 전에 가게에서 선물을 사요.", "I meet my younger sibling on the weekend. Before we meet, I buy a gift at a shop.",
        ["What happens before the meeting?","Buying a gift","Studying","Going home"],
        ["Who is the writer meeting?","A younger sibling","A customer","A teacher"]],
      ["회의 전에 커피를 마셔요. 회의 후에 손님을 만나요.", "I drink coffee before the meeting. After the meeting, I meet a guest.",
        ["When does the writer drink coffee?","Before the meeting","During the meeting","After meeting the guest"],
        ["What comes between coffee and meeting the guest?","A meeting","A class","A meal"]],
      ["친구가 먼저 나가요. 저는 여기 남아요. 공부한 후에 집에 가요.", "My friend leaves first. I stay here. I go home after studying.",
        ["Who stays behind?","The writer","The friend","Both of them"],
        ["When does the writer go home?","After studying","Before studying","Before the friend leaves"]]
    ]
  ];

  // Later days reuse the two taught patterns with places and activities from the day's bank.
  const actions = [
    ["전화를 받다","전화를 받아요","answer the phone"],["실내 온도","실내 온도를 확인해요","check the room temperature"],
    ["명동","명동에 가요","go to Myeongdong"],["주민 센터","주민 센터에 가요","go to the community center"],
    ["의자","의자에 앉아요","sit on a chair"],
    ["길","길을 물어봐요","ask for directions"],["자료","자료를 읽어요","read the materials"],
    ["공부하다","공부해요","study"],["인사하다","인사해요","say hello"],["사과","사과를 사요","buy an apple"],
    ["여행","여행을 해요","take a trip"],["우산","우산을 사요","buy an umbrella"],["쉬다","쉬어요","rest"],
    ["우유","우유를 마셔요","drink milk"],["만화책","만화책을 읽어요","read a comic book"],["과일","과일을 사요","buy fruit"],
    ["노래하다","노래해요","sing"],["병원","병원에 가요","go to the hospital"],["한국어","한국어를 공부해요","study Korean"],
    ["일하다","일해요","work"],["고양이","고양이와 놀아요","play with a cat"],["달걀","달걀을 사요","buy eggs"],
    ["시장","시장에 가요","go to the market"],["공책","공책을 사요","buy a notebook"],["기다리다","친구를 기다려요","wait for a friend"],
    ["된장찌개","된장찌개를 먹어요","eat soybean paste stew"],["사진을 찍다","사진을 찍어요","take a photo"],
    ["신발","신발을 사요","buy shoes"],["잡지","잡지를 읽어요","read a magazine"],["운동하다","운동해요","exercise"],
    ["비빔냉면","비빔냉면을 먹어요","eat spicy cold noodles"],["김치","김치를 먹어요","eat kimchi"],
    ["창문","창문을 열어요","open the window"],["외국어","외국어를 배워요","learn a foreign language"],
    ["경기","경기를 봐요","watch a game"],["미용실","미용실에 가요","go to the hair salon"],["채소","채소를 사요","buy vegetables"],
    ["생일","생일 선물을 사요","buy a birthday gift"],["음악회","음악회에 가요","go to a concert"],
    ["시계","시계를 사요","buy a watch"],["모자","모자를 사요","buy a hat"],["선물","선물을 받아요","receive a gift"],
    ["손님","손님을 만나요","meet a guest"],["동생","동생을 만나요","meet my younger sibling"]
  ];
  function reading(day, current, known, grammarDay) {
    if (day < 2 && day === grammarDay) return lessons[day];
    const pool = actions.filter(([key]) => current.has(key) || known.has(key));
    if (pool.length < 5) return lessons[grammarDay];
    const start = day * 7 % pool.length;
    const sorted = pool.slice(start).concat(pool.slice(0,start)).sort((a,b) => Number(current.has(b[0])) - Number(current.has(a[0])));
    // Keep an activity different from the other action in the same short text.
    if (sorted[1][0] === "공부하다") [sorted[1],sorted[2]] = [sorted[2],sorted[1]];
    if (sorted[3][0] === "쉬다") [sorted[3],sorted[4]] = [sorted[4],sorted[3]];
    const times = [["수업","class"],["회의","the meeting"],["점심","lunch"],["저녁","dinner"],["시험","the exam"]];
    return times.map((_,i) => {
      const [ko,en] = times[(i+day)%times.length];
      const a = sorted[i], b = sorted[(i+1)%sorted.length], c = sorted[(i+2)%sorted.length];
      if (grammarDay && i === 1) {
        const locations = [["집","at home"],["학교","at school"],["도서관","at the library"],["카페","at a café"]];
        const [place,where] = locations[day%4];
        const [other,there] = locations[(day+1)%4];
        const before = day%3 === 0;
        return [
          "저는 "+place+"에서 공부해요. 동생은 "+other+"에서 공부해요. 저는 "+(before ? "공부하기 전에 " : "공부한 후에 ")+a[1]+".",
          "I study "+where+". My younger sibling studies "+there+". "+(before ? "Before" : "After")+" studying, I "+a[2]+".",
          ["Where does the writer study?",where,there,locations[(day+2)%4][1]],
          ["What does the writer do "+(before ? "before" : "after")+" studying?",a[2],b[2],c[2]]
        ];
      }
      if (i === 3) {
        const [person,who] = day%2 ? ["친구","friend"] : ["동생","younger sibling"];
        const [time,when] = day%3 ? ["오전","morning"] : ["오후","afternoon"];
        return [
          time+"에 "+particle(person,"이가")+" 집에 와요. "+particle(person,"은는")+" 집에서 쉬어요. 저는 "+a[1]+".",
          "My "+who+" comes to my house in the "+when+". My "+who+" rests at home. I "+a[2]+".",
          ["When does the "+who+" arrive?","In the "+when,day%3 ? "In the afternoon" : "In the morning","At night"],
          ["What does the writer do?",a[2],c[2],b[2]]
        ];
      }
      const when = grammarDay && i !== 2 ? [ko+" 전에",ko+" 후에","before "+en,"after "+en] :
        i === 2 ? ["토요일에","일요일에","on Saturday","on Sunday"] : ["아침에","오후에","in the morning","in the afternoon"];
      const first = when[0]+" "+a[1]+".", last = when[1]+" "+b[1]+".";
      const reverse = (day + i/2) % 2;
      return [reverse ? last+" "+first : first+" "+last,
        reverse ? "I "+b[2]+" "+when[3]+". I "+a[2]+" "+when[2]+"." : "I "+a[2]+" "+when[2]+". I "+b[2]+" "+when[3]+".",
        ["What does the writer do "+when[2]+"?",a[2],b[2],c[2]],
        ["When does the writer "+b[2].replace("my ","their ")+"?",when[3],when[2],"Both times"]];
    });
  }
  return { tested, phrases, reading };
});
