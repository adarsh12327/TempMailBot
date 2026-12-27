/*CMD
  command: /onDomainsFetched
  help:
  need_reply: false
  folder:
CMD*/

var domainData;
try {
  domainData = JSON.parse(content);
} catch (e) {
  Api.sendMessage({
    chat_id: user.telegramid,
    text: "⚠️ Mail.tm returned an unreadable domain response. Please try again shortly."
  });
  return;
}

var domains = domainData && domainData["hydra:member"];
if (!Array.isArray(domains) && domainData && Array.isArray(domainData.member)) {
  domains = domainData.member;
}

if (!Array.isArray(domains) || domains.length === 0) {
  Api.sendMessage({
    chat_id: user.telegramid,
    text: "⚠️ Mail.tm returned no email domains. The provider may be temporarily unavailable. Please try again later."
  });
  return;
}

var availableDomain = null;
for (var i = 0; i < domains.length; i++) {
  var item = domains[i];
  if (item && typeof item.domain === "string" && item.domain.length > 0 &&
      item.isActive !== false && item.isPrivate !== true) {
    availableDomain = item.domain;
    break;
  }
}

if (!availableDomain) {
  Api.sendMessage({
    chat_id: user.telegramid,
    text: "⚠️ Mail.tm currently has no public active domain available. Please try again later."
  });
  return;
}

function randomID(length) {
  var chars = "abcdefghijklmnopqrstuvwxyz0123456789";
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

var email = randomID(12) + "@" + availableDomain;
var password = randomPassword(24);

// Store the credentials for the account-creation callback.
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
