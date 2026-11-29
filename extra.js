
// JUKE VALLEY V3 - EXTRA SYSTEM
// Admin: Jerron + Jimuel#9995

const ADMIN_ACCOUNTS = [
  { name: 'Jimuel', tag: '9995' }
];

const RL = () => JSON.parse(localStorage.getItem('jv_roles') || '{}');
const roleOf = n => RL()[String(n).toLowerCase()];

const isJ = () =>
  P && !P.guest && String(P.name).toLowerCase() === 'jerron';

const isTrustedAdmin = a =>
  !!a && !a.guest &&
  ADMIN_ACCOUNTS.some(x =>
    String(a.name).toLowerCase() === x.name.toLowerCase() &&
    String(a.tag) === x.tag
  );

const isAdm = () =>
  !!P && !P.guest &&
  (isJ() || isTrustedAdmin(P) ||
   (roleOf(P.name) || {}).r === 'Admin');

function rl2() {
  const r = roleOf(P.name);
  const b = $('rb');

  b.textContent = r ? '[' + r.r + ']' : '';
  b.style.background = r
    ? `linear-gradient(90deg,${r.c},${r.c2 || r.c})`
    : '';

  b.style.webkitBackgroundClip =
    b.style.backgroundClip = 'text';

  b.style.color = r ? 'transparent' : '';
  $('badm').style.display = isAdm() ? '' : 'none';
}

function hook(g) {
  if (g === 'shop') shop();
  if (g === 'fr') frUI();
  if (g === 'adm') admUI();
  window.h3 && h3(g);
}

const HN = ['None', 'Cap', 'Top hat', 'Crown', 'Horns', 'Halo'];
const HC = [0, 0, 80, 200, 120, 150];

function shop() {
  const el = $('shl');
  el.innerHTML = '<p style="width:100%">Coins: ' + P.coins + '</p>';

  const add = (t, c, fn) => {
    const b = document.createElement('button');
    b.className = 'btn g';
    b.textContent = t + ' — ' + c + 'c';

    b.onclick = () => {
      if (P.coins < c) return toast('Not enough coins');

      P.coins -= c;
      fn();
      save();
      info();
      shop();
    };

    el.appendChild(b);
  };

  [['s', 'Speed'], ['d', 'Dash cooldown']].forEach(([k, n]) => {
    const l = P.up[k];

    if (l < 5)
      add(n + ' Lv' + l + '→' + (l + 1), 60 * (l + 1),
        () => P.up[k]++);
    else
      el.insertAdjacentHTML('beforeend', '<p>' + n + ' MAX</p>');
  });

  HN.forEach((n, i) => {
    if (!P.own.includes(i))
      add('Hat: ' + n, HC[i], () => P.own.push(i));
  });
}

$('gift').onclick = () => {
  const t = new Date().toDateString();
  const y = new Date(Date.now() - 864e5).toDateString();

  if (P.gd == t) return toast('Come back tomorrow!');

  P.st = P.gd == y ? (P.st || 0) + 1 : 1;
  P.gd = t;

  const c = 25 + 10 * Math.min(P.st, 7);

  P.coins += c;
  save();
  info();

  toast('Daily gift: +' + c + ' coins (day ' + P.st + ')');
};

// FRIENDS
let ib;

function inbox() {
  if (ib || P.guest || !Net.ok()) return;

  try {
    ib = new Peer('jv26u-' + P.name.toLowerCase() + '-' + P.tag);

    ib.on('connection', c =>
      c.on('data', m => {
        if (m.t == 'gift' && m.n > 0 && m.n <= 100) {
          P.coins += m.n;
          save();
          info();
          toast(m.f + ' sent you ' + m.n + ' coins!');
        }
      })
    );

    ib.on('error', () => {});
  } catch (e) {}
}

const fcon = (f, cb) => new Promise(r => {
  if (!ib || ib.destroyed) return r(0);

  const c = ib.connect(
    'jv26u-' + f.replace('#', '-').toLowerCase()
  );

  const t = setTimeout(() => {
    r(0);
    try { c.close(); } catch (e) {}
  }, 3500);

  c.on('open', () => {
    clearTimeout(t);
    cb && cb(c);
    r(c);
  });

  c.on('error', () => r(0));
});

