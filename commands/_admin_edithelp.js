/*CMD
  command: /admin_edithelp
  help: Edit channel instructions
  need_reply: false
  folder: Admin
CMD*/
if (String(user.telegramid) !== String(Bot.getProperty("admin_id", "7972816159"))) return;
var index = parseInt(params, 10);
var channels = Bot.getProperty("fj_channels", "[]");
try { channels = JSON.parse(channels); } catch(e) { channels = []; }
if (!Array.isArray(channels) || isNaN(index) || !channels[index]) { Bot.sendMessage("❌ Channel not found."); return; }
Bot.sendMessage("✏️ Edit channel #" + (index + 1) + "\nSend:\n<code>/editchannel " + index + " | @newchannel | https://t.me/newlink</code>\n\nFor private channels, use numeric chat ID. The bot must be an admin in the channel.", {parse_mode:"HTML"});
