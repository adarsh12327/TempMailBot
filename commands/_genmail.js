/*CMD
  command: /genmail
  help:
  need_reply: false
  folder:
CMD*/

var rawMailJson = User.getProperty("user_mail_json", "{}");
var mailJson = {};
try {
  mailJson = typeof rawMailJson === "string"
    ? JSON.parse(rawMailJson || "{}")
    : (rawMailJson || {});
} catch (e) {
  mailJson = {};
}

if (!mailJson || typeof mailJson !== "object" || Array.isArray(mailJson)) {
  mailJson = {};
}

if (Object.keys(mailJson).length >= 5) {
  if (request.data && request.message) {
    Api.deleteMessage({ message_id: request.message.message_id });
  }
  Api.sendMessage({
    chat_id: user.telegramid,
    text: "<b>⚠️ Mail Limit Reached</b>\n\nYou already have <b>5 temp mails</b>. Delete an existing mail to create another.",
    parse_mode: "HTML",
    reply_markup: { inline_keyboard: [
      [{ text: "🗑 Delete Mail", callback_data: "/mymail" }],
      [{ text: "🔙 Back", callback_data: "/dashbkap" }]
    ]}
  });
  return;
}

// Always start a fresh request here. The response is handled by a separate command,
// so /genmail can never mistake a normal user invocation for an API callback.
HTTP.get({
  url: "https://api.mail.tm/domains?page=1",
  headers: { Accept: "application/ld+json" },
  success: "/onDomainsFetched"
});
