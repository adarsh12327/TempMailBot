/*CMD
  command: /chkinbox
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

var mailbox = mailJson && mailJson[email];
if (!mailbox) {
  Api.sendMessage({
    chat_id: user.telegramid,
    text: "<b>❌ Email not found</b>\nIt may have been deleted. Create a new temporary email.",
    parse_mode: "HTML",
    reply_markup: { inline_keyboard: [[{ text: "🔙 Back", callback_data: "/mymail" }]] }
  });
  return;
}

if (mailbox.sid_token) {
  HTTP.get({
    url: "https://api.guerrillamail.com/ajax.php?f=check_email&seq=0&sid_token=" + encodeURIComponent(mailbox.sid_token),
    success: "/onInboxFetched " + email
  });
} else if (mailbox.token) {
  HTTP.get({
    url: "https://api.mail.tm/messages?page=1",
    headers: {
      Accept: "application/ld+json",
      Authorization: "Bearer " + mailbox.token
    },
    success: "/onInboxFetched " + email
  });
} else {
  Api.sendMessage({ chat_id: user.telegramid, text: "⚠️ This mailbox has no valid provider session. Please create a new email." });
}