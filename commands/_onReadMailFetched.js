/*CMD
  command: /onReadMailFetched
  help:
  need_reply: false
  folder:
CMD*/

var email = String(params || "").trim();
var data;
try {
  data = typeof content === "string" ? JSON.parse(content) : content;
} catch (e) {
  Api.sendMessage({ chat_id: user.telegramid, text: "⚠️ Could not parse the email content returned by the provider." });
  return;
}
if (!data || data.error || data.status === "error") {
  Api.sendMessage({ chat_id: user.telegramid, text: "⚠️ Could not fetch this message. API response: " + String(JSON.stringify(data || {}).substring(0, 1200)) });
  return;
}

var from = data.mail_from || (data.from && data.from.address ? data.from.address : data.from) || "(Unknown)";
var subject = data.mail_subject || data.subject || "(No Subject)";
var body = data.mail_body || data.mail_body_html || data.mail_body_text || data.mail_body_plain || data.text || "";
if (Array.isArray(body)) body = body.join("\n");
if (!body && data.html && data.html.length) body = data.html.join("\n");

if (!body) {
  var raw = JSON.stringify(data || {});
  var diagnostic = "⚠️ Email details received, but no body field was found.\n\n" +
    "Available fields: " + Object.keys(data || {}).join(", ") +
    "\n\nRaw API response:\n" + raw.substring(0, 2600);
  Api.sendMessage({ chat_id: user.telegramid, text: diagnostic.substring(0, 3900) });
  return;
}

var plainBody = String(body)
  .replace(/<script[\s\S]*?<\/script>/gi, "")
  .replace(/<style[\s\S]*?<\/style>/gi, "")
  .replace(/<br\s*\/?\s*>/gi, "\n")
  .replace(/<\/p\s*>/gi, "\n")
  .replace(/<\/div\s*>/gi, "\n")
  .replace(/<[^>]*>/g, " ")
  .replace(/&nbsp;/gi, " ")
  .replace(/&amp;/gi, "&")
  .replace(/&lt;/gi, "<")
  .replace(/&gt;/gi, ">")
  .replace(/&quot;/gi, '"')
  .replace(/&#39;/gi, "'")
  .replace(/[ \t]+\n/g, "\n")
  .replace(/\n{3,}/g, "\n\n")
  .trim();

var header = "📩 EMAIL MESSAGE\n\nTo: " + email +
  "\nFrom: " + String(from) +
  "\nSubject: " + String(subject) +
  "\n────────────────────\n\n";
var maxBodyLength = 3400;
var maxTotalLength = 12000;
if (plainBody.length > maxTotalLength) {
  plainBody = plainBody.substring(0, maxTotalLength) + "\n\n[Message shortened because it is too long.]";
}
if (!plainBody) plainBody = "(Message body contains no readable text.)";

var chunks = [];
for (var i = 0; i < plainBody.length; i += maxBodyLength) {
  chunks.push(plainBody.substring(i, i + maxBodyLength));
}
for (var j = 0; j < chunks.length; j++) {
  var messageText = (j === 0 ? header : "📩 EMAIL MESSAGE (continued)\n\n") + chunks[j];
  var options = { chat_id: user.telegramid, text: messageText };
  if (j === chunks.length - 1) {
    options.reply_markup = { inline_keyboard: [
      [{ text: "🔄 Back to Inbox", callback_data: "/chkinbox " + email }],
      [{ text: "📬 My Emails", callback_data: "/mymail" }]
    ]};
  }
  Api.sendMessage(options);
}