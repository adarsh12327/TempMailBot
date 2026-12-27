/*CMD
  command: /onGenMail
  help:
  need_reply: false
  folder:
CMD*/

var data;
try {
  data = JSON.parse(content);
} catch (e) {
  Api.sendMessage({ chat_id: user.telegramid, text: "⚠️ Mail.tm returned an invalid account response. Please try again." });
  return;
}

if (!data || data.error || data["hydra:description"] || !data.address) {
  var reason = data && (data["hydra:description"] || data.message || data.detail);
  Api.sendMessage({
    chat_id: user.telegramid,
    text: "⚠️ Could not create your temporary email.\n\n" + (reason ? String(reason).substring(0, 250) : "Mail.tm rejected the account request. Try again later.")
  });
  User.setProperty("kap_pending_mail_password", "", "string");
  User.setProperty("kap_pending_mail_address", "", "string");
  return;
}

var email = data.address;
var password = User.getProperty("kap_pending_mail_password");
if (!password) {
  Api.sendMessage({ chat_id: user.telegramid, text: "⚠️ Account was created, but its temporary login data is missing. Please contact the bot owner." });
  return;
}

HTTP.post({
  url: "https://api.mail.tm/token",
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json"
  },
  body: {
    address: email,
    password: password
  },
  success: "/onTokenCreate " + email
});