function frUI() {
  $('mt').textContent = P.name + '#' + P.tag;

  const el = $('frl');
  el.innerHTML = '';

  P.friends.forEach(f => {
    const d = document.createElement('div');
    d.className = 'row';
    d.innerHTML = '<span>⚪ ' + f + '</span>';

    const g = document.createElement('button');
    g.className = 'btn g';
    g.textContent = 'Gift 10';

    g.onclick = async () => {
      if (P.coins < 10) return toast('Not enough coins');

      const c = await fcon(f, c => c.send({
        t: 'gift',
        n: 10,
        f: P.name
      }));

      if (c) {
        P.coins -= 10;
        save();
        info();
        toast('Gift sent!');
        setTimeout(() => c.close(), 500);
      } else {
        toast(f + ' is offline');
      }
    };

    const x = document.createElement('button');
    x.className = 'btn g';
    x.textContent = '✕';

    x.onclick = () => {
      P.friends = P.friends.filter(y => y != f);
      save();
      frUI();
    };

    d.append(g, x);
    el.appendChild(d);

    fcon(f).then(c => {
      if (c) {
        d.firstChild.textContent = '🟢 ' + f;
        c.close();
      }
    });
  });
}

$('fadd').onclick = () => {
  const v = $('fin').value.trim();

  if (!/^\w{3,12}#\d{4}$/.test(v))
    return toast('Format: Name#1234');

  if (!P.friends.includes(v))
    P.friends.push(v);

  save();
  $('fin').value = '';
  frUI();
};

// ACCOUNT
$('cp').onclick = async () => {
  const u = U();
  const a = u[P.name];
  const o = $('ao').value;
  const n = $('an').value;

  if (P.guest || !a) return toast('Guests have no password');

  if (!(a.s ? await kd(o, a.s) == a.h : await hs(o) == a.h))
    return toast('Old password wrong');

  if (n.length < 6) return toast('New password: 6+');

  a.s = salt();
  a.h = await kd(n, a.s);

  localStorage.setItem('jv_users', JSON.stringify(u));

  $('ao').value = $('an').value = '';
  toast('Password changed');
};

$('del').onclick = () => {
  if (!confirm('Delete this account?')) return;

  const u = U();
  delete u[P.name];

  localStorage.setItem('jv_users', JSON.stringify(u));
  localStorage.removeItem('jv_s');

  P = 0;
  show('login');
};

// ADMIN ACCOUNT LOOKUP
const SR = f => {
  const x = RL();
  f(x);
  localStorage.setItem('jv_roles', JSON.stringify(x));
  return 'ok';
};

const accountFor = token => {
  const q = String(token ?? '').trim();
  if (!q) return null;

  const u = U();
  const keys = Object.keys(u);

  const byName = keys.find(
    k => k.toLowerCase() === q.toLowerCase()
  );

  if (byName && u[byName] && u[byName].d) {
    const current =
      !!P && !P.guest &&
      P.name.toLowerCase() === byName.toLowerCase();

    return {
      key: byName,
      name: byName,
      data: current ? P : u[byName].d,
      current
    };
  }

  const byId = keys.filter(
    k => u[k] && u[k].d &&
    String(u[k].d.tag) === q
  );

  if (byId.length > 1) return { ambiguous: true };

  if (byId.length === 1) {
    const k = byId[0];

    const current =
      !!P && !P.guest &&
      P.name.toLowerCase() === k.toLowerCase();

    return {
      key: k,
      name: k,
      data: current ? P : u[k].d,
      current
    };
  }

  if (P && !P.guest &&
      (P.name.toLowerCase() === q.toLowerCase() ||
       String(P.tag) === q)) {
    return {
      key: P.name,
      name: P.name,
      data: P,
      current: true
    };
  }

  return null;
};

const writeAccount = (target, update) => {
  if (target.current) {
    update(P);
    save();
    return true;
  }

  const u = U();

  if (!u[target.key] || !u[target.key].d)
    return false;

  update(u[target.key].d);

  localStorage.setItem('jv_users', JSON.stringify(u));
  return true;
};

const accountError = t =>
  t && t.ambiguous
    ? 'That ID belongs to more than one local account; use the username.'
    : null;

const ent = n =>
  G.on && G.ents.find(e =>
    e.name.toLowerCase() === String(n).toLowerCase() ||
    (n === 'me' && e === G.me)
  );

// ADMIN COMMANDS
const CM = {
  help: () => 'Commands: ' + Object.keys(CM).join(', '),

  players: () =>
    G.on
      ? G.ents.map(e =>
          e.name + '(' + e.role + (e.out ? ',out' : '') + ')'
        ).join(', ')
      : Object.keys(U()).map(k =>
          k + '#' + (U()[k].d && U()[k].d.tag || '????')
        ).join(', '),

  role(n, r, c, c2) {
    if (!n || !r)
      return 'role <username|id> <Title> [#c1] [#c2]';

    const t = accountFor(n);
    if (!t) return 'no such local account';
    if (t.ambiguous) return accountError(t);

    const title = String(r).slice(0, 20);

    SR(x => x[t.name.toLowerCase()] = {
      r: title,
      c: c || '#fff',
      c2: c2 || ''
    });

    if (t.current) rl2();

    return 'role set: ' + t.name + ' = ' + title;
  },

  unrole(n) {
    if (!n) return 'unrole <username|id>';

    const t = accountFor(n);
    if (t && t.ambiguous) return accountError(t);

    const k = t ? t.name.toLowerCase() : String(n).toLowerCase();

    SR(x => delete x[k]);

    if (P && !P.guest && P.name.toLowerCase() === k)
      rl2();

    return 'role removed: ' + (t ? t.name : n);
  },

  coins(n, a, v) {
    if (!n || a == null)
      return 'coins <username|id> <amount> | coins <username|id> set <amount> | coins <username|id> get';

    const t = accountFor(n);

    if (!t) return 'no such local account (accounts are stored on this device)';
    if (t.ambiguous) return accountError(t);

    const before = Math.max(
      0,
      Math.floor(Number(t.data.coins) || 0)
    );

    const op = String(a).toLowerCase();

    if (op === 'get')
      return t.name + ' (#' + t.data.tag + ') has ' + before + ' coins';

    const setting = op === 'set';
    const amount = Number(setting ? v : a);

    if (!Number.isSafeInteger(amount))
      return 'amount must be a whole number';

    const after = setting ? amount : before + amount;

    if (after < 0) return 'coins cannot go below 0';
    if (after > 1000000000)
      return 'maximum balance is 1000000000';

    if (!writeAccount(t, d => {
      d.coins = after;
    })) return 'could not save account';

    if (t.current) info();

    return t.name + ': ' + before + ' -> ' + after + ' coins';
  },

  premium(n, v = '1') {
    const who = n || (P && !P.guest ? P.name : '');

    if (!who) return 'premium <username|id> [1|0]';

    const t = accountFor(who);

    if (!t) return 'no such local account';
    if (t.ambiguous) return accountError(t);

    const value = Number(v);

    if (value !== 0 && value !== 1)
      return 'premium value must be 1 or 0';

    if (!writeAccount(t, d => {
      d.prem = value;
    })) return 'could not save account';

    if (t.current) info();

    return t.name + ': premium ' + (value ? 'ON' : 'OFF');
  },

  speed(x) {
    if (!G.on) return 'not in a match';

    G.sm = Math.max(.2, Math.min(4, +x || 1));
    return 'speed x' + G.sm;
  },

  god() {
    if (!G.on) return 'not in a match';

    G.god = !G.god;
    return 'god ' + (G.god ? 'ON' : 'OFF');
  },

  tp(a, b) {
    if (!G.on) return 'not in a match';

    const m = G.me;

    if (b != null && !isNaN(+a)) {
      m.x = +a;
      m.z = +b;
    } else {
      const e = ent(a);
      if (!e) return 'no such player';

      m.x = e.x + 1;
      m.z = e.z;
    }

    collide(m);
    return 'ok';
  },

  tag(n) {
    if (!G.on) return 'not in a match';

    const e = ent(n);
    if (!e) return 'no such player';

    if (G.ffa) {
      if (e.role === 'tagger') return 'already IT';
      ev('it', e.id, '');
    } else {
      if (e.role !== 'runner') return 'not a runner';
      ev('tag', e.id, 'Admin');
    }

    return 'ok';
  },

  revive(n) {
    if (!G.on || G.ffa)
      return 'needs a classic match';

    const l = n === 'all' ? G.ents : [ent(n)];
    let c = 0;

    l.forEach(e => {
      if (e && e.out && e.dn > 0) {
        ev('rv', e.id, 'Admin');
        c++;
      }
    });

    return c + ' revived';
  },

  end() {
    if (!G.on) return 'not in a match';

    if (G.on_ && !G.host)
      return 'only the room host can end an online match';

    end(G.ffa ? ffaWin() : 'runner');
    return 'ended';
  },

  time(s) {
    if (!G.on || G.on_)
      return 'offline matches only';

    G.t = 3 + G.dur - Math.max(1, +s || 10);
    return 'ok';
  },

  kick(n) {
    if (!Net.host)
      return 'only the room host can kick';

    const r = Net.ro.find(
      x => x.name.toLowerCase() === String(n).toLowerCase()
    );

    if (!r || r.id === Net.id)
      return 'no such player';

    Net.bc({ t: 'kick', id: r.id });

    const c = Net.cs.find(x => x.peer === r.id);
    setTimeout(() => c && c.close(), 300);

    return 'kicked ' + r.name;
  },

  announce(...t) {
    const m = t.join(' ');

    if (!m) return 'announce <text>';

    window.Chat && Chat.say(m, 1);
    toast('📢 ' + m);

    return 'sent';
  }
};

function runCmd(l) {
  const a = l.trim().replace(/^\//, '').split(/\s+/);
  const c = (a.shift() || '').toLowerCase();

  if (!CM[c]) return 'Unknown command. Try help';

  try {
    return String(CM[c](...a));
  } catch (e) {
    return 'Error: ' + e.message;
  }
}

const API = {
  role: (n, r, c, c2) => CM.role(n, r, c, c2),
  unrole: CM.unrole,
  coins: CM.coins,
  cmd: runCmd
};

function admOut(t) {
  const o = $('lo');
  o.textContent += '\n' + t;
  o.scrollTop = 1e9;
}

async function admUI() {
  const u = U();
  const r = RL();

  $('aul').textContent = Object.keys(u).map(n =>
    n + '#' + (u[n].d && u[n].d.tag || '????') +
    (r[n.toLowerCase()] ? ' [' + r[n.toLowerCase()].r + ']' : '')
  ).join(', ') || '(no accounts)';

  $('lw').style.display = isJ() ? '' : 'none';

  if (isJ() && !window.fengari) {
    try {
      await ld([
        'https://cdn.jsdelivr.net/npm/fengari-web@0.1.4/dist/fengari-web.js',
        'https://unpkg.com/fengari-web@0.1.4/dist/fengari-web.js'
      ]);
    } catch (e) {
      admOut('Lua engine unavailable (console commands still work)');
    }
  }
}

$('ar').onclick = () => {
  const v = $('ac').value;

  if (!isAdm() || !v) return;

  admOut('> ' + v);
  admOut(runCmd(v));

  $('ac').value = '';

  admUI();
  rl2();
  setPrev();
};

$('ac').onkeydown = e => {
  if (e.key === 'Enter')
    $('ar').onclick();
};

$('abk').onclick = () =>
  show(sf === 'pause' ? 'pause' : 'menu');

$('lr').onclick = () => {
  if (!isJ()) return;

  const F = window.fengari;

  if (!F)
    return admOut('Lua engine not loaded');

  const {
    lua: l,
    lauxlib: a,
    lualib: b,
    interop: i,
    to_luastring: s
  } = F;

  const L = a.luaL_newstate();
  b.luaL_openlibs(L);
  i.push(L, API);
  l.lua_setglobal(L, s('jv'));

  const r = a.luaL_dostring(L, s($('lc').value));

  admOut(
    r ? 'Lua error: ' + l.lua_tojsstring(L, -1) : 'Lua done'
  );

  admUI();
  rl2();
  setPrev();
};
