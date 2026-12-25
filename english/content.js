// 原本 App 的內容（id 不可更動）。由 content.ts 轉成一般 JavaScript。
(function(){
// Practice content: natural A2–B1 English with Traditional Chinese support.
// Ids are stable — saved progress refers to them, so don't renumber.
const TOPICS = [
    { id: "daily", en: "Daily Life", zh: "日常生活" },
    { id: "travel", en: "Travel", zh: "旅遊交通" },
    { id: "restaurant", en: "Restaurant", zh: "餐廳用餐" },
    { id: "hotel", en: "Hotel", zh: "飯店住宿" },
    { id: "classroom", en: "Classroom", zh: "課堂英文" },
    { id: "shopping", en: "Shopping", zh: "購物" },
    { id: "smalltalk", en: "Small Talk", zh: "閒聊" },
];
const SENTENCE_PAIRS = {
    daily: [
        ["I usually get up at six thirty in the morning.", "我通常早上六點半起床。"],
        ["Could you give me a hand with this?", "你可以幫我一下嗎？"],
        ["I'm running a little late today.", "我今天有點晚了。"],
        ["Let's take a short break and have some coffee.", "我們休息一下，喝杯咖啡吧。"],
        ["The weather is much cooler than yesterday.", "今天天氣比昨天涼很多。"],
        ["I need to pick up my kids after work.", "我下班後要去接孩子。"],
        ["Sorry, I didn't catch that. Could you say it again?", "不好意思，我沒聽清楚，可以再說一次嗎？"],
        ["That sounds like a great idea. Let's do it.", "聽起來是個好主意，就這麼做吧。"],
    ],
    travel: [
        ["Excuse me, how do I get to the train station?", "不好意思，請問火車站怎麼走？"],
        ["I'd like a one-way ticket to Taipei, please.", "我想要一張到台北的單程票。"],
        ["Is this seat taken?", "這個位子有人坐嗎？"],
        ["How long does the trip take by bus?", "搭公車要多久？"],
        ["Could you tell me when to get off?", "可以告訴我什麼時候下車嗎？"],
        ["I'm looking for a pharmacy near here.", "我在找附近的藥局。"],
        ["The view from the top is amazing.", "從上面看的景色太棒了。"],
        ["We should leave early to avoid the traffic.", "我們應該早點出發，避開塞車。"],
    ],
    restaurant: [
        ["A table for four, please.", "我們四位，謝謝。"],
        ["Could we see the menu, please?", "可以給我們看菜單嗎？"],
        ["What do you recommend here?", "你們這裡推薦什麼？"],
        ["I'd like the grilled fish with rice.", "我想要烤魚配飯。"],
        ["Could I have some water, please?", "可以給我一些水嗎？"],
        ["This is delicious. What's in it?", "這個很好吃，裡面有什麼？"],
        ["Could we have the bill, please?", "可以給我們帳單嗎？"],
        ["Can we pay by credit card?", "我們可以刷卡嗎？"],
    ],
    hotel: [
        ["I have a reservation under the name Lin.", "我有訂房，名字是 Lin。"],
        ["What time is breakfast served?", "早餐幾點供應？"],
        ["Could I have a room on a higher floor?", "可以給我高樓層的房間嗎？"],
        ["The air conditioner isn't working. Could you check it?", "冷氣不能用，可以幫我看一下嗎？"],
        ["Is there a hot spring in the hotel?", "飯店裡有溫泉嗎？"],
        ["What time do we need to check out?", "我們幾點要退房？"],
        ["Could you keep our bags for a few hours?", "可以幫我們寄放行李幾個小時嗎？"],
        ["Thank you for a wonderful stay.", "謝謝你們，讓我們住得很愉快。"],
    ],
    classroom: [
        ["Please open your books to page ten.", "請把書翻到第十頁。"],
        ["Listen to the melody first, then sing along.", "先聽旋律，然後跟著唱。"],
        ["Let's clap the rhythm together.", "我們一起拍節奏。"],
        ["Who would like to try first?", "誰想先試試看？"],
        ["Please look at the notes on the staff.", "請看五線譜上的音符。"],
        ["Sing it once more, a little slower this time.", "再唱一次，這次慢一點。"],
        ["Great job! That was much better.", "做得很好！這次好多了。"],
        ["Please put your recorders away quietly.", "請安靜地把直笛收好。"],
    ],
    shopping: [
        ["Excuse me, how much is this?", "不好意思，請問這個多少錢？"],
        ["Do you have this in a smaller size?", "這個有小一號的嗎？"],
        ["I'm just looking, thank you.", "我只是看看，謝謝。"],
        ["Can I try this on?", "我可以試穿嗎？"],
        ["Is there a discount if I buy two?", "買兩個有折扣嗎？"],
        ["I'll take this one, please.", "我要這個，謝謝。"],
        ["Do you accept mobile payment?", "你們接受行動支付嗎？"],
        ["Could I get a receipt, please?", "可以給我收據嗎？"],
    ],
    smalltalk: [
        ["Hi! How was your weekend?", "嗨！你週末過得如何？"],
        ["It's been a while. How have you been?", "好久不見，你最近好嗎？"],
        ["What do you do for a living?", "你是做什麼工作的？"],
        ["I teach music at a junior high school.", "我在國中教音樂。"],
        ["Do you have any plans for the holiday?", "假期有什麼計畫嗎？"],
        ["That sounds fun. Tell me more about it.", "聽起來很有趣，多告訴我一點。"],
        ["I really enjoy spending time with my family.", "我很喜歡和家人相處。"],
        ["It was nice talking with you. See you soon!", "很高興和你聊天，下次見！"],
    ],
};
const SENTENCES = TOPICS.flatMap((topic) => (SENTENCE_PAIRS[topic.id] ?? []).map(([en, zh], i) => ({
    id: `${topic.id}-${i + 1}`,
    topic: topic.id,
    en,
    zh,
    level: (i < 4 ? "A2" : "B1"),
})));
const PHRASE_PAIRS = {
    daily: [
        ["Good morning!", "早安！"],
        ["How are you today?", "你今天好嗎？"],
        ["Thank you so much.", "非常謝謝你。"],
        ["See you later.", "待會見。"],
        ["Take care!", "保重！"],
        ["Have a nice day!", "祝你有美好的一天！"],
    ],
    travel: [
        ["Where is the bathroom?", "洗手間在哪裡？"],
        ["I'm lost.", "我迷路了。"],
        ["Turn left at the corner.", "在轉角左轉。"],
        ["It's about ten minutes away.", "大約十分鐘的路程。"],
        ["One ticket, please.", "一張票，謝謝。"],
        ["Thank you for your help.", "謝謝你的幫忙。"],
    ],
    restaurant: [
        ["I'm ready to order.", "我可以點餐了。"],
        ["No spicy food, please.", "請不要辣。"],
        ["A little less sugar, please.", "請少一點糖。"],
        ["To go, please.", "外帶，謝謝。"],
        ["I'm full, thank you.", "我吃飽了，謝謝。"],
        ["Everything was wonderful.", "一切都很棒。"],
    ],
    hotel: [
        ["I'd like to check in.", "我要辦理入住。"],
        ["Here's my passport.", "這是我的護照。"],
        ["One more towel, please.", "請再給我一條毛巾。"],
        ["Is Wi-Fi free?", "Wi-Fi 是免費的嗎？"],
        ["I need a wake-up call.", "我需要叫醒服務。"],
        ["I'd like to check out.", "我要退房。"],
    ],
    classroom: [
        ["Eyes on me, please.", "請看我這邊。"],
        ["Repeat after me.", "跟著我念。"],
        ["Work in pairs.", "兩個人一組練習。"],
        ["Raise your hand.", "請舉手。"],
        ["Quiet, please.", "請安靜。"],
        ["Well done, everyone!", "大家做得很好！"],
    ],
    shopping: [
        ["Just looking, thanks.", "只是看看，謝謝。"],
        ["That's too expensive for me.", "對我來說太貴了。"],
        ["Any other colors?", "有其他顏色嗎？"],
        ["Where is the fitting room?", "試衣間在哪裡？"],
        ["I'll pay by card.", "我刷卡付費。"],
        ["Thank you, bye!", "謝謝，再見！"],
    ],
    smalltalk: [
        ["Long time no see!", "好久不見！"],
        ["What a nice day!", "今天天氣真好！"],
        ["How's your family?", "你家人好嗎？"],
        ["Same here.", "我也是。"],
        ["Really? That's interesting.", "真的嗎？很有趣。"],
        ["Let's keep in touch.", "我們保持聯絡。"],
    ],
};
const PHRASES = TOPICS.flatMap((topic) => (PHRASE_PAIRS[topic.id] ?? []).map(([en, zh], i) => ({
    id: `phrase-${topic.id}-${i + 1}`,
    topic: topic.id,
    en,
    zh,
    level: (i < 4 ? "A2" : "B1"),
})));
const DIALOGUES = [
    {
        id: "dialogue-daily",
        topic: "daily",
        level: "A2",
        title: "Morning Neighbor Chat",
        titleZh: "早上和鄰居聊天",
        partnerRole: "Neighbor",
        partnerRoleZh: "鄰居",
        turns: [
            {
                partner: "Good morning! You're up early today.",
                partnerZh: "早安！你今天起得真早。",
                suggested: "Good morning! I have a busy day today.",
                suggestedZh: "早安！我今天很忙。",
            },
            {
                partner: "Are you going to work now?",
                partnerZh: "你現在要去上班嗎？",
                suggested: "Yes, I need to leave in ten minutes.",
                suggestedZh: "對，我十分鐘後要出門。",
            },
            {
                partner: "Don't forget your umbrella. It might rain.",
                partnerZh: "別忘了帶傘，可能會下雨。",
                suggested: "Thanks for reminding me. I'll take it.",
                suggestedZh: "謝謝你提醒我，我會帶的。",
            },
            {
                partner: "Have a great day at work!",
                partnerZh: "祝你工作順利！",
                suggested: "You too. See you this evening!",
                suggestedZh: "你也是，晚上見！",
            },
        ],
        closing: "Bye! Take care.",
        closingZh: "再見，保重！",
    },
    {
        id: "dialogue-travel",
        topic: "travel",
        level: "B1",
        title: "Asking for Directions",
        titleZh: "問路",
        partnerRole: "Friendly local",
        partnerRoleZh: "熱心的路人",
        turns: [
            {
                partner: "Excuse me, you look lost. Can I help?",
                partnerZh: "不好意思，你看起來迷路了，需要幫忙嗎？",
                suggested: "Yes, please. How do I get to the station?",
                suggestedZh: "需要，謝謝。請問車站怎麼走？",
            },
            {
                partner: "Go straight and turn left at the bank.",
                partnerZh: "直走，在銀行那邊左轉。",
                suggested: "Go straight, then left at the bank. Got it.",
                suggestedZh: "直走，然後在銀行左轉，我懂了。",
            },
            {
                partner: "It's about five minutes from here.",
                partnerZh: "從這裡走大約五分鐘。",
                suggested: "Great, that's not far. Thank you!",
                suggestedZh: "太好了，不遠。謝謝你！",
            },
            {
                partner: "You're welcome. Have a nice trip!",
                partnerZh: "不客氣，祝你旅途愉快！",
                suggested: "Thank you. Have a nice day!",
                suggestedZh: "謝謝，祝你有美好的一天！",
            },
        ],
        closing: "You too! Bye!",
        closingZh: "你也是，再見！",
    },
    {
        id: "dialogue-restaurant",
        topic: "restaurant",
        level: "A2",
        title: "Ordering Dinner",
        titleZh: "餐廳點餐",
        partnerRole: "Waiter",
        partnerRoleZh: "服務生",
        turns: [
            {
                partner: "Welcome! Are you ready to order?",
                partnerZh: "歡迎光臨！可以點餐了嗎？",
                suggested: "Yes. I'd like the grilled fish, please.",
                suggestedZh: "可以，我想要烤魚。",
            },
            {
                partner: "Would you like rice or noodles with it?",
                partnerZh: "要配飯還是麵呢？",
                suggested: "Rice, please. And a glass of water.",
                suggestedZh: "配飯，謝謝。再給我一杯水。",
            },
            {
                partner: "Anything else? Maybe some dessert?",
                partnerZh: "還需要別的嗎？要不要甜點？",
                suggested: "No, thank you. That's all.",
                suggestedZh: "不用了，謝謝，就這樣。",
            },
            {
                partner: "Your food will be ready in ten minutes.",
                partnerZh: "您的餐點十分鐘後就好。",
                suggested: "Perfect. Thank you very much.",
                suggestedZh: "太好了，非常謝謝。",
            },
        ],
        closing: "Enjoy your meal!",
        closingZh: "祝您用餐愉快！",
    },
    {
        id: "dialogue-hotel",
        topic: "hotel",
        level: "B1",
        title: "Checking In",
        titleZh: "飯店入住",
        partnerRole: "Front desk",
        partnerRoleZh: "櫃台人員",
        turns: [
            {
                partner: "Good evening. Welcome to our hotel.",
                partnerZh: "晚安，歡迎來到我們飯店。",
                suggested: "Good evening. I have a reservation.",
                suggestedZh: "晚安，我有訂房。",
            },
            {
                partner: "May I have your name, please?",
                partnerZh: "請問您的名字是？",
                suggested: "My name is Lin. Here's my ID.",
                suggestedZh: "我姓林，這是我的證件。",
            },
            {
                partner: "Your room is on the eighth floor.",
                partnerZh: "您的房間在八樓。",
                suggested: "Great. What time is breakfast?",
                suggestedZh: "好的。請問早餐幾點？",
            },
            {
                partner: "Breakfast is from seven to ten.",
                partnerZh: "早餐從七點到十點。",
                suggested: "Thank you. I'm looking forward to it.",
                suggestedZh: "謝謝，我很期待。",
            },
        ],
        closing: "Have a wonderful stay!",
        closingZh: "祝您住宿愉快！",
    },
    {
        id: "dialogue-classroom",
        topic: "classroom",
        level: "A2",
        title: "Helping a Student",
        titleZh: "幫助學生",
        partnerRole: "Student",
        partnerRoleZh: "學生",
        turns: [
            {
                partner: "Teacher, I don't understand this part.",
                partnerZh: "老師，我不懂這一段。",
                suggested: "That's okay. Let's look at it together.",
                suggestedZh: "沒關係，我們一起看。",
            },
            {
                partner: "Should we sing it fast or slow?",
                partnerZh: "我們要唱快一點還是慢一點？",
                suggested: "Slowly first. Speed comes later.",
                suggestedZh: "先慢一點，速度之後再加快。",
            },
            {
                partner: "Can I try one more time?",
                partnerZh: "我可以再試一次嗎？",
                suggested: "Of course. Take your time.",
                suggestedZh: "當然，慢慢來。",
            },
            {
                partner: "I did it!",
                partnerZh: "我做到了！",
                suggested: "Wonderful! You did a great job.",
                suggestedZh: "太棒了！你做得很好。",
            },
        ],
        closing: "Thank you, teacher!",
        closingZh: "謝謝老師！",
    },
    {
        id: "dialogue-shopping",
        topic: "shopping",
        level: "B1",
        title: "Buying a Gift",
        titleZh: "買禮物",
        partnerRole: "Shop assistant",
        partnerRoleZh: "店員",
        turns: [
            {
                partner: "Hello! Can I help you find something?",
                partnerZh: "您好！需要幫忙找什麼嗎？",
                suggested: "Yes, I'm looking for a gift for my daughter.",
                suggestedZh: "好，我在找給女兒的禮物。",
            },
            {
                partner: "How about this blue bag?",
                partnerZh: "這個藍色的包包如何？",
                suggested: "It's nice. How much is it?",
                suggestedZh: "很好看，多少錢？",
            },
            {
                partner: "It's eight hundred dollars.",
                partnerZh: "八百元。",
                suggested: "That's a little expensive. Any discount?",
                suggestedZh: "有點貴，有折扣嗎？",
            },
            {
                partner: "I can give you ten percent off.",
                partnerZh: "我可以給你九折。",
                suggested: "Great, I'll take it. Thank you!",
                suggestedZh: "太好了，我要這個。謝謝！",
            },
        ],
        closing: "Thank you! Come again!",
        closingZh: "謝謝，歡迎再來！",
    },
    {
        id: "dialogue-smalltalk",
        topic: "smalltalk",
        level: "B1",
        title: "Weekend Chat",
        titleZh: "聊週末",
        partnerRole: "Friend",
        partnerRoleZh: "朋友",
        turns: [
            {
                partner: "Hi! How was your weekend?",
                partnerZh: "嗨！你週末過得如何？",
                suggested: "It was relaxing. I spent time with my family.",
                suggestedZh: "很放鬆，我和家人一起度過。",
            },
            {
                partner: "Did you go anywhere fun?",
                partnerZh: "有去哪裡玩嗎？",
                suggested: "We went to a hot spring in the mountains.",
                suggestedZh: "我們去山裡泡溫泉。",
            },
            {
                partner: "That sounds wonderful. Was the food good?",
                partnerZh: "聽起來很棒，食物好吃嗎？",
                suggested: "Yes, dinner was delicious.",
                suggestedZh: "好吃，晚餐很美味。",
            },
            {
                partner: "I'd love to go there someday.",
                partnerZh: "我也想找天去那裡。",
                suggested: "You should! I can tell you more later.",
                suggestedZh: "你應該去！我之後再告訴你更多。",
            },
        ],
        closing: "Great, let's talk soon!",
        closingZh: "好，我們很快再聊！",
    },
];
const FALLBACK_SENTENCE = {
    id: "daily-1",
    topic: "daily",
    level: "A2",
    en: "I usually get up at six thirty in the morning.",
    zh: "我通常早上六點半起床。",
};
const FALLBACK_DIALOGUE = DIALOGUES[0] ?? {
    id: "dialogue-daily",
    topic: "daily",
    level: "A2",
    title: "Morning Neighbor Chat",
    titleZh: "早上和鄰居聊天",
    partnerRole: "Neighbor",
    partnerRoleZh: "鄰居",
    turns: [],
    closing: "Bye!",
    closingZh: "再見！",
};
/** Deterministic daily set: 5 sentences + 1 dialogue, rotating by date. */
function dailySet(today) {
    const [y = 1970, m = 1, d = 1] = today.split("-").map(Number);
    const dayNumber = Math.floor(Date.UTC(y, m - 1, d) / 86400000);
    const total = SENTENCES.length;
    const start = ((dayNumber * 5) % total + total) % total;
    const sentences = Array.from({ length: 5 }, (_, i) => {
        const s = SENTENCES[(start + i * 11) % total];
        return s ?? FALLBACK_SENTENCE;
    });
    // Avoid duplicates if the stride ever collides on a smaller catalog.
    const unique = [...new Map(sentences.map((s) => [s.id, s])).values()];
    while (unique.length < 5) {
        const next = SENTENCES[(start + unique.length) % total];
        if (next && !unique.some((s) => s.id === next.id))
            unique.push(next);
        else
            break;
    }
    const dialogue = DIALOGUES[((dayNumber % DIALOGUES.length) + DIALOGUES.length) % DIALOGUES.length] ??
        FALLBACK_DIALOGUE;
    return { sentences: unique, dialogue };
}
function topicLabel(topicId) {
    return TOPICS.find((t) => t.id === topicId) ?? { id: topicId, en: topicId, zh: "" };
}
const CLASSROOM_CATEGORIES = [
    { id: "greetings", en: "Greetings & Starting Class", zh: "問候與開始上課" },
    { id: "instructions", en: "Giving Instructions", zh: "給予指示" },
    { id: "praise", en: "Praising & Encouraging", zh: "稱讚與鼓勵" },
    { id: "questions", en: "Questions & Checking", zh: "提問與確認理解" },
    { id: "transitions", en: "Transitions & Management", zh: "轉換活動與班級經營" },
    { id: "ending", en: "Ending Class", zh: "結束課程" },
];
const CLASSROOM_PAIRS = {
    greetings: [
        ["Good morning, everyone!", "大家早安！"],
        ["Let's get started.", "我們開始上課吧。"],
        ["How are you feeling today?", "你們今天心情如何？"],
        ["Please take your seats.", "請就座。"],
        ["Is everyone here today?", "今天大家都到了嗎？"],
        ["Are you ready to make some music?", "準備好一起做音樂了嗎？"],
    ],
    instructions: [
        ["Listen to the melody first.", "先聽旋律。"],
        ["Sing after me.", "跟著我唱。"],
        ["Hold your recorder like this.", "像這樣拿著你的直笛。"],
        ["Let's clap the rhythm together.", "我們一起拍節奏。"],
        ["Open your books to page ten.", "把書翻到第十頁。"],
        ["Watch my hands and follow the beat.", "看我的手，跟著拍子。"],
    ],
    praise: [
        ["Great job, everyone!", "大家做得很好！"],
        ["That was much better.", "這次好多了。"],
        ["I love your energy today.", "我喜歡你們今天的活力。"],
        ["You kept the rhythm very well.", "你們的節奏保持得很好。"],
        ["Don't worry, mistakes help us learn.", "別擔心，錯誤能幫助我們學習。"],
        ["I'm proud of you.", "我以你們為榮。"],
    ],
    questions: [
        ["Do you understand?", "你們懂了嗎？"],
        ["Any questions so far?", "到目前為止有問題嗎？"],
        ["Who can tell me the name of this note?", "誰能告訴我這個音的名字？"],
        ["What did you hear in this song?", "你們在這首歌裡聽到了什麼？"],
        ["Can you show me with your fingers?", "可以用手指比給我看嗎？"],
        ["Who would like to try first?", "誰想先試試看？"],
    ],
    transitions: [
        ["Let's move on to the next song.", "我們來進行下一首歌。"],
        ["Please put your recorders away quietly.", "請安靜地把直笛收好。"],
        ["Work with your partner for two minutes.", "和你的夥伴一起練習兩分鐘。"],
        ["Eyes on me, please.", "請看我這邊。"],
        ["Time's up. Pencils down.", "時間到，請放下鉛筆。"],
        ["Let's try it one more time, together.", "我們一起再試一次。"],
    ],
    ending: [
        ["That's all for today.", "今天就到這裡。"],
        ["Please review this song at home.", "請回家複習這首歌。"],
        ["Don't forget your homework.", "別忘了你的作業。"],
        ["See you next week!", "下週見！"],
        ["Have a wonderful day.", "祝你們有美好的一天。"],
        ["Thank you for your hard work today.", "謝謝你們今天的努力。"],
    ],
};
const CLASSROOM_PHRASES = CLASSROOM_CATEGORIES.flatMap((category) => (CLASSROOM_PAIRS[category.id] ?? []).map(([en, zh], i) => ({
    id: `classroom-${category.id}-${i + 1}`,
    category: category.id,
    en,
    zh,
    level: (i < 3 ? "A2" : "B1"),
})));
const TEST_TOPICS = [
    {
        id: "test-travel",
        title: "Travel",
        titleZh: "旅遊",
        prompt: "Describe a trip you really enjoyed. Where did you go, who were you with, and why was it memorable?",
        promptZh: "描述一趟你很喜歡的旅行。你去了哪裡、和誰一起、為什麼難忘？",
        followUps: [
            "Do you prefer traveling alone or with family?",
            "How has travel changed in recent years?",
            "Where would you like to go next, and why?",
        ],
        modelAnswer: "One trip I will never forget was a weekend in the mountains with my family last winter. We stayed at a small hot spring hotel, and the weather was cold and quiet. In the morning, we walked along a river and enjoyed the fresh air, and in the evening we had a wonderful dinner together. What made the trip special was not the place itself, but the time we spent together without phones or work. I think traveling is important because it helps us slow down and see our daily life from a different angle. In the future, I would love to visit Japan with my children, because I want them to experience a different culture and try speaking English with people from other countries.",
        modelSummaryZh: "範例談冬天與家人去山裡泡溫泉的旅行，重點在放下手機、享受相處時光，並延伸到旅遊的意義與未來想去日本的計畫。",
        usefulPhrases: [
            "One trip I will never forget was…",
            "What made it special was…",
            "It helps us slow down and…",
            "In the future, I would love to…",
        ],
    },
    {
        id: "test-technology",
        title: "Technology",
        titleZh: "科技",
        prompt: "How has technology changed the way people learn? Give examples from your own experience.",
        promptZh: "科技如何改變人們學習的方式？請舉你自己的經驗為例。",
        followUps: [
            "Do you think online classes are as good as face-to-face classes?",
            "How do you use your phone for learning?",
            "What are the disadvantages of depending on technology?",
        ],
        modelAnswer: "Technology has completely changed the way people learn, especially in the last ten years. In the past, students had to go to a library or wait for a teacher, but now we can learn almost anything on our phones, at any time. For example, I practice English with an app for a few minutes every day, and I can listen to native speakers whenever I want. As a teacher, I also use videos and recordings in my music classes, which makes lessons more interesting for students. However, technology is not always helpful. If we spend too much time on screens, it becomes hard to focus. In my opinion, the key is balance: technology should be a tool that supports learning, not something that controls our lives.",
        modelSummaryZh: "範例說明科技讓學習隨時隨地發生（用 App 練英文、課堂使用影片），同時提醒螢幕時間過多的問題，強調平衡。",
        usefulPhrases: [
            "Technology has completely changed…",
            "For example, in my experience…",
            "However, on the other hand…",
            "In my opinion, the key is balance.",
        ],
    },
    {
        id: "test-education",
        title: "Education",
        titleZh: "教育",
        prompt: "What makes a good teacher? Talk about the qualities that matter most and give examples.",
        promptZh: "什麼樣的老師是好老師？談談最重要的特質，並舉例說明。",
        followUps: [
            "How can teachers encourage shy students?",
            "Should students learn English from a young age?",
            "What is the biggest challenge for teachers today?",
        ],
        modelAnswer: "In my opinion, a good teacher needs three important qualities: patience, passion, and the ability to encourage students. Knowledge is necessary, of course, but it is not enough. When I teach music, some students are afraid of making mistakes, especially when they sing in front of the class. If I am patient and praise their effort, they gradually become braver. A good teacher also keeps learning. For instance, I am improving my English so that I can teach bilingually in the future. I believe students learn best when they feel safe and interested. Therefore, the most important job of a teacher is not only to give information, but also to build confidence and curiosity in every student.",
        modelSummaryZh: "範例提出好老師需要耐心、熱情與鼓勵學生的能力，並以音樂課和自己學英文準備雙語教學為例。",
        usefulPhrases: [
            "In my opinion, a good teacher needs…",
            "Knowledge is necessary, but it is not enough.",
            "For instance, in my class…",
            "Students learn best when…",
        ],
    },
    {
        id: "test-environment",
        title: "Environment",
        titleZh: "環境",
        prompt: "What can ordinary people do in daily life to protect the environment? Which actions matter most?",
        promptZh: "一般人在日常生活中可以做什麼來保護環境？哪些行動最重要？",
        followUps: [
            "Is recycling common in your city?",
            "Should governments or individuals do more?",
            "How can schools teach children about the environment?",
        ],
        modelAnswer: "Protecting the environment may sound like a big topic, but ordinary people can make a real difference through small daily habits. For example, we can bring our own bags and cups, recycle carefully, and waste less food. In my family, we try to cook only what we need, and we turn off lights when we leave a room. These actions seem small, but if millions of people do them every day, the effect becomes huge. I also believe education is important. When children learn to love nature at school, they will protect it as adults. In short, we do not need to be perfect; we just need to start with simple choices and keep doing them consistently.",
        modelSummaryZh: "範例從自備袋子、回收、減少食物浪費等日常習慣談起，強調小行動累積的力量與教育的重要性。",
        usefulPhrases: [
            "Ordinary people can make a real difference by…",
            "These actions seem small, but…",
            "I also believe education is important because…",
            "In short, we just need to…",
        ],
    },
    {
        id: "test-music",
        title: "Music",
        titleZh: "音樂",
        prompt: "How does music influence people's lives? Talk about your own experience as a listener or a teacher.",
        promptZh: "音樂如何影響人們的生活？談談你自己聆聽或教學的經驗。",
        followUps: [
            "What kind of music do you listen to when you relax?",
            "Should every child learn an instrument?",
            "How has the way people listen to music changed?",
        ],
        modelAnswer: "Music influences people's lives in many powerful ways. It can change our mood, bring back memories, and connect people who speak different languages. As a music teacher, I see this in my classroom every week. When students sing together, even shy children start to smile and join in. Music also teaches patience and teamwork, because playing in a group means listening to others, not only to yourself. In my own life, I listen to calm music after a busy day, and it helps me relax and think clearly. I believe music is not just entertainment; it is a language of feelings. That is why I want my students to enjoy music for their whole lives, not only in class.",
        modelSummaryZh: "範例談音樂如何影響情緒、連結人群，並以課堂合唱與自己放鬆聽音樂的經驗說明音樂是情感的語言。",
        usefulPhrases: [
            "Music influences people's lives by…",
            "As a music teacher, I see this when…",
            "It also teaches patience and teamwork.",
            "Music is not just entertainment; it is…",
        ],
    },
    {
        id: "test-daily-life",
        title: "Daily Life",
        titleZh: "日常生活",
        prompt: "Describe your typical day. How do you balance work, family, and time for yourself?",
        promptZh: "描述你典型的一天。你如何平衡工作、家庭與自己的時間？",
        followUps: [
            "What part of your day do you enjoy most?",
            "Has your daily routine changed in recent years?",
            "What would you like to change about your routine?",
        ],
        modelAnswer: "My typical day starts early, at about six thirty in the morning. After breakfast with my family, I go to school and teach music classes until the afternoon. Teaching is busy but rewarding, because I enjoy seeing my students improve. In the evening, I cook dinner, help my children with their homework, and try to keep some time for myself. Recently, I have been practicing English speaking for a few minutes every day, and it makes me feel proud. Balancing work and family is not always easy, and sometimes I feel tired. However, I have learned that small routines, like a short walk or a cup of coffee in the morning, help me stay positive and energetic.",
        modelSummaryZh: "範例描述從早餐、教課到晚間陪孩子與練英文的一天，並談到用小習慣維持平衡與正能量。",
        usefulPhrases: [
            "My typical day starts with…",
            "Teaching is busy but rewarding because…",
            "Recently, I have been…",
            "Balancing work and family is not always easy, but…",
        ],
    },
];
// 自介稿內容改由 extra.js 的空白範本產生（id intro-1..10 不變）
const INTRO_CHECKLIST = [
    {
        id: "eye-contact",
        en: "Eye contact",
        zh: "眼神接觸",
        detail: "Look into the camera lens, not at your own face on the screen.",
        detailZh: "看著鏡頭，而不是螢幕上自己的臉。",
    },
    {
        id: "smile",
        en: "Smile",
        zh: "微笑",
        detail: "Start and finish with a warm smile. A gentle smile while speaking is enough.",
        detailZh: "開始和結束都帶著溫暖的微笑，說話時輕輕微笑就好。",
    },
    {
        id: "pace",
        en: "Pace",
        zh: "語速",
        detail: "Speak a little slower than usual. Slow and clear sounds confident.",
        detailZh: "比平常慢一點。慢而清楚，聽起來更有自信。",
    },
    {
        id: "pauses",
        en: "Pauses",
        zh: "停頓",
        detail: "Pause briefly between sentences. Pauses help the listener follow you.",
        detailZh: "句子之間短暫停頓，幫助聽者跟上你。",
    },
    {
        id: "light-camera",
        en: "Light & camera",
        zh: "光線與鏡頭",
        detail: "Face a window or soft light. Put the camera at eye level, a little above is fine.",
        detailZh: "面對窗戶或柔和的光源，鏡頭放在眼睛高度，稍高一點也可以。",
    },
    {
        id: "quiet-room",
        en: "Quiet room",
        zh: "安靜的環境",
        detail: "Record in a quiet room and check the sound with a 10-second test first.",
        detailZh: "在安靜的房間錄影，先錄 10 秒測試聲音。",
    },
];

window.C={TOPICS,SENTENCES,PHRASES,DIALOGUES,dailySet,topicLabel,CLASSROOM_CATEGORIES,CLASSROOM_PHRASES,TEST_TOPICS,INTRO_CHECKLIST};
})();
