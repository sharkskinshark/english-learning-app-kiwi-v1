# 🥝 Cambridge Vocabulary Practice

Web app for English language learners to practice Cambridge YLE vocabulary through spelling, meaning, and phonics exercises.

🌐 **Live:** [english-learning-app-kiwi-v1.vercel.app](https://english-learning-app-kiwi-v1.vercel.app)

## ✨ Features

- **Three levels** — Starters, Movers, Flyers with categorized vocabulary
- **Three exercise types** — Spelling, Meaning, Phonics Helper
- **Two practice modes** — Learn New Words, or Review Mode for missed words
- **Progress tracking** — Streaks, mastered words, achievements, calendar view, leaderboard
- **Practice without an account** — Guests can use every practice mode. Their progress stays in the browser
- **Google account sign-in (optional)** — Sign in and register a nickname to use cloud sync and the leaderboard. Each Google account can register once, and nicknames are unique
- **Cloud sync** — Upload and download progress across devices via Vercel Functions backend. Both directions merge with the existing progress
- **Seasonal events** — Themed animations and vocabulary for major holidays
- **今天 (Today)** — One daily round of 9 words: earlier mistakes that are due, Movers warm-up, and new Flyers words. A Flyers word that was spelled from its sound comes back with only its English meaning. The top of the screen shows the total days and time practised
- **筆記 (Notebook)** — Every missed word with its cause (sound, spelling, letter order), KK symbols, letter-to-sound groups, and next review date
- **紀錄 (Progress)** — Weekly recall and own rounds, ranked against each other
- **點數 (Points)** — Points for finished rounds, words spelled right the first time and overcome mistakes, traded for rewards the parent sets and approves
- **Full Shields animation** — Plays when the weekly practice goal is reached
- **Text-to-speech** — Recorded American pronunciation for every vocabulary word, with the browser's Web Speech API as fallback
- **Mobile-friendly** — Responsive layout for phone, tablet, desktop

## 🚀 Run locally

```bash
npm install
npm run dev
```

Then open `http://localhost:3000`.

> This serves the static files only, without the `api/` backend. Practice works in guest mode, but sign-in is unavailable. Use the deployed Vercel URL to test sign-in, registration, and cloud sync end to end.

## 🚢 Deployment

The repo deploys to Vercel automatically on push to `main`. Backend functions in `api/` run on Vercel Functions. Deployment configuration lives in `vercel.json`.

## 📁 Structure

```text
.
├── index.html              # Main page
├── styles.css              # Styling
├── app.js                  # Practice flow + identity / cloud sync glue
├── achievements.js         # Achievement definitions
├── calendar.js             # Calendar view
├── daily.js                # Daily challenges & streaks
├── environment.js          # Roaming kiwi family
├── events.js               # Seasonal event scheduling
├── goal-intro.js           # Full-shields animation, played when the weekly goal is reached
├── leaderboard.js          # Leaderboard rendering
├── notebook.js             # Mistake causes, review schedule, today's word list
├── points.js               # Encouragement points, rewards, and parent approval
├── phonetics.js            # KK symbols and letter-to-sound groups (generated)
├── progress.js             # Weekly recall and ranking of own rounds
├── review.js               # Review system for missed words
├── sessions.js             # Practice session log (time, results, repeated mistakes)
├── today.js                # 今天 and 筆記 screens
├── tools/                  # Builds phonetics.js from the CMU Pronouncing Dictionary
├── vocab.json              # Cambridge vocabulary database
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

- Signing in is optional. Guest practice progress is not sent to this app's backend
- If you sign in and register, the backend stores your Google account ID, email, name, and profile picture URL, plus your nickname. Birthdays are no longer collected, but accounts registered earlier still have the one they entered
- Practice progress in a browser is shared by everyone who uses that browser, including guest progress made before signing in
- Practice progress is kept in browser `localStorage`. It includes misspelled answers as typed, the cause chosen for each mistake, points, rewards and reward requests, and the time and result of each practice session. It is copied to the cloud only when you press upload or turn on automatic upload after each session. That copy also includes the registration profiles saved in the browser
- Leaderboard scores are sent to the backend automatically when a registered user finishes a session, and other signed-in users can see them together with your Google account name
- Vocabulary words play the recordings in `audio/words/`. Holiday event words, a voice picked in the Voice menu, and any recording that fails to play use the browser's Web Speech API. The app does not record audio. With browser speech, depending on the browser and the selected voice, the word may be sent to the voice provider's online service (for example, Microsoft "Online" voices in Edge)
- The page loads resources from Google (sign-in and fonts) and jsDelivr (Chart.js)
- No third-party analytics beyond Vercel Speed Insights

## 📄 License

[MIT](LICENSE) — free for personal, educational, and commercial use with attribution.
