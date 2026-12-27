/*CMD
  command: /admin
  help: Admin panel
  need_reply: false
  folder: Admin
CMD*/

var adminId = String(Bot.getProperty("admin_id", "7972816159"));
if (String(user.telegramid) !== adminId) {
  Bot.sendMessage("⛔ Access denied.");
  return;
}

var channels = Bot.getProperty("fj_channels", "[]");
try { channels = JSON.parse(channels); } catch(e) { channels = []; }
if (!Array.isArray(channels)) channels = [];
var enabled = Bot.getProperty("force_join_enabled", "true") !== "false";

var rows = [
  [{ text: "➕ Add Channel", callback_data: "/admin_addhelp" }],
  [{ text: enabled ? "🔴 Disable Force Join" : "🟢 Enable Force Join", callback_data: "/admin_togglefj" }]
];
for (var i = 0; i < channels.length; i++) {
  var c = channels[i] || {};
  rows.push([{ text: "✏️ Edit #" + (i + 1), callback_data: "/admin_edithelp " + i },
             { text: "🗑 Delete #" + (i + 1), callback_data: "/admin_delchannel " + i }]);
}
rows.push([{ text: "👤 Change Admin ID", callback_data: "/admin_adminhelp" }]);
rows.push([{ text: "🔄 Refresh", callback_data: "/admin" }]);

var msg = "🛠 <b>TempMail Admin Panel</b>\n\n";
msg += "Force Join: <b>" + (enabled ? "ON" : "OFF") + "</b>\n";
msg += "Channels: <b>" + channels.length + "</b>\n\n";
for (var j = 0; j < channels.length; j++) {
  msg += (j + 1) + ". <code>" + String(channels[j].chat_id || "") + "</code>\n" + String(channels[j].link || "") + "\n";
}
msg += "\n<b>Commands</b>\n";
msg += "<code>/addchannel @channel | https://t.me/channel</code>\n";
msg += "<code>/editchannel 0 | @channel | https://t.me/newlink</code>\n";
msg += "<code>/delchannel 0</code>\n";
msg += "<code>/setadmin 7972816159</code>\n";
Api.sendMessage({chat_id:user.telegramid, text:msg, parse_mode:"HTML", reply_markup:{inline_keyboard:rows}, disable_web_page_preview:true});
