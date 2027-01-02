const { JSDOM } = require('/home/user/jt/node_modules/jsdom'); const fs = require('fs');
const R = '/home/claude/reply-arcade/';
const mk = require('/mnt/project-files/pickle-housie-rooms/mock-server.js');
let shift = 0; const api = mk({ now: () => Date.now() + shift, lag: 5 });
let html = fs.readFileSync(R + 'pickle-housie/index.html', 'utf8');
html = html.replace('<script src="../drops.js?v=fin1"></script>', '<script>' + fs.readFileSync(R + 'drops.js', 'utf8') + '</script>');
html = html.replace(/<script[^>]*src="[^"]*"[^>]*><\/script>/g, '').replace(/<script data-goatcounter[\s\S]*?<\/script>/, '');
const wait = ms => new Promise(r => setTimeout(r, ms));
function open(q, tok) {
  const d = new JSDOM(html, { url: 'https://pickle-arcade.com/pickle-housie/' + q, runScripts: 'dangerously', pretendToBeVisual: true,
    beforeParse(w) { w.HOUSIE_API = api; if (tok) w.localStorage.setItem('housie:tok', JSON.stringify(tok)); w.navigator.clipboard = { writeText: () => Promise.resolve() };
      const _err = w.console.error; w.console.error = (...a) => { if (!String(a[0]).includes('navigation')) _err(...a); }; } });
  return d.window;
}
const $ = (w, id) => w.document.getElementById(id);
const fail = m => { console.log('FAIL', m); process.exitCode = 1; }; const ok = (c, m) => c ? console.log('ok  ', m) : fail(m);
(async () => {
  // solo page still works and shows the cast
  const s = open(''); await wait(400);
  ok($(s, 'ticket').querySelectorAll('button.ph-cell').length === 15, 'solo ticket has 15 numbers');
  ok(/Dilly/.test($(s, 'houseTags').textContent) && $(s, 'houseTags').querySelectorAll('svg.pkc').length === 3, 'solo house pickles drawn from the Pickle TV cast');
  ok(!$(s, 'friends').hidden, 'Play with friends panel shows on the solo page');
  ok(!$(s, 'roombar'), 'no room bar on solo page');
  // host makes a room
  const T1 = 'host-token-1234567890', T2 = 'guest-token-123456789', T3 = 'late-token-1234567890';
  const v0 = await api('housie_room_create', { p_token: T1, p_nick: 'SK' }); const CODE = v0.room;
  const A = open('?room=' + CODE, T1); await wait(300);
  ok($(A, 'roombar') && $(A, 'friends').hidden, 'room bar shows, friends panel hidden');
  ok($(A, 'rstart') && /Start the game/.test($(A, 'rstart').textContent), 'host sees Start');
  ok(/house pickles/.test($(A, 'rnote').textContent), 'host alone is told house pickles will play');
  // guest joins by link: no extra tap
  const B = open('?room=' + CODE.toLowerCase(), T2); await wait(300);
  ok(/2\/50/.test($(B, 'rcount').textContent), 'guest joined straight from the link (2/50): ' + $(B, 'rcount').textContent);
  ok(!$(B, 'rstart') && /Waiting for SK/.test($(B, 'rnote').textContent), 'guest waits for host');
  ok(/Pickle 2/.test($(B, 'nick').value), 'guest got a default nickname: ' + $(B, 'nick').value);
  $(B, 'nick').value = 'Neha'; $(B, 'nickf').dispatchEvent(new B.Event('submit', { cancelable: true })); await wait(200);
  ok(api.rooms[CODE].seats[2].nick === 'Neha', 'guest renamed to Neha');
  ok(api.addBots(CODE, 48) === 48, 'filled to 50 with test players');
  const C = open('?room=' + CODE, 'third-token-123456789'); await wait(300);
  ok(/full/.test($(C, 'tip').textContent), 'player 51 is told the room is full: ' + $(C, 'tip').textContent);
  for (const t of Object.values(api.rooms[CODE].seats).filter(s => s.bot).slice(0, 46).map(s => s.tok)) await api('housie_room_leave', { p_room: CODE, p_token: t });
  ok(Object.keys(api.rooms[CODE].seats).length === 4, 'back to 4 players (2 real, 2 test) for the race');
  // host starts
  $(A, 'rstart').click(); await wait(300);
  const RM = api.rooms[CODE];
  ok(RM.status === 'live' && RM.house === null, 'game live with no house pickles (real players present)');
  ok(/starts in/.test($(A, 'meta').textContent), 'countdown shows: ' + $(A, 'meta').textContent);
  B.document.dispatchEvent(new B.Event('visibilitychange')); await wait(300);
  ok($(B, 'ticket').querySelectorAll('button.ph-cell').length === 15, 'guest got a ticket');
  // jump to call 30
  shift = 6000 + 29 * RM.ms + 500; await wait(2600);
  ok($(A, 'ball').textContent === String(RM.seq[29]) && $(B, 'ball').textContent === String(RM.seq[29]), 'both phones show call 30: ' + $(A, 'ball').textContent + ' / ' + $(B, 'ball').textContent + ' vs ' + RM.seq[29]);
  ok($(A, 'board').querySelectorAll('span.c').length === 30, 'board shows 30 called');
  // Neha claims too early → not yet (client blocks without daubs)
  const tB = RM.seats[2].ticket, called = new Set(RM.seq.slice(0, 30));
  const prizes = ['five', 'top', 'mid', 'bot', 'full'];
  // pick the prize Neha's ticket has latest, to test "not yet" on server: daub everything and claim full
  for (const n of tB.filter(Boolean)) { const b = $(B, 'ticket').querySelector('[data-n="' + n + '"]'); if (b) b.click(); }
  await wait(50);
  ok($(B, 'ticket').querySelectorAll('.ph-cell.on').length === tB.filter(n => called.has(n)).length, 'only called numbers can be daubed');
  $(B, 'claims').querySelector('[data-p="full"]').click(); await wait(50);
  ok(/Not yet/.test($(B, 'tip').textContent), 'claiming full house with gaps is stopped on the phone');
  // jump to the call where Neha's top line completes (unless a bot got it)
  const dTop = api.doneAt(tB, RM.seq, 'top');
  shift = 6000 + (dTop - 1) * RM.ms + 300; await wait(2600);
  for (const n of tB.slice(0, 9).filter(Boolean)) { const b = $(B, 'ticket').querySelector('[data-n="' + n + '"]'); if (b && !b.classList.contains('on')) b.click(); }
  const before = RM.prizes.top;
  $(B, 'claims').querySelector('[data-p="top"]').click(); await wait(200);
  if (before) ok($(B, 'claims').querySelector('[data-p="top"]').getAttribute('aria-disabled') && $(B, 'claims').querySelector('[data-p="top"]').textContent.includes(before.who), 'top line already taken by ' + before.who + ', button shows it and is off');
  else ok(/yours/.test($(B, 'tip').textContent) && RM.prizes.top.who === 'Neha', 'Neha wins top line: ' + $(B, 'tip').textContent);
  ok(RM.prizes.top, 'top line has exactly one winner: ' + RM.prizes.top.who);
  // host's claims show the winner
  A.document.dispatchEvent(new A.Event('visibilitychange')); await wait(300);
  ok(new RegExp(RM.prizes.top.who).test($(A, 'claims').querySelector('[data-p="top"]').textContent), 'host sees who took top line');
  // late joiner while live gets a ticket? room is full; free one seat
  const L = open('?room=' + CODE, T3); await wait(400);
  if (RM.status === 'live') ok($(L, 'ticket').querySelectorAll('button.ph-cell').length === 15, 'late joiner gets a ticket mid-game'); else ok(/next game/.test($(L, 'ticket').textContent), 'late joiner after the game waits for the next one');
  // end of game
  shift = 6000 + 90 * RM.ms + 21000; await wait(2600);
  ok(RM.status === 'done', 'game over');
  ok(/Who won what/.test($(A, 'act-area').textContent) && $(A, 'act-area').querySelectorAll('.ph-winners li').length === Object.keys(RM.prizes).length, 'host sees who won what (' + Object.keys(RM.prizes).length + ' prizes)');
  ok($(A, 'phsb') && /Pickle Housie · #\d+/.test($(A, 'phsb').value) && /room of/.test($(A, 'phsb').value), 'result card share box counts for drop points: ' + $(A, 'phsb').value.split('\n').slice(0, 2).join(' | '));
  ok(/Start next game/.test($(A, 'again').textContent) && /Next game/.test($(B, 'again').textContent), 'host gets Start next game, guest waits');
  // next game from results
  $(A, 'again').click(); await wait(300);
  ok(RM.game === 2 && RM.status === 'live', 'next game started in the same room');
  // solo room: house pickles
  shift = 0; const v1 = await api('housie_room_create', { p_token: 'solo-token-1234567890', p_nick: 'SK' });
  const H = open('?room=' + v1.room, 'solo-token-1234567890'); await wait(300);
  $(H, 'rstart').click(); await wait(300);
  const RH = api.rooms[v1.room];
  ok(RH.house && Object.keys(RH.house).length === 5, 'host alone: house pickles hold claim times for all 5 prizes');
  ok(/8 house pickles/.test($(H, 'rplsum').textContent) && $(H, 'rplist').querySelectorAll('.pkc-tag').length === 8, 'player list shows the 8 Pickle TV pickles with jar markers');
  shift = 6000 + 90 * RH.ms + 21000; await wait(2600);
  const li = [...$(H, 'act-area').querySelectorAll('.ph-winners li')];
  ok(li.length === 5 && li.every(x => x.querySelector('.pkc-tag .pk-hp')), 'house pickles took the prizes, each marked with the jar');
  ok(li.some(x => /Dilly|Gerry|Bea|Dylan|Ravi|Hallie|Vince|Pip/.test(x.textContent)), 'winners are cast names');
  // host invites house pickles into a room with a friend
  shift = 0; const v2 = await api('housie_room_create', { p_token: 'pk-host-token-1234567', p_nick: 'SK' });
  const P = open('?room=' + v2.room, 'pk-host-token-1234567'); await wait(300);
  const Q = open('?room=' + v2.room, 'pk-guest-token-123456'); await wait(300);
  P.document.dispatchEvent(new P.Event('visibilitychange')); await wait(300);
  ok($(P, 'rpk').querySelectorAll('button.ph-pkb').length === 8, 'host sees 8 pickles to invite');
  ok(!$(Q, 'rpk').querySelector('button'), 'guest has no invite buttons');
  $(P, 'rpk').querySelector('[data-pk="Bea"]').click(); await wait(200);
  $(P, 'rpk').querySelector('[data-pk="Dilly"]').click(); await wait(200);
  const RP = api.rooms[v2.room];
  ok(JSON.stringify(RP.pickles) === '["Dilly","Bea"]', 'Dilly and Bea invited: ' + JSON.stringify(RP.pickles));
  ok(/2 players and 2 house pickles in/.test($(P, 'rnote').textContent), 'host note counts them: ' + $(P, 'rnote').textContent);
  Q.document.dispatchEvent(new Q.Event('visibilitychange')); await wait(300);
  ok(/next game/.test($(Q, 'rpk').textContent) && $(Q, 'rpk').querySelectorAll('.pkc-tag').length === 2, 'guest sees the 2 invited pickles');
  ok(/\+ 2 pickles/.test($(Q, 'rcount').textContent), 'count shows + 2 pickles: ' + $(Q, 'rcount').textContent);
  $(P, 'rpk').querySelector('[data-pk="*all"]').click(); await wait(200);
  ok(RP.pickles.length === 8, 'All 8 invites everyone');
  $(P, 'rpk').querySelector('[data-pk="*none"]').click(); await wait(200);
  ok(RP.pickles.length === 0, 'None clears them');
  $(P, 'rpk').querySelector('[data-pk="Ravi"]').click(); await wait(200);
  $(P, 'rstart').click(); await wait(300);
  ok(RP.status === 'live' && RP.house && JSON.stringify(RP.hplay) === '["Ravi"]', 'game with a friend has Ravi playing');
  ok($(P, 'rpk').innerHTML === '' && /\+ 1 house pickle$/.test($(P, 'rplsum').textContent), 'invite row hides while live, list shows 1 house pickle: ' + $(P, 'rplsum').textContent);
  const rv = await api('housie_room_pickles', { p_room: v2.room, p_token: 'pk-host-token-1234567', p_names: ['Pip'] }).then(() => 'changed', e => e.message);
  ok(/between games/.test(rv), 'cannot change pickles mid-game: ' + rv);
  const gv = await api('housie_room_pickles', { p_room: v2.room, p_token: 'pk-guest-token-123456', p_names: ['Pip'] }).then(() => 'changed', e => e.message);
  ok(/Only the host/.test(gv) || /between games/.test(gv), 'guest cannot invite: ' + gv);
  shift = 6000 + 90 * RP.ms + 21000; await wait(2600);
  const who = Object.values(RP.prizes).filter(p => p.house).map(p => p.who);
  ok(who.every(w => w === 'Ravi'), 'only Ravi can take house prizes: ' + JSON.stringify(who));
  console.log(process.exitCode ? 'SOME FAILED' : 'ALL PASSED'); process.exit();
})().catch(e => { console.log('ERR', e); process.exit(1); });
