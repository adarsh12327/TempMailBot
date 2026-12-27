/*CMD
  command: /editchannel
  help: Edit a Force Join channel
  need_reply: false
  folder: Admin
CMD*/
if (String(user.telegramid) !== String(Bot.getProperty("admin_id", "7972816159"))) return;
var parts = String(params || "").split("|");
if (parts.length < 3) { Bot.sendMessage("Format: /editchannel 0 | @channel | https://t.me/newlink"); return; }
var index = parseInt(parts[0].trim(), 10);
var chatId = parts[1].trim();
var link = parts.slice(2).join("|").trim();
var channels = Bot.getProperty("fj_channels", "[]");
try { channels = JSON.parse(channels); } catch(e) { channels = []; }
if (!Array.isArray(channels) || isNaN(index) || !channels[index]) { Bot.sendMessage("❌ Channel not found."); return; }
if (!chatId || !/^https?:\/\//i.test(link)) { Bot.sendMessage("❌ Invalid channel ID or link."); return; }
channels[index] = {chat_id:chatId, link:link};
Bot.setProperty("fj_channels", JSON.stringify(channels), "string");
Bot.sendMessage("✅ Channel updated. Make sure the bot is an administrator there.");
Bot.runCommand("/admin");
