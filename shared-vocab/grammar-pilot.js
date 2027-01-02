/* Korean Grammar in Use · Beginning, Units 3 and 5. Original guided practice. */
(function (root, build) {
  if (typeof module === "object" && module.exports) module.exports = build(require("./grammar-drill.js"));
  else root.GrammarPilot = build(root.GrammarDrill);
})(this, function (drill) {
  "use strict";
  const units = [
    { ko: "에 vs 에서", name: "Places", points: [], items: [] },
    { ko: "전에 vs 후에", name: "Before and after", points: [], items: [] }
  ];
  const byId = new Map();
  function point(day, title, meaning, form, ex, second, compare) {
    const unit = units[day - 1];
    const id = "begin" + day + "-g" + unit.points.length;
    const data = { id, unitIndex: day - 1, title, meaning, form, ex, second, compare };
    unit.points.push(data);
    byId.set(id, data);
    return data;
  }

  const go = point(1, "Place + 에", "Where are you going?",
    "Put 에 right after the destination. 가요 means “go” and 와요 means “come”.",
    ["학교에 가요.", "I go to school."], ["친구가 집에 와요.", "A friend comes to my house."],
    "학교에 가요 tells you where I go. You can leave out “I” when it’s clear.");
  const stay = point(1, "Place + 에 있어요", "Where is someone or something?",
    "Use 에 for the place where someone or something is. 있어요 means “is there”. 없어요 means “isn’t there”.",
    ["학교에 있어요.", "I’m at school."], ["친구가 집에 없어요.", "My friend isn’t home."],
    "학교에 가요 means I go to school. 학교에 있어요 means I’m already there.");
  const act = point(1, "Place + 에서", "Where does the action happen?",
    "Attach 에서 to the place where you do something, like studying, eating or reading.",
    ["학교에서 공부해요.", "I study at school."], ["집에서 책을 읽어요.", "I read a book at home."],
    "English uses “at” for both. 집에 있어요 means I’m home. 집에서 공부해요 means I study there.");

  const beforeN = point(2, "Noun + 전에", "Before an event",
    "When the event is a noun like 수업 (class), put a space after it and add 전에. The action at the end happens before that event.",
    ["수업 전에 물을 마셔요.", "I drink water before class."], ["회의 전에 커피를 마셔요.", "I drink coffee before the meeting."],
    "수업 전에 sets the time. 물을 마셔요 tells you what I do at that time.");
  const beforeV = point(2, "Verb + 기 전에", "Before doing something",
    "Take 다 off the dictionary form. Add 기 to what remains, then a space and 전에. 자다 becomes 자기 전에.",
    ["자기 전에 책을 읽어요.", "I read a book before going to bed."], ["밥을 먹기 전에 손을 씻어요.", "I wash my hands before eating."],
    "Use the same 기 after a vowel (자기) or a consonant (먹기). The action at the end of the sentence happens first.");
  const afterN = point(2, "Noun + 후에", "After an event",
    "Put 후에 after an event noun with a space. This time the event happens first.",
    ["수업 후에 집에 가요.", "I go home after class."], ["회의 후에 쉬어요.", "I rest after the meeting."],
    "수업 전에 means before class. 수업 후에 means after class. The noun stays the same.");
  const afterV = point(2, "Verb + (으)ㄴ 후에", "After doing something",
    "Drop 다. After a vowel, add ㄴ under the last vowel (가다 → 간, 하다 → 한). After a consonant like ㄱ, add 은 (먹다 → 먹은).",
    ["운동한 후에 쉬어요.", "I rest after exercising."], ["밥을 먹은 후에 커피를 마셔요.", "I drink coffee after eating."],
    "먹기 전에 means before eating. 먹은 후에 means after eating. Only the last verb needs the polite 요 ending.");

  // Each entry describes the word in these sentences, including its inflected form.
  const words = {
    학교:"school", 집:"home", 도서관:"library", 공원:"park", 카페:"café", 식당:"restaurant", 교실:"classroom",
    수업:"class", 회의:"meeting", 시험:"exam", 친구:"friend", 책:"book", 물:"water", 커피:"coffee", 밥:"meal", 손:"hands", 음악:"music", 우유:"milk",
    가요:["가다","to go"], 와요:["오다","to come"], 있어요:["있다","to be there"], 없어요:["없다","to be absent"],
    공부해요:["공부하다","to study"], 쉬어요:["쉬다","to rest"], 읽어요:["읽다","to read"], 마셔요:["마시다","to drink"],
    먹어요:["먹다","to eat"], 씻어요:["씻다","to wash"], 들어요:["듣다","to listen to"],
    자기:["자다","to sleep"], 먹기:["먹다","to eat"], 공부하기:["공부하다","to study"],
    먹은:["먹다","to eat"], 운동한:["운동하다","to exercise"], 공부한:["공부하다","to study"], 읽은:["읽다","to read"]
  };
  function parts(answer, target) {
    return answer.split(" ").map(text => {
      if (text === "전에" || text === "후에") return { text, gloss: text === "전에" ? "before" : "after" };
      if (Array.isArray(words[text])) {
        const [base, en] = words[text];
        const use = text.endsWith("요") ? "polite present" : text.endsWith("기") ? "action + 기 for “before”" : "completed action + 후에 for “after”";
        return { text, base, en, gloss: base + " · " + en + " · " + use };
      }
      const [, base, ending] = text.match(/^(.+?)(에서|에|가|이|을|를)?$/);
      const role = { 에서:"where the action happens", 에:target === stay ? "the location" : "the destination", 가:"the subject", 이:"the subject", 을:"the object", 를:"the object" }[ending];
      return { text, base, en:words[base], gloss: words[base] + (role ? " · " + ending + " marks " + role : "") };
    });
  }

  // Choice distractors change a single construction. Translations list natural alternatives.
  function add(day, target, prompt, answer, wrong, alternatives = []) {
    const items = units[day - 1].items;
    const sec = wrong ? "C" : "X";
    const id = "begin" + day + "-" + items.length + "-" + sec;
    const item = { id, unit:day - 1, point:target.id, prompt, answer, sec, type:wrong ? "choice" : "typed",
      parts:parts(answer, target), alternatives };
    if (wrong) {
      item.ans = [1,0,2,1,2][items.length];
      item.choices = wrong.slice();
      item.choices.splice(item.ans, 0, answer);
    }
    items.push(item);
  }
  add(1, go, "I go to the library.", "도서관에 가요", ["도서관에 있어요","도서관에서 공부해요"]);
  add(1, stay, "My friend is at school.", "친구가 학교에 있어요", ["친구가 학교를 있어요","친구가 학교에서 있어요"]);
  add(1, act, "I study at home.", "집에서 공부해요", ["집에 공부해요","집을 공부해요"]);
  add(1, stay, "My friend isn’t in the classroom.", "친구가 교실에 없어요", ["친구가 교실에서 없어요","친구가 교실을 없어요"]);
  add(1, act, "I drink water at school.", "학교에서 물을 마셔요", ["학교에 물을 마셔요","학교를 물을 마셔요"]);
  add(1, go, "I go to school.", "학교에 가요", null, ["학교로 가요"]);
  add(1, stay, "I’m at home.", "집에 있어요");
  add(1, act, "I study at the library.", "도서관에서 공부해요");
  add(1, go, "A friend comes to my house.", "친구가 집에 와요", null, ["친구가 우리 집에 와요","친구가 제 집에 와요","집에 친구가 와요"]);
  add(1, stay, "My friend is at the café.", "친구가 카페에 있어요", null, ["카페에 친구가 있어요","제 친구가 카페에 있어요"]);
  add(1, act, "I read a book at school.", "학교에서 책을 읽어요", null, ["책을 학교에서 읽어요"]);
  add(1, stay, "My friend isn’t at home.", "친구가 집에 없어요", null, ["집에 친구가 없어요","제 친구가 집에 없어요"]);
  add(1, act, "I drink coffee at the café.", "카페에서 커피를 마셔요", null, ["커피를 카페에서 마셔요"]);

  add(2, beforeN, "I rest before class.", "수업 전에 쉬어요", ["수업기 전에 쉬어요","수업 후에 쉬어요"]);
  add(2, beforeV, "I drink water before going to bed.", "자기 전에 물을 마셔요", ["자 전에 물을 마셔요","잔 후에 물을 마셔요"]);
  add(2, afterN, "I study after the meeting.", "회의 후에 공부해요", ["회의 전에 공부해요","회의은 후에 공부해요"]);
  add(2, afterV, "I rest after studying.", "공부한 후에 쉬어요", ["공부하은 후에 쉬어요","공부하기 전에 쉬어요"]);
  add(2, afterV, "I drink water after eating.", "밥을 먹은 후에 물을 마셔요", ["밥을 먹 후에 물을 마셔요","밥을 먹기 전에 물을 마셔요"]);
  add(2, beforeN, "I drink coffee before class.", "수업 전에 커피를 마셔요");
  add(2, beforeV, "I wash my hands before eating.", "밥을 먹기 전에 손을 씻어요", null, ["먹기 전에 손을 씻어요","식사하기 전에 손을 씻어요","식사 전에 손을 씻어요"]);
  add(2, afterN, "I go home after the meeting.", "회의 후에 집에 가요", null, ["회의가 끝난 후에 집에 가요"]);
  add(2, afterV, "I rest after reading a book.", "책을 읽은 후에 쉬어요");
  add(2, beforeN, "I drink water before the exam.", "시험 전에 물을 마셔요");
  add(2, beforeV, "I listen to music before studying.", "공부하기 전에 음악을 들어요", null, ["공부 전에 음악을 들어요"]);
  add(2, afterN, "I rest after class.", "수업 후에 쉬어요", null, ["수업이 끝난 후에 쉬어요"]);
  add(2, afterV, "I go home after exercising.", "운동한 후에 집에 가요", null, ["운동 후에 집에 가요"]);
  add(2, go, "I go to the park.", "공원에 가요", null, ["공원으로 가요"]);
  add(2, stay, "My friend is in the classroom.", "친구가 교실에 있어요", null, ["교실에 친구가 있어요","제 친구가 교실에 있어요"]);
  add(2, act, "I eat at the restaurant.", "식당에서 밥을 먹어요", null, ["식당에서 먹어요","식당에서 식사해요","밥을 식당에서 먹어요"]);
  add(2, act, "I drink milk at home.", "집에서 우유를 마셔요", null, ["우유를 집에서 마셔요"]);

  function grade(item, given) {
    let spacing;
    const variants = [item.answer, ...item.alternatives];
    if (item.answer.startsWith("친구가 ")) variants.push(item.answer.replace("친구가", "친구는"));
    for (const sentence of variants) {
      const subjects = item.prompt.startsWith("I ") || item.prompt.startsWith("I’m") ? ["", "저는 ", "제가 ", "나는 ", "내가 "] : [""];
      for (const subject of subjects) {
        const answer = subject + sentence;
        const result = drill.check(given, answer);
        // Never reorder a time clause or move an object into a different clause.
        if (result.verdict === "right" && !result.reordered) return { verdict:"right", answer };
        if (result.verdict === "spacing") spacing = { ...result, answer };
      }
    }
    return spacing || { verdict:"wrong", answer:item.answer };
  }
  function today({ records, vocabDay, today }) {
    const entries = Object.keys(records).map(id => ({ ...drill.parseTaskId(id), id, record:records[id] }));
    for (let from = 0; from < units.length; from++) {
      const existing = entries.find(t => t.from === from && t.record);
      if (existing?.record.status === "done" && (existing.day < vocabDay || existing.record.completedOn < today)) continue;
      const task = existing || { id:drill.taskIdOf(from, vocabDay, from, from + 1), from, to:from + 1, day:vocabDay };
      task.status = !existing ? "not-started" : existing.record.status === "done" ? "completed" : "in-progress";
      return { task };
    }
    return { task:null, finished:true };
  }
  return { units, byId, grade, today, STORE:"topik-i-guide-grammar-beginning",
    sections:{ C:{ ko:"맞는 문장을 고르세요.", en:"Choose the correct Korean sentence" },
      X:{ ko:"한국어로 쓰세요.", en:"Translate into polite Korean (요)" } } };
});
