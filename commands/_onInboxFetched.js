/*CMD
  command: /onInboxFetched
  help:
  need_reply: false
  folder:
CMD*/

var data;
try {
  data = JSON.parse(content);
} catch (e) {
  Api.sendMessage({ chat_id: user.telegramid, text: "⚠️ Could not read the inbox response from Mail.tm. Please refresh." });
  return;
}

var email = params;
var messages = data && data["hydra:member"];
if (!Array.isArray(messages)) {
  Api.sendMessage({ chat_id: user.telegramid, text: "⚠️ Mail.tm returned an unexpected inbox response. Please refresh." });
  return;
}

if (messages.length === 0) {
  Api.sendMessage({
    chat_id: user.telegramid,
    text: "<b>📥 Inbox:</b> <code>" + email + "</code>\n\nNo messages received yet.",
    parse_mode: "HTML",
    reply_markup: { inline_keyboard: [
      [{ text: "🔄 Refresh", callback_data: "/chkinbox " + email }],
      [{ text: "🔙 Back", callback_data: "/onmail " + email }]
    ]}
  });
  return;
}

function esc(value) {
  return String(value || "").replace(/[&<>]/g, function(c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c];
  });
}

var shown = messages.slice(0, 5);
var output = "<b>📥 Recent messages for:</b> <code>" + esc(email) + "</code>\n\n";
var buttons = [];

for (var i = 0; i < shown.length; i++) {
  var msg = shown[i] || {};
  var from = msg.from && msg.from.address ? msg.from.address : "(unknown)";
  var subject = msg.subject || "(No subject)";
  var intro = msg.intro || "(No preview)";
  if (subject.length > 100) subject = subject.substring(0, 100) + "...";
  if (intro.length > 350) intro = intro.substring(0, 350) + "...";
  output += "<b>[" + (i + 1) + "]</b> <blockquote><b>From:</b> " + esc(from) +
    "\n<b>Subject:</b> " + esc(subject) + "\n<b>Message:</b> " + esc(intro) + "</blockquote>\n";
  if (msg.id) {
    buttons.push({ text: String(i + 1), callback_data: "/rm3 " + email + " " + msg.id });
  }
}

var keyboard = [];
if (buttons.length) keyboard.push(buttons);
keyboard.push([{ text: "🔄 Refresh", callback_data: "/chkinbox " + email }]);
keyboard.push([{ text: "🔙 Back", callback_data: "/onmail " + email }]);

Api.sendMessage({
  chat_id: user.telegramid,
  text: output,
  parse_mode: "HTML",
  reply_markup: { inline_keyboard: keyboard }
});
