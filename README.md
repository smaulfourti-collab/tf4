# ChatterDesk Studio — integrated AI + Telegram
This package is based on your uploaded ChatterDesk_Studio_Upgrade project. Existing pages, script library data, overview, and creator workspace are retained. It adds an AI Assistant page inside the same dashboard, a light/dark switch, and a secure Node backend.

## Windows setup
1. Install Node.js 18+ from https://nodejs.org/.
2. Copy `.env.example` to a new file named `.env` in this `ChatterDesk` folder.
3. Fill in `OPENAI_API_KEY` with a NEW OpenAI API key and `TELEGRAM_BOT_TOKEN` with a NEW Telegram bot token. `TELEGRAM_BOT_ID` is optional reference information.
4. Open Command Prompt in this folder and run `npm install`, then `npm start`.
5. Browse to http://localhost:3000. Do not double-click index.html: the AI requires the backend.
6. Message your Telegram bot while the server is running; it will pass text to the same AI and reply.

## Security
Credentials previously shared in chat should be revoked and replaced before use. Never paste keys into chat, HTML, JavaScript, or public repos. Keep `.env` private. OpenAI API usage is billed separately from ChatGPT. This integration does not connect directly to OnlyFans or send messages to fans on OnlyFans.
