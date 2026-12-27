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
  Api.sendMessage({ chat_id: user.telegramid, text: "⚠️ Could not fetch this message. It may have expired." });
  return;
}

var from = data.mail_from || (data.from && data.from.address ? data.from.address : data.from) || "(Unknown)";
var subject = data.mail_subject || data.subject || "(No Subject)";
var body = data.mail_body || data.mail_body_html || data.mail_body_text || data.text || "";
if (Array.isArray(body)) body = body.join("\n");
if (!body && data.html && data.html.length) body = data.html.join("\n");
if (!body) body = data.mail_excerpt || data.intro || "(No Content)";

var safeBody = String(body).replace(/<script[\s\S]*?<\/script>/gi, "").replace(/<style[\s\S]*?<\/style>/gi, "");
var plainBody = safeBody.replace(/<br\s*\/?\s*>/gi, "\n").replace(/<\/p>/gi, "\n").replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"');
var finalText = "From: " + from + "\nSubject: " + subject + "\n----------------------------------------\n\n" + plainBody;

HTTP.post({
  url: "https://paste.rs",
  headers: { "Content-Type": "text/plain" },
  body: finalText,
  success: "/opc3 " + email
});