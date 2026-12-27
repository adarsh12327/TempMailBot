/*CMD
  command: /admin_delchannel
  help: Delete channel
  need_reply: false
  folder: Admin
CMD*/
if (String(user.telegramid) !== String(Bot.getProperty("admin_id", "7972816159"))) return;
var index = parseInt(params, 10);
var channels = Bot.getProperty("fj_channels", "[]");
try { channels = JSON.parse(channels); } catch(e) { channels = []; }
if (!Array.isArray(channels) || isNaN(index) || !channels[index]) { Bot.sendMessage("❌ Channel not found."); return; }
channels.splice(index, 1);
Bot.setProperty("fj_channels", JSON.stringify(channels), "string");
Bot.sendMessage("✅ Channel deleted. Force Join settings updated.");
Bot.runCommand("/admin");
