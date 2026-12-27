/*CMD
  command: /mymail
  help:
  need_reply: false
  folder:
CMD*/

if (request.data && request.message) Api.deleteMessage({ message_id: request.message.message_id });

var rawMailJson = User.getProperty("user_mail_json", "{}");
var mailJson = {};
try {
  mailJson = typeof rawMailJson === "string" ? JSON.parse(rawMailJson || "{}") : (rawMailJson || {});
} catch (e) { mailJson = {}; }
if (!mailJson || typeof mailJson !== "object" || Array.isArray(mailJson)) mailJson = {};

var emails = Object.keys(mailJson);
var buttons = [];
for (var i = 0; i < emails.length; i++) {
  buttons.push([{ text: "📧 " + emails[i], callback_data: "/onmail " + emails[i] }]);
}
var messageText = emails.length
  ? "<b>📬 Your Temp Mail List</b>\n\nYou have <b>" + emails.length + "</b> created temp mails.\nSelect an email to view details or open inbox."
  : "<b>📬 Your Temp Mail List</b>\n\nYou don't have any temp mails yet.\nCreate a new one to get started!";
buttons.push([{ text: "🔙 Back", callback_data: "/dashbkap" }]);

Api.sendMessage({
  chat_id: user.telegramid,
  text: messageText,
  parse_mode: "HTML",
  reply_markup: { inline_keyboard: buttons }
});