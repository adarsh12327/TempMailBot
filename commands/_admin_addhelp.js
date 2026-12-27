/*CMD
  command: /admin_addhelp
  help: Add channel instructions
  need_reply: false
  folder: Admin
CMD*/
if (String(user.telegramid) !== String(Bot.getProperty("admin_id", "7972816159"))) return;
Bot.sendMessage("➕ <b>Add a Force Join channel</b>\nSend:\n<code>/addchannel @channelusername | https://t.me/channelusername</code>\n\nFor a private channel, use its numeric chat ID before the | and its invite link after it. The bot must be an admin in the channel.", {parse_mode:"HTML"});
