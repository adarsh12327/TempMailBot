/*CMD
  command: /onGenMail
  help:
  need_reply: false
  folder:
CMD*/

var data;
try {
  data = typeof content === "string" ? JSON.parse(content) : content;
} catch (e) {
  Api.sendMessage({ chat_id: user.telegramid, text: "⚠️ Guerrilla Mail returned an invalid response. Please try again later." });
  return;
}

if (!data || !data.email_addr || !data.sid_token) {
  var detail = data ? JSON.stringify(data).substring(0, 500) : "Empty API response";
  Api.sendMessage({
    chat_id: user.telegramid,
    text: "⚠️ Could not create your temporary email.\n\nAPI response:\n<code>" +
      String(detail).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;") +
      "</code>",
    parse_mode: "HTML"
  });
  return;
}

var email = String(data.email_addr).toLowerCase();
var rawMailJson = User.getProperty("user_mail_json", "{}");
var mailJson = {};
try {
  mailJson = typeof rawMailJson === "string" ? JSON.parse(rawMailJson || "{}") : (rawMailJson || {});
} catch (e) {
  mailJson = {};
}
if (!mailJson || typeof mailJson !== "object" || Array.isArray(mailJson)) mailJson = {};

if (mailJson[email]) {
  Api.sendMessage({ chat_id: user.telegramid, text: "⚠️ This email already exists in your list. Please create another one." });
  return;
}
if (Object.keys(mailJson).length >= 5) {
  Api.sendMessage({ chat_id: user.telegramid, text: "⚠️ Your 5-email limit has been reached. Delete an existing email first." });
  return;
}

mailJson[email] = {
  provider: "guerrilla",
  sid_token: String(data.sid_token),
  email_timestamp: Number(data.email_timestamp || 0),
  alias: String(data.alias || "")
};
User.setProperty("user_mail_json", JSON.stringify(mailJson), "string");

Api.sendMessage({
  chat_id: user.telegramid,
  text: "<b>✅ Your Temp Mail Created Successfully!</b>\n\n📧 Email:\n<code>" + email + "</code>\n\n⏱ <b>Mail retention:</b> approximately 1 hour.\n<i>Use this address to receive emails. Open Inbox to check new messages.</i>",
  parse_mode: "HTML",
  reply_markup: { inline_keyboard: [
    [{ text: "📥 Open Inbox", callback_data: "/chkinbox " + email }],
    [{ text: "🔙 Back", callback_data: "/dashbkap" }]
  ]}
});