/*CMD
  command: /onTokenCreate
  help:
  need_reply: false
  folder:
CMD*/

var tokenData;
try {
  tokenData = JSON.parse(content);
} catch (e) {
  Api.sendMessage({ chat_id: user.telegramid, text: "⚠️ Mail.tm returned an invalid login response. Your email account may have been created, but inbox access could not be started." });
  return;
}

if (!tokenData || tokenData.error || !tokenData.token) {
  var reason = tokenData && (tokenData.message || tokenData.detail || tokenData["hydra:description"]);
  Api.sendMessage({
    chat_id: user.telegramid,
    text: "⚠️ Email created, but Mail.tm login failed.\n\n" + (reason ? String(reason).substring(0, 250) : "Please try creating another email later.")
  });
  return;
}

var email = params;
var token = tokenData.token;
var password = User.getProperty("kap_pending_mail_password");
var rawMailJson = User.getProperty("user_mail_json", "{}");
var mailJson = {};
try {
  mailJson = typeof rawMailJson === "string" ? JSON.parse(rawMailJson || "{}") : (rawMailJson || {});
} catch (e) {
  mailJson = {};
}

mailJson[email] = {
  token: token,
  password: password || ""
};

User.setProperty("user_mail_json", JSON.stringify(mailJson), "string");
User.setProperty("kap_pending_mail_password", "", "string");
User.setProperty("kap_pending_mail_address", "", "string");

Api.sendMessage({
  chat_id: user.telegramid,
  text: "<b>✅ Your Temp Mail Created Successfully!</b>\n\n📧 Email:\n<code>" + email + "</code>\n\n<i>Use this address to receive emails. Open Inbox to check new messages.</i>",
  parse_mode: "HTML",
  reply_markup: { inline_keyboard: [
    [{ text: "📥 Open Inbox", callback_data: "/chkinbox " + email }],
    [{ text: "🔙 Back", callback_data: "/dashbkap" }]
  ]}
});
