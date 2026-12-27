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

if (!email || !msgId || !mailJson[email] || !mailJson[email].sid_token) {
  Api.sendMessage({
    chat_id: user.telegramid,
    text: "❌ Email or message not found.",
    reply_markup: { inline_keyboard: [[{ text: "🔙 Back", callback_data: "/mymail" }]] }
  });
  return;
}

HTTP.get({
  url: "https://api.guerrillamail.com/ajax.php?f=fetch_email&email_id=" +
    encodeURIComponent(msgId) + "&sid_token=" + encodeURIComponent(mailJson[email].sid_token),
  success: "/onReadMailFetched " + email
});