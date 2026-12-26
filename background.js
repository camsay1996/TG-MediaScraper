// Reports the state of the first Telegram download started after a given time.
chrome.runtime.onMessage.addListener((msg, _sender, reply) => {
  chrome.downloads.search({ startedAfter: msg.since, orderBy: ['startTime'] }, items => {
    const d = items.find(i => `${i.url} ${i.finalUrl} ${i.referrer}`.includes('web.telegram.org'));
    reply(d ? d.state : 'none');
  });
  return true;
});
