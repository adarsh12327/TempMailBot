/*CMD
  command: /start
  help:
  need_reply: false
  folder:
CMD*/

var channels = Bot.getProperty("fj_channels", "[]");
try { channels = JSON.parse(channels); } catch(e) { channels = []; }
if (!Array.isArray(channels)) channels = [];
var forceJoin = Bot.getProperty("force_join_enabled", "true") !== "false";

if (forceJoin && channels.length > 0) {
  var rows = [];
  for (var i = 0; i < channels.length; i++) {
    if (channels[i] && channels[i].link) {
      rows.push([{text:"🔗 Join Channel " + (i + 1), url:channels[i].link}]);
    }
  }
  rows.push([{text:"✅ Joined", callback_data:"/joined"}]);
  Api.sendMessage({
    chat_id:user.telegramid,
    text:"<b>📨 TempMail AS Bot</b>\n\nCreate temporary email addresses and receive verification emails and messages directly in Telegram.\n\n<b>➡️ Join all required channels, then tap Joined.</b>",
    parse_mode:"HTML",
    reply_markup:{inline_keyboard:rows},
    disable_web_page_preview:true
  });
} else {
  Bot.runCommand("/dashbkap");
}

var newUser = User.getProperty("newUser");
if (!newUser) {
  User.setProperty("newUser", "Yes", "string");
  var admin = String(Bot.getProperty("admin_id", "7972816159"));
  var userName = user.first_name || "Telegram User";
  var username = user.username ? "@" + user.username : "Not set";
  var userID = user.telegramid;
  var userLink = "<a href='tg://user?id=" + userID + "'>" + userName + "</a>";
  var status = Libs.ResourcesLib.anotherChatRes("status", "global");
  status.add(1);
  var adminText = "<b>🆕 New User Notification</b>\n\n👤 Name: " + userName +
    "\n👉 Username: " + username + "\n🔗 User: " + userLink +
    "\n🆔 User ID: <code>" + userID + "</code>\n\n📊 Total Users: <code>" + status.value() + "</code>";
  Api.sendMessage({chat_id:admin, text:adminText, parse_mode:"HTML"});
}
