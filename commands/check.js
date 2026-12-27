/*CMD
  command: check
  help: Legacy membership callback
  need_reply: false
  folder: Internal
CMD*/
var memberStatus = options && options.result ? options.result.status : "left";
if (memberStatus === "member" || memberStatus === "administrator" || memberStatus === "creator") {
  Bot.runCommand("/dashbkap");
} else {
  Api.answerCallbackQuery({
    callback_query_id: request.id,
    text: "⚠️ Join all required channels, then tap Joined.",
    show_alert: true
  });
}
