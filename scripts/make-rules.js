// Builds database.rules.json from rules/chat-rules.js, so the database checks
// chat with the same phrase list, length limit and blocked patterns as the game.
// Run `node scripts/make-rules.js` after changing rules/chat-rules.js, then paste
// database.rules.json into the Firebase console (Realtime Database → Rules) and
// publish it. `node scripts/make-rules.js --check` exits 1 if the file is out of date.
'use strict';
const fs = require('fs');
const path = require('path');
const chat = require('../rules/chat-rules.js');

function rules() {
  const t = "newData.child('t').val()";
  // The database's regex: no \b, flags only i, ^ and $ only at the ends; matches() finds a
  // pattern anywhere in the text, like the game's RegExp.test.
  const notIn = Object.values(chat.BLOCK_DB).map((re) => '!' + t + '.matches(/' + re + '/i)').join(' && ');
  const phrase = "newData.child('p').isNumber() && newData.child('p').val() >= 0 && newData.child('p').val() <= " + (chat.PHRASES.length - 1) +
    " && newData.child('p').val() % 1 === 0 && !newData.hasChild('t')";
  const room = "root.child('rooms').child($room)";
  // Typed messages only in friend rooms (a 4-letter code); public rooms with strangers
  // get the preset phrases only (the user's decision D4).
  const friendRoom = room + ".child('code').isString() && " + room + ".child('code').val().length === 4";
  const typed = friendRoom + " && !newData.hasChild('p') && newData.child('t').isString() && " +
    t + '.length >= 1 && ' + t + '.length <= ' + chat.TEXT_MAX + ' && ' + notIn;
  // A player id is the account id, a dash and a code for that copy of the game,
  // so the same account on two phones (or two tabs) gets two seats.
  const me = "auth.uid + '-'";
  const sender = "newData.hasChildren(['u', 'n']) && newData.child('u').isString() && newData.child('u').val().beginsWith(" + me + ') && ' +
    "newData.child('n').isString() && newData.child('n').val().length <= " + chat.NAME_MAX;
  const isHost = (r) => r + ".child('host').isString() && " + r + ".child('host').val().beginsWith(" + me + ')';
  // Public rooms (no code) may be started by a waiting guest when the host's phone is silent
  // (online.js STAND_IN): any signed-in player may write its start, line-up and time.
  const isPublic = room + ".child('code').val() === ''";
  // Shapes (QA BUG-018): only the fields the game writes, each its own type and a sane size,
  // so nobody can stuff a room with junk. An unknown field is refused ($other: false).
  const str = (max) => ({ '.validate': 'newData.isString() && newData.val().length <= ' + max });
  const int = (lo, hi) => ({ '.validate': 'newData.isNumber() && newData.val() >= ' + lo + ' && newData.val() <= ' + hi + ' && newData.val() % 1 === 0' });
  const number = { '.validate': 'newData.isNumber() && newData.val() >= -10000000 && newData.val() <= 10000000' };
  const bool = { '.validate': 'newData.isBoolean()' };
  const no = { '.validate': false };
  // a time close to the server's own: never years ahead, so the hourly tidy always gets it
  const nearNow = (v) => v + '.isNumber() && ' + v + '.val() <= now + 600000 && ' + v + '.val() >= now - 86400000';
  const style = { hat: str(32), eyes: str(32), pattern: str(32), hue: int(0, 360), $other: no };
  const pet = { '.validate': "newData.hasChildren(['id'])", id: int(0, 999), stage: int(0, 99), style, $other: no };
  const name = { '.validate': 'newData.isString() && newData.val().length >= 1 && newData.val().length <= 24' };
  // a fight's line-up: up to 8 entries, keys 0..7, each a player or a computer rival
  const roster = {
    '.validate': 'newData.hasChildren()',
    $i: { '.validate': "$i.matches(/^[0-7]$/) && newData.hasChildren(['id', 'name', 'pet'])", id: str(64), name, pet, team: int(0, 1), bot: bool, $other: no },
  };
  return {
    rules: {
      '.read': false,
      '.write': false,
      // Account save (cloud.js): each signed-in account reads and writes only its own, and
      // only progress: jd_* keys holding text, and when it last changed.
      users: {
        $uid: {
          '.read': 'auth != null && auth.uid === $uid',
          '.write': 'auth != null && auth.uid === $uid',
          save: {
            at: { '.validate': 'newData.isNumber()' },
            $k: { '.validate': "$k.beginsWith('jd_') && newData.isString() && newData.val().length <= 100000" },
          },
          $other: { '.validate': false },
        },
      },
      // Reef Rating: anyone signed in can read; only the server (worker.js) writes.
      ratings: { '.read': 'auth != null', '.indexOn': ['r'] },
      // Rated fights: only the server reads and writes (indexed so it can tidy old ones).
      rated: { '.indexOn': ['ts'] },
      // Quick match: the open public room for each mode and build.
      open: {
        $mode: {
          '.read': 'auth != null',
          // Yours to open, keep or close; someone else's only when it has gone quiet (8 s, as
          // online FRESH), or to join it (the same slot with one more player). Writing it back unchanged
          // is allowed too (a transaction that keeps what it found). BUG-018.
          '.write': "auth != null && (!data.exists() || data.child('host').val().beginsWith(" + me + ") || data.child('ts').val() < now - 8000 || " +
            "(newData.child('id').val() === data.child('id').val() && newData.child('host').val() === data.child('host').val() && " +
            "newData.child('ts').val() === data.child('ts').val() && (newData.child('n').val() === data.child('n').val() + 1 || newData.child('n').val() === data.child('n').val())))",
          '.validate': "newData.hasChildren(['id', 'ts', 'n', 'host']) && newData.child('id').isString() && newData.child('id').val().length <= 40 && " +
            "newData.child('ts').isNumber() && newData.child('ts').val() <= now + 600000 && newData.child('n').isNumber() && newData.child('n').val() >= 1 && newData.child('n').val() <= 8 && " +
            "newData.child('host').isString() && newData.child('host').val().length <= 64 && ((newData.child('host').val() === data.child('host').val() && newData.child('id').val() === data.child('id').val()) || newData.child('host').val().beginsWith(" + me + '))',
          id: { '.validate': true }, ts: { '.validate': true }, n: { '.validate': true }, host: { '.validate': true }, $other: no,
        },
      },
      // Rooms can be read one at a time, by their id, never listed: a friend room's code is
      // its id, so listing them would let anyone in. Old rooms are tidied by worker.js.
      rooms: {
        '.indexOn': ['ts'],
        $room: {
          '.read': 'auth != null',
          // Only the host writes the room as a whole: opening it (as its host), kicking,
          // closing it. Everyone else writes only their own parts, below.
          '.write': "auth != null && ((!data.exists() && newData.child('host').isString() && newData.child('host').val().beginsWith(" + me + ')) || (' + isHost('data') + '))',
          ts: { '.write': 'auth != null && ' + isPublic, '.validate': nearNow('newData') },
          ver: int(0, 1000000), mode: str(16), cap: int(1, 8), host: str(64),
          code: { '.validate': "newData.isString() && (newData.val() === '' || newData.val().matches(/^[A-Z]{4}$/))" },
          start: {
            '.write': 'auth != null && ' + isPublic,
            '.validate': "newData.hasChildren(['at', 'host', 'roster']) && " + nearNow("newData.child('at')"),
            at: { '.validate': 'newData.isNumber()' }, seed: int(0, 2147483647), host: str(64), roster, $other: no,
          },
          // A fight's line-up, written once at the start, read by the rating server.
          fights: {
            $at: {
              '.write': 'auth != null && ' + isPublic,
              '.validate': "!data.exists() && $at.matches(/^[0-9]{10,15}$/) && newData.hasChildren(['host', 'roster'])",
              mode: str(16), host: str(64), roster, $other: no,
            },
          },
          // Your own seat, while the room is open; a name like a nickname.
          p: {
            $seat: {
              '.write': 'auth != null && $seat.beginsWith(' + me + ')',
              // j (when you came in) is set once, near now: a seat can't jump the queue (BUG-018)
              '.validate': "newData.parent().parent().child('host').exists() && newData.hasChildren(['name', 'pet', 'j']) && " +
                "(data.exists() ? newData.child('j').val() === data.child('j').val() : " + nearNow("newData.child('j')") + ' && ' + "newData.child('j').val() >= now - 600000)",
              name, pet, j: { '.validate': 'newData.isNumber()' }, ready: bool, here: bool, ver: int(0, 1000000), $other: no,
            },
          },
          // Fight reports: each player writes only their own. Computer rivals' ids start with
          // "bot" and only the phone that swims them may report them: the room's host, or the
          // guest who started a public room in its place (start.host).
          // Reef Rating (worker.js) trusts these, so nobody can report for someone else.
          s: {
            $round: {
              '.validate': "$round.matches(/^[0-9]{10,15}$/)",
              $pid: {
                '.write': 'auth != null && ($pid.beginsWith(' + me + ") || ($pid.beginsWith('bot') && (" + isHost(room) + ' || ' + isHost(room + ".child('start')") + ')))',
                '.validate': "($pid.beginsWith(auth.uid + '-') || $pid.beginsWith('bot')) && $pid.length <= 64",
                y: number, v: number, d: number, s: number, t: { '.validate': 'newData.isNumber()' }, a: int(0, 1), w: int(0, 1), $other: no,
              },
            },
          },
          chat: {
            $msg: {
              '.write': "auth != null && !data.exists() && newData.parent().parent().child('host').exists()",
              '.validate': sender + ' && ((' + phrase + ') || (' + typed + '))',
              u: { '.validate': true }, n: { '.validate': true }, p: { '.validate': true }, t: { '.validate': true },
              $other: { '.validate': false },
            },
          },
          kick: { $seat: { '.validate': 'newData.isBoolean()' } },
          $other: no,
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
