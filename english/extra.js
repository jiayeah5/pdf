// 新增內容（2026-12 升級）。這些 id 都是新的，不會和舊內容重複。
// 之後要加內容，請 append 新 id，不要改舊的 id（進度靠 id 對應）。
(function () {
  const C = window.C;

  // --- B2 前的暖身題（B1.5）：每個測驗主題一組，較短、有句型骨架 ---
  C.WARMUPS = [
    {
      id: "warmup-travel", testId: "test-travel", title: "Travel", titleZh: "旅遊",
      prompt: "Tell me about a short trip you took. Where did you go and what did you do?",
      promptZh: "說說你去過的一趟小旅行。你去了哪裡、做了什麼？",
      steps: [
        ["Last ___, I went to ___ with ___.", "上次＿＿，我和＿＿去了＿＿。"],
        ["We ___ and ___ there.", "我們在那裡＿＿和＿＿。"],
        ["I liked it because ___.", "我喜歡它，因為＿＿。"],
        ["Next time, I want to ___.", "下次我想＿＿。"],
      ],
      model: "Last summer, I went to Hualien with my family. We walked by the sea and ate a lot of local food. I liked it because the air was fresh and we had time to relax together. Next time, I want to stay longer and try hiking.",
    },
    {
      id: "warmup-technology", testId: "test-technology", title: "Technology", titleZh: "科技",
      prompt: "What app or device do you use every day? How does it help you?",
      promptZh: "你每天都用的 App 或裝置是什麼？它怎麼幫助你？",
      steps: [
        ["I use ___ every day.", "我每天都用＿＿。"],
        ["I usually use it to ___.", "我通常用它來＿＿。"],
        ["It helps me because ___.", "它對我有幫助，因為＿＿。"],
        ["But sometimes ___.", "不過有時候＿＿。"],
      ],
      model: "I use my phone every day. I usually use it to check messages, plan my lessons, and practice English. It helps me because I can learn a little in my free time. But sometimes I spend too much time on it, so I try to put it away at dinner.",
    },
    {
      id: "warmup-education", testId: "test-education", title: "Education", titleZh: "教育",
      prompt: "Who was your favorite teacher? What made them special?",
      promptZh: "你最喜歡的老師是誰？他／她哪裡特別？",
      steps: [
        ["My favorite teacher was ___.", "我最喜歡的老師是＿＿。"],
        ["She / He was very ___.", "她／他很＿＿。"],
        ["For example, ___.", "例如＿＿。"],
        ["Because of her / him, I ___.", "因為她／他，我＿＿。"],
      ],
      model: "My favorite teacher was my junior high music teacher. She was very patient and kind. For example, she always listened to us before she gave advice. Because of her, I became a music teacher, too.",
    },
    {
      id: "warmup-environment", testId: "test-environment", title: "Environment", titleZh: "環境",
      prompt: "What is one thing you do to help the environment?",
      promptZh: "你做了哪一件事來幫助環境？",
      steps: [
        ["One thing I do is ___.", "我做的一件事是＿＿。"],
        ["I started doing it because ___.", "我開始這樣做，因為＿＿。"],
        ["It is easy / hard because ___.", "這很容易／很難，因為＿＿。"],
        ["I hope more people ___.", "我希望更多人＿＿。"],
      ],
      model: "One thing I do is bring my own bottle and bag. I started doing it because I saw how much plastic we throw away. It is easy because I just keep them in my car. I hope more people try it, because small actions add up.",
    },
    {
      id: "warmup-music", testId: "test-music", title: "Music", titleZh: "音樂",
      prompt: "What kind of music do you like? When do you listen to it?",
      promptZh: "你喜歡什麼音樂？什麼時候會聽？",
      steps: [
        ["I really like ___ music.", "我很喜歡＿＿音樂。"],
        ["I usually listen to it when ___.", "我通常在＿＿的時候聽。"],
        ["It makes me feel ___.", "它讓我覺得＿＿。"],
        ["One song I love is ___.", "我很喜歡的一首歌是＿＿。"],
      ],
      model: "I really like film music. I usually listen to it when I drive to school in the morning. It makes me feel calm and ready for the day. One song I love is the main theme from an animated film, because it reminds me of my childhood.",
    },
    {
      id: "warmup-daily-life", testId: "test-daily-life", title: "Daily Life", titleZh: "日常生活",
      prompt: "What is your favorite time of the day? Why?",
      promptZh: "一天之中你最喜歡哪個時段？為什麼？",
      steps: [
        ["My favorite time of the day is ___.", "我一天中最喜歡的時段是＿＿。"],
        ["At that time, I usually ___.", "那個時候我通常＿＿。"],
        ["I like it because ___.", "我喜歡它，因為＿＿。"],
        ["On weekends, ___.", "週末的時候，＿＿。"],
      ],
      model: "My favorite time of the day is late evening. At that time, my children are asleep and the house is quiet. I like it because I can read, practice English, or just drink some tea. On weekends, I sometimes stay up a little later.",
    },
  ];

  // --- 聽力理解：只聽不看，聽完回答 ---
  C.LISTENING = [
    {
      id: "listen-1", level: "A2", title: "A Message from a Friend", titleZh: "朋友的留言",
      text: "Hi, it's Amy. I'm sorry, but I can't meet you at three today. My meeting will finish late. Can we meet at four thirty instead, at the same coffee shop? Text me back. Thanks!",
      zh: "嗨，我是 Amy。抱歉，我今天三點不能和你見面，我的會議會晚一點結束。我們改成四點半，在同一家咖啡店見好嗎？回我訊息喔，謝謝！",
      qs: [
        { q: "What time does Amy want to meet now?", zh: "Amy 現在想幾點見面？", options: ["At three", "At four", "At four thirty"], a: 2 },
        { q: "Why is she late?", zh: "她為什麼會晚？", options: ["Her meeting finishes late", "She missed the bus", "She is sick"], a: 0 },
      ],
    },
    {
      id: "listen-2", level: "A2", title: "At the Train Station", titleZh: "車站廣播",
      text: "Attention, please. The ten fifteen train to Taichung is running about twenty minutes late. It will leave from platform two, not platform four. We are sorry for the delay.",
      zh: "旅客請注意，十點十五分開往台中的列車約誤點二十分鐘，將改由第二月台發車，不是第四月台。造成不便，敬請見諒。",
      qs: [
        { q: "How late is the train?", zh: "火車誤點多久？", options: ["Ten minutes", "Fifteen minutes", "Twenty minutes"], a: 2 },
        { q: "Which platform should you go to?", zh: "要去哪個月台？", options: ["Platform two", "Platform four", "Platform ten"], a: 0 },
      ],
    },
    {
      id: "listen-3", level: "A2", title: "Ordering Lunch", titleZh: "點午餐",
      text: "Hello, I'd like a chicken sandwich and a small salad, please. Could I have the sandwich without onions? And just water to drink, thank you. It's to go.",
      zh: "你好，我想要一份雞肉三明治和一份小沙拉。三明治可以不要洋蔥嗎？飲料只要水就好，謝謝。我要外帶。",
      qs: [
        { q: "What does the customer NOT want?", zh: "客人不要什麼？", options: ["Salad", "Onions", "Water"], a: 1 },
        { q: "Will the customer eat there?", zh: "客人會在店裡吃嗎？", options: ["Yes", "No, it's to go", "We don't know"], a: 1 },
      ],
    },
    {
      id: "listen-4", level: "B1", title: "A School Concert", titleZh: "學校音樂會",
      text: "Good afternoon, parents. Our winter concert will be on Friday evening at seven in the school hall. Students should arrive by six fifteen in their uniforms. Please don't park near the main gate, because the road will be busy. We hope to see you there.",
      zh: "家長午安。我們的冬季音樂會在星期五晚上七點，地點是學校禮堂。學生請在六點十五分前穿制服到場。請不要把車停在大門附近，因為那條路會很擁擠。期待在那裡見到您。",
      qs: [
        { q: "When should students arrive?", zh: "學生幾點要到？", options: ["By six fifteen", "By seven", "By six fifty"], a: 0 },
        { q: "What should parents avoid?", zh: "家長應該避免什麼？", options: ["Wearing uniforms", "Parking near the main gate", "Arriving late"], a: 1 },
      ],
    },
    {
      id: "listen-5", level: "B1", title: "Hotel Check-in", titleZh: "飯店入住",
      text: "Welcome. Your room is on the eighth floor, room eight twelve. Breakfast is served from six thirty to ten on the second floor. The Wi-Fi password is on your key card. Check-out is at eleven, but you can leave your bags with us after that.",
      zh: "歡迎光臨。您的房間在八樓，八一二號房。早餐六點半到十點在二樓供應。Wi-Fi 密碼在房卡上。退房時間是十一點，之後可以把行李寄放在我們這裡。",
      qs: [
        { q: "Where is breakfast served?", zh: "早餐在哪裡？", options: ["On the eighth floor", "On the second floor", "In the room"], a: 1 },
        { q: "What can guests do after check-out?", zh: "退房後可以做什麼？", options: ["Leave their bags", "Have breakfast", "Use the room"], a: 0 },
      ],
    },
    {
      id: "listen-6", level: "B1", title: "Weekend Plans", titleZh: "週末計畫",
      text: "I was going to go hiking this weekend, but the weather report says it will rain all Saturday. So I think I'll stay home on Saturday and clean the house. If Sunday is sunny, I'll take my kids to the park in the afternoon.",
      zh: "我本來這週末要去爬山，但氣象說星期六整天都會下雨。所以我想星期六待在家打掃。如果星期天出太陽，我下午會帶孩子去公園。",
      qs: [
        { q: "Why did the speaker change the plan?", zh: "說話的人為什麼改計畫？", options: ["She is tired", "It will rain", "The park is closed"], a: 1 },
        { q: "What will the speaker do if Sunday is sunny?", zh: "星期天如果出太陽，說話的人會做什麼？", options: ["Go hiking", "Clean the house", "Go to the park with the kids"], a: 2 },
      ],
    },
    {
      id: "listen-7", level: "B1", title: "A Colleague's Advice", titleZh: "同事的建議",
      text: "When I started teaching, I tried to control everything in the classroom. Now I give students small choices, like which song to sing first. They feel more responsible, and honestly, the class is calmer. It took me years to learn that.",
      zh: "我剛開始教書時，想控制教室裡的所有事。現在我讓學生做一些小選擇，例如先唱哪首歌。他們覺得更有責任感，說真的，班上也更平靜。我花了好幾年才學到這件事。",
      qs: [
        { q: "What does the teacher do now?", zh: "這位老師現在怎麼做？", options: ["Controls everything", "Gives students small choices", "Lets students leave early"], a: 1 },
        { q: "What is the result?", zh: "結果怎麼樣？", options: ["The class is calmer", "Students sing less", "The class is louder"], a: 0 },
      ],
    },
    {
      id: "listen-8", level: "B1", title: "Online Class Notice", titleZh: "線上課程通知",
      text: "Hi everyone, tomorrow's online class will start thirty minutes earlier than usual, at seven thirty. Please open the link a few minutes before class and check your microphone. If you can't join, watch the recording and send me one question by Sunday.",
      zh: "大家好，明天的線上課會比平常早三十分鐘，七點半開始。請在上課前幾分鐘打開連結，先測試麥克風。如果不能參加，請看錄影，並在星期天前傳一個問題給我。",
      qs: [
        { q: "What time does the class start tomorrow?", zh: "明天幾點上課？", options: ["Seven", "Seven thirty", "Eight"], a: 1 },
        { q: "What should you do if you miss the class?", zh: "如果沒上到課要做什麼？", options: ["Watch the recording and send a question", "Call the teacher", "Do nothing"], a: 0 },
      ],
    },
  ];

  // --- 單字卡：從句子和對話裡挑的重點字詞 ---
  const W = [
    ["give someone a hand", "幫某人一下", "Could you give me a hand with this?"],
    ["run late", "遲到、晚了", "I'm running a little late today."],
    ["catch (what someone said)", "聽清楚", "Sorry, I didn't catch that."],
    ["pick up", "接（人）", "I need to pick up my kids after work."],
    ["one-way ticket", "單程票", "I'd like a one-way ticket to Taipei."],
    ["get off", "下車", "Could you tell me when to get off?"],
    ["avoid", "避開", "We should leave early to avoid the traffic."],
    ["pharmacy", "藥局", "I'm looking for a pharmacy near here."],
    ["recommend", "推薦", "What do you recommend here?"],
    ["the bill", "帳單", "Could we have the bill, please?"],
    ["grilled", "烤的", "I'd like the grilled fish with rice."],
    ["reservation", "預約、訂位", "I have a reservation under the name Lin."],
    ["check out", "退房", "What time do we need to check out?"],
    ["serve", "供應（餐點）", "What time is breakfast served?"],
    ["melody", "旋律", "Listen to the melody first, then sing along."],
    ["rhythm", "節奏", "Let's clap the rhythm together."],
    ["staff (music)", "五線譜", "Please look at the notes on the staff."],
    ["sing along", "跟著唱", "Listen first, then sing along."],
    ["try on", "試穿", "Can I try this on?"],
    ["discount", "折扣", "Is there a discount for students?"],
    ["refund", "退款", "Can I get a refund for this?"],
    ["spend time", "花時間（做某事）", "I really enjoy spending time with my family."],
    ["catch up", "敘舊、聊近況", "It's great to catch up with you."],
    ["memorable", "難忘的", "Why was the trip memorable?"],
    ["experience", "經驗；體驗", "I want them to experience a different culture."],
    ["influence", "影響", "How does music influence people's lives?"],
    ["balance", "平衡", "How do you balance work and family?"],
    ["patient", "有耐心的", "A good teacher is patient."],
    ["encourage", "鼓勵", "I try to encourage every student."],
    ["confident", "有自信的", "I want to speak English more confidently."],
    ["comfortable", "自在的", "I want people to feel safe and comfortable."],
    ["communicate", "溝通", "I want to communicate better with people."],
    ["facilitator", "引導者", "As a facilitator, I listen carefully."],
    ["however", "然而", "However, it is not always easy."],
    ["for example", "例如", "For example, we sing together every morning."],
    ["although", "雖然", "Although I was tired, I kept practicing."],
    ["in my opinion", "我認為", "In my opinion, music brings people together."],
    ["on the other hand", "另一方面", "On the other hand, phones can be distracting."],
    ["environment", "環境", "We should protect the environment."],
    ["reduce", "減少", "We can reduce plastic in daily life."],
    ["habit", "習慣", "Practicing every day is a good habit."],
    ["improve", "進步、改善", "My English is improving step by step."],
  ];
  C.WORDS = W.map(([en, zh, ex], i) => ({ id: `word-${i + 1}`, en, zh, ex }));

  // --- 申請影片自介稿：公開版只放空白範本（自己的稿在手機上貼一次，只存在手機）---
  C.INTRO_TEMPLATE = [
    ["Hello, my name is ___. I am a ___ from ___.", "您好，我是＿＿，我是一位來自＿＿的＿＿。", "Smile, look at the camera, and say your name slowly.", "微笑、看著鏡頭，慢慢說出名字。"],
    ["I ___ at ___, and I have ___ for ___ years.", "我在＿＿＿＿，已經＿＿了＿＿年。", "Pause a little in the middle of the sentence.", "句子中間稍微停頓。"],
    ["In my work, I often ___, and I really enjoy ___.", "在工作中我常＿＿，我真的很喜歡＿＿。", "Smile on “really enjoy”.", "說到 really enjoy 時微笑。"],
    ["As a ___, I think the most important thing is ___.", "身為＿＿，我認為最重要的是＿＿。", "Slow down on your key words.", "關鍵字放慢。"],
    ["When people ___, they can ___.", "當人們＿＿，他們就能＿＿。", "Warm voice, land gently at the end.", "語氣溫暖，句尾輕輕收。"],
    ["___ taught me to ___.", "＿＿教會我＿＿。", "Pause before the last part.", "最後一段前停一下。"],
    ["I want to join this program because ___.", "我想參加這個計畫，因為＿＿。", "Stress your reason.", "強調你的理由。"],
    ["I am also ___. I ___ every day, because ___.", "我也正在＿＿，我每天＿＿，因為＿＿。", "Say this with a confident smile.", "帶著自信的微笑說。"],
    ["I would be very happy to ___. I hope we can ___.", "我會很高興＿＿，希望我們能＿＿。", "Warm and hopeful.", "溫暖、充滿期待。"],
    ["Thank you for watching. I hope to ___.", "謝謝收看，希望＿＿。", "Smile, nod gently, hold eye contact.", "微笑、輕輕點頭、看著鏡頭。"],
  ];
})();
