/*CMD
  command: /genmail
  help:
  need_reply: false
  folder:
CMD*/

function randomID(length) {
  var chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  var result = "";
  for (var i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

function randomPassword(length) {
  var chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%";
  var result = "";
  for (var i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

var rawMailJson = User.getProperty("user_mail_json", "{}");
var mailJson = {};
try {
  mailJson = typeof rawMailJson === "string" ? JSON.parse(rawMailJson || "{}") : (rawMailJson || {});
} catch (e) {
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

if (!content) {
  HTTP.get({
    url: "https://api.mail.tm/domains?page=1",
    headers: { Accept: "application/ld+json" },
    success: "/genmail"
  });
  return;
}

var domainData;
try {
  domainData = JSON.parse(content);
} catch (e) {
  Api.sendMessage({ chat_id: user.telegramid, text: "⚠️ Mail.tm returned an unreadable domain response. Please try again shortly." });
  return;
}

var domains = domainData && domainData["hydra:member"];
if (!Array.isArray(domains) && domainData && Array.isArray(domainData.member)) {
  domains = domainData.member;
}
if (!Array.isArray(domains) || domains.length === 0) {
  Api.sendMessage({ chat_id: user.telegramid, text: "⚠️ Mail.tm returned no email domains. The provider may be temporarily unavailable. Please try again later." });
  return;
}

var availableDomain = null;
for (var i = 0; i < domains.length; i++) {
  var item = domains[i];
  if (item && item.domain && item.isActive !== false && item.isPrivate !== true) {
    availableDomain = item.domain;
    break;
  }
}
if (!availableDomain) {
  Api.sendMessage({ chat_id: user.telegramid, text: "⚠️ Mail.tm currently has no public active domain available. Please try again later." });
  return;
}

var email = randomID(12).toLowerCase() + "@" + availableDomain;
var password = randomPassword(24);

// Keep the unique password until account creation callback completes.
User.setProperty("kap_pending_mail_password", password, "string");
User.setProperty("kap_pending_mail_address", email, "string");

HTTP.post({
  url: "https://api.mail.tm/accounts",
  headers: {
    Accept: "application/ld+json",
    "Content-Type": "application/ld+json"
  },
  body: {
    address: email,
    password: password
  },
  success: "/onGenMail"
});
