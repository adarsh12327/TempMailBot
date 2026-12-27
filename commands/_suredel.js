/*CMD
  command: /suredel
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

if (!mailJson || !mailJson[email]) {
  Api.sendMessage({
    chat_id: user.telegramid,
    text: "<b>⚠️ Mail Not Found</b>\nThe selected email does not exist in your list.",
    parse_mode: "HTML",
    reply_markup: { inline_keyboard: [[{ text: "🔙 Back", callback_data: "/mymail" }]] }
  });
  return;
}

delete mailJson[email];
User.setProperty("user_mail_json", JSON.stringify(mailJson), "string");
Api.sendMessage({
  chat_id: user.telegramid,
  text: "<b>🗑️ Mail Deleted Successfully</b>\n\nEmail <code>" + email + "</code> has been removed from your list.",
  parse_mode: "HTML",
  reply_markup: { inline_keyboard: [[{ text: "🔙 Back", callback_data: "/mymail" }]] }
});