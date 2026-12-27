# 🥝 Cambridge Vocabulary Practice

Web app for English language learners to practice Cambridge YLE vocabulary through spelling and meaning exercises.

🌐 **Live:** [english-learning-app-kiwi-v1.vercel.app](https://english-learning-app-kiwi-v1.vercel.app)

## ✨ Features

- **Three levels** — Starters, Movers, Flyers with categorized vocabulary
- **One set of records per Google account** — Mistakes, progress and points sync by themselves: they are downloaded at sign-in and uploaded after every round. Each Google account registers one nickname, and nicknames are unique
- **Practice without an account** — Still possible while `SIGN_IN_REQUIRED` in `account.js` is `false`. At the first sign-in the app asks once whether to add those records to the account
- **今天 (Today)** — One daily round of 9 words: earlier mistakes that are due, Movers warm-up, and new Flyers words. A Flyers word that was spelled from its sound comes back with only its English meaning. One big button starts the next part of the day that is not done, and a list shows all four parts. Small boxes below show the week, the total practice, the badges and a holiday. 更多練習 has the rest: only the words not mastered yet, a level and topic of your own choice, and the verb lessons
- **每日 Spelling Buds** — Eight words a day with some letters missing. The learner fills one letter at a time and guesses until it is right; every wrong guess is counted. The score of a word is blanks / (blanks + wrong guesses), averaged over its last three plays. A play under 50 goes to the notebook, and a right one never counts towards mastering a word. A separate Win Win area opens once `vocab.json` has a `winwin` level
- **動詞變化** — The change rules of verbs: -s/-es/-ies, -ing, and the past with -ed/-ied and fourteen common irregular verbs. A 12-question check skips what is known, then there are eight questions a day. Every wrong answer opens a lesson, two more questions with the same rule, and a last question at the end of the round. A rule missed twice in its last ten answers gets half of the next round. A rule is learned after five different verbs right on three days. Short stories from everyday life (primary school so far) ask the verbs in context: first when it happens, then gap by gap. Small classrooms explain vowels, sound changes and endings, and 筆記 groups the mistakes by cause. The answers have their own synced record (`englishAppVerbs`) and never count as spelled words
- **每週六總統計 and 本週字卡** — Every Saturday the seven days before it are summed up, and up to 15 words that are not known yet become flashcards
- **節日 (Holiday words)** — Words for twelve holidays and seasons, with the same recordings, KK symbols and question screens as every other word. During a holiday they are on 今天, and all year under 節日 next to the three levels. Missed ones go to the notebook. Every holiday has its own marquee and two or three challenges, except the solemn Peace Memorial Day. The dates, words and challenges are in `events.js`
- **生肖 (Zodiac year)** — Lunar New Year runs from 14 days before New Year's Day to the Lantern Festival and brings the words of that year's animal. `zodiac.js` has the dates up to 2046; add later years there
- **讀一讀 (Holiday texts)** — A short text in English and Chinese, with its sources, for National Day, Peace Memorial Day and Lunar New Year, in `holidaystories.js`
- **徽章 (Badges)** — Twelve badges and what is still missing for each, worked out from the practice records by `awards.js`. The result of a round shows the badges and holiday challenges it completed. Holiday words and challenges also give a score for the 節日冠軍 leaderboard
- **筆記 (Notebook)** — Every missed word with its cause (sound, spelling, letter order), KK symbols, letter-to-sound groups, and next review date. A word is mastered once it was spelled right on three different days
- **紀錄 (Progress)** — Practice calendar, weekly recall, words per level, and own rounds ranked against each other
- **點數 (Points)** — A full day is 50 points: 今天的練習 20, Spelling Buds 10 and 動詞變化 10 are asked for every day. 日常生活 10 is asked for from Monday to Friday, with one of five stories about the school day, and is optional at weekends. A drawer at the side opens with the app: it shows what is done and not done today, and a sheet of the must-do parts from Monday to Friday. Right answers and progress give up to 30 more a day. A learned verb rule, the flashcards of a week and four days with all must-do parts are rewarded on top of that. A donut chart shows which part the points came from, on which day and for what, and what to practise next. Points are counted every Friday at 18:00 for the week from Saturday to Friday. Until Sunday they can be traded for rewards, at most 300 points a week and each reward once (a prize by the hour can be traded for a second hour on top), and the rest is kept. The parent of each account fills in the four prizes in 家長設定, can change the points and the limit, and approves each trade. The child looks and asks without a PIN; 家長設定 needs the PIN of the parent. It is kept as a salted hash with the synced rewards, five wrong tries pause it for five minutes. The email of the parent is saved with it: a forgotten PIN is replaced with a one-time code mailed there (`api/parent/pin-reset.js`), and without an email after a day. 點數管理 lists the points earned, used, waiting and left, and every trade with its date. On an address without sign-in, 看兌換示範 shows the whole flow with made-up points that are never stored. The rules, and the day since when they count, are in `points.js`
- **設定 (Settings)** — Account, voice, kiwi animation, and the pages for the parent: rewards, spelling analysis, monthly report, leaderboard
- **Full Shields animation** — The app opens with the exam shield. A tap plays the animation, 直接開始 goes past it, and 設定 can switch it off. It also plays when the weekly practice goal is reached
- **Text-to-speech** — Recorded American pronunciation for every vocabulary word, with the browser's Web Speech API as fallback
- **Mobile-friendly** — Responsive layout for phone, tablet, desktop

## 🚀 Run locally

```bash
npm install
npm run dev
```

Then open `http://localhost:3000`.

> This serves the static files only, without the `api/` backend. Practice works without an account, but sign-in is unavailable. Vercel previews have no Google client ID either, so they show a button to try the app without signing in. Use the deployed Vercel URL to test sign-in, registration, and cloud sync end to end.

## 🚢 Deployment

The repo deploys to Vercel automatically on push to `main`. Backend functions in `api/` run on Vercel Functions. Deployment configuration lives in `vercel.json`.

## 📁 Structure

```text
.
├── index.html              # Main page
├── styles.css              # Styling
├── account.js              # Google sign-in, automatic sync, sign-out, records made before signing in
├── app.js                  # Word audio, vocabulary, identities, merging of cloud records
├── awards.js               # Badges, holiday challenges and the holiday score
├── buds.js                 # Spelling Buds: records, scores, Saturday report, flashcard words
├── budsviews.js            # Spelling Buds: the screens
├── verbs.js                # 動詞變化: verbs, rules, questions, causes of mistakes, records
├── verbteach.js            # 動詞變化: lessons, reasons for mistakes, classrooms
├── verbstories.js          # 動詞變化: the short stories
├── verbsviews.js           # 動詞變化: the screens
├── calendar.js             # Practice days recorded before sessions.js existed
├── environment.js          # Roaming kiwi family
├── events.js               # Holidays: their dates, words and challenges
├── zodiac.js               # Dates of Lunar New Year and the words of the twelve animals
├── holidaystories.js       # Short texts for the holiday pages, with their sources
├── goal-intro.js           # Opening screen and full-shields animation
├── leaderboard.js          # Leaderboard requests
├── marquee.js              # The strip that runs across 今天 during a holiday
├── notebook.js             # Mistake causes, review schedule, today's word list
├── points.js               # Encouragement points, rewards, and parent approval
├── pointsviews.js          # 點數: where the points came from, rewards, rules, and the list of the day
├── drawer.js              # The side drawer: what is done today, and the must-do sheet of Monday to Friday
├── phonetics.js            # KK symbols and letter-to-sound groups (generated)
├── progress.js             # Weekly recall, ranking of own rounds, levels, spelling analysis
├── reports.js              # Monthly report for the parent
├── review.js               # Answer history of every word
├── sessions.js             # Practice session log (time, results, repeated mistakes)
├── settings.js             # 設定 and the pages for the parent
├── today.js                # The app's screens: 今天, 筆記, 紀錄, 點數 and the practice rounds
├── tools/                  # Builds phonetics.js from the CMU Pronouncing Dictionary
├── vocab.json              # Words of the three Cambridge levels, and holiday words that are in none of them
├── pictures/               # Drawings for words that no emoji fits, named by "picture" in vocab.json
├── api/                    # Vercel serverless functions
│   ├── auth/               #   Gmail OAuth + session
│   ├── leaderboard/        #   Leaderboard read/write
│   ├── sync/               #   Cloud sync push/pull
│   └── _lib/               #   Shared backend helpers
├── dashboards/             # Internal analysis dashboards
├── vercel.json             # Vercel deploy config
└── package.json
```

## 🔒 Privacy

- Without signing in, practice progress is not sent to this app's backend
- If you sign in and register, the backend stores your Google account ID, email, name, and profile picture URL, plus your nickname. Birthdays are no longer collected, but accounts registered earlier still have the one they entered
- Practice progress is kept in browser `localStorage`. It includes misspelled answers as typed, the cause chosen for each mistake, points, rewards and reward requests, and the time and result of each practice session. While signed in it is copied to the cloud automatically, together with the registration profile saved in the browser
- Signing out uploads the records first and then removes them from the browser. If the upload fails, you stay signed in. Records made before signing in that you chose not to add stay in that browser, and 設定 offers to add them later
- A sign-in lasts 30 days
- Leaderboard scores are sent to the backend automatically when a registered user finishes a session, and other signed-in users can see them together with your Google account name
- Vocabulary words play the recordings of the voice picked in 設定: `audio/words/` (American female) or `audio/words-gb/` (British male). If a British recording fails to play the app plays the American one, and if that fails too it uses the browser's Web Speech API. The app does not record audio. With browser speech, depending on the browser, the word may be sent to the voice provider's online service (for example, Microsoft "Online" voices in Edge)
- The page loads resources from Google (sign-in and fonts)
- No third-party analytics beyond Vercel Speed Insights

## 📄 License

[MIT](LICENSE) — free for personal, educational, and commercial use with attribution.
