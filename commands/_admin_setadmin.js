/*CMD
  command: /setadmin
  help: Change bot admin ID
  need_reply: false
  folder: Admin
CMD*/
if (String(user.telegramid) !== String(Bot.getProperty("admin_id", "7972816159"))) return;
var newId = String(params || "").trim();
if (!/^\d{5,15}$/.test(newId)) { Bot.sendMessage("❌ Enter a valid numeric Telegram user ID."); return; }
Bot.setProperty("admin_id", newId, "string");
Bot.sendMessage("✅ Admin ID updated to <code>" + newId + "</code>.", {parse_mode:"HTML"});
Bot.runCommand("/admin");
