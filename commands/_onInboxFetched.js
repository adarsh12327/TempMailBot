/*CMD
  command: /onInboxFetched
  help:
  need_reply: false
  folder:
CMD*/

var data;
try {
  data = typeof content === "string" ? JSON.parse(content) : content;
} catch (e) {
  Api.sendMessage({ chat_id: user.telegramid, text: "⚠️ Could not read the inbox response from Guerrilla Mail. Please refresh." });
  return;
}

var email = String(params || "").trim();
function esc(value) {
  return String(value == null ? "" : value).replace(/[&<>"]/g, function(c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
  });
}
var messages = data && (Array.isArray(data.list) ? data.list : (Array.isArray(data.mail_list) ? data.mail_list : null));
if (!messages) {
  var preview = JSON.stringify(data || {}).substring(0, 600);
  Api.sendMessage({
    chat_id: user.telegramid,
    text: "⚠️ Guerrilla Mail returned an unexpected inbox response.\n\n<code>" +
      esc(preview) + "</code>",
    parse_mode: "HTML"
  });
  return;
}

if (messages.length === 0) {
  Api.sendMessage({
    chat_id: user.telegramid,
    text: "<b>📥 Inbox:</b> <code>" + esc(email) + "</code>\n\nNo messages received yet.",
    parse_mode: "HTML",
    reply_markup: { inline_keyboard: [
      [{ text: "🔄 Refresh", callback_data: "/chkinbox " + email }],
      [{ text: "🔙 Back", callback_data: "/onmail " + email }]
    ]}
  });
  return;
}

var output = "<b>📥 Recent messages for:</b> <code>" + esc(email) + "</code>\n\n";
var buttons = [];
var shown = messages.slice(0, 10);
for (var i = 0; i < shown.length; i++) {
  var msg = shown[i] || {};
  var id = msg.mail_id || msg.email_id || msg.id;
  var from = msg.mail_from || msg.mail_from_email || "(unknown)";
  var subject = msg.mail_subject || msg.subject || "(No subject)";
  var excerpt = msg.mail_excerpt || msg.mail_preview || msg.intro || "";
  output += "<b>[" + (i + 1) + "]</b> <blockquote><b>From:</b> " + esc(from) +
    "\n<b>Subject:</b> " + esc(subject) + "\n<b>Message:</b> " + esc(excerpt) + "</blockquote>\n";
  if (id) buttons.push({ text: String(i + 1) + " 📩", callback_data: "/rm3 " + email + " " + id });
}
var keyboard = [];
if (buttons.length) keyboard.push(buttons);
keyboard.push([{ text: "🔄 Refresh", callback_data: "/chkinbox " + email }]);
keyboard.push([{ text: "🔙 Back", callback_data: "/onmail " + email }]);

Api.sendMessage({
  chat_id: user.telegramid,
  text: output.substring(0, 3900),
  parse_mode: "HTML",
  reply_markup: { inline_keyboard: keyboard }
});