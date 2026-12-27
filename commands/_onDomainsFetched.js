/*CMD
  command: /onDomainsFetched
  help:
  need_reply: false
  folder:
CMD*/

var domainData;
try {
  domainData = typeof content === "string" ? JSON.parse(content) : content;
} catch (e) {
  var badRaw = String(content || "").substring(0, 500);
  Api.sendMessage({
    chat_id: user.telegramid,
    text: "⚠️ Mail.tm response is not valid JSON.\n\nResponse preview:\n" + badRaw
  });
  return;
}

var domains = null;
if (Array.isArray(domainData)) {
  domains = domainData;
} else if (domainData && Array.isArray(domainData["hydra:member"])) {
  domains = domainData["hydra:member"];
} else if (domainData && Array.isArray(domainData.member)) {
  domains = domainData.member;
} else if (domainData && Array.isArray(domainData.domains)) {
  domains = domainData.domains;
}

if (!Array.isArray(domains) || domains.length === 0) {
  var diagnostic;
  try {
    diagnostic = JSON.stringify(domainData);
  } catch (e) {
    diagnostic = String(domainData);
  }
  diagnostic = String(diagnostic || "Empty response").substring(0, 900);
  Api.sendMessage({
    chat_id: user.telegramid,
    text: "⚠️ Mail.tm did not return an available domain list.\n\nAPI response:\n<code>" +
      diagnostic.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;") +
      "</code>\n\nPlease send this response to the bot owner for diagnosis.",
    parse_mode: "HTML"
  });
  return;
}

var availableDomain = null;
for (var i = 0; i < domains.length; i++) {
  var item = domains[i];
  if (typeof item === "string" && item.length > 0) {
    availableDomain = item;
    break;
  }
  if (item && typeof item.domain === "string" && item.domain.length > 0 &&
      item.isActive !== false && item.isPrivate !== true) {
    availableDomain = item.domain;
    break;
  }
}

if (!availableDomain) {
  Api.sendMessage({
    chat_id: user.telegramid,
    text: "⚠️ Mail.tm returned domain entries, but none are public and active.\n\nAPI response:\n<code>" +
      JSON.stringify(domains).substring(0, 700).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;") +
      "</code>",
    parse_mode: "HTML"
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
User.setProperty("kap_pending_mail_password", password, "string");
User.setProperty("kap_pending_mail_address", email, "string");

HTTP.post({
  url: "https://api.mail.tm/accounts",
  headers: {
    Accept: "application/ld+json",
    "Content-Type": "application/ld+json"
  },
  body: { address: email, password: password },
  success: "/onGenMail"
});
