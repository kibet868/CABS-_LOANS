require('dotenv').config();
const TelegramBot = require('node-telegram-bot-api');

const token = process.env.TELEGRAM_BOT_TOKEN;

// Check if the token exists before trying to start the bot
if (!token || token === 'your_bot_token_here' || token.trim() === '') {
  console.error("\n❌ ERROR: TELEGRAM_BOT_TOKEN is missing in your .env file!");
  console.error("Please add your token to the .env file like this:");
  console.error("TELEGRAM_BOT_TOKEN=123456789:AAHn...\n");
  process.exit(1);
}

const bot = new TelegramBot(token, {
  polling: {
    interval: 3000,
    autoStart: true,
    params: {
      timeout: 10
    }
  },
  request: {
    agentOptions: {
      keepAlive: true,
      family: 4 // Forces IPv4 to fix socket hang ups
    }
  }
});

// Escape Markdown special chars to prevent Telegram formatting errors
function esc(str) {
  if (str === undefined || str === null) return '';
  return String(str).replace(/[_*[\]()~`>#+\-=|{}.!]/g, '\\$&');
}

// Wrapper for sending messages
function safeSend(chatId, text, options) {
  return bot.sendMessage(chatId, text, options);
}

// Global error handler for the bot
bot.on('polling_error', (error) => {
  // Ignore the "query is too old" error (happens if you click an old button)
  if (error.code === 'ETELEGRAM' && error.message.includes('query is too old')) {
    return;
  }
  
  // Ignore the "409 Conflict" error (happens if two servers are running)
  if (error.code === 'ETELEGRAM' && error.message.includes('409 Conflict')) {
    console.warn('⚠️ 409 Conflict: Another bot instance is already running. Stop the other one (e.g., on Render) to use localhost.');
    return;
  }

  console.error('⚠️ Telegram Error:', error.message);
});

// Log when the bot successfully connects
bot.on('webhook_error', (error) => {
  console.error('Webhook Error:', error.message);
});

bot.on('error', (error) => {
  console.error('Bot Error:', error.message);
});

// Optional: Log when the bot starts polling successfully
bot.getMe().then((me) => {
  console.log(`🤖 Telegram Bot Connected: @${me.username}`);
}).catch((err) => {
  console.error("❌ Invalid Bot Token. Check your .env file!", err.message);
});

module.exports = { bot, esc, safeSend };