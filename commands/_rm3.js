/*CMD
  command: /rm3
  help:
  need_reply: false
  folder:
CMD*/

var parts = String(params || "").split(" ");
var email = parts[0];
var msgId = parts[1];
var rawMailJson = User.getProperty("user_mail_json", "{}");
var mailJson = {};
try {
  mailJson = typeof rawMailJson === "string" ? JSON.parse(rawMailJson || "{}") : (rawMailJson || {});
} catch (e) { mailJson = {}; }

var mailbox = mailJson && mailJson[email];
if (!email || !msgId || !mailbox) {
  Api.sendMessage({
    chat_id: user.telegramid,
    text: "❌ Email or message not found.",
    reply_markup: { inline_keyboard: [[{ text: "🔙 Back", callback_data: "/mymail" }]] }
  });
  return;
}

if (mailbox.sid_token) {
  // Some Guerrilla Mail clients require the mr_ prefix for mail IDs.
  var fetchId = String(msgId);
  if (fetchId.indexOf("mr_") !== 0) fetchId = "mr_" + fetchId;
  HTTP.get({
    url: "https://api.guerrillamail.com/ajax.php?f=fetch_email&lang=en&email_id=" +
      encodeURIComponent(fetchId) + "&sid_token=" + encodeURIComponent(mailbox.sid_token),
    success: "/onReadMailFetched " + email
  });
} else if (mailbox.token) {
  HTTP.get({
    url: "https://api.mail.tm/messages/" + encodeURIComponent(msgId),
    headers: { Authorization: "Bearer " + mailbox.token },
    success: "/onReadMailFetched " + email
  });
} else {
  Api.sendMessage({ chat_id: user.telegramid, text: "⚠️ Mailbox session is missing." });
}