/*CMD
  command: /admin_adminhelp
  help: Change admin instructions
  need_reply: false
  folder: Admin
CMD*/
if (String(user.telegramid) !== String(Bot.getProperty("admin_id", "7972816159"))) return;
Bot.sendMessage("👤 Change the bot admin ID by sending:\n<code>/setadmin 7972816159</code>", {parse_mode:"HTML"});
