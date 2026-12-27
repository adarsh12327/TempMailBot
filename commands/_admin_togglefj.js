/*CMD
  command: /admin_togglefj
  help: Toggle Force Join
  need_reply: false
  folder: Admin
CMD*/
if (String(user.telegramid) !== String(Bot.getProperty("admin_id", "7972816159"))) return;
var current = Bot.getProperty("force_join_enabled", "true") !== "false";
Bot.setProperty("force_join_enabled", current ? "false" : "true", "string");
Bot.sendMessage("✅ Force Join " + (current ? "OFF" : "ON") + ".");
Bot.runCommand("/admin");
