/*CMD
  command: /onmail
  help:
  need_reply: false
  folder:
CMD*/

if (request.data && request.message) Api.deleteMessage({ message_id: request.message.message_id });

var email = String(params || "").trim();
var rawMailJson = User.getProperty("user_mail_json", "{}");
var mailJson = {};
try {
  mailJson = typeof rawMailJson === "string" ? JSON.parse(rawMailJson || "{}") : (rawMailJson || {});
} catch (e) { mailJson = {}; }

if (!email || !mailJson[email] || (!mailJson[email].sid_token && !mailJson[email].token)) {
  Api.sendMessage({
    chat_id: user.telegramid,
    text: "<b>❌ Email not found</b>\nIt may have been deleted.",
    parse_mode: "HTML",
    reply_markup: { inline_keyboard: [[{ text: "🔙 Back", callback_data: "/mymail" }]] }
  });
  return;
}

var providerNote = mailJson[email].sid_token
  ? "\n\n⏱ Messages are retained for approximately 1 hour by Guerrilla Mail."
  : "\n\nℹ️ This is an older Mail.tm inbox.";
Api.sendMessage({
  chat_id: user.telegramid,
  text: "<b>📧 Temp Mail Details</b>\n\n<u>Email Address:</u>\n<code>" + email + "</code>" + providerNote,
  parse_mode: "HTML",
  reply_markup: { inline_keyboard: [
    [{ text: "📥 Inbox", callback_data: "/chkinbox " + email }, { text: "🗑 Delete", callback_data: "/delmail " + email }],
    [{ text: "🔙 Back", callback_data: "/mymail" }]
  ]}
});