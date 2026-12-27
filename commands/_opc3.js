/*CMD
  command: /opc3
  help:
  need_reply: false
  folder:
CMD*/

// Legacy handler retained for old callbacks.
// New email reading is sent directly in Telegram by /onReadMailFetched.
var email = String(params || "").trim();
Api.sendMessage({
  chat_id: user.telegramid,
  text: "ℹ️ Email reading is now available directly in this Telegram chat. Please open the inbox and select the message again.",
  reply_markup: {
    inline_keyboard: [
      [{ text: "📥 Open Inbox", callback_data: "/chkinbox " + email }],
      [{ text: "📬 My Emails", callback_data: "/mymail" }]
    ]
  }
});