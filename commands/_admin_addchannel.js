/*CMD
  command: /addchannel
  help: Add a Force Join channel
  need_reply: false
  folder: Admin
CMD*/
if (String(user.telegramid) !== String(Bot.getProperty("admin_id", "7972816159"))) return;
var parts = String(params || "").split("|");
if (parts.length < 2) { Bot.sendMessage("Format: /addchannel @channel | https://t.me/channel"); return; }
var chatId = parts[0].trim();
var link = parts.slice(1).join("|").trim();
if (!chatId || !/^https?:\/\//i.test(link)) { Bot.sendMessage("❌ Invalid channel ID or link."); return; }
var channels = Bot.getProperty("fj_channels", "[]");
try { channels = JSON.parse(channels); } catch(e) { channels = []; }
if (!Array.isArray(channels)) channels = [];
for (var i=0;i<channels.length;i++) if (String(channels[i].chat_id) === chatId) { Bot.sendMessage("⚠️ This channel is already added."); return; }
channels.push({chat_id:chatId, link:link});
Bot.setProperty("fj_channels", JSON.stringify(channels), "string");
Bot.sendMessage("✅ Channel added. Make sure the bot is an administrator there.");
Bot.runCommand("/admin");
