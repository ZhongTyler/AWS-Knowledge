// Reject nonempty session fields without echoing their values.
const blocked = /https?:\/\/mp[.]weixin[.]qq[.]com\/[^\s<>"]*(?:[?&]|&amp;)(?:pass_ticket|exportkey|abtest_cookie|sessionid|ranksessionid|imatabkey|session_us|poc_token)=[^&\s<>"]/i;
export function checkedSource(bytes) {
  if (blocked.test(bytes.toString('utf8'))) throw Error('source_query_rejected');
  return bytes;
}
