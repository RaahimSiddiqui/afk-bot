const mineflayer = require('mineflayer');
const http = require('http');

http.createServer((req, res) => {
  res.writeHead(200);
  res.end('Bot is running');
}).listen(process.env.PORT || 3000);

let afkInterval = null;

function createBot() {
  const bot = mineflayer.createBot({
    host: process.env.SERVER_IP,
    port: parseInt(process.env.SERVER_PORT) || 25565,
    username: process.env.BOT_NAME || 'POONAMIYA',
    version: process.env.MC_VERSION || false,
    physicsEnabled: false, // Prevents invalid movement packets on spawn
    checkTimeoutInterval: 60000
  });

  const password = process.env.BOT_PASSWORD || 'MySecureBotPass123!';

  function startAntiAfk() {
    if (afkInterval) clearInterval(afkInterval);

    // Gently swing arm and look around every 25 seconds (no invalid move packets)
    afkInterval = setInterval(() => {
      if (bot.entity) {
        bot.swingArm('right');
        bot.look(Math.random() * Math.PI * 2, 0, true);
      }
    }, 25000);
  }

  bot.once('spawn', () => {
    console.log(`[BOT] Connected as ${bot.username}`);

    // Wait 3 seconds after spawn to register/login, then start AFK loop
    setTimeout(() => {
      bot.chat(`/register ${password} ${password}`);
      setTimeout(() => {
        bot.chat(`/login ${password}`);
        setTimeout(() => {
          bot.physicsEnabled = true;
          startAntiAfk();
        }, 2000);
      }, 1500);
    }, 3000);
  });

  bot.on('message', (message) => {
    const text = message.toString().toLowerCase();
    if (text.includes('/register')) {
      bot.chat(`/register ${password} ${password}`);
    } else if (text.includes('/login')) {
      bot.chat(`/login ${password}`);
    }
  });

  bot.on('kicked', (reason) => {
    console.log('[BOT] Kicked:', reason);
  });

  bot.on('end', () => {
    console.log('[BOT] Disconnected. Reconnecting in 15 seconds...');
    if (afkInterval) clearInterval(afkInterval);
    setTimeout(createBot, 15000);
  });

  bot.on('error', (err) => {
    console.log('[BOT] Error:', err.message);
  });
}

createBot();
