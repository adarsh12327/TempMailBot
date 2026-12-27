/*CMD
  command: /joined
  help: Verify Force Join membership
  need_reply: false
  folder:
CMD*/

if (Bot.getProperty("force_join_enabled", "true") === "false") {
  Bot.runCommand("/dashbkap");
  return;
}
var channels = Bot.getProperty("fj_channels", "[]");
try { channels = JSON.parse(channels); } catch(e) { channels = []; }
if (!Array.isArray(channels) || channels.length === 0) {
  Bot.runCommand("/dashbkap");
  return;
}
User.setProperty("fj_index", "0", "integer");
User.setProperty("fj_callback_id", request.id ? String(request.id) : "", "string");
Api.getChatMember({
  chat_id: channels[0].chat_id,
  user_id: user.telegramid,
  on_result: "fj_check_result"
});
