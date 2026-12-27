/*CMD
  command: fj_check_result
  help: Internal Force Join result handler
  need_reply: false
  folder: Internal
CMD*/
var channels = Bot.getProperty("fj_channels", "[]");
try { channels = JSON.parse(channels); } catch(e) { channels = []; }
if (!Array.isArray(channels)) channels = [];
var index = parseInt(User.getProperty("fj_index", "0"), 10);
var result = options && options.result ? options.result : {};
var status = result.status || "left";
var isMember = status === "member" || status === "administrator" || status === "creator" ||
  (status === "restricted" && result.is_member === true);
if (!isMember) {
  var callbackId = User.getProperty("fj_callback_id");
  if (callbackId) Api.answerCallbackQuery({callback_query_id:callbackId, text:"⚠️ Please join every required channel, then tap Joined again.", show_alert:true});
  return;
}
index++;
if (index < channels.length) {
  User.setProperty("fj_index", String(index), "integer");
  Api.getChatMember({chat_id:channels[index].chat_id, user_id:user.telegramid, on_result:"fj_check_result"});
  return;
}
User.setProperty("fj_index", "0", "integer");
User.setProperty("fj_callback_id", "", "string");
Bot.runCommand("/dashbkap");
