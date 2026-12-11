GARDEN ASSISTANT — UPDATED NETLIFY PROJECT

WHAT'S INCLUDED
- Your existing plant list, schedules, reminders and local account flow are preserved.
- A visual care guide now shows watering, fertilising, pruning and light/placement with simple illustrations and clear instructions.
- Plant Doctor sends the uploaded plant photo to Gemini through a Netlify serverless function. The API key is kept on the server and is not placed in the website code.

IMPORTANT: AI SETUP IS REQUIRED ONCE
1. Create a Gemini API key in Google AI Studio: https://aistudio.google.com/app/apikey
2. Open your Netlify site dashboard.
3. Go to Site configuration (or Project configuration) > Environment variables.
4. Add a variable:
   Key: GOOGLE_API_KEY
   Value: paste your Gemini API key
5. Save, then trigger a fresh deploy (Deploys > Trigger deploy > Deploy site).
6. Open the live site, go to Doctor, upload a clear plant photo and tap Analyze plant.

GITHUB DEPLOY
1. Extract this ZIP on your computer/phone.
2. Upload the contents to the root of your GitHub repository. Keep the folder named "netlify" and the file "netlify.toml" at the repository root.
3. In Netlify, connect/import that GitHub repository.
4. Build command: leave blank. Publish directory: .
5. Deploy. Add GOOGLE_API_KEY as described above and redeploy.

NOTES
- This is a static HTML/CSS/JS website plus one Netlify Function; no npm install or build command is required.
- The Gemini API may have quotas, rate limits or charges depending on the Google account/project and current terms. Check the Google AI Studio usage page.
- The AI gives a preliminary visual assessment, not a guaranteed diagnosis. It may be wrong; confirm serious or spreading problems with a horticulture expert.
- User accounts and plant/task data in this version remain in that browser's local storage; they are not synced between devices.
