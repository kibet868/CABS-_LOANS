const TelegramBot = require('node-telegram-bot-api');

const bot = new TelegramBot(process.env.TELEGRAM_BOT_TOKEN, {
  polling: true,
  request: {
    agentOptions: {
      keepAlive: true,
      family: 4
    }
  }
});

// Escape Markdown special chars
function esc(str) {
  if (str === undefined || str === null) return '';
  return String(str).replace(/[_*[\]()~`>#+\-=|{}.!]/g, '\\$&');
}

function safeSend(chatId, text, options) {
  return bot.sendMessage(chatId, text, options);
}

// Prevent the "query is too old" error from crashing the server
bot.on('polling_error', (error) => {
  if (error.code === 'ETELEGRAM' && error.message.includes('query is too old')) {
    // Ignore this specific error silently
    return;
  }
  console.error('Telegram Polling Error:', error.message);
});

module.exports = { bot, esc, safeSend };