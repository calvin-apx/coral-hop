// Builds database.rules.json from www/chat-rules.js, so the database checks
// chat with the same phrase list, length limit and blocked patterns as the game.
// Run `node scripts/make-rules.js` after changing www/chat-rules.js, then paste
// database.rules.json into the Firebase console (Realtime Database → Rules) and
// publish it. `node scripts/make-rules.js --check` exits 1 if the file is out of date.
'use strict';
const fs = require('fs');
const path = require('path');
const chat = require('../www/chat-rules.js');

function rules() {
  const t = "newData.child('t').val()";
  // The database's regex: no \b, flags only i; .* around a pattern finds it anywhere.
  const notIn = Object.values(chat.BLOCK).map((re) => '!' + t + '.matches(/.*' + re + '.*/i)').join(' && ');
  const phrase = "newData.child('p').isNumber() && newData.child('p').val() >= 0 && newData.child('p').val() <= " + (chat.PHRASES.length - 1) +
    " && newData.child('p').val() % 1 === 0 && !newData.hasChild('t')";
  // Typed messages are allowed in every room, public or friend.
  const typed = "!newData.hasChild('p') && newData.child('t').isString() && " +
    t + '.length >= 1 && ' + t + '.length <= ' + chat.TEXT_MAX + ' && ' + notIn;
  // A player id is the account id, a dash and a code for that copy of the game,
  // so the same account on two phones (or two tabs) gets two seats.
  const sender = "newData.hasChildren(['u', 'n']) && newData.child('u').isString() && newData.child('u').val().beginsWith(auth.uid + '-') && " +
    "newData.child('n').isString() && newData.child('n').val().length <= " + chat.NAME_MAX;
  return {
    rules: {
      '.read': false,
      '.write': false,
      // Account save (cloud.js): each signed-in account reads and writes only its own.
      users: { $uid: { '.read': 'auth != null && auth.uid === $uid', '.write': 'auth != null && auth.uid === $uid' } },
      // Reef Rating: anyone signed in can read; only the server (worker.js) writes.
      ratings: { '.read': 'auth != null', '.indexOn': ['r'] },
      open: { $mode: { '.read': 'auth != null', '.write': 'auth != null' } },
      rooms: {
        '.read': 'auth != null',
        '.indexOn': ['ts'],
        $room: {
          '.write': 'auth != null',
          // Fight reports: each player writes only their own (computer rivals'
          // ids start with "bot"). A .validate, so the room-wide .write can't skip it.
          // Reef Rating (worker.js) trusts these, so nobody can report for someone else.
          s: { $round: { $pid: { '.validate': "$pid.beginsWith(auth.uid + '-') || $pid.beginsWith('bot')" } } },
          // A fight's line-up, written once at the start, read by the rating server.
          fights: { $at: { '.validate': '!data.exists()' } },
          chat: {
            $msg: {
              '.validate': sender + ' && ((' + phrase + ') || (' + typed + '))',
              u: { '.validate': true }, n: { '.validate': true }, p: { '.validate': true }, t: { '.validate': true },
              $other: { '.validate': false },
            },
          },
        },
      },
    },
  };
}

const file = path.join(__dirname, '..', 'database.rules.json');
const out = JSON.stringify(rules(), null, 2) + '\n';
if (process.argv.includes('--check')) {
  const same = fs.existsSync(file) && fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n') === out;
  if (!same) { console.error('database.rules.json is out of date: run node scripts/make-rules.js'); process.exit(1); }
} else {
  fs.writeFileSync(file, out);
  console.log('Wrote database.rules.json');
}
module.exports = { rules };
