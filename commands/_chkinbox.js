/*CMD
  command: /chkinbox
  help:
  need_reply: false
  folder:
CMD*/

if (request.data && request.message) {
  Api.deleteMessage({ message_id: request.message.message_id });
}

var email = params;
var rawMailJson = User.getProperty("user_mail_json", "{}");
var mailJson = {};
try {
  mailJson = typeof rawMailJson === "string" ? JSON.parse(rawMailJson || "{}") : (rawMailJson || {});
} catch (e) {
  mailJson = {};
}

if (!email || !mailJson[email] || !mailJson[email].token) {
  Api.sendMessage({
    chat_id: user.telegramid,
    text: "<b>❌ Email not found</b>\nIt may have been deleted. Create a new temporary email.",
    parse_mode: "HTML",
    reply_markup: { inline_keyboard: [[{ text: "🔙 Back", callback_data: "/mymail" }]] }
  });
  return;
}

HTTP.get({
  url: "https://api.mail.tm/messages?page=1",
  headers: {
    Accept: "application/ld+json",
    Authorization: "Bearer " + mailJson[email].token
  },
  success: "/onInboxFetched " + email
});
