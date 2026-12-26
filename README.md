# Mix AI — Render par deploy karo

Mix AI website: Padhai Dost, Game Maker, Anime Kahani, Code Dost,
Story Mode (10 ready stories + apni story) aur dost ke saath Room
(2 main characters + AI ladki characters + Dil Meter).
Naam har user ka apna (skip = Dost), language Auto/English/हिंदी/Hinglish.

## GitHub par upload
1. GitHub par nayi repository banao, naam `mix-ai`.
2. Is folder ki saari files upload karo:
   `server.js`, `package.json`, `render.yaml`, `.gitignore`, `README.md`,
   aur `public/index.html` (public folder ke andar).
3. Dhyaan rahe: `public` folder ka structure waisa hi rahe.

## Render par deploy
1. Render dashboard → New → Web Service → apni GitHub repo `mix-ai` connect karo.
2. Render `render.yaml` khud padh lega (Node, `npm install`, `npm start`).
3. Environment mein ye daalo:
   - `AI_API_KEY` — tumhari AI API key (zaroori, bina iske chat jawab nahi degi)
   - `AI_BASE_URL` — default `https://api.openai.com/v1`
     (koi bhi OpenAI-compatible API chalegi, jaise OpenRouter/Groq ka base URL)
   - `AI_MODEL` — default `gpt-4o-mini` (apne provider ka model naam daalo)
4. Deploy dabao. Kuch minute mein tumhe `https://mix-ai-xxxx.onrender.com`
   jaisa link milega. Wahi link dost ko bhejo, room code ke saath.

## Zaroori baatein
- API key kabhi GitHub par mat daalna. Sirf Render ke Environment mein daalna.
- Free plan par website kuch der na use ho toh so jaati hai,
  pehli baar khulne mein ~1 minute lag sakta hai.
- Room data server ki memory mein hai; server restart hone par purane room khatam ho jayenge.
- API use par provider ke hisaab se kharcha lag sakta hai. Sasta model rakho.
