/*
  moon-korean-grammar-data.js
  ----------------------------------------------------------------------------
  Grammar bank and test data for moon-korean.html, built unit by unit from
  Korean Grammar in Use: Beginning (Darakwon).

  Add future units by appending another object to UNITS.
  Each question carries `vocab`: [[baseForm, english], ...] for every content
  word needed to read or complete the item, excluding the target grammar
  particle itself.
*/
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.MoonKoreanGrammarData = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const UNITS = [
    {
      id: "unit-3",
      n: 3,
      code: "UNIT 3",
      ko: "조사",
      en: "Particles",
      label: "Unit 3 · Particles (조사)",
      source: "Korean Grammar in Use: Beginning",
      pages: "68–118",
      bundles: [
        {
          id: "u3-01",
          unit: 3,
          n: 1,
          title: "N이/가",
          pages: "68–70",
          meaning: "Marks the subject of a sentence, emphasizes the subject, or introduces new information.",
          form: "Noun ending in consonant + 이 (과일이, 방이, 동생이). Noun ending in vowel + 가 (날씨가, 친구가, 학교가). Contractions: 나 + 가 → 내가, 저 + 가 → 제가, 누구 + 가 → 누가.",
          ex: [
            ["날씨가 좋아요.", "The weather is nice."],
            ["과일이 너무 비싸요.", "The fruit is too expensive."],
            ["옛날에 한 남자가 살았어요.", "Once upon a time, there lived a man."]
          ],
          dialogue: [
            "A: 어디가 아파요?",
            "B: 배가 아파요."
          ],
          compare: "Check It Out: 나 + 가 → 내가 (not 나가), 저 + 가 → 제가 (not 저가), 누구 + 가 → 누가 (not 누구가). 이/가 introduces new information or emphasizes who/what; 은/는 marks the topic or contrast."
        },
        {
          id: "u3-02",
          unit: 3,
          n: 2,
          title: "N은/는",
          pages: "71–73",
          meaning: "Marks the topic of a sentence ('as for / regarding'), refers to previously mentioned information, or contrasts two things.",
          form: "Noun ending in consonant + 은 (제 이름은, 서울은, 동생은). Noun ending in vowel + 는 (저는, 어머니는, 학교는). Can attach to subjects, objects, or location expressions (서울에는) for contrast.",
          ex: [
            ["저는 한국 사람입니다.", "I am Korean."],
            ["형은 키가 커요. 동생은 키가 작아요.", "My older brother is tall. My younger brother is short."],
            ["사과는 없어요. 배는 있어요.", "We don't have apples, but we do have pears."]
          ],
          dialogue: [
            "A: 부모님 직업이 뭐예요?",
            "B: 아버지는 회사원이에요. 그리고 어머니는 선생님이에요."
          ],
          compare: "이/가 introduces new information; 은/는 refers back to known/old information or sets up a contrast between two subjects, objects, or places."
        },
        {
          id: "u3-03",
          unit: 3,
          n: 3,
          title: "N을/를",
          pages: "74–75",
          meaning: "Marks the direct object of an action verb.",
          form: "Noun ending in consonant + 을 (물을, 신문을, 음악을, 옷을). Noun ending in vowel + 를 (커피를, 영화를, 친구를, 노래를). Used with transitive verbs such as 먹다, 마시다, 좋아하다, 읽다, 보다, 만나다, 사다, 배우다, 쓰다.",
          ex: [
            ["아버지가 신문을 읽어요.", "Dad reads the newspaper."],
            ["친구가 영화를 봐요.", "My friend watches a movie."],
            ["요코 씨가 음악을 들어요.", "Yoko listens to music."]
          ],
          dialogue: [
            "A: 무엇을 배워요?",
            "B: 한국어를 배워요."
          ],
          compare: "Check It Out: Dropping 을/를 from N을/를 하다 yields one-word verbs (공부를 하다 → 공부하다, 운동을 하다 → 운동하다). 무엇을 해요? shortens to 뭐를 해요? → 뭘 해요? → 뭐 해요?"
        },
        {
          id: "u3-04",
          unit: 3,
          n: 4,
          title: "N와/과, N(이)랑, N하고",
          pages: "76–77",
          meaning: "Lists nouns ('and') or marks the person you do an action with ('together with').",
          form: "Consonant + 과 / 이랑 (신문과, 동생이랑). Vowel + 와 / 랑 (의자와, 모자랑). Any noun + 하고 (옷하고, 우유하고). 와/과 is mainly written/formal; (이)랑 and 하고 are conversational. Often followed by 같이/함께 when meaning 'with'.",
          ex: [
            ["저는 수박과 딸기를 좋아해요.", "I like watermelons and strawberries."],
            ["어제 가방이랑 모자를 샀어요.", "Yesterday, I bought a bag and a hat."],
            ["내일 친구하고 같이 영화를 볼 거예요.", "I plan to see a movie together with my friend tomorrow."]
          ],
          dialogue: [
            "A: 교실에 누가 있습니까?",
            "B: 선생님과 학생들이 있습니다."
          ],
          compare: "Check It Out: (이)랑 and 하고 can also attach to the last noun in a list (옷이랑 가방이랑 사요), but 와/과 cannot (옷과 가방과 사요 ×). Do not mix 와/과, (이)랑, and 하고 in the same list."
        },
        {
          id: "u3-05",
          unit: 3,
          n: 5,
          title: "N의",
          pages: "78–80",
          meaning: "Shows possession or belonging ('of', N's).",
          form: "Noun + 의 between possessor and possessed noun (친구의 책, 선생님의 가방). Pronounced [의] or [에] (most commonly [에]). Often omitted in speech. Pronoun contractions: 나의 → 내, 저의 → 제, 너의 → 네.",
          ex: [
            ["이것은 친구의 책이에요.", "This is my friend's book."],
            ["제 이름은 이민우예요.", "My name is Lee Minu."],
            ["이분은 선생님의 어머니예요.", "This person is the teacher's mother."]
          ],
          dialogue: [
            "A: 이것은 누구의 우산입니까?",
            "B: 동생의 우산입니다."
          ],
          compare: "Check It Out: Use 우리 (or humble 저희) instead of 내/제 for shared groups and family (우리 집, 우리 가족, 우리 학교, 우리 어머니), except 동생 (내/제 동생). For one's country, always use 우리나라 (not 저희 나라)."
        },
        {
          id: "u3-06",
          unit: 3,
          n: 6,
          title: "N에 ①",
          pages: "81–82",
          meaning: "Marks a destination/direction ('to') with movement verbs, or a static location ('in / on / at') with 있다/없다.",
          form: "Place noun + 에. Used with movement verbs (가다, 오다, 다니다, 돌아가다, 도착하다, 올라가다, 내려가다) and existence verbs (있다, 없다).",
          ex: [
            ["매일 회사에 가요.", "I go to the company every day."],
            ["동생이 대학교에 다녀요.", "My younger sibling attends university."],
            ["지금 집에 어머니와 동생이 있어요.", "Right now my mother and younger sibling are at home."]
          ],
          dialogue: [
            "A: 어디에 가요?",
            "B: 백화점에 가요."
          ],
          compare: "Use 에 for destination or static location (집에 있어요, 학교에 가요); use 에서 for the place where an action happens (학교에서 공부해요)."
        },
        {
          id: "u3-07",
          unit: 3,
          n: 7,
          title: "N에 ②",
          pages: "83–85",
          meaning: "Marks the time when an action or event occurs ('at / on / in').",
          form: "Time noun + 에 (8시에, 3월 2일에, 토요일에, 주말에, 아침에, 여름에). Can combine with 는/도 (에는, 에도). Never attach 에 to 그제, 어제, 오늘, 내일, 모레, or 언제.",
          ex: [
            ["저는 아침 8시에 일어나요.", "I wake up at 8:00 in the morning."],
            ["토요일에 만나요.", "Let's meet on Saturday."],
            ["내일 영화를 볼 거예요.", "I will watch a movie tomorrow. (no 에 on 내일)"]
          ],
          dialogue: [
            "A: 보통 몇 시에 자요?",
            "B: 보통 밤 11시에 자요."
          ],
          compare: "Check It Out: When multiple time nouns appear together, attach 에 only to the final one (다음 주 토요일 오전 10시에 만나요). Do not use 에 with 어제, 오늘, 내일, 모레, 그제, or 언제."
        },
        {
          id: "u3-08",
          unit: 3,
          n: 8,
          title: "N에서",
          pages: "86–88",
          meaning: "Marks the location where an action takes place ('at / in').",
          form: "Location noun + 에서 + action verb (도서관에서 공부해요, 식당에서 밥을 먹어요, 우체국에서 편지를 보내요).",
          ex: [
            ["도서관에서 공부해요.", "I study at the library."],
            ["식당에서 밥을 먹을 거예요.", "I will eat at the restaurant."],
            ["우체국에서 편지를 보내요.", "I send a letter at the post office."]
          ],
          dialogue: [
            "A: 내일 뭐 할 거예요?",
            "B: 도서관에서 공부할 거예요."
          ],
          compare: "What's the Difference (에 vs 에서): 에 marks static existence or destination (시청은 서울에 있어요, 식당에 가요); 에서 marks where an action occurs (식당에서 밥을 먹어요). With 살다, both 에 and 에서 are fine (서울에/에서 살아요)."
        },
        {
          id: "u3-09",
          unit: 3,
          n: 9,
          title: "N에서 N까지, N부터 N까지",
          pages: "89–90",
          meaning: "Expresses a spatial or temporal range ('from … to / until …').",
          form: "Places normally take N에서 N까지 (집에서 학교까지); times normally take N부터 N까지 (오전 9시부터 오후 5시까지, 월요일부터 금요일까지). Both can sometimes be used interchangeably.",
          ex: [
            ["학교에서 집까지 걸어왔어요.", "I walked home from school."],
            ["서울에서 부산까지 시간이 얼마나 걸려요?", "How long does it take from Seoul to Busan?"],
            ["오전 9시부터 오후 5시까지 일해요.", "I work from 9:00 A.M. until 5:00 P.M."]
          ],
          dialogue: [
            "A: 여기에서 학교까지 멀어요?",
            "B: 네, 버스로 한 시간쯤 걸려요."
          ],
          compare: "에서 ~ 까지 is the default for distance/place ranges; 부터 ~ 까지 is the default for time ranges (days, hours, months)."
        },
        {
          id: "u3-10",
          unit: 3,
          n: 10,
          title: "N에게/한테",
          pages: "91–93",
          meaning: "Marks a person or animal as the recipient or target of an action ('to').",
          form: "Person or animal noun + 에게 (written/neutral) or 한테 (colloquial). For plants, objects, or places, use 에 instead (나무에 물을 줘요, 사무실에 전화해요). Honorific: 께 (+ 드리다). Source ('from a person'): 에게(서)/한테(서).",
          ex: [
            ["선생님이 학생들에게 한국어를 가르칩니다.", "The teacher teaches Korean to the students."],
            ["동생이 개한테 밥을 줘요.", "My younger sibling feeds the dog."],
            ["꽃에 물을 줍니다.", "I water the flowers. (plant → 에)"]
          ],
          dialogue: [
            "A: 누구한테 편지를 써요?",
            "B: 고향 친구한테 편지를 써요."
          ],
          compare: "Check It Out: Use 에게/한테 for people and animals, 에 for plants/things/places, and 께 for respected elders (할아버지께 선물을 드렸어요). Use 에게(서)/한테(서) with 받다/배우다 for 'from'."
        },
        {
          id: "u3-11",
          unit: 3,
          n: 11,
          title: "N도",
          pages: "94–96",
          meaning: "Adds an item to one already mentioned ('also / too').",
          form: "Noun + 도. Replaces 이/가, 은/는, and 을/를 completely (친구도 ○, 친구는도 ×; 딸기도 ○, 딸기를도 ×). Stacks AFTER other particles like 에, 에서, 에게 (미국에도, 도서관에서도, 동생에게도).",
          ex: [
            ["아버지는 키가 커요. 그리고 저도 키가 커요.", "My father is tall. And I am tall, too."],
            ["사과를 좋아해요. 그리고 딸기도 좋아해요.", "I like apples. And I like strawberries, too."],
            ["집에서 공부해요. 그리고 도서관에서도 공부해요.", "I study at home. And I study at the library, too."]
          ],
          dialogue: [
            "A: 요즘 무엇을 배워요?",
            "B: 한국어를 배워요. 그리고 태권도도 배워요."
          ],
          compare: "Drop 이/가, 은/는, 을/를 before 도, but keep 에, 에서, 에게 before 도 (에도, 에서도, 에게도)."
        },
        {
          id: "u3-12",
          unit: 3,
          n: 12,
          title: "N만",
          pages: "97–98",
          meaning: "Restricts to one item to the exclusion of others ('only / just').",
          form: "Noun + 만. Replaces 이/가, 은/는, 을/를 (or precedes them: 만이, 만은, 만을). Comes AFTER other particles like 에, 에서, 에게, 까지 (학교에서만, 친구에게만, 12시까지만).",
          ex: [
            ["오늘 학교에 동생만 왔어요.", "Today, only my younger sibling came to school."],
            ["5분만 기다려 주세요.", "Please wait for just five minutes."],
            ["우리 딸은 학교에서만 공부해요.", "Our daughter studies only at school."]
          ],
          dialogue: [
            "A: 커피에 설탕과 크림 다 넣으세요?",
            "B: 설탕만 넣어 주세요."
          ],
          compare: "With other particles, 만 goes AFTER them (에서만 ○, 만에서 ×; 에게만 ○, 만에게 ×). Unlike 밖에, 만 works in both positive and negative sentences and in imperatives."
        },
        {
          id: "u3-13",
          unit: 3,
          n: 13,
          title: "N밖에",
          pages: "99–101",
          meaning: "Expresses 'only / nothing but' with a feeling of 'few / little', always paired with a negative predicate.",
          form: "Noun + 밖에 + negative verb (안, 못, 없어요, 몰라요). Cannot be followed by 아니다, imperatives (-지 마세요), or propositives (-지 맙시다).",
          ex: [
            ["사과가 한 개밖에 안 남았어요.", "There is only one apple left."],
            ["냉장고에 우유밖에 없어요.", "There is nothing but milk in the refrigerator."],
            ["어려워서 다섯 쪽밖에 못 읽었어요.", "It was difficult, so I could only read five pages."]
          ],
          dialogue: [
            "A: 시간이 얼마나 남았어요?",
            "B: 10분밖에 안 남았어요."
          ],
          compare: "What's the Difference (밖에 vs 만): 밖에 requires a negative predicate (과일밖에 안 샀어요 ○, 과일밖에 샀어요 ×); 만 works in positive sentences (과일만 샀어요) and negative sentences with a different meaning (과일만 안 샀어요 = bought everything except fruit)."
        },
        {
          id: "u3-14",
          unit: 3,
          n: 14,
          title: "N(으)로",
          pages: "102–104",
          meaning: "Marks direction ('toward'), means of transport ('by'), tool/instrument ('with'), or material ('from / out of').",
          form: "Vowel or ㄹ final consonant + 로 (버스로, 비행기로, 지하철로, 쌀로, 칼로). Other consonants + 으로 (오른쪽으로, 왼쪽으로, 젓가락으로, 트럭으로). For verb-based movement, use V-아/어서 (걸어서, 운전해서).",
          ex: [
            ["여기에서 오른쪽으로 가세요.", "Please go to the right from here."],
            ["서울에서 제주도까지 비행기로 가요.", "I go from Seoul to Jeju Island by airplane."],
            ["한국 사람은 숟가락으로 밥을 먹어요.", "Koreans eat rice with a spoon."]
          ],
          dialogue: [
            "A: 서울에서 부산에 어떻게 가요?",
            "B: 기차로 가세요. 기차가 빨라요."
          ],
          compare: "What's the Difference: (으)로 가다 focuses on direction (오른쪽으로 가세요 ○, 오른쪽에 가세요 ×), while 에 가다 focuses on the destination. Watch the ㄹ rule: 지하철로 (not 지하철으로)."
        },
        {
          id: "u3-15",
          unit: 3,
          n: 15,
          title: "N(이)나 ①",
          pages: "105–106",
          meaning: "Connects nouns as alternatives ('or').",
          form: "Noun ending in consonant + 이나 (빵이나, 물이나, 공원이나). Noun ending in vowel + 나 (주스나, 바다나, 구두나). Replaces 이/가 and 을/를 on the first noun. With 에/에서/에게, attach that particle to the final noun (산이나 바다에) or both (산에나 바다에).",
          ex: [
            ["아침에 빵이나 밥을 먹어요.", "In the mornings, I eat bread or rice."],
            ["목이 말라요. 물이나 주스 주세요.", "I'm thirsty. Please give me water or juice."],
            ["도서관이나 공원에서 책을 읽을 거예요.", "I will read a book at the library or the park."]
          ],
          dialogue: [
            "A: 무엇을 살 거예요?",
            "B: 구두나 가방을 살 거예요."
          ],
          compare: "N(이)나 ① connects nouns ('or'); for verbs and adjectives, use V/A-거나 instead."
        },
        {
          id: "u3-16",
          unit: 3,
          n: 16,
          title: "N(이)나 ②",
          pages: "107–109",
          meaning: "Emphasizes that a number or amount is surprisingly large ('as many as / no less than').",
          form: "Quantity/counter ending in consonant + 이나 (두 시간이나, 다섯 번이나, 열 병이나). Ending in vowel + 나 (열 개나, 열 마리나, 30페이지나).",
          ex: [
            ["친구를 두 시간이나 기다렸어요.", "I waited for my friend for as long as two hours."],
            ["사과가 맛있어서 열 개나 먹었어요.", "The apples were tasty, so I ate as many as ten."],
            ["친구에게 다섯 번이나 전화했어요.", "I called my friend five whole times."]
          ],
          dialogue: [
            "A: 기차 시간이 얼마나 남았어요?",
            "B: 30분이나 남았어요."
          ],
          compare: "What's the Difference ((이)나 ② vs 밖에): (이)나 ② frames an amount as MORE than expected (물이 반이나 있어요); 밖에 frames it as LESS than expected and takes a negative verb (물이 반밖에 없어요)."
        },
        {
          id: "u3-17",
          unit: 3,
          n: 17,
          title: "N쯤",
          pages: "110–111",
          meaning: "Indicates an approximate number, quantity, price, or time ('about / around').",
          form: "Number/time/quantity noun + 쯤 (한 시쯤, 30분쯤, 20명쯤, 3,000원쯤). For approximate prices, N쯤 하다 is more common than N쯤이다 (얼마쯤 해요?).",
          ex: [
            ["파티에 20명쯤 왔어요.", "About 20 people came to the party."],
            ["공항에 한 시쯤 도착했어요.", "I arrived at the airport around 1 o'clock."],
            ["요즘 토마토가 3,000원쯤 해요.", "These days, tomatoes cost about 3,000 won."]
          ],
          dialogue: [
            "A: 학교에서 집까지 얼마나 걸려요?",
            "B: 버스로 30분쯤 걸려요."
          ],
          compare: "Check It Out: For prices, use N쯤 하다 rather than N쯤이다 (사과가 얼마쯤 해요? 2,000원쯤 해요)."
        },
        {
          id: "u3-18",
          unit: 3,
          n: 18,
          title: "N처럼, N같이",
          pages: "112–113",
          meaning: "Compares similarity in appearance or action ('like / as … as').",
          form: "Noun + 처럼 or Noun + 같이 (no space, same for consonant and vowel nouns: 가수처럼, 천사같이, 아기처럼, 엄마같이).",
          ex: [
            ["가수처럼 노래를 잘 불러요.", "He sings well like a singer."],
            ["아기처럼 웃어요.", "She smiles like a baby."],
            ["엄마같이 친절해요.", "She is as kind as a mother."]
          ],
          dialogue: [
            "A: 서울이 복잡해요?",
            "B: 네, 도쿄처럼 복잡해요."
          ],
          compare: "Check It Out: Common figurative expressions include 호랑이처럼 무섭다 (scary as a tiger), 토끼처럼 귀엽다 (cute as a rabbit), 거북이처럼 느리다 (slow as a turtle), 바다처럼 마음이 넓다 (generous as the sea)."
        },
        {
          id: "u3-19",
          unit: 3,
          n: 19,
          title: "N보다",
          pages: "114–115",
          meaning: "Marks the standard of comparison ('more … than / -er than').",
          form: "Standard noun + 보다 (비행기가 기차보다 빨라요 = 기차보다 비행기가 빨라요). Often paired with 더 (more) or 덜 (less), which may be omitted.",
          ex: [
            ["비행기가 기차보다 빨라요.", "Airplanes are faster than trains."],
            ["백화점이 시장보다 더 비싸요.", "The department store is more expensive than the market."],
            ["어제보다 오늘이 덜 추워요.", "Today is less cold than yesterday."]
          ],
          dialogue: [
            "A: 봄을 좋아해요, 여름을 좋아해요?",
            "B: 여름보다 봄을 더 좋아해요."
          ],
          compare: "The order of the compared item and N보다 can swap without changing the meaning: 동생이 언니보다 더 커요 = 언니보다 동생이 더 커요."
        },
        {
          id: "u3-20",
          unit: 3,
          n: 20,
          title: "N마다",
          pages: "116–118",
          meaning: "Expresses regular repetition ('every / once every') or 'every single one without exception'.",
          form: "Time or general noun + 마다 (일요일마다, 한 시간마다, 주말마다, 나라마다, 교실마다). Equivalent adverbs: 날마다 = 매일, 일주일마다 = 매주, 달마다 = 매월/매달, 해마다 = 매년. Special form: 집집마다 (not 집마다).",
          ex: [
            ["일요일마다 교회에 가요.", "I go to church every Sunday."],
            ["기차는 한 시간마다 있어요.", "The train comes once every hour."],
            ["나라마다 국기가 달라요.", "Every country has a different flag."]
          ],
          dialogue: [
            "A: 컴퓨터가 교실마다 있어요?",
            "B: 네, 모든 교실에 다 있어요."
          ],
          compare: "Check It Out: Use 집집마다 (not 집마다) for 'every household'. 날마다/일주일마다/달마다/해마다 correspond to 매일/매주/매달/매년."
        }
      ],
      questions: [
        /* ---- 01 N이/가 ---- */
        {
          id: "u3-01-f1", kind: "fill", bundle: "u3-01",
          q: "오늘 날씨( ) 아주 좋아요.",
          opts: ["이", "가", "을", "에서"], ans: 2,
          why: "날씨 ends in a vowel, so the subject particle is 가.",
          vocab: [["오늘", "today"], ["날씨", "weather"], ["아주", "very"], ["좋다", "to be good / nice"]]
        },
        {
          id: "u3-01-f2", kind: "fill", bundle: "u3-01",
          q: "시장에 과일( ) 정말 많아요.",
          opts: ["가", "를", "이", "로"], ans: 3,
          why: "과일 ends in the consonant ㄹ, so the subject particle is 이.",
          vocab: [["시장", "market"], ["과일", "fruit"], ["정말", "really"], ["많다", "to be many / a lot"]]
        },
        {
          id: "u3-01-t1", kind: "type", bundle: "u3-01",
          q: "fruit (as subject)",
          answer: "과일이",
          why: "Use the subject particle 이/가: 과일 ends in a consonant (ㄹ), so 과일이.",
          vocab: [["과일", "fruit"]]
        },
        {
          id: "u3-01-t2", kind: "type", bundle: "u3-01",
          q: "I — humble (as subject)",
          answer: "제가",
          why: "Use the subject particle 이/가: 저 + 가 contracts to 제가 (never 저가).",
          vocab: [["저", "I (humble)"]]
        },
        {
          id: "u3-01-m1", kind: "meaning", bundle: "u3-01",
          q: "어디가 아파요? — 배가 아파요.",
          under: "배가",
          opts: ["Marks the subject of the sentence", "Marks the direct object", "Marks the place of an action", "Marks a time range"], ans: 1,
          why: "이/가 marks the grammatical subject (배가 아파요 = my stomach hurts).",
          vocab: [["어디", "where"], ["아프다", "to hurt / be sick"], ["배", "stomach"]]
        },
        {
          id: "u3-01-d1", kind: "diff", bundle: "u3-01",
          q: "Choose the grammatically correct sentence for 'Who will clean up?'",
          opts: ["누구가 청소할 거예요?", "누가 청소할 거예요?", "누구이 청소할 거예요?", "저가 청소할 거예요?"], ans: 2,
          why: "누구 + 가 always contracts to 누가 (not 누구가 or 누구이).",
          vocab: [["누구", "who"], ["청소하다", "to clean"]]
        },

        /* ---- 02 N은/는 ---- */
        {
          id: "u3-02-f1", kind: "fill", bundle: "u3-02",
          q: "저( ) 한국 사람이에요.",
          opts: ["은", "는", "이", "을"], ans: 2,
          why: "저 ends in a vowel, so the topic particle is 는 (저는).",
          vocab: [["저", "I (humble)"], ["한국", "Korea"], ["사람", "person"]]
        },
        {
          id: "u3-02-f2", kind: "fill", bundle: "u3-02",
          q: "형은 키가 커요. 동생( ) 키가 작아요.",
          opts: ["는", "가", "은", "를"], ans: 3,
          why: "동생 ends in a consonant (ㅇ), so the contrasting topic particle is 은 (동생은).",
          vocab: [["형", "older brother"], ["키", "height"], ["크다", "to be tall / big"], ["동생", "younger sibling"], ["작다", "to be short / small"]]
        },
        {
          id: "u3-02-t1", kind: "type", bundle: "u3-02",
          q: "as for the name (topic)",
          answer: "이름은",
          why: "Use the topic particle 은/는: 이름 ends in a consonant (ㅁ), so 이름은.",
          vocab: [["이름", "name"]]
        },
        {
          id: "u3-02-t2", kind: "type", bundle: "u3-02",
          q: "as for mother (topic)",
          answer: "어머니는",
          why: "Use the topic particle 은/는: 어머니 ends in a vowel, so 어머니는.",
          vocab: [["어머니", "mother"]]
        },
        {
          id: "u3-02-m1", kind: "meaning", bundle: "u3-02",
          q: "축구는 좋아해요. 그렇지만 야구는 좋아하지 않아요.",
          under: "야구는",
          opts: ["Contrasts one item against another", "Shows possession", "Marks approximate quantity", "Marks the tool used"], ans: 1,
          why: "은/는 can attach to objects to contrast two items (soccer vs. baseball).",
          vocab: [["축구", "soccer"], ["좋아하다", "to like"], ["그렇지만", "however / but"], ["야구", "baseball"]]
        },
        {
          id: "u3-02-d1", kind: "diff", bundle: "u3-02",
          q: "Complete the second sentence referring back to the man already introduced: 옛날에 한 남자가 살았어요. 그 남자( ) 아이가 두 명 있었어요.",
          opts: ["가", "는", "을", "에서"], ans: 2,
          why: "이/가 introduces new information (한 남자가), while 은/는 refers back to known/old information (그 남자는).",
          vocab: [["옛날", "old days"], ["남자", "man"], ["살다", "to live"], ["아이", "child"], ["명", "counter for people"], ["있다", "to have / exist"]]
        },

        /* ---- 03 N을/를 ---- */
        {
          id: "u3-03-f1", kind: "fill", bundle: "u3-03",
          q: "아버지가 아침에 신문( ) 읽어요.",
          opts: ["를", "을", "이", "에"], ans: 2,
          why: "신문 ends in a consonant (ㄴ), so the object particle is 을.",
          vocab: [["아버지", "father"], ["아침", "morning"], ["신문", "newspaper"], ["읽다", "to read"]]
        },
        {
          id: "u3-03-f2", kind: "fill", bundle: "u3-03",
          q: "주말에 친구와 영화( ) 봐요.",
          opts: ["을", "이", "를", "는"], ans: 3,
          why: "영화 ends in a vowel, so the object particle is 를.",
          vocab: [["주말", "weekend"], ["친구", "friend"], ["영화", "movie"], ["보다", "to watch / see"]]
        },
        {
          id: "u3-03-t1", kind: "type", bundle: "u3-03",
          q: "music (as direct object)",
          answer: "음악을",
          why: "Use the object particle 을/를: 음악 ends in a consonant (ㄱ), so 음악을.",
          vocab: [["음악", "music"]]
        },
        {
          id: "u3-03-t2", kind: "type", bundle: "u3-03",
          q: "song (as direct object)",
          answer: "노래를",
          why: "Use the object particle 을/를: 노래 ends in a vowel, so 노래를.",
          vocab: [["노래", "song"]]
        },
        {
          id: "u3-03-m1", kind: "meaning", bundle: "u3-03",
          q: "카페에서 따뜻한 커피를 마셔요.",
          under: "커피를",
          opts: ["Marks the direct object of the verb", "Marks the subject", "Marks the direction of movement", "Marks the recipient"], ans: 1,
          why: "을/를 marks the noun receiving the action of the verb (마시다).",
          vocab: [["카페", "cafe"], ["따뜻하다", "to be warm"], ["커피", "coffee"], ["마시다", "to drink"]]
        },
        {
          id: "u3-03-d1", kind: "diff", bundle: "u3-03",
          q: "Which shortened one-word verb is formed correctly by omitting 을/를?",
          opts: ["공부하다", "좋아를 하다", "싫어를 하다", "책을하다"], ans: 1,
          why: "공부를 하다 → 공부하다 works because 공부 is a noun; 좋아하다/싫어하다 are already single verbs, not noun + 하다.",
          vocab: [["공부", "study"], ["하다", "to do"], ["좋아하다", "to like"], ["싫어하다", "to dislike"], ["책", "book"]]
        },

        /* ---- 04 N와/과, N(이)랑, N하고 ---- */
        {
          id: "u3-04-f1", kind: "fill", bundle: "u3-04",
          q: "가게에서 수박( ) 딸기를 샀어요.",
          opts: ["와", "과", "랑", "로"], ans: 2,
          why: "수박 ends in a consonant (ㄱ), so use 과 (or 이랑 / 하고).",
          vocab: [["가게", "shop / store"], ["수박", "watermelon"], ["딸기", "strawberry"], ["사다", "to buy"]]
        },
        {
          id: "u3-04-f2", kind: "fill", bundle: "u3-04",
          q: "어제 모자( ) 가방을 샀어요.",
          opts: ["과", "이랑", "랑", "으로"], ans: 3,
          why: "모자 ends in a vowel, so use 랑 (or 와 / 하고).",
          vocab: [["어제", "yesterday"], ["모자", "hat"], ["가방", "bag"], ["사다", "to buy"]]
        },
        {
          id: "u3-04-t1", kind: "type", bundle: "u3-04",
          q: "newspaper and …",
          answer: "신문과",
          alts: ["신문이랑", "신문하고"],
          why: "Use 와/과, (이)랑, or 하고: 신문 ends in a consonant (ㄴ), so 신문과, 신문이랑, or 신문하고.",
          vocab: [["신문", "newspaper"]]
        },
        {
          id: "u3-04-t2", kind: "type", bundle: "u3-04",
          q: "with my younger sibling",
          answer: "동생이랑",
          alts: ["동생하고", "동생과", "동생이랑 같이", "동생하고 같이", "동생과 같이"],
          why: "Use (이)랑, 하고, or 와/과: 동생 ends in a consonant (ㅇ), so 동생이랑, 동생하고, or 동생과.",
          vocab: [["동생", "younger sibling"]]
        },
        {
          id: "u3-04-m1", kind: "meaning", bundle: "u3-04",
          q: "내일 친구하고 같이 영화를 볼 거예요.",
          under: "친구하고",
          opts: ["Marks the person doing the action together with the subject", "Marks the place where the movie plays", "Marks a comparison standard", "Marks an approximate count"], ans: 1,
          why: "하고 (often with 같이/함께) marks the companion ('together with my friend').",
          vocab: [["내일", "tomorrow"], ["친구", "friend"], ["같이", "together"], ["영화", "movie"], ["보다", "to watch"]]
        },
        {
          id: "u3-04-d1", kind: "diff", bundle: "u3-04",
          q: "Which sentence uses listing particles correctly?",
          opts: ["옷과 가방과 사요.", "딸기와 바나나하고 귤을 좋아해요.", "바지랑 가방이랑 샀어요.", "의자과 책상이 있어요."], ans: 3,
          why: "(이)랑 and 하고 can attach to the final noun too, whereas 와/과 cannot, and listing particles should not be mixed in one list.",
          vocab: [["옷", "clothes"], ["가방", "bag"], ["사다", "to buy"], ["딸기", "strawberry"], ["바나나", "banana"], ["귤", "tangerine"], ["바지", "pants"], ["의자", "chair"], ["책상", "desk"]]
        },

        /* ---- 05 N의 ---- */
        {
          id: "u3-05-f1", kind: "fill", bundle: "u3-05",
          q: "이것은 선생님( ) 우산이에요.",
          opts: ["의", "을", "에서", "마다"], ans: 1,
          why: "의 connects the possessor (선생님) to the possessed noun (우산).",
          vocab: [["이것", "this thing"], ["선생님", "teacher"], ["우산", "umbrella"]]
        },
        {
          id: "u3-05-f2", kind: "fill", bundle: "u3-05",
          q: "저( ) 이름은 김민수입니다.",
          opts: ["가", "의", "를", "도"], ans: 2,
          why: "저의 (contracted to 제) means 'my (humble)'.",
          vocab: [["저", "I (humble)"], ["이름", "name"]]
        },
        {
          id: "u3-05-t1", kind: "type", bundle: "u3-05",
          q: "my (humble, contracted)",
          answer: "제",
          why: "저 + 의 contracts to 제 (e.g., 제 이름, 제 가방).",
          vocab: [["저", "I (humble)"]]
        },
        {
          id: "u3-05-t2", kind: "type", bundle: "u3-05",
          q: "friend's",
          answer: "친구의",
          why: "Attach the possessive particle 의 to the possessor noun → 친구의.",
          vocab: [["친구", "friend"]]
        },
        {
          id: "u3-05-m1", kind: "meaning", bundle: "u3-05",
          q: "그것은 동생의 지갑이에요.",
          under: "동생의",
          opts: ["Shows possession ('younger sibling's')", "Shows destination", "Shows contrast", "Shows means of transport"], ans: 1,
          why: "N의 expresses possession ('of' / N's).",
          vocab: [["그것", "that thing"], ["동생", "younger sibling"], ["지갑", "wallet"]]
        },
        {
          id: "u3-05-d1", kind: "diff", bundle: "u3-05",
          q: "Which expression is the natural Korean way to say 'my country'?",
          opts: ["저희 나라", "우리나라", "내의 나라", "제 나라의"], ans: 2,
          why: "For shared groups like home, family, school, and country, Korean uses 우리; for one's country, always use 우리나라 (not 저희 나라).",
          vocab: [["우리", "we / our"], ["저희", "we / our (humble)"], ["나라", "country"]]
        },

        /* ---- 06 N에 ① ---- */
        {
          id: "u3-06-f1", kind: "fill", bundle: "u3-06",
          q: "오늘 오후에 백화점( ) 가요.",
          opts: ["에서", "에", "을", "보다"], ans: 2,
          why: "With movement verbs like 가다, the destination takes 에.",
          vocab: [["오늘", "today"], ["오후", "afternoon"], ["백화점", "department store"], ["가다", "to go"]]
        },
        {
          id: "u3-06-f2", kind: "fill", bundle: "u3-06",
          q: "책상 위( ) 시계가 있어요.",
          opts: ["에서", "로", "에", "한테"], ans: 3,
          why: "With 있다/없다, the static location of an object takes 에.",
          vocab: [["책상", "desk"], ["위", "top / on"], ["시계", "clock / watch"], ["있다", "to exist / be"]]
        },
        {
          id: "u3-06-t1", kind: "type", bundle: "u3-06",
          q: "to the bookstore",
          answer: "서점에",
          alts: ["서점으로"],
          why: "Use 에 for a destination → 서점에 (서점으로 for direction 'toward' also works).",
          vocab: [["서점", "bookstore"]]
        },
        {
          id: "u3-06-t2", kind: "type", bundle: "u3-06",
          q: "at / to university (static or destination)",
          answer: "대학교에",
          why: "Use 에 for destination or static location (e.g., 대학교에 다녀요 / 있어요) → 대학교에.",
          vocab: [["대학교", "university"]]
        },
        {
          id: "u3-06-m1", kind: "meaning", bundle: "u3-06",
          q: "다음 달에 고향에 돌아가요.",
          under: "고향에",
          opts: ["Marks the destination of movement", "Marks where an action is performed", "Marks a time range", "Marks the tool used"], ans: 1,
          why: "돌아가다 is a movement verb, so 고향에 marks the destination ('to my hometown').",
          vocab: [["다음 달", "next month"], ["고향", "hometown"], ["돌아가다", "to return"]]
        },
        {
          id: "u3-06-d1", kind: "diff", bundle: "u3-06",
          q: "Choose the correct sentence for 'There is no umbrella at home.'",
          opts: ["집에서 우산이 없어요.", "집에 우산이 없어요.", "집으로 우산이 없어요.", "집에게 우산이 없어요."], ans: 2,
          why: "Static existence/non-existence with 있다/없다 always uses 에, not 에서.",
          vocab: [["집", "house / home"], ["우산", "umbrella"], ["없다", "to not exist / not have"]]
        },

        /* ---- 07 N에 ② ---- */
        {
          id: "u3-07-f1", kind: "fill", bundle: "u3-07",
          q: "저는 매일 아침 7시( ) 일어나요.",
          opts: ["에서", "에", "을", "로"], ans: 2,
          why: "Time nouns like 7시 take 에 to mark when an action happens.",
          vocab: [["저", "I (humble)"], ["매일", "every day"], ["아침", "morning"], ["시", "o'clock"], ["일어나다", "to wake up / get up"]]
        },
        {
          id: "u3-07-f2", kind: "fill", bundle: "u3-07",
          q: "우리 주말( ) 공원에서 만나요.",
          opts: ["에", "에서", "가", "보다"], ans: 1,
          why: "주말 (weekend) is a time noun and takes 에 (주말에).",
          vocab: [["우리", "we"], ["주말", "weekend"], ["공원", "park"], ["만나다", "to meet"]]
        },
        {
          id: "u3-07-t1", kind: "type", bundle: "u3-07",
          q: "on Saturday",
          answer: "토요일에",
          why: "Days of the week take the time particle 에 → 토요일에.",
          vocab: [["토요일", "Saturday"]]
        },
        {
          id: "u3-07-t2", kind: "type", bundle: "u3-07",
          q: "in winter",
          answer: "겨울에",
          why: "Seasons take the time particle 에 → 겨울에.",
          vocab: [["겨울", "winter"]]
        },
        {
          id: "u3-07-m1", kind: "meaning", bundle: "u3-07",
          q: "내년 6월에 고향에 돌아갈 거예요.",
          under: "6월에",
          opts: ["Marks the time when the event occurs", "Marks the destination", "Marks repetition ('every')", "Marks an approximation"], ans: 1,
          why: "6월에 marks the time ('in June').",
          vocab: [["내년", "next year"], ["월", "month"], ["고향", "hometown"], ["돌아가다", "to return"]]
        },
        {
          id: "u3-07-d1", kind: "diff", bundle: "u3-07",
          q: "Which sentence uses the time particle 에 correctly?",
          opts: ["어제에 친구를 만났어요.", "내일에 영화를 볼 거예요.", "다음 주 토요일 오전 10시에 만나요.", "언제에 한국에 왔어요?"], ans: 3,
          why: "Never attach 에 to 어제, 오늘, 내일, 모레, 그제, or 언제; and with multiple time nouns, put 에 only on the last one.",
          vocab: [["어제", "yesterday"], ["친구", "friend"], ["만나다", "to meet"], ["내일", "tomorrow"], ["영화", "movie"], ["다음 주", "next week"], ["토요일", "Saturday"], ["오전", "A.M. / morning"], ["언제", "when"], ["한국", "Korea"], ["오다", "to come"]]
        },

        /* ---- 08 N에서 ---- */
        {
          id: "u3-08-f1", kind: "fill", bundle: "u3-08",
          q: "내일 도서관( ) 공부할 거예요.",
          opts: ["에", "에서", "로", "에게"], ans: 2,
          why: "공부하다 is an action verb, so the place where it happens takes 에서.",
          vocab: [["내일", "tomorrow"], ["도서관", "library"], ["공부하다", "to study"]]
        },
        {
          id: "u3-08-f2", kind: "fill", bundle: "u3-08",
          q: "우체국( ) 편지를 보냈어요.",
          opts: ["에서", "에", "까지", "보다"], ans: 1,
          why: "보내다 (to send) is an action occurring at the post office, so use 에서.",
          vocab: [["우체국", "post office"], ["편지", "letter"], ["보내다", "to send"]]
        },
        {
          id: "u3-08-t1", kind: "type", bundle: "u3-08",
          q: "at the restaurant (doing an action)",
          answer: "식당에서",
          why: "Use 에서 for the place where an action happens → 식당에서.",
          vocab: [["식당", "restaurant / cafeteria"]]
        },
        {
          id: "u3-08-t2", kind: "type", bundle: "u3-08",
          q: "at the bank (doing an action)",
          answer: "은행에서",
          why: "Use 에서 for the place where an action happens → 은행에서.",
          vocab: [["은행", "bank"]]
        },
        {
          id: "u3-08-m1", kind: "meaning", bundle: "u3-08",
          q: "어제 극장에서 영화를 봤어요.",
          under: "극장에서",
          opts: ["Marks the place where the action took place", "Marks the destination of movement", "Marks the recipient of the action", "Marks the material used"], ans: 1,
          why: "에서 marks the location where an action (watching a movie) occurred.",
          vocab: [["어제", "yesterday"], ["극장", "theater"], ["영화", "movie"], ["보다", "to watch"]]
        },
        {
          id: "u3-08-d1", kind: "diff", bundle: "u3-08",
          q: "Choose the sentence that is INCORRECT.",
          opts: ["서울에 살아요.", "서울에서 살아요.", "식당에서 밥을 먹어요.", "식당에 밥을 먹어요."], ans: 4,
          why: "먹다 is an action verb and requires 에서 (식당에서 밥을 먹어요). 살다 allows both 에 and 에서.",
          vocab: [["서울", "Seoul"], ["살다", "to live"], ["식당", "restaurant"], ["밥", "meal / rice"], ["먹다", "to eat"]]
        },

        /* ---- 09 N에서 N까지, N부터 N까지 ---- */
        {
          id: "u3-09-f1", kind: "fill", bundle: "u3-09",
          q: "학교( ) 집까지 걸어왔어요.",
          opts: ["에서", "에", "로", "보다"], ans: 1,
          why: "For a physical range between two places, use N에서 N까지.",
          vocab: [["학교", "school"], ["집", "house / home"], ["걸어오다", "to walk here"]]
        },
        {
          id: "u3-09-f2", kind: "fill", bundle: "u3-09",
          q: "월요일( ) 금요일까지 회사에 가요.",
          opts: ["에", "부터", "까지", "마다"], ans: 2,
          why: "For a time range, use N부터 N까지 (from Monday until Friday).",
          vocab: [["월요일", "Monday"], ["금요일", "Friday"], ["회사", "company"], ["가다", "to go"]]
        },
        {
          id: "u3-09-t1", kind: "type", bundle: "u3-09",
          q: "from Seoul to Busan",
          answer: "서울에서 부산까지",
          alts: ["서울부터 부산까지"],
          why: "Place range normally uses Place에서 Place까지 → 서울에서 부산까지.",
          vocab: [["서울", "Seoul"], ["부산", "Busan"]]
        },
        {
          id: "u3-09-t2", kind: "type", bundle: "u3-09",
          q: "from 1:00 P.M. to 2:00",
          answer: "오후 1시부터 2시까지",
          alts: ["오후 1시부터 오후 2시까지", "오후 한 시부터 두 시까지"],
          why: "Time range uses Time부터 Time까지 → 오후 1시부터 2시까지.",
          vocab: [["오후", "afternoon / P.M."], ["시", "o'clock"]]
        },
        {
          id: "u3-09-m1", kind: "meaning", bundle: "u3-09",
          q: "도서관은 오전 10시부터 오후 4시까지 엽니다.",
          under: "오전 10시부터 오후 4시까지",
          opts: ["Gives the starting and ending time range", "Gives an approximate time", "Gives a repeated interval", "Gives a comparison"], ans: 1,
          why: "부터 ~ 까지 marks a time span from start to finish.",
          vocab: [["도서관", "library"], ["오전", "A.M."], ["오후", "P.M."], ["열다", "to open"]]
        },
        {
          id: "u3-09-d1", kind: "diff", bundle: "u3-09",
          q: "Which pair best completes: 집( ) 학교( ) 버스로 20분쯤 걸려요.",
          opts: ["에서 / 까지", "에 / 부터", "부터 / 에서", "까지 / 에서"], ans: 1,
          why: "From home to school uses 에서 (starting point) and 까지 (endpoint).",
          vocab: [["집", "home"], ["학교", "school"], ["버스", "bus"], ["분", "minute"], ["걸리다", "to take (time)"]]
        },

        /* ---- 10 N에게/한테 ---- */
        {
          id: "u3-10-f1", kind: "fill", bundle: "u3-10",
          q: "친구가 저( ) 생일 선물을 줬어요.",
          opts: ["에", "에게", "에서", "로"], ans: 2,
          why: "저 is a person receiving a gift, so use 에게 (or 한테).",
          vocab: [["친구", "friend"], ["저", "I (humble)"], ["생일", "birthday"], ["선물", "gift / present"], ["주다", "to give"]]
        },
        {
          id: "u3-10-f2", kind: "fill", bundle: "u3-10",
          q: "동생이 강아지( ) 밥을 줘요.",
          opts: ["한테", "에서", "으로", "보다"], ans: 1,
          why: "강아지 is a living creature (animal), so 한테 (or 에게) marks the recipient.",
          vocab: [["동생", "younger sibling"], ["강아지", "puppy"], ["밥", "food / meal"], ["주다", "to give"]]
        },
        {
          id: "u3-10-t1", kind: "type", bundle: "u3-10",
          q: "to the students",
          answer: "학생들에게",
          alts: ["학생들한테"],
          why: "Attach 에게 or 한테 to the recipient → 학생들에게 / 학생들한테.",
          vocab: [["학생", "student"]]
        },
        {
          id: "u3-10-t2", kind: "type", bundle: "u3-10",
          q: "to grandfather (honorific)",
          answer: "할아버지께",
          why: "For someone of higher status/age, use honorific 께 instead of 에게/한테 → 할아버지께.",
          vocab: [["할아버지", "grandfather"]]
        },
        {
          id: "u3-10-m1", kind: "meaning", bundle: "u3-10",
          q: "고향 친구한테 편지를 써요.",
          under: "친구한테",
          opts: ["Marks the person receiving the letter", "Marks where the letter is written", "Marks 'from a friend'", "Marks 'like a friend'"], ans: 1,
          why: "한테 is the colloquial equivalent of 에게 and marks the recipient ('to my friend').",
          vocab: [["고향", "hometown"], ["친구", "friend"], ["편지", "letter"], ["쓰다", "to write"]]
        },
        {
          id: "u3-10-d1", kind: "diff", bundle: "u3-10",
          q: "Choose the correct particle for a plant: 정원에서 꽃( ) 물을 줍니다.",
          opts: ["에게", "한테", "에", "께"], ans: 3,
          why: "에게/한테/께 are only for people and animals; plants, things, and places take 에 (꽃에 물을 줍니다).",
          vocab: [["정원", "garden"], ["꽃", "flower"], ["물", "water"], ["주다", "to give"]]
        },

        /* ---- 11 N도 ---- */
        {
          id: "u3-11-f1", kind: "fill", bundle: "u3-11",
          q: "저는 사과를 좋아해요. 그리고 수박( ) 좋아해요.",
          opts: ["을도", "도", "만", "보다"], ans: 2,
          why: "도 replaces 을/를 completely (수박도 ○, 수박을도 ×).",
          vocab: [["저", "I (humble)"], ["사과", "apple"], ["좋아하다", "to like"], ["그리고", "and"], ["수박", "watermelon"]]
        },
        {
          id: "u3-11-f2", kind: "fill", bundle: "u3-11",
          q: "집에서 공부해요. 그리고 도서관( ) 공부해요.",
          opts: ["도", "에서도", "도에서", "에도"], ans: 2,
          why: "With particles other than 이/가, 은/는, 을/를, keep the particle and add 도 after it (도서관에서도).",
          vocab: [["집", "home"], ["공부하다", "to study"], ["그리고", "and"], ["도서관", "library"]]
        },
        {
          id: "u3-11-t1", kind: "type", bundle: "u3-11",
          q: "friend too / also a friend",
          answer: "친구도",
          why: "Attach 도 directly, replacing 이/가 or 은/는 → 친구도.",
          vocab: [["친구", "friend"]]
        },
        {
          id: "u3-11-t2", kind: "type", bundle: "u3-11",
          q: "in Japan too",
          answer: "일본에도",
          alts: ["일본에서도"],
          why: "Keep 에 (or 에서) and attach 도 after it → 일본에도.",
          vocab: [["일본", "Japan"]]
        },
        {
          id: "u3-11-m1", kind: "meaning", bundle: "u3-11",
          q: "아버지는 키가 커요. 그리고 저도 키가 커요.",
          under: "저도",
          opts: ["Adds another subject sharing the same trait ('I also')", "Excludes everyone else ('only I')", "Contrasts two subjects", "Shows approximation"], ans: 1,
          why: "도 expresses addition ('also / too').",
          vocab: [["아버지", "father"], ["키", "height"], ["크다", "to be tall"], ["그리고", "and"], ["저", "I (humble)"]]
        },
        {
          id: "u3-11-d1", kind: "diff", bundle: "u3-11",
          q: "Which sentence combines 도 with another particle correctly?",
          opts: ["친구에게 선물을 주었어요. 동생도 선물을 주었어요.", "집에서 공부해요. 도서관도 공부해요.", "친구에게 선물을 주었어요. 동생에게도 선물을 주었어요.", "사과를 좋아해요. 딸기를도 좋아해요."], ans: 3,
          why: "Drop 을/를 before 도 (딸기도), but keep 에게/에서/에 before 도 (동생에게도, 도서관에서도).",
          vocab: [["친구", "friend"], ["선물", "gift"], ["주다", "to give"], ["동생", "younger sibling"], ["집", "home"], ["도서관", "library"], ["사과", "apple"], ["딸기", "strawberry"]]
        },

        /* ---- 12 N만 ---- */
        {
          id: "u3-12-f1", kind: "fill", bundle: "u3-12",
          q: "바빠서 5분( ) 기다려 주세요.",
          opts: ["만", "밖에", "보다", "마다"], ans: 1,
          why: "만 ('just / only') works in requests/imperatives; 밖에 cannot be used with imperatives.",
          vocab: [["바쁘다", "to be busy"], ["분", "minute"], ["기다리다", "to wait"]]
        },
        {
          id: "u3-12-f2", kind: "fill", bundle: "u3-12",
          q: "동생은 야채는 안 먹어요. 고기( ) 먹어요.",
          opts: ["밖에", "만", "처럼", "쯤"], ans: 2,
          why: "With a positive verb (먹어요), use 만 ('only eats meat').",
          vocab: [["동생", "younger sibling"], ["야채", "vegetables"], ["먹다", "to eat"], ["고기", "meat"]]
        },
        {
          id: "u3-12-t1", kind: "type", bundle: "u3-12",
          q: "only sugar",
          answer: "설탕만",
          alts: ["설탕밖에"],
          why: "Attach 만 directly to the noun → 설탕만.",
          vocab: [["설탕", "sugar"]]
        },
        {
          id: "u3-12-t2", kind: "type", bundle: "u3-12",
          q: "only at school (doing an action)",
          answer: "학교에서만",
          why: "With 에서, 만 comes AFTER the particle → 학교에서만 (never 학교만에서).",
          vocab: [["학교", "school"]]
        },
        {
          id: "u3-12-m1", kind: "meaning", bundle: "u3-12",
          q: "그 식당은 월요일만 쉬어요.",
          under: "월요일만",
          opts: ["Restricts the rest day to Monday alone ('only Monday')", "Means 'every Monday'", "Means 'around Monday'", "Means 'from Monday'"], ans: 1,
          why: "만 excludes all other options ('only on Mondays').",
          vocab: [["식당", "restaurant"], ["월요일", "Monday"], ["쉬다", "to rest / be closed"]]
        },
        {
          id: "u3-12-d1", kind: "diff", bundle: "u3-12",
          q: "Which particle order is grammatically correct?",
          opts: ["친구만에게 선물을 줬어요.", "학교만에서 공부해요.", "12시까지만 공부하고 자요.", "12시만까지 공부하고 자요."], ans: 3,
          why: "With particles other than 이/가, 은/는, 을/를, 만 must follow them: 에게만, 에서만, 까지만.",
          vocab: [["친구", "friend"], ["선물", "gift"], ["주다", "to give"], ["학교", "school"], ["공부하다", "to study"], ["시", "o'clock"], ["자다", "to sleep"]]
        },

        /* ---- 13 N밖에 ---- */
        {
          id: "u3-13-f1", kind: "fill", bundle: "u3-13",
          q: "냉장고에 우유( ) 없어요.",
          opts: ["밖에", "이나", "마다", "보다"], ans: 1,
          why: "밖에 + negative (없어요) means 'there is nothing but milk'.",
          vocab: [["냉장고", "refrigerator"], ["우유", "milk"], ["없다", "to not have / not exist"]]
        },
        {
          id: "u3-13-f2", kind: "fill", bundle: "u3-13",
          q: "어제 너무 바빠서 세 시간( ) 못 잤어요.",
          opts: ["이나", "밖에", "처럼", "부터"], ans: 2,
          why: "밖에 pairs with 못 잤어요 to emphasize how little sleep ('only three hours').",
          vocab: [["어제", "yesterday"], ["너무", "too / very"], ["바쁘다", "to be busy"], ["시간", "hour"], ["자다", "to sleep"]]
        },
        {
          id: "u3-13-t1", kind: "type", bundle: "u3-13",
          q: "nothing but one item (with negative verb)",
          answer: "한 개밖에",
          alts: ["1개밖에"],
          why: "Use 밖에 (always followed by a negative verb) → 한 개밖에.",
          vocab: [["하나", "one"], ["개", "counter for items"]]
        },
        {
          id: "u3-13-t2", kind: "type", bundle: "u3-13",
          q: "nothing but 10 minutes (with negative verb)",
          answer: "10분밖에",
          alts: ["십 분밖에"],
          why: "Use 밖에 (always followed by a negative verb) → 10분밖에.",
          vocab: [["분", "minute"]]
        },
        {
          id: "u3-13-m1", kind: "meaning", bundle: "u3-13",
          q: "사과가 한 개밖에 안 남았어요.",
          under: "한 개밖에 안",
          opts: ["Only one is left (feels like very few)", "As many as one is left", "About one is left", "Every apple is left"], ans: 1,
          why: "밖에 + negative conveys 'only / nothing but' with a sense of insufficiency.",
          vocab: [["사과", "apple"], ["개", "counter for items"], ["남다", "to remain / be left"]]
        },
        {
          id: "u3-13-d1", kind: "diff", bundle: "u3-13",
          q: "Which sentence uses 밖에 correctly?",
          opts: ["가게에서 과일밖에 샀어요.", "토마토를 조금밖에 사지 마세요.", "교실에 동생밖에 없어요.", "민우는 학생밖에 아니에요."], ans: 3,
          why: "밖에 must take a negative verb (안, 못, 없다, 모르다) and cannot be followed by positive verbs, 아니다, or imperatives (-지 마세요).",
          vocab: [["가게", "shop"], ["과일", "fruit"], ["사다", "to buy"], ["토마토", "tomato"], ["조금", "a little"], ["교실", "classroom"], ["동생", "younger sibling"], ["없다", "to not be"], ["학생", "student"]]
        },

        /* ---- 14 N(으)로 ---- */
        {
          id: "u3-14-f1", kind: "fill", bundle: "u3-14",
          q: "약국 앞에서 오른쪽( ) 가세요.",
          opts: ["로", "으로", "에", "에서"], ans: 2,
          why: "오른쪽 ends in ㄱ (not a vowel or ㄹ), so use 으로 → 오른쪽으로.",
          vocab: [["약국", "pharmacy"], ["앞", "front"], ["오른쪽", "right side"], ["가다", "to go"]]
        },
        {
          id: "u3-14-f2", kind: "fill", bundle: "u3-14",
          q: "학교까지 지하철( ) 갈 거예요.",
          opts: ["으로", "로", "에게", "보다"], ans: 2,
          why: "지하철 ends in ㄹ, so attach 로 (not 으로) → 지하철로.",
          vocab: [["학교", "school"], ["지하철", "subway"], ["가다", "to go"]]
        },
        {
          id: "u3-14-t1", kind: "type", bundle: "u3-14",
          q: "by airplane",
          answer: "비행기로",
          why: "Use (으)로 for transport/means: 비행기 ends in a vowel, so 비행기로.",
          vocab: [["비행기", "airplane"]]
        },
        {
          id: "u3-14-t2", kind: "type", bundle: "u3-14",
          q: "with a spoon (tool/means)",
          answer: "숟가락으로",
          why: "Use (으)로 for tools/means: 숟가락 ends in ㄱ (not ㄹ), so 숟가락으로.",
          vocab: [["숟가락", "spoon"]]
        },
        {
          id: "u3-14-m1", kind: "meaning", bundle: "u3-14",
          q: "이 빵은 밀가루로 만들었어요.",
          under: "밀가루로",
          opts: ["Marks the ingredient/material used ('from flour')", "Marks the destination", "Marks the time", "Marks the recipient"], ans: 1,
          why: "(으)로 marks materials/ingredients with 만들다 ('made from flour').",
          vocab: [["빵", "bread"], ["밀가루", "flour"], ["만들다", "to make"]]
        },
        {
          id: "u3-14-d1", kind: "diff", bundle: "u3-14",
          q: "Choose the sentence that is INCORRECT.",
          opts: ["왼쪽으로 가세요.", "버스으로 가요.", "가위로 종이를 잘라요.", "학교에서 집까지 걸어서 가요."], ans: 2,
          why: "버스 ends in a vowel, so it must be 버스로 (not 버스으로).",
          vocab: [["왼쪽", "left side"], ["버스", "bus"], ["가위", "scissors"], ["종이", "paper"], ["자르다", "to cut"], ["걷다", "to walk"]]
        },

        /* ---- 15 N(이)나 ① ---- */
        {
          id: "u3-15-f1", kind: "fill", bundle: "u3-15",
          q: "목이 말라요. 물( ) 주스 주세요.",
          opts: ["나", "이나", "과", "로"], ans: 2,
          why: "물 ends in a consonant (ㄹ), so 'or' is 이나 → 물이나.",
          vocab: [["목이 마르다", "to be thirsty"], ["물", "water"], ["주스", "juice"], ["주다", "to give"]]
        },
        {
          id: "u3-15-f2", kind: "fill", bundle: "u3-15",
          q: "방학에 바다( ) 산에 가고 싶어요.",
          opts: ["이나", "나", "밖에", "마다"], ans: 2,
          why: "바다 ends in a vowel, so 'or' is 나 → 바다나.",
          vocab: [["방학", "school vacation"], ["바다", "sea / ocean"], ["산", "mountain"], ["가다", "to go"]]
        },
        {
          id: "u3-15-t1", kind: "type", bundle: "u3-15",
          q: "bread or …",
          answer: "빵이나",
          why: "Use (이)나 for 'or': 빵 ends in a consonant (ㅇ), so 빵이나.",
          vocab: [["빵", "bread"]]
        },
        {
          id: "u3-15-t2", kind: "type", bundle: "u3-15",
          q: "dress shoes or …",
          answer: "구두나",
          why: "Use (이)나 for 'or': 구두 ends in a vowel, so 구두나.",
          vocab: [["구두", "dress shoes"]]
        },
        {
          id: "u3-15-m1", kind: "meaning", bundle: "u3-15",
          q: "도서관이나 공원에서 책을 읽을 거예요.",
          under: "도서관이나",
          opts: ["Offers a choice between two nouns ('library or park')", "Says the number is surprisingly high", "Says both places together ('and')", "Marks a starting point"], ans: 1,
          why: "N(이)나 ① links two noun alternatives ('or').",
          vocab: [["도서관", "library"], ["공원", "park"], ["책", "book"], ["읽다", "to read"]]
        },
        {
          id: "u3-15-d1", kind: "diff", bundle: "u3-15",
          q: "Which sentence uses (이)나 ('or') correctly with an object?",
          opts: ["빵을이나 밥을 먹어요.", "빵이나 밥을 먹어요.", "빵나 밥을 먹어요.", "빵거나 밥을 먹어요."], ans: 2,
          why: "(이)나 replaces 을/를 on the first noun (빵이나 밥을 먹어요), and -거나 is for verbs/adjectives, not nouns.",
          vocab: [["빵", "bread"], ["밥", "rice / meal"], ["먹다", "to eat"]]
        },

        /* ---- 16 N(이)나 ② ---- */
        {
          id: "u3-16-f1", kind: "fill", bundle: "u3-16",
          q: "친구를 두 시간( ) 기다렸어요.",
          opts: ["나", "이나", "밖에", "보다"], ans: 2,
          why: "시간 ends in a consonant (ㄴ), and the sentence is positive expressing 'as long as two hours' → 두 시간이나.",
          vocab: [["친구", "friend"], ["시간", "hour"], ["기다리다", "to wait"]]
        },
        {
          id: "u3-16-f2", kind: "fill", bundle: "u3-16",
          q: "사과가 너무 맛있어서 열 개( ) 먹었어요.",
          opts: ["이나", "나", "밖에", "쯤"], ans: 2,
          why: "개 ends in a vowel, so 'as many as ten' is 열 개나.",
          vocab: [["사과", "apple"], ["너무", "very / so"], ["맛있다", "to be delicious"], ["열", "ten"], ["개", "counter for items"], ["먹다", "to eat"]]
        },
        {
          id: "u3-16-t1", kind: "type", bundle: "u3-16",
          q: "as many as five times",
          answer: "다섯 번이나",
          alts: ["5번이나"],
          why: "Use (이)나 for 'as many as': 번 ends in a consonant (ㄴ), so 다섯 번이나.",
          vocab: [["다섯", "five"], ["번", "time / occurrence"]]
        },
        {
          id: "u3-16-t2", kind: "type", bundle: "u3-16",
          q: "as many as ten animals",
          answer: "열 마리나",
          alts: ["10마리나"],
          why: "Use (이)나 for 'as many as': 마리 ends in a vowel, so 열 마리나.",
          vocab: [["열", "ten"], ["마리", "counter for animals"]]
        },
        {
          id: "u3-16-m1", kind: "meaning", bundle: "u3-16",
          q: "기차 시간이 30분이나 남았어요.",
          under: "30분이나",
          opts: ["Emphasizes that 30 minutes is more than expected ('as much as')", "Means 'only 30 minutes'", "Means 'every 30 minutes'", "Means '30 minutes or'"], ans: 1,
          why: "N(이)나 ② expresses that a quantity exceeds expectation.",
          vocab: [["기차", "train"], ["시간", "time"], ["분", "minute"], ["남다", "to remain"]]
        },
        {
          id: "u3-16-d1", kind: "diff", bundle: "u3-16",
          q: "Someone thinks half a glass of water is MORE than expected. Which sentence matches?",
          opts: ["물이 반밖에 없어요.", "물이 반이나 있어요.", "물이 반만 없어요.", "물이 반쯤 없어요."], ans: 2,
          why: "(이)나 ② views the amount as more than expected (반이나 있어요), while 밖에 views it as less (반밖에 없어요).",
          vocab: [["물", "water"], ["반", "half"], ["있다", "to exist / have"], ["없다", "to not have"]]
        },

        /* ---- 17 N쯤 ---- */
        {
          id: "u3-17-f1", kind: "fill", bundle: "u3-17",
          q: "파티에 사람이 20명( ) 왔어요.",
          opts: ["쯤", "마다", "보다", "처럼"], ans: 1,
          why: "쯤 attaches to numbers/quantities to mean 'about / around'.",
          vocab: [["파티", "party"], ["사람", "person"], ["명", "counter for people"], ["오다", "to come"]]
        },
        {
          id: "u3-17-f2", kind: "fill", bundle: "u3-17",
          q: "공항에 한 시( ) 도착했어요.",
          opts: ["밖에", "쯤", "보다", "한테"], ans: 2,
          why: "한 시쯤 means 'around 1 o'clock'.",
          vocab: [["공항", "airport"], ["하나", "one"], ["시", "o'clock"], ["도착하다", "to arrive"]]
        },
        {
          id: "u3-17-t1", kind: "type", bundle: "u3-17",
          q: "about 30 minutes",
          answer: "30분쯤",
          alts: ["삼십 분쯤"],
          why: "Attach 쯤 directly to the time expression → 30분쯤.",
          vocab: [["분", "minute"]]
        },
        {
          id: "u3-17-t2", kind: "type", bundle: "u3-17",
          q: "about two months",
          answer: "두 달쯤",
          alts: ["2달쯤"],
          why: "Attach 쯤 directly to the duration → 두 달쯤.",
          vocab: [["둘", "two"], ["달", "month"]]
        },
        {
          id: "u3-17-m1", kind: "meaning", bundle: "u3-17",
          q: "요즘 사과가 3,000원쯤 해요.",
          under: "3,000원쯤",
          opts: ["Gives an approximate price ('about 3,000 won')", "Means 'only 3,000 won'", "Means 'more than 3,000 won'", "Means 'every 3,000 won'"], ans: 1,
          why: "N쯤 expresses approximation ('about / around').",
          vocab: [["요즘", "these days"], ["사과", "apple"], ["원", "won (currency)"]]
        },
        {
          id: "u3-17-d1", kind: "diff", bundle: "u3-17",
          q: "Which is the natural way to ask 'About how much are apples these days?'",
          opts: ["사과가 요즘 얼마쯤 해요?", "사과가 요즘 얼마마다 해요?", "사과가 요즘 얼마밖에 해요?", "사과가 요즘 얼마보다 해요?"], ans: 1,
          why: "For approximate prices, N쯤 하다 (얼마쯤 해요?) is the standard pattern.",
          vocab: [["사과", "apple"], ["요즘", "these days"], ["얼마", "how much"]]
        },

        /* ---- 18 N처럼, N같이 ---- */
        {
          id: "u3-18-f1", kind: "fill", bundle: "u3-18",
          q: "우리 언니는 가수( ) 노래를 잘 불러요.",
          opts: ["처럼", "보다", "마다", "쯤"], ans: 1,
          why: "처럼 (or 같이) means 'like a singer'.",
          vocab: [["언니", "older sister"], ["가수", "singer"], ["노래", "song"], ["잘", "well"], ["부르다", "to sing"]]
        },
        {
          id: "u3-18-f2", kind: "fill", bundle: "u3-18",
          q: "그 사람은 천사( ) 착해요.",
          opts: ["보다", "같이", "부터", "밖에"], ans: 2,
          why: "같이 (or 처럼) attaches directly to the noun ('as kind as an angel').",
          vocab: [["사람", "person"], ["천사", "angel"], ["착하다", "to be kind / good-natured"]]
        },
        {
          id: "u3-18-t1", kind: "type", bundle: "u3-18",
          q: "like a baby",
          answer: "아기처럼",
          alts: ["아기같이"],
          why: "Attach 처럼 or 같이 directly with no space → 아기처럼 / 아기같이.",
          vocab: [["아기", "baby"]]
        },
        {
          id: "u3-18-t2", kind: "type", bundle: "u3-18",
          q: "like family",
          answer: "가족같이",
          alts: ["가족처럼"],
          why: "Attach 같이 or 처럼 directly with no space → 가족같이 / 가족처럼.",
          vocab: [["가족", "family"]]
        },
        {
          id: "u3-18-m1", kind: "meaning", bundle: "u3-18",
          q: "우리 할아버지는 호랑이처럼 무서워요.",
          under: "호랑이처럼",
          opts: ["Compares similarity ('scary like a tiger')", "Compares degree ('scarier than a tiger')", "Marks possession", "Marks location"], ans: 1,
          why: "처럼/같이 expresses similarity ('like / as … as').",
          vocab: [["할아버지", "grandfather"], ["호랑이", "tiger"], ["무섭다", "to be scary"]]
        },
        {
          id: "u3-18-d1", kind: "diff", bundle: "u3-18",
          q: "Which sentence means 'Seoul is crowded like Tokyo'?",
          opts: ["서울은 도쿄보다 복잡해요.", "서울은 도쿄처럼 복잡해요.", "서울은 도쿄마다 복잡해요.", "서울은 도쿄쯤 복잡해요."], ans: 2,
          why: "처럼/같이 expresses similarity ('like'), whereas 보다 expresses 'more … than'.",
          vocab: [["서울", "Seoul"], ["도쿄", "Tokyo"], ["복잡하다", "to be crowded / complicated"]]
        },

        /* ---- 19 N보다 ---- */
        {
          id: "u3-19-f1", kind: "fill", bundle: "u3-19",
          q: "비행기가 기차( ) 더 빨라요.",
          opts: ["처럼", "보다", "마다", "쯤"], ans: 2,
          why: "보다 marks the standard of comparison ('faster than trains').",
          vocab: [["비행기", "airplane"], ["기차", "train"], ["더", "more"], ["빠르다", "to be fast"]]
        },
        {
          id: "u3-19-f2", kind: "fill", bundle: "u3-19",
          q: "저는 여름( ) 봄을 더 좋아해요.",
          opts: ["보다", "같이", "밖에", "에서"], ans: 1,
          why: "여름보다 봄을 더 좋아해요 means 'I like spring more than summer'.",
          vocab: [["저", "I (humble)"], ["여름", "summer"], ["봄", "spring"], ["더", "more"], ["좋아하다", "to like"]]
        },
        {
          id: "u3-19-t1", kind: "type", bundle: "u3-19",
          q: "than the market",
          answer: "시장보다",
          why: "Attach 보다 directly to the standard noun → 시장보다.",
          vocab: [["시장", "market"]]
        },
        {
          id: "u3-19-t2", kind: "type", bundle: "u3-19",
          q: "than yesterday",
          answer: "어제보다",
          why: "Attach 보다 directly to 어제 → 어제보다.",
          vocab: [["어제", "yesterday"]]
        },
        {
          id: "u3-19-m1", kind: "meaning", bundle: "u3-19",
          q: "어제보다 오늘이 덜 추워요.",
          under: "어제보다",
          opts: ["Sets yesterday as the comparison standard ('than yesterday')", "Means 'like yesterday'", "Means 'since yesterday'", "Means 'around yesterday'"], ans: 1,
          why: "N보다 marks the standard being compared against.",
          vocab: [["어제", "yesterday"], ["오늘", "today"], ["덜", "less"], ["춥다", "to be cold"]]
        },
        {
          id: "u3-19-d1", kind: "diff", bundle: "u3-19",
          q: "Which sentence means the EXACT same thing as '동생이 언니보다 더 커요'?",
          opts: ["언니가 동생보다 더 커요.", "언니보다 동생이 더 커요.", "동생보다 언니가 더 커요.", "언니처럼 동생이 커요."], ans: 2,
          why: "The subject (동생이) and the N보다 phrase (언니보다) can swap order without changing who is taller.",
          vocab: [["동생", "younger sibling"], ["언니", "older sister"], ["더", "more"], ["크다", "to be tall / big"]]
        },

        /* ---- 20 N마다 ---- */
        {
          id: "u3-20-f1", kind: "fill", bundle: "u3-20",
          q: "저는 일요일( ) 교회에 가요.",
          opts: ["마다", "쯤", "보다", "밖에"], ans: 1,
          why: "일요일마다 means 'every Sunday'.",
          vocab: [["저", "I (humble)"], ["일요일", "Sunday"], ["교회", "church"], ["가다", "to go"]]
        },
        {
          id: "u3-20-f2", kind: "fill", bundle: "u3-20",
          q: "나라( ) 인사 방법이 달라요.",
          opts: ["쯤", "마다", "보다", "처럼"], ans: 2,
          why: "나라마다 means 'every country' (all, without exception).",
          vocab: [["나라", "country"], ["인사", "greeting"], ["방법", "method / way"], ["다르다", "to be different"]]
        },
        {
          id: "u3-20-t1", kind: "type", bundle: "u3-20",
          q: "every weekend",
          answer: "주말마다",
          why: "Attach 마다 directly to the time noun → 주말마다.",
          vocab: [["주말", "weekend"]]
        },
        {
          id: "u3-20-t2", kind: "type", bundle: "u3-20",
          q: "every household",
          answer: "집집마다",
          why: "For 집, Korean uses 집집마다 instead of 집마다.",
          vocab: [["집", "house / household"]]
        },
        {
          id: "u3-20-m1", kind: "meaning", bundle: "u3-20",
          q: "출근 시간에는 5분마다 지하철이 와요.",
          under: "5분마다",
          opts: ["Expresses regular repetition ('every 5 minutes')", "Expresses an approximation ('about 5 minutes')", "Expresses 'only 5 minutes'", "Expresses 'as many as 5 minutes'"], ans: 1,
          why: "Time noun + 마다 means 'once every [interval]'.",
          vocab: [["출근 시간", "rush hour / commute time"], ["분", "minute"], ["지하철", "subway"], ["오다", "to come"]]
        },
        {
          id: "u3-20-d1", kind: "diff", bundle: "u3-20",
          q: "Which expression is NOT standard Korean usage?",
          opts: ["날마다 (= 매일)", "일주일마다 (= 매주)", "달마다 (= 매달)", "집마다 (for 'every household')"], ans: 4,
          why: "Check It Out: 집집마다 is used instead of 집마다 for 'every household', while 날마다/일주일마다/달마다/해마다 match 매일/매주/매달/매년.",
          vocab: [["날", "day"], ["매일", "every day"], ["일주일", "one week"], ["매주", "every week"], ["달", "month"], ["매달", "every month"], ["집", "house"]]
        }
      ]
    },
    {
      id: "unit-4",
      n: 4,
      code: "UNIT 4",
      ko: "나열과 대조",
      en: "Listing and Contrast",
      label: "Unit 4 · Listing and Contrast (나열과 대조)",
      source: "Korean Grammar in Use: Beginning",
      pages: "120–128",
      bundles: [
        {
          id: "u4-01",
          unit: 4,
          n: 1,
          title: "A/V-고",
          pages: "120–122",
          meaning: "Lists two or more actions, states, or facts ('and'), or expresses that the first action happened before the second ('and then').",
          form: "Verb or adjective stem + -고 (가다 → 가고, 크다 → 크고, 읽다 → 읽고, 공부하다 → 공부하고, 예쁘다 → 예쁘고). Noun + (이)고 (한국 사람이고). For sequential actions ('and then'), tense is expressed only in the second clause, not the first (어제 밥을 먹고 숙제를 했어요 ○; 먹었고 ×).",
          ex: [
            ["캐럴 씨는 키가 크고 날씬해요.", "Carol is tall and slender."],
            ["민우 씨는 한국 사람이고 댄 씨는 영국 사람입니다.", "Minu is Korean, and Dane is British."],
            ["어제 파티에서 티루엔 씨가 노래도 부르고 춤도 췄어요.", "At yesterday's party, Tiluen sang songs and danced."]
          ],
          dialogue: [
            "A: 내일 뭐 할 거예요?",
            "B: 오전에는 친구를 만나고 오후에는 도서관에 갈 거예요.",
            "A: 어제 뭐 했어요?",
            "B: 피자도 먹고 영화도 봤어요."
          ],
          compare: "Check It Out: The pattern 'N도 Vst-고 N도 V' is used when combining two or more facts about the same subject (형은 수영도 잘하고 농구도 잘해요; 저는 딸기도 좋아하고 바나나도 좋아해요). For sequential actions, see also Unit 5 03 V-고 나서."
        },
        {
          id: "u4-02",
          unit: 4,
          n: 2,
          title: "V-거나",
          pages: "123–124",
          meaning: "Expresses a choice between two or more verbs or adjectives ('or').",
          form: "Verb or adjective stem + -거나 (보다 → 보거나, 먹다 → 먹거나, 자다 → 자거나, 만들다 → 만들거나, 듣다 → 듣거나, 돕다 → 돕거나, 공부하다 → 공부하거나). No irregular stem changes before -거나. Can connect two or more clauses.",
          ex: [
            ["아침에 빵을 먹거나 우유를 마셔요.", "In the morning, I (either) eat bread or drink milk."],
            ["주말에 음악을 듣거나 영화를 볼 거예요.", "On the weekend, I plan to listen to music or watch a movie."],
            ["바쁘거나 가방이 무거울 때 택시를 타요.", "I take a taxi when I'm busy or my bag is too heavy."]
          ],
          dialogue: [
            "A: 이번 주말에 뭐 할 거예요?",
            "B: 운동을 할 거예요. 테니스를 치거나 수영을 할 거예요.",
            "A: 목이 아파요.",
            "B: 그럼 생강차를 마시거나 사탕을 드세요."
          ],
          compare: "Use -거나 on verb/adjective stems (먹거나, 바쁘거나); use -(이)나 ① on nouns to express the same 'or' meaning (빵이나 우유, Unit 3 15)."
        },
        {
          id: "u4-03",
          unit: 4,
          n: 3,
          title: "A/V-지만",
          pages: "125–126",
          meaning: "Connects two opposite or contrary clauses ('but / however').",
          form: "Verb or adjective stem + -지만 (사다 → 사지만, 좋다 → 좋지만, 어렵다 → 어렵지만, 먹다 → 먹지만, 슬프다 → 슬프지만). Past tense takes -았/었지만. Noun + (이)지만 (외국 사람이지만, 학생이지만). No irregular stem changes before -지만.",
          ex: [
            ["한국말은 어렵지만 재미있어요.", "Korean is difficult but interesting."],
            ["형은 크지만 동생은 작아요.", "My older brother is big, but my younger brother is small."],
            ["하영 씨는 많이 먹지만 날씬해요.", "Hayeong eats a lot, but (she's) slim."]
          ],
          dialogue: [
            "A: 오늘 날씨가 어때요?",
            "B: 바람이 불지만 춥지는 않아요.",
            "A: 댄 씨가 한국말을 잘해요?",
            "B: 네, 외국 사람이지만 한국말을 잘해요."
          ],
          compare: "Compare with A/V-(으)ㄴ/는데 ① (Unit 4 04): -지만 states a direct, clear contrast ('but'), whereas -(으)ㄴ/는데 ① presents contrast or an unexpected result more softly while setting background."
        },
        {
          id: "u4-04",
          unit: 4,
          n: 4,
          title: "A/V-(으)ㄴ/는데 ①",
          pages: "127–128",
          meaning: "Connects two clauses where the second is opposite to, in contrast with, or an unexpected result of the first ('but').",
          form: "Adjectives & present 이다 ending in vowel or ㄹ → -ㄴ데 (예쁜데, 큰데, 학생인데, 멀다 → 먼데, 빨갛다 → 빨간데). Adjectives ending in consonant → -은데 (높은데, 적은데, 낮은데, 덥다 → 더운데). Present verbs & 있다/없다 → -는데 (오는데, 읽는데, 있는데, 없는데, 살다 → 사는데, 듣다 → 듣는데). Past tense verbs & adjectives → -았/었는데 (왔는데, 많았는데, 학생이었는데, 귀여웠는데).",
          ex: [
            ["낮에는 차가 많은데 밤에는 차가 없어요.", "In the afternoon there are a lot of cars, but at night there aren't any."],
            ["저는 오빠는 있는데 언니는 없어요.", "I have an older brother, but not an older sister."],
            ["노래는 못하는데 춤은 잘 춰요.", "I can't sing, but I can dance well."]
          ],
          dialogue: [
            "A: 왜 그 시장에 안 가요?",
            "B: 가격은 싼데 너무 멀어요.",
            "A: 회사가 어때요?",
            "B: 일은 많은데 월급은 적어요."
          ],
          compare: "Irregulars: ㄹ drops before -ㄴ데/-는데 (멀다 → 먼데, 살다 → 사는데); ㅂ changes to 우 (덥다 → 더운데); ㅎ drops (빨갛다 → 빨간데); ㄷ stays ㄷ before -는데 (듣다 → 듣는데). Compare with A/V-지만 (Unit 4 03)."
        }
      ],
      questions: [
        /* ---- 01 A/V-고 ---- */
        {
          id: "u4-01-f1", kind: "fill", bundle: "u4-01",
          q: "캐럴 씨는 키가 크( ) 날씬해요.",
          opts: ["고", "거나", "지만", "는데"], ans: 1,
          why: "To list two compatible qualities ('tall and slender'), attach -고 to the stem 크다 → 크고.",
          vocab: [["키", "height"], ["크다", "to be tall / big"], ["날씬하다", "to be slender"]]
        },
        {
          id: "u4-01-f2", kind: "fill", bundle: "u4-01",
          q: "오전에는 친구를 만나( ) 오후에는 도서관에 갈 거예요.",
          opts: ["지만", "고", "거나", "은데"], ans: 2,
          why: "Use -고 to connect two planned actions in sequence ('meet a friend and then go to the library').",
          vocab: [["오전", "morning / A.M."], ["친구", "friend"], ["만나다", "to meet"], ["오후", "afternoon"], ["도서관", "library"], ["가다", "to go"]]
        },
        {
          id: "u4-01-t1", kind: "type", bundle: "u4-01",
          q: "is smart and (smart = 똑똑하다)",
          answer: "똑똑하고",
          why: "Attach -고 directly to the adjective stem 똑똑하- → 똑똑하고.",
          vocab: [["똑똑하다", "to be smart"]]
        },
        {
          id: "u4-01-t2", kind: "type", bundle: "u4-01",
          q: "eat and then (eat = 먹다)",
          answer: "먹고",
          why: "Attach -고 directly to the verb stem 먹- → 먹고 (tense goes only on the final clause).",
          vocab: [["먹다", "to eat"]]
        },
        {
          id: "u4-01-m1", kind: "meaning", bundle: "u4-01",
          q: "어제 밥을 먹고 숙제를 했어요.",
          under: "먹고",
          opts: ["Shows sequential actions ('ate dinner and then did homework')", "Shows a choice ('either ate or did homework')", "Shows contrast ('ate, but did homework')", "Shows a reason ('because I ate')"], ans: 1,
          why: "-고 connects two actions in chronological order ('and then'), with past tense marked only at the end.",
          vocab: [["어제", "yesterday"], ["밥", "meal / rice"], ["먹다", "to eat"], ["숙제", "homework"], ["하다", "to do"]]
        },
        {
          id: "u4-01-d1", kind: "diff", bundle: "u4-01",
          q: "Choose the grammatically correct sentence for 'Yesterday I ate dinner and then did my homework.'",
          opts: ["어제 밥을 먹었고 숙제를 했어요.", "어제 밥을 먹고 숙제를 했어요.", "어제 밥을 먹거나 숙제를 했어요.", "어제 밥을 먹지만 숙제를 했어요."], ans: 2,
          why: "When -고 expresses sequential actions ('and then'), tense is marked only in the second clause (먹고 숙제를 했어요 ○; 먹었고 ×).",
          vocab: [["어제", "yesterday"], ["밥", "meal"], ["먹다", "to eat"], ["숙제", "homework"], ["하다", "to do"]]
        },

        /* ---- 02 V-거나 ---- */
        {
          id: "u4-02-f1", kind: "fill", bundle: "u4-02",
          q: "주말에 음악을 듣( ) 영화를 볼 거예요.",
          opts: ["고", "거나", "지만", "는데"], ans: 2,
          why: "Use -거나 on verb stems to express a choice ('listen to music or watch a movie').",
          vocab: [["주말", "weekend"], ["음악", "music"], ["듣다", "to listen"], ["영화", "movie"], ["보다", "to watch"]]
        },
        {
          id: "u4-02-f2", kind: "fill", bundle: "u4-02",
          q: "목이 아파요. 그럼 생강차를 마시( ) 사탕을 드세요.",
          opts: ["지만", "는데", "거나", "고"], ans: 3,
          why: "-거나 offers alternatives ('drink ginger tea or eat candy').",
          vocab: [["목", "throat"], ["아프다", "to hurt"], ["생강차", "ginger tea"], ["마시다", "to drink"], ["사탕", "candy"], ["드시다", "to eat/drink (honorific)"]]
        },
        {
          id: "u4-02-t1", kind: "type", bundle: "u4-02",
          q: "eat or …",
          answer: "먹거나",
          why: "Attach -거나 directly to the verb stem 먹- → 먹거나.",
          vocab: [["먹다", "to eat"]]
        },
        {
          id: "u4-02-t2", kind: "type", bundle: "u4-02",
          q: "write or … (e.g. write a letter or send an email)",
          answer: "쓰거나",
          why: "Attach -거나 directly to the verb stem 쓰- → 쓰거나.",
          vocab: [["쓰다", "to write"]]
        },
        {
          id: "u4-02-m1", kind: "meaning", bundle: "u4-02",
          q: "바쁘거나 가방이 무거울 때 택시를 타요.",
          under: "바쁘거나",
          opts: ["Expresses a choice/alternative ('when busy or when the bag is heavy')", "Expresses contrast ('busy, but...')", "Expresses sequence ('busy and then...')", "Expresses 'only when busy'"], ans: 1,
          why: "-거나 connects alternative verbs or adjectives ('or').",
          vocab: [["바쁘다", "to be busy"], ["가방", "bag"], ["무겁다", "to be heavy"], ["택시", "taxi"], ["타다", "to ride / take"]]
        },
        {
          id: "u4-02-d1", kind: "diff", bundle: "u4-02",
          q: "Which sentence correctly uses -거나 vs. -(이)나 for 'or'?",
          opts: ["아침에 빵거나 우유를 마셔요.", "주말에 운동을 하이나 집에서 쉬어요.", "테니스를 치거나 수영을 할 거예요.", "도서관거나 공원에서 공부해요."], ans: 3,
          why: "-거나 attaches to verb/adjective stems (치거나), whereas -(이)나 attaches to nouns (빵이나, 도서관이나).",
          vocab: [["아침", "morning"], ["빵", "bread"], ["우유", "milk"], ["테니스", "tennis"], ["치다", "to play (tennis)"], ["수영", "swimming"]]
        },

        /* ---- 03 A/V-지만 ---- */
        {
          id: "u4-03-f1", kind: "fill", bundle: "u4-03",
          q: "한국말은 어렵( ) 재미있어요.",
          opts: ["고", "거나", "지만", "은데"], ans: 3,
          why: "-지만 connects contrasting qualities ('difficult, but interesting') with no irregular change on 어렵다 → 어렵지만.",
          vocab: [["한국말", "Korean language"], ["어렵다", "to be difficult"], ["재미있다", "to be interesting"]]
        },
        {
          id: "u4-03-f2", kind: "fill", bundle: "u4-03",
          q: "바람이 불( ) 춥지는 않아요.",
          opts: ["지만", "거나", "고", "은데"], ans: 1,
          why: "Use -지만 to express contrast ('It is windy, but not cold').",
          vocab: [["바람", "wind"], ["불다", "to blow"], ["춥다", "to be cold"]]
        },
        {
          id: "u4-03-t1", kind: "type", bundle: "u4-03",
          q: "is small, but …",
          answer: "작지만",
          alts: ["작은데"],
          why: "Attach -지만 directly to the stem 작- → 작지만 (작은데 also expresses contrast).",
          vocab: [["작다", "to be small"]]
        },
        {
          id: "u4-03-t2", kind: "type", bundle: "u4-03",
          q: "is spicy, but …",
          answer: "맵지만",
          alts: ["매운데"],
          why: "Attach -지만 directly to the stem 맵- → 맵지만 (no ㅂ irregular change before -지만; 매운데 also works).",
          vocab: [["맵다", "to be spicy"]]
        },
        {
          id: "u4-03-m1", kind: "meaning", bundle: "u4-03",
          q: "하영 씨는 많이 먹지만 날씬해요.",
          under: "먹지만",
          opts: ["Contrasts two contrary facts ('eats a lot, but is slim')", "Lists two similar facts ('eats a lot and is slim')", "Offers a choice ('eats a lot or is slim')", "Gives a time sequence ('eats a lot and then...')"], ans: 1,
          why: "-지만 links two opposite or unexpected facts ('but').",
          vocab: [["많이", "a lot"], ["먹다", "to eat"], ["날씬하다", "to be slender / slim"]]
        },
        {
          id: "u4-03-d1", kind: "diff", bundle: "u4-03",
          q: "How do you say 'I'm a foreigner, but I speak Korean well' using -지만?",
          opts: ["외국 사람지만 한국말을 잘해요.", "외국 사람이지만 한국말을 잘해요.", "외국 사람고 한국말을 잘해요.", "외국 사람거나 한국말을 잘해요."], ans: 2,
          why: "With a noun ending in a consonant (외국 사람), attach 이다 + -지만 → 외국 사람이지만.",
          vocab: [["외국 사람", "foreigner"], ["한국말", "Korean"], ["잘하다", "to be good at"]]
        },

        /* ---- 04 A/V-(으)ㄴ/는데 ① ---- */
        {
          id: "u4-04-f1", kind: "fill", bundle: "u4-04",
          q: "가격은 싼( ) 너무 멀어요.",
          opts: ["데", "는데", "은데", "지만"], ans: 1,
          why: "싸다 is a vowel-stem adjective, so it takes -ㄴ데 → 싼데 ('The prices are cheap, but it's too far').",
          vocab: [["가격", "price"], ["싸다", "to be cheap"], ["너무", "too"], ["멀다", "to be far"]]
        },
        {
          id: "u4-04-f2", kind: "fill", bundle: "u4-04",
          q: "일은 많( ) 월급은 적어요.",
          opts: ["ㄴ데", "은데", "는데", "거나"], ans: 2,
          why: "많다 is a consonant-stem adjective, so it takes -은데 → 많은데.",
          vocab: [["일", "work"], ["많다", "to be many / a lot"], ["월급", "monthly salary"], ["적다", "to be few / small"]]
        },
        {
          id: "u4-04-t1", kind: "type", bundle: "u4-04",
          q: "is hot, but … (soft contrast with ㅂ irregular)",
          answer: "더운데",
          alts: ["덥지만"],
          why: "덥다 is a ㅂ-irregular adjective: 덥- + -은데 → 더운데 (덥지만 also works).",
          vocab: [["덥다", "to be hot (weather)"]]
        },
        {
          id: "u4-04-t2", kind: "type", bundle: "u4-04",
          q: "is delicious, but …",
          answer: "맛있는데",
          alts: ["맛있지만"],
          why: "있다/없다 compounds (맛있다) take -는데 → 맛있는데 (맛있지만 also works).",
          vocab: [["맛있다", "to be delicious"]]
        },
        {
          id: "u4-04-m1", kind: "meaning", bundle: "u4-04",
          q: "저는 오빠는 있는데 언니는 없어요.",
          under: "있는데",
          opts: ["Contrasts two clauses ('I have an older brother, but no older sister')", "Offers a choice ('either an older brother or sister')", "Expresses sequence ('after having an older brother')", "Expresses a condition ('if I have...')"], ans: 1,
          why: "-(으)ㄴ/는데 ① introduces a contrast between the two clauses ('but').",
          vocab: [["저", "I (humble)"], ["오빠", "older brother (for females)"], ["있다", "to have"], ["언니", "older sister (for females)"], ["없다", "to not have"]]
        },
        {
          id: "u4-04-d1", kind: "diff", bundle: "u4-04",
          q: "Which -(으)ㄴ/는데 form is conjugated INCORRECTLY?",
          opts: ["멀다 → 먼데", "덥다 → 더운데", "살다 → 사는데", "있다 → 있은데"], ans: 4,
          why: "있다 and 없다 always take -는데 (있는데, 없는데), never -은데.",
          vocab: [["멀다", "to be far"], ["덥다", "to be hot"], ["살다", "to live"], ["있다", "to exist / have"]]
        }
      ]
    },
    {
      id: "unit-5",
      n: 5,
      code: "UNIT 5",
      ko: "시간 표현",
      en: "Time Expressions",
      label: "Unit 5 · Time Expressions (시간 표현)",
      source: "Korean Grammar in Use: Beginning",
      pages: "130–159",
      bundles: [
        {
          id: "u5-01",
          unit: 5,
          n: 1,
          title: "N 전에, V-기 전에",
          pages: "130–132",
          meaning: "Indicates that the action in the second clause happens earlier than the noun or action in the first clause ('before'). With a duration noun (1년 전, 3일 전), it also means 'ago'.",
          form: "Noun + 전에 (식사 전에, 수업 전에, 1년 전에). Verb stem + -기 전에 (먹다 → 먹기 전에, 자다 → 자기 전에, 공부하다 → 공부하기 전에). No irregular stem changes and no tense marker before -기 전에 (먹었기 전에 ×).",
          ex: [
            ["밥을 먹기 전에 손을 씻어요.", "I wash my hands before eating."],
            ["자기 전에 항상 책을 읽어요.", "I always read a book before going to sleep."],
            ["수업 전에 커피를 한 잔 마셨어요.", "I drank a cup of coffee before class."]
          ],
          dialogue: [
            "A: 한국에 오기 전에 무슨 일을 했어요?",
            "B: 대학교에서 영어 선생님으로 일했어요.",
            "A: 언제 한국에 왔어요?",
            "B: 1년 전에 왔어요."
          ],
          compare: "Only action verbs and nouns take 전에 / -기 전에. Tense is always marked on the final clause, never before -기 전에 (오기 전에 왔어요 ○; 왔기 전에 ×)."
        },
        {
          id: "u5-02",
          unit: 5,
          n: 2,
          title: "N 후에, V-(으)ㄴ 후에",
          pages: "133–135",
          meaning: "Indicates that the action in the second clause happens later than the noun or action in the first clause ('after / later').",
          form: "Noun + 후에 (수업 후에, 식사 후에, 10분 후에). Verb stem ending in vowel or ㄹ → -ㄴ 후에 (보다 → 본 후에, 만들다 → 만든 후에); consonant → -은 후에 (먹다 → 먹은 후에, 읽다 → 읽은 후에; 듣다 → 들은 후에). No tense marker before -(으)ㄴ 후에.",
          ex: [
            ["수업이 끝난 후에 친구를 만날 거예요.", "I'm going to meet a friend after class ends."],
            ["식사 후에 이 약을 드세요.", "Please take this medicine after your meal."],
            ["숙제를 다 한 후에 게임을 했어요.", "I played games after finishing all my homework."]
          ],
          dialogue: [
            "A: 언제 출발할 거예요?",
            "B: 점심을 먹은 후에 출발할 거예요.",
            "A: 민수 씨가 언제 와요?",
            "B: 30분 후에 올 거예요."
          ],
          compare: "뒤에 can replace 후에 with the same meaning (수업 뒤에, 먹은 뒤에). Irregulars: ㄹ drops (만들다 → 만든 후에), ㄷ → ㄹ (듣다 → 들은 후에). Compare with V-고 나서 (Unit 5 03)."
        },
        {
          id: "u5-03",
          unit: 5,
          n: 3,
          title: "V-고 나서",
          pages: "136–138",
          meaning: "Indicates that the second action happens after the first action has completely finished ('after finishing / and then').",
          form: "Verb stem + -고 나서 (먹다 → 먹고 나서, 끝나다 → 끝나고 나서, 숙제를 하다 → 숙제를 하고 나서). Used only with verbs (not adjectives or nouns). No irregular stem changes and no tense marker before -고 나서 (먹었고 나서 ×).",
          ex: [
            ["숙제를 하고 나서 텔레비전을 봐요.", "I watch TV after finishing my homework."],
            ["영화를 보고 나서 저녁을 먹었어요.", "After watching the movie, we ate dinner."],
            ["청소를 하고 나서 좀 쉴 거예요.", "I'm going to rest a bit after I finish cleaning."]
          ],
          dialogue: [
            "A: 지금 나갈까요?",
            "B: 잠깐만요. 옷을 갈아입고 나서 나가요.",
            "A: 시험이 끝나고 나서 뭐 할 거예요?",
            "B: 친구들하고 여행을 갈 거예요."
          ],
          compare: "Similar to V-(으)ㄴ 후에, but V-고 나서 emphasizes completion of the first action before moving to the next. Unlike V-고 (Unit 4 01), -고 나서 cannot simply list parallel facts."
        },
        {
          id: "u5-04",
          unit: 5,
          n: 4,
          title: "V-아/어서 ①",
          pages: "139–141",
          meaning: "Connects two sequential actions where the first action is closely linked to and sets up the second ('and then / after doing').",
          form: "Verb stem ending in ㅏ/ㅗ → -아서 (가다 → 가서, 만나다 → 만나서, 사다 → 사서); other vowels → -어서 (먹다 → 먹어서, 만들다 → 만들어서); 하다 → 해서 (요리하다 → 요리해서). Tense is NEVER added to -아/어서 (만났어서 ×). Both clauses share the same subject.",
          ex: [
            ["친구를 만나서 같이 커피를 마셨어요.", "I met a friend and we drank coffee together."],
            ["시장에 가서 과일을 샀어요.", "I went to the market and bought fruit."],
            ["편지를 써서 우체국에서 보냈어요.", "I wrote a letter and sent it at the post office."]
          ],
          dialogue: [
            "A: 어제 저녁에 뭐 했어요?",
            "B: 백화점에 가서 신발을 샀어요.",
            "A: 이 김밥 어디에서 샀어요?",
            "B: 집에서 직접 만들어서 가져왔어요."
          ],
          compare: "Compare with V-고: V-아/어서 ① links two tightly connected actions where the result/location of the first carries into the second (공원에 가서 산책했어요), whereas V-고 can join two independent actions."
        },
        {
          id: "u5-05",
          unit: 5,
          n: 5,
          title: "N 때, A/V-(으)ㄹ 때",
          pages: "142–144",
          meaning: "Expresses the time or period when an action or state takes place ('when / during').",
          form: "Noun + 때 (방학 때, 시험 때, 점심 때 — not used with 아침, 저녁, 오전, 오후, or days of the week). Verb/adjective stem ending in vowel or ㄹ → -ㄹ 때 (가다 → 갈 때, 바쁘다 → 바쁠 때, 살다 → 살 때); consonant → -을 때 (먹다 → 먹을 때; 듣다 → 들을 때, 춥다 → 추울 때). Completed past state uses -았/었을 때 (어렸을 때).",
          ex: [
            ["바쁠 때 전화해서 미안해요.", "I'm sorry for calling when you're busy."],
            ["시간이 있을 때 주로 음악을 들어요.", "When I have time, I mostly listen to music."],
            ["방학 때 제주도에 여행을 갈 거예요.", "During vacation, I'm going to travel to Jeju Island."]
          ],
          dialogue: [
            "A: 기분이 안 좋을 때 뭐 해요?",
            "B: 맛있는 음식을 먹거나 산책을 해요.",
            "A: 어렸을 때 꿈이 뭐였어요?",
            "B: 의사가 되고 싶었어요."
          ],
          compare: "Irregulars: ㄹ stays as ㄹ (살다 → 살 때), ㄷ → ㄹ (듣다 → 들을 때), ㅂ → 우 (춥다 → 추울 때). Use -았/었을 때 for a completed past event or period (한국에 처음 왔을 때)."
        },
        {
          id: "u5-06",
          unit: 5,
          n: 6,
          title: "V-(으)면서",
          pages: "145–147",
          meaning: "Indicates that the same subject performs two actions at the same time ('while / at the same time').",
          form: "Verb stem ending in vowel or ㄹ → -면서 (보다 → 보면서, 마시다 → 마시면서, 살다 → 살면서); consonant → -으면서 (먹다 → 먹으면서, 읽다 → 읽으면서; 듣다 → 들으면서, 걷다 → 걸으면서). Tense is marked only on the final clause (먹었으면서 ×). Both clauses MUST have the same subject.",
          ex: [
            ["음악을 들으면서 공부해요.", "I study while listening to music."],
            ["커피를 마시면서 친구와 이야기했어요.", "I talked with my friend while drinking coffee."],
            ["운전하면서 전화하면 안 돼요.", "You must not talk on the phone while driving."]
          ],
          dialogue: [
            "A: 보통 아침에 뭐 하면서 준비해요?",
            "B: 뉴스를 보면서 아침을 먹어요.",
            "A: 주말에 어떻게 쉬어요?",
            "B: 차를 마시면서 책을 읽어요."
          ],
          compare: "Compare with V-는 동안 (Unit 5 09): V-(으)면서 requires the same subject for both actions, whereas V-는 동안 can be used when two different subjects act during the same time span."
        },
        {
          id: "u5-07",
          unit: 5,
          n: 7,
          title: "N 중, V-는 중",
          pages: "148–150",
          meaning: "Indicates that an action or event is currently in progress ('in the middle of / currently doing').",
          form: "Action noun + 중이다 / 중에 (수업 중이다, 회의 중이다, 식사 중이다, 통화 중이다). Verb stem + -는 중이다 / -는 중에 (가다 → 가는 중이다, 먹다 → 먹는 중이다, 만들다 → 만드는 중이다, 공부하다 → 공부하는 중이다). ㄹ drops before -는 중 (만들다 → 만드는 중). Not used with adjectives.",
          ex: [
            ["지금 회의 중이라서 전화를 못 받아요.", "I'm in a meeting right now, so I can't answer the phone."],
            ["민수 씨는 지금 도서관에서 공부하는 중이에요.", "Minsu is currently studying at the library."],
            ["점심을 먹는 중에 친구한테서 전화가 왔어요.", "While I was in the middle of eating lunch, a call came from my friend."]
          ],
          dialogue: [
            "A: 여보세요, 지금 어디예요?",
            "B: 지금 지하철을 타고 가는 중이에요.",
            "A: 선생님 계세요?",
            "B: 죄송하지만 지금 수업 중이세요."
          ],
          compare: "Compare with V-고 있다: V-는 중이다 highlights being right in the middle of an ongoing activity, and N 중이다 works directly with action nouns (회의 중, 식사 중, 통화 중)."
        },
        {
          id: "u5-08",
          unit: 5,
          n: 8,
          title: "V-자마자",
          pages: "151–153",
          meaning: "Indicates that the second action happens immediately after the first action ('as soon as / right after').",
          form: "Verb stem + -자마자 (일어나다 → 일어나자마자, 도착하다 → 도착하자마자, 먹다 → 먹자마자, 끝나다 → 끝나자마자). Used with verbs only. No irregular stem changes and no tense marker before -자마자 (도착했자마자 ×).",
          ex: [
            ["아침에 일어나자마자 물을 마셔요.", "I drink water as soon as I wake up in the morning."],
            ["집에 도착하자마자 샤워를 했어요.", "I took a shower as soon as I arrived home."],
            ["수업이 끝나자마자 도서관에 갈 거예요.", "I'll go to the library as soon as class finishes."]
          ],
          dialogue: [
            "A: 어제 집에 가서 뭐 했어요?",
            "B: 너무 피곤해서 눕자마자 잠들었어요.",
            "A: 공항에 도착하면 연락해 주세요.",
            "B: 네, 도착하자마자 바로 전화할게요."
          ],
          compare: "Compare with V-고 나서 and V-(으)ㄴ 후에: V-자마자 emphasizes immediacy — zero gap between the two actions."
        },
        {
          id: "u5-09",
          unit: 5,
          n: 9,
          title: "N 동안, V-는 동안",
          pages: "154–156",
          meaning: "Indicates the duration or time span during which an action or state continues ('for / during / while').",
          form: "Duration noun + 동안 (한 시간 동안, 3일 동안, 방학 동안, 여름 동안). Verb stem + -는 동안 (기다리다 → 기다리는 동안, 자다 → 자는 동안, 살다 → 사는 동안, 공부하다 → 공부하는 동안). ㄹ drops before -는 동안 (살다 → 사는 동안).",
          ex: [
            ["방학 동안 한국어를 열심히 공부했어요.", "I studied Korean hard during vacation."],
            ["친구를 기다리는 동안 커피를 마셨어요.", "I drank coffee while waiting for my friend."],
            ["제가 요리하는 동안 동생이 방을 청소했어요.", "While I cooked, my younger sibling cleaned the room."]
          ],
          dialogue: [
            "A: 한국에서 얼마나 살았어요?",
            "B: 2년 동안 살았어요.",
            "A: 비행기를 타는 동안 뭐 했어요?",
            "B: 영화를 두 편 봤어요."
          ],
          compare: "Compare with V-(으)면서 (Unit 5 06): V-는 동안 focuses on the duration and allows different subjects in each clause (제가 요리하는 동안 동생이 청소했어요)."
        },
        {
          id: "u5-10",
          unit: 5,
          n: 10,
          title: "V-(으)ㄴ 지",
          pages: "157–159",
          meaning: "Expresses how much time has passed since a past action occurred ('It has been [time] since…').",
          form: "Verb stem ending in vowel or ㄹ → -ㄴ 지 (오다 → 온 지, 만나다 → 만난 지, 살다 → 산 지); consonant → -은 지 (먹다 → 먹은 지, 읽다 → 읽은 지; 듣다 → 들은 지). Always followed by a time duration + 되다 / 지나다 / 넘다 (한국에 온 지 1년이 됐어요). Notice the space before 지.",
          ex: [
            ["한국에 온 지 6개월이 됐어요.", "It has been 6 months since I came to Korea."],
            ["한국어를 배운 지 1년이 넘었어요.", "It has been over a year since I started learning Korean."],
            ["그 친구를 안 만난 지 오래됐어요.", "It has been a long time since I last met that friend."]
          ],
          dialogue: [
            "A: 서울에서 산 지 얼마나 됐어요?",
            "B: 3년쯤 됐어요.",
            "A: 운전면허를 딴 지 오래됐어요?",
            "B: 아니요, 한 달밖에 안 됐어요."
          ],
          compare: "Always put a space before 지 (온 지, 먹은 지) because 지 is a bound noun, and pair it with a time expression + 되다 / 지나다 / 넘다."
        }
      ],
      questions: [
        /* ---- 01 N 전에, V-기 전에 ---- */
        {
          id: "u5-01-f1", kind: "fill", bundle: "u5-01",
          q: "밥을 먹( ) 손을 씻어요.",
          opts: ["기 전에", "은 후에", "면서", "자마자"], ans: 1,
          why: "To say 'before eating', attach -기 전에 directly to the verb stem 먹- → 먹기 전에.",
          vocab: [["밥", "meal / rice"], ["먹다", "to eat"], ["손", "hand"], ["씻다", "to wash"]]
        },
        {
          id: "u5-01-f2", kind: "fill", bundle: "u5-01",
          q: "한국에 오( ) 대학교에서 영어를 가르쳤어요.",
          opts: ["은 후에", "기 전에", "는 동안", "고 나서"], ans: 2,
          why: "Use V-기 전에 for an action that happened before coming to Korea (오다 → 오기 전에).",
          vocab: [["한국", "Korea"], ["오다", "to come"], ["대학교", "university"], ["영어", "English"], ["가르치다", "to teach"]]
        },
        {
          id: "u5-01-t1", kind: "type", bundle: "u5-01",
          q: "before sleeping (sleep = 자다)",
          answer: "자기 전에",
          why: "Attach -기 전에 to the verb stem 자- → 자기 전에.",
          vocab: [["자다", "to sleep"]]
        },
        {
          id: "u5-01-t2", kind: "type", bundle: "u5-01",
          q: "before class (class = 수업)",
          answer: "수업 전에",
          why: "Attach 전에 directly after the noun 수업 → 수업 전에.",
          vocab: [["수업", "class"]]
        },
        {
          id: "u5-01-m1", kind: "meaning", bundle: "u5-01",
          q: "한국에 1년 전에 왔어요.",
          under: "1년 전에",
          opts: ["1 year ago", "For 1 year", "After 1 year", "In 1 year"], ans: 1,
          why: "With a time-duration noun (1년), 전에 means 'ago' ('1 year ago').",
          vocab: [["한국", "Korea"], ["년", "year"], ["오다", "to come"]]
        },
        {
          id: "u5-01-d1", kind: "diff", bundle: "u5-01",
          q: "Choose the grammatically correct sentence for 'Before I ate dinner, I took a shower.'",
          opts: ["저녁을 먹었기 전에 샤워를 했어요.", "저녁을 먹기 전에 샤워를 했어요.", "저녁을 먹은 전에 샤워를 했어요.", "저녁을 먹는 전에 샤워를 했어요."], ans: 2,
          why: "Never add past tense before -기 전에; tense is marked only on the final verb (먹기 전에 샤워를 했어요).",
          vocab: [["저녁", "dinner"], ["먹다", "to eat"], ["샤워를 하다", "to take a shower"]]
        },

        /* ---- 02 N 후에, V-(으)ㄴ 후에 ---- */
        {
          id: "u5-02-f1", kind: "fill", bundle: "u5-02",
          q: "수업이 끝( ) 친구를 만날 거예요.",
          opts: ["기 전에", "난 후에", "나면서", "나는 중"], ans: 2,
          why: "끝나다 ends in a vowel, so it takes -ㄴ 후에 → 끝난 후에 ('after class ends').",
          vocab: [["수업", "class"], ["끝나다", "to end"], ["친구", "friend"], ["만나다", "to meet"]]
        },
        {
          id: "u5-02-f2", kind: "fill", bundle: "u5-02",
          q: "점심을 먹( ) 출발할 거예요.",
          opts: ["ㄴ 후에", "은 후에", "기 전에", "는 동안"], ans: 2,
          why: "먹다 ends in a consonant, so it takes -은 후에 → 먹은 후에 ('after eating lunch').",
          vocab: [["점심", "lunch"], ["먹다", "to eat"], ["출발하다", "to depart"]]
        },
        {
          id: "u5-02-t1", kind: "type", bundle: "u5-02",
          q: "after reading (read = 읽다)",
          answer: "읽은 후에",
          alts: ["읽은 뒤에"],
          why: "읽다 ends in a consonant, so attach -은 후에 → 읽은 후에 (읽은 뒤에 is also accepted).",
          vocab: [["읽다", "to read"]]
        },
        {
          id: "u5-02-t2", kind: "type", bundle: "u5-02",
          q: "after making (make = 만들다)",
          answer: "만든 후에",
          alts: ["만든 뒤에"],
          why: "ㄹ drops before -ㄴ 후에: 만들다 → 만든 후에 (만든 뒤에 is also accepted).",
          vocab: [["만들다", "to make"]]
        },
        {
          id: "u5-02-m1", kind: "meaning", bundle: "u5-02",
          q: "민수 씨는 30분 후에 올 거예요.",
          under: "30분 후에",
          opts: ["30 minutes later / in 30 minutes", "30 minutes ago", "For 30 minutes", "Every 30 minutes"], ans: 1,
          why: "Duration noun + 후에 expresses 'after [time] / in [time]'.",
          vocab: [["분", "minute"], ["오다", "to come"]]
        },
        {
          id: "u5-02-d1", kind: "diff", bundle: "u5-02",
          q: "Which V-(으)ㄴ 후에 form is conjugated INCORRECTLY?",
          opts: ["보다 → 본 후에", "만들다 → 만든 후에", "듣다 → 들은 후에", "먹다 → 먹었은 후에"], ans: 4,
          why: "Do not attach past tense -았/었- before -(으)ㄴ 후에; use 먹은 후에.",
          vocab: [["보다", "to see"], ["만들다", "to make"], ["듣다", "to listen"], ["먹다", "to eat"]]
        },

        /* ---- 03 V-고 나서 ---- */
        {
          id: "u5-03-f1", kind: "fill", bundle: "u5-03",
          q: "숙제를 하( ) 텔레비전을 봐요.",
          opts: ["고 나서", "기 전에", "면서", "는 중"], ans: 1,
          why: "Use V-고 나서 to express doing the second action after finishing the first (하고 나서).",
          vocab: [["숙제", "homework"], ["하다", "to do"], ["텔레비전", "television"], ["보다", "to watch"]]
        },
        {
          id: "u5-03-f2", kind: "fill", bundle: "u5-03",
          q: "옷을 갈아입( ) 나가요.",
          opts: ["기 전에", "고 나서", "는 동안", "은 지"], ans: 2,
          why: "Attach -고 나서 to 갈아입다 → 갈아입고 나서 ('after changing clothes, let's go out').",
          vocab: [["옷", "clothes"], ["갈아입다", "to change clothes"], ["나가다", "to go out"]]
        },
        {
          id: "u5-03-t1", kind: "type", bundle: "u5-03",
          q: "after finishing cleaning (clean = 청소하다)",
          answer: "청소하고 나서",
          alts: ["청소를 하고 나서"],
          why: "Attach -고 나서 directly to the verb stem 청소하- → 청소하고 나서.",
          vocab: [["청소하다", "to clean"]]
        },
        {
          id: "u5-03-t2", kind: "type", bundle: "u5-03",
          q: "after finishing watching (watch = 보다)",
          answer: "보고 나서",
          why: "Attach -고 나서 directly to the verb stem 보- → 보고 나서.",
          vocab: [["보다", "to watch"]]
        },
        {
          id: "u5-03-m1", kind: "meaning", bundle: "u5-03",
          q: "시험이 끝나고 나서 친구들하고 여행을 갈 거예요.",
          under: "끝나고 나서",
          opts: ["After exams finish", "Before exams finish", "While exams are happening", "As soon as exams start"], ans: 1,
          why: "V-고 나서 indicates the next action takes place after the first action finishes.",
          vocab: [["시험", "exam"], ["끝나다", "to finish"], ["친구", "friend"], ["여행을 가다", "to go on a trip"]]
        },
        {
          id: "u5-03-d1", kind: "diff", bundle: "u5-03",
          q: "Which sentence uses V-고 나서 CORRECTLY?",
          opts: ["영화를 봤고 나서 저녁을 먹었어요.", "날씨가 춥고 나서 눈이 왔어요.", "영화를 보고 나서 저녁을 먹었어요.", "수업고 나서 도서관에 갔어요."], ans: 3,
          why: "-고 나서 attaches only to verb stems without past tense (보고 나서); it cannot attach to adjectives (춥다) or nouns (수업).",
          vocab: [["영화", "movie"], ["보다", "to watch"], ["저녁", "dinner"], ["먹다", "to eat"]]
        },

        /* ---- 04 V-아/어서 ① ---- */
        {
          id: "u5-04-f1", kind: "fill", bundle: "u5-04",
          q: "시장에 가( ) 과일을 샀어요.",
          opts: ["서", "고 나서", "면서", "는 중"], ans: 1,
          why: "가다 + -아서 contracts to 가서 ('went to the market and bought fruit').",
          vocab: [["시장", "market"], ["가다", "to go"], ["과일", "fruit"], ["사다", "to buy"]]
        },
        {
          id: "u5-04-f2", kind: "fill", bundle: "u5-04",
          q: "집에서 직접 만들( ) 가져왔어요.",
          opts: ["아서", "어서", "해서", "면서"], ans: 2,
          why: "만들다 has the vowel ㅡ (not ㅏ/ㅗ), so it takes -어서 → 만들어서 ('made it and brought it').",
          vocab: [["집", "home"], ["직접", "oneself / directly"], ["만들다", "to make"], ["가져오다", "to bring"]]
        },
        {
          id: "u5-04-t1", kind: "type", bundle: "u5-04",
          q: "meet and then … (connected sequence, meet = 만나다)",
          answer: "만나서",
          why: "만나다 ends in ㅏ, so 만나- + -아서 → 만나서.",
          vocab: [["만나다", "to meet"]]
        },
        {
          id: "u5-04-t2", kind: "type", bundle: "u5-04",
          q: "write and then … (connected sequence, write = 쓰다)",
          answer: "써서",
          why: "쓰다 is a ㅡ-irregular verb: 쓰- + -어서 → 써서.",
          vocab: [["쓰다", "to write"]]
        },
        {
          id: "u5-04-m1", kind: "meaning", bundle: "u5-04",
          q: "백화점에 가서 신발을 샀어요.",
          under: "가서",
          opts: ["Went to the department store and (there) bought shoes", "While going to the department store, bought shoes", "Before going to the department store, bought shoes", "Because the department store was far, bought shoes"], ans: 1,
          why: "V-아/어서 ① links two closely connected sequential actions ('went to the store and bought shoes there').",
          vocab: [["백화점", "department store"], ["가다", "to go"], ["신발", "shoes"], ["사다", "to buy"]]
        },
        {
          id: "u5-04-d1", kind: "diff", bundle: "u5-04",
          q: "Choose the grammatically correct sentence using V-아/어서 ①.",
          opts: ["친구를 만났어서 커피를 마셨어요.", "친구를 만나서 커피를 마셨어요.", "친구를 만나겠어서 커피를 마셨어요.", "친구를 만나어서 커피를 마셨어요."], ans: 2,
          why: "Tense is never attached before -아/어서 (만났어서 ×), and 만나- + -아서 contracts to 만나서.",
          vocab: [["친구", "friend"], ["만나다", "to meet"], ["커피", "coffee"], ["마시다", "to drink"]]
        },

        /* ---- 05 N 때, A/V-(으)ㄹ 때 ---- */
        {
          id: "u5-05-f1", kind: "fill", bundle: "u5-05",
          q: "시간이 있( ) 주로 음악을 들어요.",
          opts: ["을 때", "ㄹ 때", "는 중", "은 지"], ans: 1,
          why: "있다 ends in a consonant, so it takes -을 때 → 있을 때 ('when I have time').",
          vocab: [["시간", "time"], ["있다", "to have"], ["주로", "mainly"], ["음악", "music"], ["듣다", "to listen"]]
        },
        {
          id: "u5-05-f2", kind: "fill", bundle: "u5-05",
          q: "기분이 안 좋( ) 산책을 해요.",
          opts: ["ㄹ 때", "을 때", "기 전에", "자마자"], ans: 2,
          why: "좋다 ends in a consonant, so it takes -을 때 → 좋을 때 ('when I'm in a bad mood').",
          vocab: [["기분", "mood / feeling"], ["좋다", "to be good"], ["산책을 하다", "to take a walk"]]
        },
        {
          id: "u5-05-t1", kind: "type", bundle: "u5-05",
          q: "when busy (busy = 바쁘다)",
          answer: "바쁠 때",
          why: "바쁘다 ends in a vowel, so attach -ㄹ 때 → 바쁠 때.",
          vocab: [["바쁘다", "to be busy"]]
        },
        {
          id: "u5-05-t2", kind: "type", bundle: "u5-05",
          q: "when it is cold (cold = 춥다)",
          answer: "추울 때",
          why: "춥다 is ㅂ-irregular: 춥- + -을 때 → 추울 때.",
          vocab: [["춥다", "to be cold"]]
        },
        {
          id: "u5-05-m1", kind: "meaning", bundle: "u5-05",
          q: "어렸을 때 꿈이 뭐였어요?",
          under: "어렸을 때",
          opts: ["When you were young", "Before you grow up", "While you are young", "Since you were young"], ans: 1,
          why: "-았/었을 때 refers to a completed past time or period ('when you were young').",
          vocab: [["어리다", "to be young"], ["꿈", "dream"], ["뭐", "what"]]
        },
        {
          id: "u5-05-d1", kind: "diff", bundle: "u5-05",
          q: "Which N 때 expression is UNNATURAL in Korean?",
          opts: ["방학 때", "시험 때", "점심 때", "오후 때"], ans: 4,
          why: "때 is not used with 아침, 저녁, 오전, 오후, or days of the week (use 오후에 instead of 오후 때).",
          vocab: [["방학", "school vacation"], ["시험", "exam"], ["점심", "lunch"], ["오후", "afternoon"]]
        },

        /* ---- 06 V-(으)면서 ---- */
        {
          id: "u5-06-f1", kind: "fill", bundle: "u5-06",
          q: "커피를 마시( ) 친구와 이야기했어요.",
          opts: ["면서", "으면서", "기 전에", "은 지"], ans: 1,
          why: "마시다 ends in a vowel, so it takes -면서 → 마시면서 ('while drinking coffee').",
          vocab: [["커피", "coffee"], ["마시다", "to drink"], ["친구", "friend"], ["이야기하다", "to talk"]]
        },
        {
          id: "u5-06-f2", kind: "fill", bundle: "u5-06",
          q: "음악을 들( ) 공부해요.",
          opts: ["면서", "으면서", "자마자", "고 나서"], ans: 2,
          why: "듣다 is ㄷ-irregular before a vowel: 듣- + -으면서 → 들으면서 ('while listening to music').",
          vocab: [["음악", "music"], ["듣다", "to listen"], ["공부하다", "to study"]]
        },
        {
          id: "u5-06-t1", kind: "type", bundle: "u5-06",
          q: "while eating (eat = 먹다)",
          answer: "먹으면서",
          why: "먹다 ends in a consonant, so attach -으면서 → 먹으면서.",
          vocab: [["먹다", "to eat"]]
        },
        {
          id: "u5-06-t2", kind: "type", bundle: "u5-06",
          q: "while walking (walk = 걷다)",
          answer: "걸으면서",
          why: "걷다 is ㄷ-irregular: 걷- + -으면서 → 걸으면서.",
          vocab: [["걷다", "to walk"]]
        },
        {
          id: "u5-06-m1", kind: "meaning", bundle: "u5-06",
          q: "운전하면서 전화하면 안 돼요.",
          under: "운전하면서",
          opts: ["While driving", "After driving", "Before driving", "As soon as you drive"], ans: 1,
          why: "V-(으)면서 expresses two simultaneous actions by the same subject ('while driving').",
          vocab: [["운전하다", "to drive"], ["전화하다", "to make a phone call"]]
        },
        {
          id: "u5-06-d1", kind: "diff", bundle: "u5-06",
          q: "Which sentence uses V-(으)면서 INCORRECTLY?",
          opts: ["뉴스를 보면서 아침을 먹어요.", "차를 마시면서 책을 읽어요.", "제가 요리하면서 동생이 청소했어요.", "음악을 들으면서 산책했어요."], ans: 3,
          why: "V-(으)면서 requires the same subject in both clauses; for two different subjects, use V-는 동안 (제가 요리하는 동안 동생이 청소했어요).",
          vocab: [["뉴스", "news"], ["요리하다", "to cook"], ["동생", "younger sibling"], ["청소하다", "to clean"]]
        },

        /* ---- 07 N 중, V-는 중 ---- */
        {
          id: "u5-07-f1", kind: "fill", bundle: "u5-07",
          q: "지금 지하철을 타고 가( )이에요.",
          opts: ["는 중", "은 지", "기 전", "자마자"], ans: 1,
          why: "Attach -는 중이다 to the verb stem 가- → 가는 중이에요 ('I am on my way right now').",
          vocab: [["지금", "now"], ["지하철", "subway"], ["타다", "to ride"], ["가다", "to go"]]
        },
        {
          id: "u5-07-f2", kind: "fill", bundle: "u5-07",
          q: "죄송하지만 선생님은 지금 수업 ( )이세요.",
          opts: ["동안", "중", "전", "후"], ans: 2,
          why: "Attach 중이다 directly to an action noun (수업) → 수업 중이세요 ('is currently in class').",
          vocab: [["죄송하다", "to be sorry"], ["선생님", "teacher"], ["수업", "class"]]
        },
        {
          id: "u5-07-t1", kind: "type", bundle: "u5-07",
          q: "in the middle of studying (study = 공부하다, polite -이에요)",
          answer: "공부하는 중이에요",
          alts: ["공부 중이에요"],
          why: "Attach -는 중이에요 to 공부하- → 공부하는 중이에요 (공부 중이에요 is also natural).",
          vocab: [["공부하다", "to study"]]
        },
        {
          id: "u5-07-t2", kind: "type", bundle: "u5-07",
          q: "in the middle of making (make = 만들다, polite -이에요)",
          answer: "만드는 중이에요",
          why: "ㄹ drops before -는 중: 만들다 → 만드는 중이에요.",
          vocab: [["만들다", "to make"]]
        },
        {
          id: "u5-07-m1", kind: "meaning", bundle: "u5-07",
          q: "점심을 먹는 중에 친구한테서 전화가 왔어요.",
          under: "먹는 중에",
          opts: ["In the middle of eating lunch", "After eating lunch", "Before eating lunch", "As soon as I ate lunch"], ans: 1,
          why: "V-는 중에 means 'in the middle of doing [V]' when another event occurs.",
          vocab: [["점심", "lunch"], ["먹다", "to eat"], ["친구", "friend"], ["전화", "phone call"], ["오다", "to come"]]
        },
        {
          id: "u5-07-d1", kind: "diff", bundle: "u5-07",
          q: "Which expression with 중 is INCORRECT?",
          opts: ["회의 중이에요.", "통화 중이에요.", "케이크를 만드는 중이에요.", "날씨가 추운 중이에요."], ans: 4,
          why: "N 중 / V-는 중 is used only with action nouns and action verbs, never with adjectives like 춥다.",
          vocab: [["회의", "meeting"], ["통화", "phone call"], ["케이크", "cake"], ["날씨", "weather"], ["춥다", "to be cold"]]
        },

        /* ---- 08 V-자마자 ---- */
        {
          id: "u5-08-f1", kind: "fill", bundle: "u5-08",
          q: "아침에 일어나( ) 물을 마셔요.",
          opts: ["자마자", "는 동안", "은 지", "기 전에"], ans: 1,
          why: "Attach -자마자 directly to 일어나- → 일어나자마자 ('as soon as I wake up').",
          vocab: [["아침", "morning"], ["일어나다", "to wake up / get up"], ["물", "water"], ["마시다", "to drink"]]
        },
        {
          id: "u5-08-f2", kind: "fill", bundle: "u5-08",
          q: "공항에 도착하( ) 바로 전화할게요.",
          opts: ["기 전에", "자마자", "는 중", "은 지"], ans: 2,
          why: "도착하다 + -자마자 → 도착하자마자 ('as soon as I arrive at the airport').",
          vocab: [["공항", "airport"], ["도착하다", "to arrive"], ["바로", "immediately"], ["전화하다", "to call"]]
        },
        {
          id: "u5-08-t1", kind: "type", bundle: "u5-08",
          q: "as soon as it ends (end = 끝나다)",
          answer: "끝나자마자",
          why: "Attach -자마자 directly to the verb stem 끝나- → 끝나자마자.",
          vocab: [["끝나다", "to end"]]
        },
        {
          id: "u5-08-t2", kind: "type", bundle: "u5-08",
          q: "as soon as I lie down (lie down = 눕다)",
          answer: "눕자마자",
          why: "-자마자 starts with a consonant, so there is no ㅂ irregular change: 눕- + -자마자 → 눕자마자.",
          vocab: [["눕다", "to lie down"]]
        },
        {
          id: "u5-08-m1", kind: "meaning", bundle: "u5-08",
          q: "집에 도착하자마자 샤워를 했어요.",
          under: "도착하자마자",
          opts: ["As soon as I arrived home", "Before arriving home", "While arriving home", "Long after arriving home"], ans: 1,
          why: "V-자마자 emphasizes that the second action happened immediately after the first.",
          vocab: [["집", "home"], ["도착하다", "to arrive"], ["샤워를 하다", "to take a shower"]]
        },
        {
          id: "u5-08-d1", kind: "diff", bundle: "u5-08",
          q: "Choose the grammatically correct sentence for 'I fell asleep as soon as I lay down.'",
          opts: ["누웠자마자 잠들었어요.", "누우자마자 잠들었어요.", "눕자마자 잠들었어요.", "눕은자마자 잠들었어요."], ans: 3,
          why: "Do not add past tense or ㅂ-irregular changes before -자마자: 눕- + -자마자 → 눕자마자.",
          vocab: [["눕다", "to lie down"], ["잠들다", "to fall asleep"]]
        },

        /* ---- 09 N 동안, V-는 동안 ---- */
        {
          id: "u5-09-f1", kind: "fill", bundle: "u5-09",
          q: "친구를 기다리( ) 커피를 마셨어요.",
          opts: ["는 동안", "기 전에", "자마자", "은 지"], ans: 1,
          why: "Attach -는 동안 to 기다리다 → 기다리는 동안 ('while waiting for my friend').",
          vocab: [["친구", "friend"], ["기다리다", "to wait"], ["커피", "coffee"], ["마시다", "to drink"]]
        },
        {
          id: "u5-09-f2", kind: "fill", bundle: "u5-09",
          q: "한국에서 2년 ( ) 살았어요.",
          opts: ["때", "동안", "중", "지"], ans: 2,
          why: "Use N 동안 with a length of time ('for 2 years' → 2년 동안).",
          vocab: [["한국", "Korea"], ["년", "year"], ["살다", "to live"]]
        },
        {
          id: "u5-09-t1", kind: "type", bundle: "u5-09",
          q: "during vacation (vacation = 방학)",
          answer: "방학 동안",
          why: "Attach 동안 after the duration noun 방학 → 방학 동안.",
          vocab: [["방학", "school vacation"]]
        },
        {
          id: "u5-09-t2", kind: "type", bundle: "u5-09",
          q: "while living (live = 살다)",
          answer: "사는 동안",
          why: "ㄹ drops before -는 동안: 살다 → 사는 동안.",
          vocab: [["살다", "to live"]]
        },
        {
          id: "u5-09-m1", kind: "meaning", bundle: "u5-09",
          q: "제가 요리하는 동안 동생이 방을 청소했어요.",
          under: "요리하는 동안",
          opts: ["During the time I was cooking", "After I finished cooking", "Before I started cooking", "As soon as I cooked"], ans: 1,
          why: "V-는 동안 denotes the time span while an action continues, and works even when each clause has a different subject.",
          vocab: [["요리하다", "to cook"], ["동생", "younger sibling"], ["방", "room"], ["청소하다", "to clean"]]
        },
        {
          id: "u5-09-d1", kind: "diff", bundle: "u5-09",
          q: "Which 동안 expression is conjugated INCORRECTLY?",
          opts: ["한 시간 동안", "기다리는 동안", "살는 동안", "자는 동안"], ans: 3,
          why: "ㄹ drops before -는 동안, so 살다 becomes 사는 동안 (never 살는 동안).",
          vocab: [["시간", "hour"], ["기다리다", "to wait"], ["살다", "to live"], ["자다", "to sleep"]]
        },

        /* ---- 10 V-(으)ㄴ 지 ---- */
        {
          id: "u5-10-f1", kind: "fill", bundle: "u5-10",
          q: "한국에 온 ( ) 6개월이 됐어요.",
          opts: ["지", "동안", "때", "중"], ans: 1,
          why: "Use V-(으)ㄴ 지 + [time] + 되다 to say how long it has been since an event (온 지 6개월이 됐어요).",
          vocab: [["한국", "Korea"], ["오다", "to come"], ["개월", "months (duration)"], ["되다", "to become / pass"]]
        },
        {
          id: "u5-10-f2", kind: "fill", bundle: "u5-10",
          q: "한국어를 배( ) 1년이 넘었어요.",
          opts: ["운 지", "우는 동안", "우기 전에", "우자마자"], ans: 1,
          why: "배우다 ends in a vowel, so it takes -ㄴ 지 → 배운 지 ('over a year since I started learning Korean').",
          vocab: [["한국어", "Korean language"], ["배우다", "to learn"], ["년", "year"], ["넘다", "to exceed / be over"]]
        },
        {
          id: "u5-10-t1", kind: "type", bundle: "u5-10",
          q: "since living (live = 살다)",
          answer: "산 지",
          why: "ㄹ drops before -ㄴ 지: 살다 → 산 지 (with a space before 지).",
          vocab: [["살다", "to live"]]
        },
        {
          id: "u5-10-t2", kind: "type", bundle: "u5-10",
          q: "since eating (eat = 먹다)",
          answer: "먹은 지",
          why: "먹다 ends in a consonant, so attach -은 지 → 먹은 지.",
          vocab: [["먹다", "to eat"]]
        },
        {
          id: "u5-10-m1", kind: "meaning", bundle: "u5-10",
          q: "그 친구를 안 만난 지 오래됐어요.",
          under: "안 만난 지",
          opts: ["Since I last met that friend (it's been a long time)", "Before I met that friend", "While I was not meeting that friend", "As soon as I met that friend"], ans: 1,
          why: "안 V-(으)ㄴ 지 오래됐어요 expresses that a long time has passed since doing something.",
          vocab: [["친구", "friend"], ["만나다", "to meet"], ["오래되다", "to be a long time"]]
        },
        {
          id: "u5-10-d1", kind: "diff", bundle: "u5-10",
          q: "Which sentence correctly uses V-(으)ㄴ 지?",
          opts: ["서울에서 산 지 3년 동안 됐어요.", "서울에서 산 지 3년이 됐어요.", "서울에서 살은 지 3년이 됐어요.", "서울에서 사는 지 3년이 됐어요."], ans: 2,
          why: "ㄹ drops before -ㄴ 지 (살다 → 산 지), and it pairs directly with the duration + 되다 (3년이 됐어요, without 동안).",
          vocab: [["서울", "Seoul"], ["살다", "to live"], ["년", "year"], ["되다", "to become / pass"]]
        }
      ]
    }
  ];

  return { UNITS };
});
