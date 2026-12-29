// 崩し祭 試作(段階1)のルール本体。描画なし。同じ狙いなら必ず同じ結果になる
(function (root) {
  'use strict';
  const C = 12, R = 7, LY = [8.6, 10.2, 11.8], SEG = C + 1.6, LEN = 3 * C + 3.2, GUN = [6, 13.4], DT = 1 / 60;
  const GAP = .55, SPARK = 6, REHANG = 1, SCRAP = 14, FEVER = 12, BELL = 2.6, STUN = 1.3, IGNITE = 4, HEAL = 4, LASTR = .6, PIERCE = 3, MAXHIT = 6, BALL_V = 15, FALL_V = 11, BEAT = 1.1, HOP = [0, 1, 0, -1], ARMOR = 5, AMIN = .5;
  // G=波ごとの群れ K=駆け傘 O=大入道が先頭の群れ W=風 P=塊の順番 D=金だるまの波 gm=その祭りの仕掛け
  const STG = {
    nishinomiya: { G: [[10, 8, 10], [12, 8, 12], [10, 14, 8, 12], [14, 10, 16, 12]], K: [0, 1, 1, 2], O: [[], [], [1], [2]], W: [0, 0, 0, 0], P: [[0, 7], [2, 1], [12, 0, 5], [3, 5, 2]], D: [1, 3], gm: { mon: 1 } },
    umako: { G: [[10, 8, 10], [12, 8, 12], [10, 14, 8, 12], [14, 10, 16, 12]], K: [0, 1, 2, 2], O: [[], [], [1], [2]], W: [0, 0, 0, 0], P: [[0, 2], [1, 12], [3, 0, 2], [5, 12, 2]], D: [1, 3], gm: { uma: 1 } },
    tori: { G: [[10, 8, 10], [12, 8, 12], [10, 14, 8, 12], [14, 10, 16, 12]], K: [0, 1, 1, 2], O: [[], [], [1], [2]], W: [0, 0, 0, 0], P: [[0, 2], [2, 0], [12, 2, 5], [5, 2, 0]], D: [1, 3], gm: { kuma: 1 } },
    todaiji: { G: [[10, 8, 10], [12, 8, 12], [10, 14, 8, 12], [14, 10, 16, 12]], K: [0, 1, 1, 2], O: [[], [], [1], [2]], W: [0, 0, 0, 0], P: [[0, 7], [1, 2], [12, 0, 1], [3, 7, 0]], D: [1, 3], gm: { tai: 1 } },
    chichibu: { G: [[10, 8, 10], [12, 8, 12], [10, 14, 8, 12], [14, 10, 16, 12]], K: [0, 1, 1, 2], O: [[], [], [1], [2]], W: [0, 0, 0, 0], P: [[0, 7], [2, 0], [12, 1, 0], [0, 12, 11]], D: [1, 3], gm: { hanabi: 1 } },
    renshu: { G: [[8, 8, 8], [12, 6, 8, 10], [10, 8, 12, 10], [10, 14, 6, 12], [10, 8, 14, 10], [12, 8, 14, 10], [12, 10, 16, 8, 18]], K: [0, 1, 1, 1, 1, 1, 2], O: [[], [], [], [], [1, 3], [], [1, 3]], W: [0, 0, 0, 0, 0, 4, -4], P: [[0, 1, 2], [1, 2, 0], [3, 4, 0], [5, 6, 1], [2, 5, 0], [0, 3, 5], [5, 3, 6, 4]], D: [1, 3, 5], gm: {} },
    hadaka: { G: [[8, 10, 8], [12, 8, 12], [14, 10, 12], [12, 16, 10, 16]], K: [0, 1, 1, 2], O: [[], [], [1], [2]], W: [0, 0, 0, 0], P: [[0, 1], [2, 0], [1, 5, 2], [5, 2, 0]], D: [1, 3], gm: { shingi: 1 } },
    onbashira: { G: [[8, 8, 10], [10, 12, 10], [12, 8, 14, 8], [14, 12, 10, 16]], K: [0, 1, 2, 2], O: [[], [1], [], [1, 3]], W: [0, 0, 0, 0], P: [[25, 27], [26, 25], [27, 28], [28, 26, 25]], D: [1, 3], gm: { hashira: 1, saka: 1 } },
    gion: { G: [[10, 8, 8], [12, 10, 12], [10, 14, 8, 12], [14, 10, 16, 12]], K: [0, 1, 1, 2], O: [[], [], [2], [1]], W: [0, 0, 3, -3], P: [[0, 2], [12, 0], [1, 12, 5], [2, 5, 12]], D: [1, 3], gm: { tsuji: 1 } },
    nebuta: { G: [[10, 8, 10], [12, 8, 12], [10, 14, 8, 12], [14, 10, 16, 12]], K: [0, 1, 1, 2], O: [[], [], [1], [2]], W: [0, 0, 0, 0], P: [[7, 8], [8, 7], [9, 7], [10, 8, 9]], D: [1, 3], gm: { neri: 1 } },
    hamamatsu: { G: [[10, 8, 10], [12, 8, 12], [10, 14, 8, 12], [14, 10, 16, 12]], K: [0, 1, 1, 2], O: [[], [], [1], [2]], W: [0, 0, 3, -3], P: [[13, 14], [15, 13], [14, 16], [16, 15, 13]], D: [1, 3], gm: { tako: 1 } },
    gujo: { G: [[10, 8, 10], [12, 10, 12], [10, 14, 10, 12], [14, 12, 16, 12]], K: [0, 1, 1, 2], O: [[], [], [1], [2]], W: [0, 0, 0, 0], P: [[0, 7], [1, 2], [12, 0, 5], [3, 5, 2]], D: [1, 3], gm: { odori: 1 } },
    kishiwada: { G: [[10, 8, 10], [12, 8, 12], [10, 14, 8, 12], [14, 10, 16, 12]], K: [0, 1, 1, 2], O: [[], [1], [], [1, 3]], W: [0, 0, 0, 0], P: [[0, 2], [1, 12], [3, 0, 2], [5, 12, 2]], D: [1, 3], gm: { danji: 1 } },
    nada: { G: [[10, 8, 10], [12, 8, 12], [10, 14, 8, 12], [14, 10, 16, 12]], K: [0, 1, 1, 2], O: [[], [], [1], [2]], W: [0, 0, 0, 0], P: [[17, 18], [20, 17], [19, 18], [18, 20, 19]], D: [1, 3], gm: { kenka: 1 } },
    misoka: { boss: 1, G: [Array.from({ length: 60 }, (_, i) => [12, 8, 14, 10, 16][i % 5])], K: [1], O: [[]], W: [0], P: [[0, 5, 2, 11, 3]], D: [], gm: {} },
  };
  const EX = {"todaiji": [14], "umako": [14], "gion": [10], "kishiwada": [14], "tori": [12], "chichibu": [14], "nebuta": [14], "hamamatsu": [10], "nishinomiya": [8], "hadaka": [10], "nada": [8], "gujo": []}; for (const k in EX) if (EX[k]) STG[k].G[3] = STG[k].G[3].concat(EX[k]);
  const NP = [[21, 22], [23, 21], [22, 24], [24, 23, 22]], TP = [[29, 30], [31, 29], [30, 32], [32, 31, 29]], KP = [[17, 18], [20, 17], [19, 18], [18, 20, 19]];
  // 山の動き: 凧は6拍で上下(隣とは逆)、けんかは5拍で離れてぶつかる。踊りは4拍に1度、輪が縮む
  const KY = [0, 1, 2, 3, 2, 1], KX = [-1, 0, 1, 1, 0], TBEAT = .7, KBEAT = .95, OBEAT = [.8, .68, .9, .56], RO = 2.3, RI = .4;
  const mover = gm => gm.neri || gm.tako || gm.kenka, beatOf = S => S.gm.neri ? BEAT : S.gm.tako ? TBEAT : iv(S, 'kenka') ? KBEAT * .65 : KBEAT, dyOf = (gm, m, bi) => gm.tako ? KY[(bi + m * 3) % 6] : 0, dxOf = (gm, m, bi) => gm.kenka ? KX[bi % 5] * (m ? -1 : 1) : 0;
  // 門: 閉まっている間は列が止まって詰まり、開くと一斉に走り出す。鈴の馬: 中段を歩く味方。熊手: 先へ行った敵を引き戻す
  const GATE = [8.6, 5.6, 9.4, 6.6], MSHUT = 5.8, MCYC = 8.2, gateS = S => GATE[S.wave % 4], gateOpen = S => S.t % MCYC >= MSHUT;
  const UMAY = LY[1], UMAV = 1.3, UMAR = 3.2, UMACD = 5, umaGo = (u, dt) => { if (u.off > 0) { u.off -= dt; if (u.off <= 0) { u.x = 1.2; u.d = 1; } return; } if (u.cd > 0) u.cd -= dt; u.x += u.d * UMAV * dt; if (u.x > C - 1.2) u.d = -1; if (u.x < 1.2) u.d = 1; };
  const umaHit = (u, B) => u.off <= 0 && u.cd <= 0 && Math.abs(B.x - u.x) < .7 && Math.abs(B.y - UMAY + .4) < .5;
  const RAKE = [0, 7, 12, 18];
  // 松明: 9秒ごとに山の下を走り、火の粉が舞い上がる。いちばん下の瓦が、しばらく火薬(9)になる
  const TRUN = 3.6, TEND = 8, TCYC = 9, taiX = t => { const n = Math.floor(t / TCYC), q = t - n * TCYC; return q < TRUN ? (n & 1 ? C - q / TRUN * C : q / TRUN * C) : null; };
  function embers(b, t, dt, on) {
    const n = Math.floor(t / TCYC), q = t - n * TCYC, o = q - dt; if (q >= TEND && o < TEND) { let any = 0; for (let i = 0; i < b.length; i++) if (b[i] === 9) { b[i] = 1; any = 1; } if (any && on) on(-1, 0); return; }
    if (q >= TRUN + dt) return; for (let k = 0; k < C; k++) { const m = (k + .5) / C * TRUN; if (q < m || o >= m) continue; const c = n & 1 ? C - 1 - k : k; for (let r = R - 1; r >= 0; r--) { const v = b[r * C + c]; if (!v || v === 3) continue; if (v === 1) { b[r * C + c] = 9; if (on) on(c, r); } break; } }
  }
  const HANAT = .55, HANAN = 4, isPow = k => k === 2 || k === 9 || k >= 10 && k < 13;
  const oBeat = S => OBEAT[S.wave % 4] * (iv(S, 'odori') ? .8 : 1);
  // 踊りの輪: 時刻だけで決まる半径と向き
  function ring(S, t, G) { const u = t / oBeat(S), q = u % 4, sm = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x), g = q >= 2.7 ? sm((q - 2.7) / .4) : 1 - sm(q / .4), k = Math.floor(u); if (S.gm.odori) { const h = G && G.hold > t ? sm((t - G.h0) / .3) : 0; return [RO + (RI - RO) * h, (k + sm((u - k) / .35)) * Math.PI / 8, h]; } return [RO, 0, 0]; }
  const ringAt = (S, e, t) => { const G = S.rg[e.rg], [r, a] = ring(S, S.t + t, G); return G.p + .95 * (G.z ?? 1) * t + r * Math.cos(e.th + a); };
  const at = (S, e, t) => S && e.rg >= 0 ? ringAt(S, e, t) : e.s + speed(e) * t; // 練り歩く時の塊(左右に余白あり)
  // ---- 異変: 祭りの最後の波だけ、その祭りの仕掛けの決まりが変わる ----
  const IV = { nishinomiya: 'mon', hadaka: 'shingi', todaiji: 'tai', onbashira: 'hashira', hamamatsu: 'tako', umako: 'uma', gion: 'tsuji', nebuta: 'neri', gujo: 'odori', kishiwada: 'danji', nada: 'kenka', tori: 'kuma', chichibu: 'hanabi' };
  const iv = (S, k) => S.wave === 3 && IV[S.stage] === k, ivOf = S => S.wave === 3 && IV[S.stage] || '';
  const kid = S => S.mode === 'kodomo';
  const T = S => STG[S.stage], waves = S => T(S).G.map(g => g.reduce((a, b) => a + b)), wind = S => T(S).boss ? [0, -4, 0, 4, 0, 0][S.arm] : iv(S, 'tako') ? (Math.floor(S.t / 5) & 1 ? 4 : -4) : S.ih === 'kaze' ? (Math.floor(S.t / 7) & 1 ? -4 : 4) : T(S).W[S.wave];
  const TOWN = { renshu: [16, 14, 4], misoka: [11, 10, 0], gion: [9, 8, 1], onbashira: [10, 8, 1], tori: [9, 4, 0], nishinomiya: [12, 8, 1], chichibu: [12, 9, 2] }, tw = (st, m) => { const q = TOWN[st] || [12, 8, 2]; return m === 'kodomo' ? Math.max(24, q[0] * 2) : q[m === 'narashi' ? 0 : 1]; }, heal = st => (TOWN[st] || [0, 0, 2])[2];
  // 兜を割る条件(1枚目から): 12体 → 火の玉で12体 → 14体 → 飛び火で12体 → 18体
  const BG = { kodomo: [4, 3, 3, 6, 8], narashi: [7, 7, 8, 12, 14], honban: [7, 8, 9, 13, 15] }, needB = S => BG[S.mode][ARMOR - S.arm];
  const danB = S => kid(S) ? [0, 0, 0, 2, 2][ARMOR - S.arm] : [0, 0, 0, 2, 3][ARMOR - S.arm], cracks = (S, n) => { const i = ARMOR - S.arm, F = S.f; return i < 3 ? [F.tg, F.tm, F.tb][i] >= needB(S) : F.mx >= danB(S) && n >= needB(S); };
  const MODES = { kodomo: { name: 'こども', balls: 14, back: 6, bounce: 99 }, narashi: { name: 'ならし', balls: 8, town: 16, back: 8, bounce: 99 }, honban: { name: '本番', balls: 5, town: 14, back: 12, bounce: 1 } };
  // 塊: [左端, 右端, 首の列(2本なら二股), 首の長さ, 下端の段, 鐘つきか]
  const SETS = [
    [[0, 2, [1], 3, 6], [4, 7, [5], 2, 6], [9, 11, [10], 3, 6]],
    [[0, 3, [2], 2, 5], [5, 6, [5], 3, 6], [8, 11, [9], 2, 5]],
    [[1, 5, [3], 3, 6], [7, 10, [8], 2, 6]],
    [[0, 1, [0], 2, 4], [4, 8, [4, 8], 3, 6], [10, 11, [11], 2, 4]],
    [[0, 0, [0], 2, 6], [3, 8, [3, 8], 3, 6]],
    [[0, 2, [1], 3, 6, 1], [4, 7, [5], 2, 6], [9, 11, [10], 3, 6, 1]],
    [[0, 2, [2], 2, 5, 1], [6, 11, [6, 11], 3, 6, 1]],
    [[1, 4, [2], 3, 6], [7, 10, [9], 3, 6]],
    [[1, 3, [2], 2, 5], [5, 7, [6], 3, 6], [9, 10, [9], 2, 5]],
    [[1, 6, [1, 6], 3, 6], [8, 10, [9], 2, 6]],
    [[1, 4, [3], 3, 6, 1], [6, 10, [8], 2, 6, 1]],
    [[0, 3, [3], 3, 6], [8, 11, [8], 3, 6]],
    [[0, 2, [2], 3, 6], [5, 6, [5], 2, 4], [9, 11, [9], 3, 6]],
    [[0, 3, [1], 1, 3], [7, 11, [9], 1, 3]], // 13〜16は凧、17〜20はけんか
    [[0, 2, [2], 1, 3], [4, 7, [5], 1, 3], [9, 11, [9], 1, 3]],
    [[1, 5, [1, 5], 1, 3], [8, 11, [10], 1, 3]],
    [[0, 2, [0], 1, 2], [4, 8, [6], 1, 3], [10, 11, [11], 1, 2]],
    [[1, 4, [2], 3, 6], [7, 10, [9], 3, 6]],
    [[1, 4, [1, 4], 3, 6], [7, 10, [8], 2, 6]],
    [[1, 4, [3], 2, 5], [7, 10, [7, 10], 3, 6]],
    [[1, 4, [2], 2, 6, 1], [7, 10, [9], 2, 6, 1]],
    [[1, 9, [2, 8], 3, 5]], // 21〜24は大灯籠、25〜28は丸太
    [[0, 6, [1, 5], 4, 6], [9, 11, [10], 2, 5]],
    [[0, 2, [1], 2, 5], [4, 11, [5, 10], 3, 6]],
    [[0, 10, [1, 9], 3, 5]],
    [[1, 3, [2], 3, 5], [5, 6, [5], 2, 3], [8, 10, [9], 2, 4]],
    [[0, 1, [1], 4, 5], [4, 6, [5], 2, 4], [9, 11, [10], 3, 5]],
    [[2, 4, [3], 2, 4], [7, 9, [8], 4, 6]],
    [[0, 2, [1], 2, 4], [4, 5, [4], 4, 5], [8, 10, [9], 3, 5]],
    [[0, 2, [1], 1, 3], [4, 7, [5], 1, 3], [9, 11, [10], 1, 3]], // 29〜32は3枚の大凧
    [[0, 3, [2], 1, 3], [5, 7, [6], 1, 3], [9, 11, [9], 1, 3]],
    [[0, 2, [0], 1, 3], [4, 6, [5], 1, 3], [8, 11, [10], 1, 3]],
    [[0, 2, [2], 1, 3], [4, 7, [6], 1, 3], [9, 11, [11], 1, 3]]];
  const cur = (S, o = S.off, bi = S.bi) => o || S.gm.tako || S.gm.kenka ? SETS[S.set].map((q, m) => { const x = o + dxOf(S.gm, m, bi), y = dyOf(S.gm, m, bi); return [q[0] + x, q[1] + x, q[2].map(c => c + x), q[3] + y, q[4] + y, q[5]]; }) : SETS[S.set];
  // 凧とけんかの山を、山ごとに動かす。凧が下がると糸が伸び、上がると縮む
  function sway(b, gm, set, f, t) {
    const n = new Array(R * C).fill(0);
    SETS[set].forEach(([a, z], m) => { const x0 = f === null ? 0 : dxOf(gm, m, f), dx = dxOf(gm, m, t) - x0, dy = dyOf(gm, m, t) - (f === null ? 0 : dyOf(gm, m, f));
      for (let c = a + x0; c <= z + x0; c++) { let v = []; for (let r = 0; r < R; r++) v.push(b[r * C + c]); for (let i = 0; i < Math.abs(dy); i++) v = dy > 0 ? [v[0], ...v.slice(0, R - 1)] : [v[0] ? v[1] : 0, ...v.slice(2), 0]; for (let r = 0; r < R; r++) if (v[r]) n[r * C + c + dx] = v[r]; } });
    return n;
  }
  const mAt = (S, c, bi) => SETS[S.set].findIndex(([a, z], m) => c >= a + dxOf(S.gm, m, bi) && c <= z + dxOf(S.gm, m, bi));
  // 拍 b1 での位置を、拍 b0 での位置に直す(予告の表示用)
  function unsway(S, i, b1, b0) { const c = i % C, m = mAt(S, c, b1); if (m < 0) return i; const row = Math.max(0, ((i / C) | 0) - dyOf(S.gm, m, b1) + dyOf(S.gm, m, b0)); return row * C + c - dxOf(S.gm, m, b1) + dxOf(S.gm, m, b0); }
  // 首を切られ、隣の山に寄りかかっている山があるか
  function leaning(b, gm, set, bi) { if (!gm.kenka) return false; return SETS[set].some(([a, z], m) => { const d = dxOf(gm, m, bi), q = b.map((k, i) => i % C >= a + d && i % C <= z + d ? k : 0), v = held(q); return q.some((k, i) => k && k !== 3 && !v[i]); }); }
  // 吊られた山を1列ずらす
  function hop(b, d) { const n = new Array(R * C).fill(0); for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) if (b[r * C + c]) { if (c + d < 0 || c + d >= C) return null; n[r * C + c + d] = b[r * C + c]; } return n; }
  const pos = s => { if (s < 0) return [s, LY[0]]; const l = Math.min(2, Math.floor(s / SEG)), r = s - l * SEG; return r < C ? [l & 1 ? C - r : r, LY[l]] : [l & 1 ? 0 : C, LY[l] + r - C]; };
  // n体目が出る時刻。群れの中は詰めて、群れと群れの間はあける
  function when(S, n) { const den = S.gm.odori ? .01 : S.sk.semai || S.ih === 'hayate' ? .17 : S.sk.mawari ? .34 : .24; let a = 0; for (const g of T(S).G[S.wave]) { if (n < a + g) return a * GAP + (n - a) * den; a += g; } return 1e9; }
  // 群れの最後尾の何体かは駆け傘(速くてもろい)。後ろから群れを追い抜いて飛び出す
  function kind(S, n) { const t = T(S), k = t.K[S.wave], o = t.O[S.wave]; let a = 0, i = 0; for (const g of t.G[S.wave]) { if (n < a + g) return n >= a + g - k ? 1 : n === a && (t.boss ? S.arm < 5 && i % 3 === 1 : o.includes(i)) ? 2 : 0; a += g; i++; } return 0; }
  // ---- 祭りの妖怪: 祭りごとに1種類。癖を読むと、まとめて倒す好機になる ----
  const YK = { nishinomiya: 'suna', hadaka: 'sune', todaiji: 'datara', onbashira: 'kodama', hamamatsu: 'nami', umako: 'kappa', gion: 'wa', nebuta: 'chochin', gujo: 'satori', kishiwada: 'tanuki', nada: 'osakabe', tori: 'neko', chichibu: 'sode', misoka: 'nurari' };
  const YHP = { datara: 2, kodama: 4, kappa: 4, osakabe: 2, nurari: 3 }, YSP = { suna: .8, sune: .8, datara: 0, kodama: .8, nami: .85, kappa: .85, wa: 1.6, chochin: 1, satori: .9, tanuki: 1, osakabe: .8, neko: 1.15, sode: .8, nurari: .7 }, YR = { sune: 2.4, nami: 2.6, tanuki: 2.6, osakabe: 1.9, chochin: 1.5 };
  const ykOf = S => YK[S.stage === 'today' ? T(S).base : S.stage];
  // 群れの真ん中に1体。波が進むと2体、3体に増える
  function ykAt(S, n) { const k = ykOf(S); if (!k) return ''; const G = T(S).G[S.wave], m = [1, 1, 2, 3][Math.min(3, S.wave)]; let a = 0; for (let i = 0; i < G.length; i++) { if (n < a + G[i]) return n === a + Math.max(1, (G[i] >> 1) - 3) && (T(S).boss ? i % 4 === 2 : i >= G.length - m - 1 && i < G.length - 1 || i === 0 && G.length <= m) ? k : ''; a += G[i]; } return ''; }
  const idleY = e => live(e) && !e.tw && !e.fo && !e.pu && !(e.to >= 0) && !(e.stun > 0), around = (S, e, a, z) => S.en.filter(g => g !== e && live(g) && !g.yk && g.ty !== 2 && !g.rare && !g.tw && !g.fo && !g.pu && !(g.run > 0) && laneOf(g) === laneOf(e) && g.s - e.s > a && g.s - e.s < z);
  const yev = (S, e, t, n = 0) => { const [x, y] = pos(e.s); S.ev.push({ k: 'yk', y0: e.yk, t, x, y, n }); };
  function yokai(S, dt) {
    if (S.snd > 0) S.snd -= dt;
    for (const e of S.en) { if (!e.yk || !live(e)) continue; if (e.air > 0) e.air -= dt; if (e.yc > 0) e.yc -= dt; const k = e.yk;
      if (k === 'tanuki') { e.yt += dt; if (e.stn > 0) { e.stn -= dt; if (e.stn <= 0) { e.yt = 0; yev(S, e, 'back'); } else for (const g of around(S, e, -YR.tanuki, .3)) g.stun = Math.max(g.stun || 0, .08); } else if (idleY(e) && e.s > 1 && e.yt > 2.6) { e.stn = 2.6; yev(S, e, 'stone'); } continue; }
      if (k === 'wa') { const o = S.ob.find(o => o.g === 'tsuji' && o.st === 1 && o.l === laneOf(e) && Math.abs(e.s - sOf(o.l, o.x)) < .7); if (o) { const [x, y] = pos(e.s); S.ev.push({ k: 'boom', x, y }); const L = S.en.filter(g => g !== e && live(g) && laneOf(g) === o.l && Math.abs(g.s - e.s) < 2.4); hurt(S, e, 9); for (const g of L) hurt(S, g, 3); yev(S, e, 'crash', L.length); } continue; }
      if (k === 'osakabe') { for (const g of around(S, e, -YR.osakabe, YR.osakabe)) if (!(g.shx > S.t)) g.sh = S.t + .12; continue; }
      if (!idleY(e) || e.s < .8) { continue; } e.yt += dt;
      if (k === 'suna' && e.yt > 5) { e.yt = 0; S.snd = 2.4; yev(S, e, 'do'); }
      if (k === 'sune' && e.yt > 3.6) { e.yt = 0; const L = around(S, e, -YR.sune, YR.sune); L.forEach((g, i) => { if (g.rg >= 0) g.rg = -1; g.to = Math.max(0, e.s + ((i % 7) - 3) * .16); g.stun = 1.5; }); yev(S, e, 'do', L.length); }
      if (k === 'datara' && e.yt > 2) { e.yt = 0; e.to = e.s + (kid(S) ? 1.4 : 1.9); e.air = .5; yev(S, e, 'do'); }
      if (k === 'nami' && e.yt > 4.4) { e.yt = 0; const L = around(S, e, -.4, YR.nami); for (const g of L) g.dash = kid(S) ? .4 : .8; yev(S, e, 'do', L.length); }
    }
  }
  // 玉が祭りの妖怪を通り抜けた時
  function yball(S, e) {
    if (e.yk === 'kappa' && !e.dry) { e.dry = 1; e.hp = 1; e.stun = 3; const L = around(S, e, -1.8, 1.8); for (const g of L) g.stun = 1.8; yev(S, e, 'dry', L.length); }
    if (e.yk === 'osakabe') { e.stun = 2.6; for (const g of S.en) if (g.sh > S.t) { g.sh = 0; g.shx = S.t + 5; } yev(S, e, 'dry'); }
  }
  // 倒された時
  function ydie(S, e) {
    S.f.yk = (S.f.yk || 0) + 1; yev(S, e, 'die');
    if (e.yk === 'chochin') { const [x, y] = pos(e.s); S.ev.push({ k: 'boom', x, y }); for (const g of S.en) if (g !== e && live(g)) { const [u, v] = pos(g.s); if (Math.hypot(u - x, v - y) < YR.chochin) hurt(S, g, 2); } }
    if (e.yk === 'neko') S.f.neko = 1;
    if (e.yk === 'nurari') { for (const o of S.ob) { o.lock = 0; o.mk = 0; } S.sc = S.t; }
  }
  // 覚: 撃った瞬間に狙いを読み、落ちる山の下から1度だけ逃げる
  function read(S, a) { let A = null; for (const e of S.en) if (e.yk === 'satori' && idleY(e) && !(e.yc > 0)) { A = A || aim(S, a); const c = Math.floor(pos(e.s)[0]); if (A.drop.length < 5 || !A.cols.some(q => Math.abs(q - c) < 1.5)) continue; e.yc = 999; const L = kid(S) ? [] : around(S, e, -.7, .7); e.to = Math.max(.3, e.s - 2); for (const g of L) { if (g.rg >= 0) g.rg = -1; g.to = Math.max(.2, g.s - 2); } yev(S, e, 'do', L.length); } }
  const sandy = S => S.snd > 0 && S.en.some(e => e.yk === 'suna' && live(e));
  const speed = e => e.stn > 0 ? 0 : e.yk && !(e.run > 0) && !e.wait && !e.pu && !e.tw && !e.fo && !e.down && !(e.stun > 0) && !(e.to >= 0) ? (YSP[e.yk] || (e.s < .9 ? 1 : 0)) * (e.rage > 0 ? 1.3 : 1) * (e.z || 1) + (e.dash > 0 ? 1.6 : 0) : e.run > 0 ? 3.4 : e.wait || e.pu || e.tw || e.fo || e.down || e.stun > 0 || e.to >= 0 ? 0 : [1, 1.8, .6][e.ty] * (e.rage > 0 ? 1.5 : 1) * (e.z || 1) + (e.dash > 0 ? 1.6 : 0);
  // 道の仕掛け: 参道は真ん中が狭い、坂は中段が速い、辻は曲がり角で詰まる
  function zone(S, e) { const l = Math.min(2, Math.floor(e.s / SEG)), q = e.s - l * SEG, x = pos(e.s)[0]; let z = (S.sk.semai ? 1.15 : S.sk.mawari ? .85 : 1) * (kid(S) ? .85 : 1) * (S.ih === 'hayate' ? 1.2 : iv(S, 'tai') ? 1.12 : 1); if (S.gm.sando && x > 4 && x < 8) z *= .55; if (S.gm.saka && l === 1 && !kid(S)) z *= 1.3; return z; }
  // 技: hi=火種玉 to=よく飛ぶ火薬 ka=寄せ鐘 om=重玉 mo=戻り弾 ab=油瓦
  const need = S => S.sk.hi ? IGNITE - 1 : IGNITE, sparkNeed = S => (S.sk.to ? SPARK - 2 : SPARK) - (iv(S, 'kuma') ? 1 : 0);
  // 火の玉: 瓦に当たる前に敵を4体突き抜けると、貫通+2、壊せる数+4
  function touch(B, en, t, S) {
    const got = [], up = !B.done; if (B.on || !up && !(B.sk.mo && B.vy > 0 && !B.used)) return got; // 戻り弾は、落ちてくる時にも燃える
    const seen = up ? B.seen : B.seen2;
    for (const e of en) { if (e.dead || e.down || seen[e.id]) continue; const [x, y] = pos(at(S, e, t)); if (Math.abs(x - B.x) > .42 || Math.abs(y - .2 - B.y) > .42) continue; seen[e.id] = 1; if (up) B.nh++; else B.nh2++; got.push(e); if (e.yk === 'sode' && up && !B.sd) { B.sd = 1; B.nh++; B.vx = -B.vx; }
      if ((up ? B.nh : B.nh2) >= (B.sk.hi ? IGNITE - 1 : IGNITE)) { B.on = true; if (up) { B.pc += 2; B.hit -= 4; } else { B.used = true; B.pc = PIERCE; B.hit = MAXHIT - 3; B.vy = -Math.abs(B.vy); } break; } }
    return got;
  }
  const newBall = (a, w, sk) => ({ w, sk, seen2: {}, nh2: 0, used: false, bn: 0, x: GUN[0], y: GUN[1], vx: BALL_V * Math.cos(a), vy: -BALL_V * Math.sin(a), hit: sk.mo ? 1 : 0, pc: sk.om || sk.hi ? PIERCE - 1 : PIERCE, nh: 0, seen: {}, on: false, done: false });
  const idx = (r, c) => r * C + c;
  function hang(S, turn) { // 1=瓦 2=火薬 3=首 4=鐘 5=宝木 6=御柱 7=鉾 8=熊手 9=火の粉の瓦 10〜12=花火玉(赤・青・金)
    S.b.fill(0); S.sw = []; S.off = 0; S.bi = 0; S.bt = 0; S.turn = turn; const p = S.gm.neri ? NP[S.wave % 4] : S.gm.tako ? TP[S.wave % 4] : S.gm.kenka ? KP[S.wave % 4] : T(S).P[S.wave]; S.set = p[turn % p.length];
    SETS[S.set].forEach(([a, z, necks, len, bot, bell0], q) => {
      const bell = bell0 || S.sk.ka; for (const n of necks) for (let r = 0; r < len; r++) S.b[idx(r, n)] = 3;
      for (let r = len; r <= bot; r++) for (let c = a; c <= z; c++) S.b[idx(r, c)] = 1;
      const m = (a + z) >> 1, fr = bell ? bot - 2 : ((len + bot) >> 1) + 1;
      for (const c of necks.length > 1 ? [a + 1, z - 1] : [m]) { if (!(S.sk.ab && q === 0)) S.b[idx(fr, c)] = 2; if (bell) S.b[idx(bot, c)] = 4; } if ((S.ih === 'kayaku' || iv(S, 'kuma')) && z - a > 1) { S.b[idx(bot, a)] = 2; S.b[idx(bot, z)] = 2; }
      if (S.gm.hoko) { if (a === 0) S.b[idx(bot, 0)] = 7; if (z === C - 1) S.b[idx(bot, C - 1)] = 7; }
      if (S.gm.hashira && (iv(S, 'hashira') || T(S).gm.hashira && !kid(S) ? !(SETS[S.set].length > 2 && q === (turn + S.wave) % 3) : q === turn % SETS[S.set].length && !mover(S.gm))) for (let r = len; r <= bot; r++) for (let c = a; c <= z; c++) S.b[idx(r, c)] = 13; // 丸太
    });



    if (S.gm.tako || S.gm.kenka) S.b = sway(S.b, S.gm, S.set, null, 0); S.lean = false;
    S.ev.push({ k: 'hang' });
  }
  const GMK = ['neri', 'shingi', 'hashira', 'tsuji', 'tako', 'kenka', 'danji', 'odori', 'mon', 'uma', 'kuma', 'tai', 'hanabi'];
  // 兜1枚ごとに舞台が変わる。1:集める 2:動かす 3:飛ばす 4:2段の合わせ技 5:3段の合わせ技
  const BF = [[['tsuji'], ['uma'], ['hanabi'], ['danji', 'kuma'], ['uma', 'tsuji', 'hanabi']], [['mon'], ['uma'], ['tai'], ['uma', 'hanabi'], ['tsuji', 'danji', 'tai']], [['shingi'], ['danji'], ['kuma'], ['tsuji', 'danji'], ['uma', 'kuma', 'tsuji']]];
  const sceneGm = S => ({ ...Object.fromEntries(BF[S.vr % 3][ARMOR - S.arm].map(k => [k, 1])), ...S.lgm });
  function scene(S) { S.gm = sceneGm(S); for (const e of S.en) { free(e); if (e.rg >= 0) { e.rg = -1; e.s = Math.max(0, e.s); } e.stun = Math.max(e.stun || 0, 1.2); } S.sw = []; S.lg = []; S.gl = []; S.sh = []; S.resp = 0; S.sc = S.t; S.djs = mkDj(S); S.ob = mkOb(S); hang(S, S.turn + 1); S.ev.push({ k: 'scene', gm: BF[S.vr % 3][ARMOR - S.arm] }); }
  const mkDj = S => S.gm.danji ? [0, 1, 2].map(l => ({ l, q: 1 + (l * 2 + S.wave * 1.7) % 5, d: l & 1 ? -1 : 1, x: 0, st: 0, t: 0, n: 0 })) : [];
  // 大将の邪魔: 仕掛けを1つ狙い、3.5秒後にその段の妖怪を走らせて、仕掛けをしばらく使えなくする
  function taunt(S, dt) { const q = S.t - (S.sc || 0), P = 13; if (Math.floor((q + 6) / P) !== Math.floor((q + 6 - dt) / P)) { const L = S.ob.filter(o => !o.st && !(o.lock > 0)), o = L[Math.floor((q + 6) / P) * 5 % (L.length || 1)]; if (o) { o.mk = 3.5; S.ev.push({ k: 'warn', x: o.x, y: LY[o.l] }); } }
    for (const o of S.ob) if (o.mk > 0) { o.mk -= dt; if (o.mk <= 0) { o.lock = 4; for (const e of S.en) if (live(e) && laneOf(e) === o.l) e.dash = kid(S) ? .6 : 1.4; S.ev.push({ k: 'foe', x: o.x, y: LY[o.l] }); } } }
  function create(mode, stage = 'renshu', load = {}, wave = 0, vr = 0) { // load: 仕込み。祭りの仕掛け(neri など)も混ぜてよい
    const sk = {}, gm = { ...STG[stage].gm }; for (const k in load) if (load[k]) (GMK.includes(k) ? gm : sk)[k] = 1;
    const S = { sw: [], lg: [], fe: [], hb: [], um: null, kl: 1, lean: false, rg: [], djs: [], gl: [], sh: [], ob: [], stage, gm, off: 0, bt: 0, bi: 0, rl: [], arm: ARMOR, calls: 0, retry: 0, fpt: 0, mode, phase: 'prep', wave, town: tw(stage, mode), balls: MODES[mode].balls, back: 0, t: 0, spawned: 0, en: [], ball: null, fall: [], b: new Array(R * C).fill(0), set: 0, turn: 0, resp: 0, shot: 0, shotN: 0, kills: 0, cheer: 0, best: 0, id: 1, sp: [], sl: [], sk, f: flags(), last: 1, chain: 0, dan: [0, 0, 0, 0], lost: 0, big: 0, fv: 0, vr, lgm: Object.fromEntries(Object.keys(load).filter(k => load[k] && GMK.includes(k)).map(k => [k, 1])), ih: STG[stage].ih || '', od: STG[stage].od || null, odn: 0, ev: [] };
    if (STG[stage].boss) S.gm = sceneGm(S); hang(S, 0); return S;
  }
  const left = S => S.b.reduce((n, x) => n + (x > 0), 0) + S.sw.reduce((n, q) => n + (q.st === 1 ? 0 : q.cells.length + 4), 0);
  const ball0 = S => MODES[S.mode].balls - (!kid(S) && Object.keys(S.lgm).length ? 1 : 0);
  function start(S) { if (S.phase !== 'prep') return; S.phase = 'wave'; S.t = 0; S.spawned = 0; S.en = []; S.fall = []; S.ball = null; S.balls = ball0(S); S.back = 0; S.resp = 0; S.shotN = 0; S.shot = 0; S.sp = []; S.sl = []; S.rl = []; S.rg = []; S.lean = false; S.hb = []; S.sw = []; S.lg = []; S.fe = []; S.um = null; S.sc = 0; S.djs = mkDj(S); S.gl = []; S.sh = []; S.ob = mkOb(S); S.f = flags(); S.last = 1; S.chain = 0; S.nk = 0; S.snd = 0; }
  const quiet = S => !S.ball && !S.fall.length && !S.sp.length && !S.sl.length && !S.rl.length && !S.hb.length && !S.lg.length && !S.fe.some(f => !f.p) && !S.sw.some(q => q.st < 2) && !S.lean && !S.djs.some(D => D.st === 1) && !S.gl.length && !S.sh.length && !S.ob.some(o => o.busy > 0), calm = S => S.phase === 'wave' && !S.shotN && !S.ball && !S.fall.length, canFire = S => S.balls > 0 && (calm(S) || S.phase === 'wave' && !S.ball && swinging(S)), canLast = S => calm(S) && S.balls < 1 && S.last > 0;
  // 最後の一手: その列のいちばん下の瓦か火薬を1個だけ落とす。飛び火も玉戻りもしない
  function lastAt(S, c) { for (let r = R - 1; r >= 0; r--) if (S.b[idx(r, c)]) return S.b[idx(r, c)] === 3 || S.b[idx(r, c)] === 13 ? -1 : idx(r, c); return -1; }
  function useLast(S, c) { const i = canLast(S) ? lastAt(S, c) : -1; if (i < 0) return false; S.last = 0; S.shot = 0; S.shotN = 2; S.chain = 0; S.f = flags(); S.fall.push({ x: c + .5, y: ((i / C) | 0) + .5, k: S.b[i] >= 4 && !isPow(S.b[i]) ? S.b[i] : 2, d: 1, last: true }); S.b[i] = 0; S.ev.push({ k: 'last', x: c + .5, y: ((i / C) | 0) + .5 }); dropLoose(S); return true; }
  function fire(S, a) { if (!canFire(S)) return false; a = Math.max(AMIN, Math.min(Math.PI - AMIN, a)); S.balls--; if (!swinging(S)) { S.shot = 0; S.chain = 0; S.f = flags(); } S.shotN = 1; read(S, a); S.ball = newBall(a, wind(S), S.sk); S.ev.push({ k: 'fire' }); return true; }
  // 梁につながっているマス
  function held(b) { const v = new Array(R * C).fill(false), q = []; for (let c = 0; c < C; c++) if (b[c]) { v[c] = true; q.push(c); } while (q.length) { const p = q.pop(), r = (p / C) | 0, c = p % C; for (const [a, d] of [[r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]]) if (a >= 0 && a < R && d >= 0 && d < C && b[idx(a, d)] && !v[idx(a, d)]) { v[idx(a, d)] = true; q.push(idx(a, d)); } } return v; }
  function breakAt(b, r, c, out) { const k = b[idx(r, c)]; if (!k || k === 13) return; b[idx(r, c)] = 0; out.push([r, c, k]); if (isPow(k)) for (let a = r - 1; a <= r + 1; a++) for (let d = c - 1; d <= c + 1; d++) if (a >= 0 && a < R && d >= 0 && d < C) breakAt(b, a, d, out); }
  // 玉を1刻み進める。跳ね返ったら 'wall' か 'block' を返す
  function moveBall(B, b, h, out) {
    let t = ''; if (B.w) B.vx += B.w * h;
    const nx = B.x + B.vx * h; let r = Math.floor(B.y), c = Math.floor(nx);
    if (nx < .2 || nx > C - .2) { B.vx = -B.vx; t = 'wall'; }
    else if (r >= 0 && r < R && b[idx(r, c)]) { const n = out.length, km = b[idx(r, c)] === 8 || b[idx(r, c)] === 13; breakAt(b, r, c, out); B.hit += out.length - n; if (--B.pc > 0 && !km) B.x = nx; else { B.vx = -B.vx; B.pc = B.sk.om || B.sk.hi && !B.on ? PIERCE - 1 : PIERCE; t = 'block'; } } else B.x = nx;
    const ny = B.y + B.vy * h; r = Math.floor(ny); c = Math.floor(B.x);
    if (ny < 0) { B.vy = -B.vy; t = 'wall'; }
    else if (r >= 0 && r < R && b[idx(r, c)]) { const n = out.length, km = b[idx(r, c)] === 8 || b[idx(r, c)] === 13; breakAt(b, r, c, out); B.hit += out.length - n; if (--B.pc > 0 && !km) B.y = ny; else { B.vy = -B.vy; B.pc = B.sk.om || B.sk.hi && !B.on ? PIERCE - 1 : PIERCE; t = 'block'; } } else B.y = ny;
    return t;
  }
  function heavy(S, B, b, out, off, bi) {
    if (!B.sk.om) return; const row = Math.floor(B.y), c0 = Math.floor(B.x);
    if (row >= 0 && row < R) for (const c of [c0 - 1, c0 + 1]) if (c >= 0 && c < C && b[idx(row, c)] === 3) { breakAt(b, row, c, out); B.hit++; }
    for (const [, , necks, len] of cur(S, off, bi)) if (necks.length > 1 && out.some(q => q[2] === 3 && necks.includes(q[1]))) for (const c of necks) { let q = -1; for (let r = 0; r < len; r++) if (b[idx(r, c)] === 3) q = r; if (q >= 0) breakAt(b, q, c, out); }
  }
  function loose(b, to) { const v = held(b); for (let i = 0; i < b.length; i++) if (b[i] && !v[i]) { to.push(i); b[i] = 0; } }
  // 狙いの線: bounce 回目の次の跳ね返りまで。そこまでで壊れる箱と、支えを失う塊も返す
  function aim(S, a) {
    a = Math.max(AMIN, Math.min(Math.PI - AMIN, a));
    const B = newBall(a, wind(S), S.sk), um = S.um && { ...S.um }, out = [], pts = [[B.x, B.y]], pass = [], drop = [], cols = []; let en = S.en, suzu = false, b = S.b.slice(), seenOut = 0, hot = -1, n = MODES[S.mode].bounce, bt = S.bt, bi = S.bi, off = S.off;
    const sw = S.gm.tako || S.gm.kenka, L = S.gm.kenka ? 5 : S.gm.tako ? 6 : 4, bl = beatOf(S), fell = () => { const D = []; loose(b, D); for (const i of D) { cols.push(i % C); drop.push(sw ? unsway(S, i, bi, S.bi) : i - (off - S.off)); } }; let late = false;
    for (let i = 0; i < 900; i++) {
      if (!(i & 1) && sw && S.phase === 'wave') { bt += DT; if (bt >= bl) { bt -= bl; const o = bi; bi = (bi + 1) % L; b = sway(b, S.gm, S.set, o, bi); fell(); } }
      const m = out.length, t = moveBall(B, b, DT / 2, out); heavy(S, B, b, out, off, bi); for (let q = m; q < out.length; q++) { if (sw) { const u = unsway(S, out[q][0] * C + out[q][1], bi, S.bi); out[q] = [(u / C) | 0, u % C, out[q][2]]; } else out[q] = [out[q][0], out[q][1] - (off - S.off), out[q][2]]; }


      for (const e of touch(B, en, ((i >> 1) + 1) * DT, S)) pass.push(e.id); if (B.on && hot < 0) { pts.push([B.x, B.y]); hot = pts.length - 1; } if (out.length) B.done = true;
      if (i & 1 && out.length > seenOut) { seenOut = out.length; fell(); } if (t) { pts.push([B.x, B.y]); if (n-- <= 0) break; } if (i & 1 && (B.y > 14 || B.hit >= MAXHIT)) break;
    }
    pts.push([B.x, B.y]); fell(); if (S.gm.kenka && S.phase === 'wave') for (let q = 0; q < 3 && leaning(b, S.gm, S.set, bi); q++) { late = true; const o = bi; bi = (bi + 1) % L; b = sway(b, S.gm, S.set, o, bi); fell(); } return { pts, out, drop, cols, pass, hot, late, suzu };
  }
  function dropLoose(S) {
    const v = held(S.b); let L = []; for (let i = 0; i < S.b.length; i++) if (S.b[i] && !v[i]) L.push(i);
    L = logDrop(S, L); if (!L.length) return; const d = L.length >= 20 ? 3 : L.length >= 8 ? 2 : 1;
    for (const i of L) { S.fall.push({ x: i % C + .5, y: ((i / C) | 0) + .5, k: S.b[i] === 9 ? 2 : S.b[i], d, big: L.length >= 8 }); S.b[i] = 0; }
    S.ev.push({ k: 'drop', n: L.length, x: L.reduce((s, i) => s + i % C + .5, 0) / L.length, y: L.reduce((s, i) => s + ((i / C) | 0) + .5, 0) / L.length });
  }
  function hurt(S, e, d) { if (e.dead || e.down) return; if (d < 4 && (e.air > 0 || e.stn > 0 || e.yk === 'nurari' && laneOf(e) < 1)) { yev(S, e, 'guard'); return; } if (e.sh > S.t && d < 4) { e.sh = 0; e.shx = S.t + 5; const [x, y] = pos(e.s); S.ev.push({ k: 'yk', y0: 'osakabe', t: 'guard', x, y, n: 0 }); return; } e.hp -= d; if (e.rare) { e.down = 1; S.kills++; S.shot++; const [x, y] = pos(e.s); S.ev.push({ k: 'kill', x, y, n: S.shot }, { k: 'down', x, y }); return; } if (e.hp <= 0) { e.dead = true; if (e.ty === 2) S.f.oya = 1; S.kills++; S.shot++; const [x, y] = pos(e.s); S.ev.push({ k: 'kill', x, y, n: S.shot }); if (e.yk) ydie(S, e); } else { e.rage = 3; e.hit = .2; } }
  // 飛び火: 1回で6体以上を巻き込んだ爆発だけが、近くの塊の首へ飛ぶ
  function spark(S, x, y, n) {
    if (n < sparkNeed(S)) return; let bi = -1, bd = 99;
    for (const [a, z, necks] of cur(S)) { const d = x < a ? a - x : x > z + 1 ? x - z - 1 : 0; if (d >= 3.6) continue;
      for (const col of necks) { let i = -1; for (let r = 0; r < 4; r++) if (S.b[idx(r, col)] === 3) i = idx(r, col); if (i < 0 || S.sp.some(q => q.i === i)) continue;
        const b = S.b.slice(), h0 = held(b).filter(Boolean).length; b[i] = 0; const drops = h0 - 1 - held(b).filter(Boolean).length >= 3; if (!drops && !necks.some(c => c !== col && b[c])) continue; const v = d + (drops ? 0 : 2); if (v < bd) { bd = v; bi = i; } } }
    if (bi >= 0) { S.sp.push({ x, y, i: bi, tx: bi % C + .5, ty: ((bi / C) | 0) + .5, t: 0 }); S.ev.push({ k: 'spark', x, y }); }
  }
  // 鐘: 同じ段の近くの敵を真下へ引き寄せ、しばらく足を止める。大入道は動じない
  function toll(S, x, h) {
    const l = Math.min(2, Math.floor(h.s / SEG)), mid = l * SEG + (l & 1 ? C - x : x);
    for (const e of S.en) { if (e.dead || e.down || e.ty === 2 || Math.min(2, Math.floor(e.s / SEG)) !== l || e.s - l * SEG > C) continue; const g = mid - e.s; if (Math.abs(g) > (S.sk.ka ? 4 : BELL)) continue; e.to = Math.max(0, e.s + Math.sign(g) * Math.max(0, Math.min(S.sk.ka ? 2.8 : 1.6, Math.abs(g) - .1 * (e.id % 5)))); e.stun = S.sk.ka ? 2 : STUN; if (S.sk.ka) e.rage = 5; }
    S.f.bell = 1; S.ev.push({ k: 'bell', x, y: pos(h.s)[1] });
  }
  // 宝木: 同じ段の敵が殺到し、2秒もみ合ってから一斉に走り出す
  function rush(S, x, h) {
    const l = Math.min(2, Math.floor(h.s / SEG)), mid = l * SEG + (l & 1 ? C - x : x);
    for (const e of S.en) if (!e.dead && !e.down && e.ty !== 2 && Math.min(2, Math.floor(e.s / SEG)) === l && Math.abs(e.s - mid) < 5) { e.to = Math.max(0, mid + ((e.id % 7) - 3) * .16); e.stun = 2; e.dash = 4; }
    S.ev.push({ k: 'rush', x, y: LY[l] });
  }
  // 熊手: 落ちた所より先へ進んだ敵を、道をさかのぼって引き戻す。大きいほど遠くまで届き、使うと小さく戻る
  function rake(S, x, h) {
    const l = Math.min(2, Math.floor(h.s / SEG)), M = cur(S).find(q => x >= q[0] && x <= q[1] + 1), cx = M ? (M[0] + M[1] + 1) / 2 : x, mid = l * SEG + (l & 1 ? C - cx : cx), w = .2; let n = 0;
    for (const e of S.en) if (!e.dead && !e.down && e.ty !== 2 && e.s >= mid - 2 && e.s <= mid + RAKE[S.kl]) { e.to = Math.max(0, mid + ((e.id % 9) - 4) * w); e.stun = 3; n++; }
    S.ev.push({ k: 'rake', x, y: LY[l], n, lv: S.kl }); S.kl = 1;
  }
  // 鈴: 馬の近くの敵を、3段とも止める
  function suzu(S) { const u = S.um; u.cd = UMACD; let n = 0; for (const e of S.en) if (!e.dead && !e.down && e.ty !== 2 && Math.abs(pos(e.s)[0] - u.x) < UMAR) { e.stun = 2.4; n++; } S.ev.push({ k: 'suzu', x: u.x, y: UMAY, n }); }
  // 油瓦: 敵の多い側へ床を滑り、あと2体まで巻き込む
  function oil(S, f, hs) { const l = Math.min(2, Math.floor(hs / SEG)); let d = 0; for (const e of S.en) if (!e.dead && Math.abs(pos(e.s)[1] - LY[l]) < .1) { const g = pos(e.s)[0] - f.x; if (Math.abs(g) < 2.5) d += Math.sign(g); } S.sl.push({ x: f.x, l, dir: d < 0 ? -1 : 1, left: 2.5, n: 2, d: f.d, seen: {} }); }
  // 発見の記録: 1発のうちに二股の首を2本とも切ったか
  function cut(S, c) { for (const [, , necks] of cur(S)) if (necks.length > 1 && necks.includes(c)) { S.f.cut[c] = 1; if (necks.every(q => S.f.cut[q])) S.f.two = 1; } }
  // ---- 振る: 首を1本だけ切られた大灯籠は、残った首を軸に振り子になる。首が切れると、勢いのまま飛ぶ ----
  const SG = 30, SWT = 5.5, SWN = 9;
  const cellAt = (q, c) => { const s = Math.sin(q.th), k = Math.cos(q.th); return q.st === 1 ? [q.x + (c[0] - q.cx) * k - (c[1] - q.cy) * s, q.y + (c[0] - q.cx) * s + (c[1] - q.cy) * k] : [q.px + c[0] * k - c[1] * s, c[0] * s + c[1] * k]; };
  function swingStart(S) {
    if (!S.gm.neri) return; for (const [a, z, necks, len] of SETS[S.set]) { if (necks.length < 2) continue; const ok = necks.map(c => { for (let r = 0; r < len; r++) if (S.b[idx(r, c)] !== 3) return false; return true; }); if (ok[0] === ok[1]) continue;
      const p = necks[ok[0] ? 0 : 1], cells = []; for (let r = len; r < R; r++) for (let c = a; c <= z; c++) if (S.b[idx(r, c)]) cells.push([c - p, r + .5]); if (cells.length < 6) continue;
      for (let r = 0; r < R; r++) for (let c = a; c <= z; c++) S.b[idx(r, c)] = 0; const n = cells.length, cx = cells.reduce((q, c) => q + c[0], 0) / n, cy = cells.reduce((q, c) => q + c[1], 0) / n;
      S.sw.push({ px: p + .5, len, cells, cx, cy, k2: cells.reduce((q, c) => q + c[0] ** 2 + c[1] ** 2, 0) / n, th: 0, om: 0, t: 0, st: 0, x: 0, y: 0, vx: 0, vy: 0, seen: {}, n: 0, dir: cx > 0 ? 1 : -1 }); S.f.sw = 1; S.ev.push({ k: 'swing', x: p + .5, y: len, d: cx > 0 ? -1 : 1 }); }
  }
  function release(S, q) { const s = Math.sin(q.th), k = Math.cos(q.th), x = q.cx * k - q.cy * s, y = q.cx * s + q.cy * k; q.st = 1; q.x = q.px + x; q.y = y; q.vx = -q.om * y; q.vy = q.om * x; q.seen = {}; q.n = 0; S.f.fly = Math.max(S.f.fly || 0, Math.abs(q.vx)); S.ev.push({ k: 'fly', x: q.x, y: q.y, v: Math.abs(q.vx) }); }
  // 玉が、振れている首に触れたら切る。灯籠に触れたら跳ね返る
  function ballSwing(S, B) {
    for (const q of S.sw) { if (q.st === 1) continue; const s = Math.sin(q.th), k = Math.cos(q.th), dx = B.x - q.px, dy = B.y, u = -dx * s + dy * k, v = dx * k + dy * s;
      if (u > 0 && u < q.len && Math.abs(v) < .42) { release(S, q); return 'neck'; }
      for (const c of q.cells) if (Math.abs(v - c[0]) < .6 && Math.abs(u - c[1]) < .6) { const sp = Math.abs(v - c[0]) > Math.abs(u - c[1]); if (sp) { if ((v - c[0]) * (B.vx * k + B.vy * s) < 0) { const w = B.vx * k + B.vy * s; B.vx -= 2 * w * k; B.vy -= 2 * w * s; return 'block'; } } else { const w = -B.vx * s + B.vy * k; if ((u - c[1]) * w < 0) { B.vx += 2 * w * s; B.vy -= 2 * w * k; return 'block'; } } } }
    return '';
  }
  const swinging = S => S.sw.some(q => q.st === 0);
  function swings(S, dt) {
    S.sw = S.sw.filter(q => { q.t += dt; const fr = q.st === 1; if (fr) { q.vy += SG * dt; q.x += q.vx * dt; q.y += q.vy * dt; if (q.x < 1 && q.vx < 0 || q.x > C - 1 && q.vx > 0) q.vx *= -.4; q.th += q.om * dt; if (iv(S, 'neri') && !q.bm) { const l = LY.findIndex(y => q.y > y - .9 && q.y < y + .4); if (l >= 0) { q.bm = 1; let n = 0; const X = Math.max(1, Math.min(C - 1, q.x)); for (const e of S.en) if (live(e)) { const [ex, ey] = pos(e.s); if (Math.abs(ex - X) < 3 && Math.abs(ey - LY[l]) < 1.9) { n++; hurt(S, e, 3); } } S.ev.push({ k: 'ivb', x: X, y: LY[l], n }); } } if (q.y > 17) return false; }
      else if (q.st === 0) { const x = q.cx * Math.cos(q.th) - q.cy * Math.sin(q.th), o = q.om; q.om += SG * x / q.k2 * dt; q.om *= Math.exp(-(q.t > SWT ? 4 : .22) * dt); q.th += q.om * dt; if (o * q.om < 0) { q.seen = {}; q.n = 0; } if (q.t > SWT + 1.2) { q.st = 2; q.om = 0; } }
      else return true;
      const lim = fr ? q.cells.length : SWN; for (const c of q.cells) { const [x, y] = cellAt(q, c), i = Math.floor(y) * C + Math.floor(x); if (x > 0 && x < C && y > 0 && y < R && S.b[i] && S.b[i] !== 13) { const k = S.b[i]; S.b[i] = 0; S.fall.push({ x: Math.floor(x) + .5, y: Math.floor(y) + .5, k: k >= 4 && !isPow(k) ? k : isPow(k) ? 2 : 1, d: 1 }); S.ev.push({ k: 'break', x, y, b: k }); }
        if (y < LY[0] - 1.2) continue; const sp = fr ? 9 : Math.abs(q.om) * Math.hypot(c[0], c[1]); if (sp < 3) continue; for (const e of S.en) { if (e.dead || e.down || q.seen[e.id] || q.n >= lim) continue; const [ex, ey] = pos(e.s); if (Math.abs(ex - x) < .62 && Math.abs(ey - .3 - y) < .62) { q.seen[e.id] = 1; q.n++; S.f.tm = Math.max(S.f.tm, q.n); S.f.mx = Math.max(S.f.mx, 1); hurt(S, e, fr ? 3 : 2); } } }
      if (fr) LY.forEach((y, l) => { if (Math.abs(q.y - y + .4) < 1.5) meet(S, 'neri', 1, q.n, l, q.x, 1.5); });
      return true; });
  }
  // ---- 転がる: 丸太は道に落ちて転がり、敵を巻き込んで太る。太ると床を突き破り、下の段で逆向きに転がる ----
  const LNEED = [5, 11, 99];
  function logDrop(S, L) { const m = L.filter(i => S.b[i] === 13); if (!m.length) return L; const cs = [...new Set(m.map(i => i % C))].sort((a, b) => a - b), g = []; for (const c of cs) { if (g.length && c - g[g.length - 1][1] === 1) g[g.length - 1][1] = c; else g.push([c, c]); }
    for (const [a, z] of g) { const q = m.filter(i => i % C >= a && i % C <= z), y = q.reduce((n, i) => n + ((i / C) | 0) + .5, 0) / q.length, w = (z - a + 1) / 2; for (const i of q) S.b[i] = 0; S.lg.push({ x: (a + z + 1) / 2, y, r: w * .8, r0: w * .8, l: 0, air: 1, n: 0, left: 0, seen: {}, a: 0 }); S.f.lg = 1; S.ev.push({ k: 'logfall', x: (a + z + 1) / 2, y }); }
    return L.filter(i => S.b[i]); }
  function logs(S, dt) {
    S.lg = S.lg.filter(q => { const grab = w => { for (const e of S.en) { if (e.dead || e.down || q.seen[e.id]) continue; const [x, y] = pos(e.s); if (Math.abs(y - LY[q.l]) < .3 && Math.abs(x - q.x) < w) { q.seen[e.id] = 1; q.n++; q.left += .55; q.r = Math.min(1.75, q.r0 + q.n * .05); S.f.tm = Math.max(S.f.tm, q.n); S.f.mx = Math.max(S.f.mx, 1); if (e.yk === 'kodama') { q.n += 4; q.left += 2.5; q.r = Math.min(1.75, q.r0 + q.n * .05); yev(S, e, 'grow'); e.hp = 1; } hurt(S, e, 3); } } };
      if (q.air) { q.y += FALL_V * dt; if (q.y < LY[q.l] - q.r) return true; q.y = LY[q.l] - q.r; q.air = 0; q.dir = q.l & 1 ? -1 : 1; q.left = Math.max(q.left, q.r0 > 1 ? 4.5 : 3); S.ev.push({ k: 'thud', x: q.x, y: LY[q.l], r: q.r }); grab(q.r + .25); }
      else { const v = (6 + q.n * .22) * dt; q.x += q.dir * v; q.left -= v; q.a += q.dir * v / q.r; q.y = LY[q.l] - q.r; grab(q.r + .1); meet(S, q.oi ? 'tsuji' : 'hashira', lvOf(S, q), q.n + (q.cn || 0), q.l, q.x, q.r * .4 + .25); }
      if (q.n >= LNEED[q.l] - (kid(S) ? 2 : 0)) { S.ev.push({ k: 'crash', x: q.x, y: LY[q.l], l: q.l }); q.l++; q.air = 1; S.f.br = q.l; return true; }
      if (q.left <= 0 || q.x < .3 || q.x > C - .3) { S.ev.push({ k: 'logend', x: q.x, y: q.y, n: q.n }); return false; } return true; });
  }
  // ---- 押す: だんじりに山ごと乗せると、敵をまとめて前へ押し、角から下の段へ突き落とす ----
  const OLANE = [0, 0, 1, 0], OCAP = 14, OV = 10;
  function danjiri(S, dt) {
    S.fe = S.fe.filter(f => { const oy = f.y; f.vy += 26 * dt; f.x += f.vx * dt; f.y += f.vy * dt; if (f.x < .3 || f.x > C - .3) f.vx *= -.6; if (f.hit) return f.y < 13.5; LY.forEach((y, l) => { if (f.hit || l <= f.l || y < oy || y > f.y) return; for (const e of S.en) { if (e.dead || e.down) continue; const p = pos(e.s); if (Math.abs(p[1] - y) < .3 && Math.abs(p[0] - f.x) < .6) { f.hit = 1; S.ev.push({ k: 'bump', x: f.x, y }); hurt(S, e, 2); break; } } }); return f.y < 13.5; });
    for (const D of S.djs) cartGo(S, D, dt);
  }
  function cartGo(S, D, dt) {
    const dir = D.l & 1 ? -1 : 1, X = d => D.l & 1 ? C - d : d;
    if (D.st === 2) { D.t -= dt; if (D.t <= 0) { D.st = 0; D.q = 1; D.d = 1; } return; }
    if (!D.st) { D.q += D.d * 1.2 * dt; if (D.q > 6.5) D.d = -1; if (D.q < 1) D.d = 1; D.x = X(D.q); return; }
    D.q += OV * dt; D.x = X(D.q); const base = D.l * SEG; let n = 0;
    for (const e of S.en) { if (e.dead || e.down) continue; const q = e.s - base; if (e.pu === D.l + 1) { e.s = base + Math.min(C, D.q + .8 + (n++ % 7) * .16); continue; } if (D.n < OCAP && !e.tw && !e.fo && q >= D.q - .3 && q < D.q + .9 && q <= C) { e.pu = D.l + 1; e.rg = -1; e.to = -1; D.n++; n++; S.f.tm = Math.max(S.f.tm, D.n); S.ev.push({ k: 'push', x: D.x, y: LY[D.l], n: D.n }); } }
    meet(S, 'danji', D.lv || 1, D.n, D.l, D.x, .45);
    if (D.q >= C - .6) { let i = 0; const x0 = X(C - .5); for (const e of S.en) if (e.pu === D.l + 1) { e.pu = 0; e.s = base + C; hurt(S, e, 4); if (!e.dead) e.s = D.l > 1 ? base + C - 2 : base + SEG + .2; S.fe.push({ x: x0, y: LY[D.l] - .6, vx: -dir * (1.2 + (i * 5 % 14) * .85), vy: (D.l > 1 ? -11 : -5) - (i % 3), l: D.l, hit: 0, r: i++ }); } S.ev.push({ k: 'spill', x: x0, y: LY[D.l], n: D.n }); D.st = 2; D.t = 4; D.n = 0; const E = iv(S, 'danji') && S.djs.find(q => q.l === D.l + 1); if (E && E.st !== 1) { E.st = 1; E.q = .4; E.n = 0; E.lv = D.lv || 1; S.ev.push({ k: 'dash', x: X(C - E.q), y: LY[E.l] }); } }
  }
  // ==== 合わせ技: 動いた物が6体以上を巻き込んで別の仕掛けに当たると、それも動く。最大3段。同じ仕掛けは1発に1回 ====
  const linkN = S => kid(S) ? 4 : 6, obOf = (S, i) => S.ob.find(o => o.i === i), lvOf = (S, q) => q.oi ? (obOf(S, q.oi) || { lv: 1 }).lv || 1 : q.lv || 1;
  const tell = (S, lv, g, from, x, y) => { S.f.mx = Math.max(S.f.mx, lv); if (lv > 1) S.ev.push({ k: 'link', lv, g, from, x, y }); };
  // 玉や山が仕掛けを動かした時。大将が狙っている仕掛けを先に動かすと、2段目から始まる
  function begin(S, o, tile) { if (S.f.u[o.i]) return; S.f.u[o.i] = 1; const m = tile && S.f.mlv || 0; o.lv = Math.min(3, m + 1); if (o.mk > 0) { o.mk = 0; o.lv = Math.max(2, o.lv); S.ev.push({ k: 'steal', x: o.x, y: LY[o.l] }); } tell(S, o.lv, o.g, m ? 'yama' : '', o.x, LY[o.l]); }
  function link(S, g, lv, n, o) {
    if (lv > 2 || n < linkN(S) - (lv > 1 ? 2 : 0) || !S.shotN || S.f.u[o.i] || o.lock > 0) return false; const y = LY[o.l]; let L = [];
    const go = () => { S.f.u[o.i] = 1; o.lv = lv + 1; o.mk = 0; tell(S, o.lv, o.g, g, o.x, y); return true; };
    if (o.g === 'danji') { if (o.D.st) return false; go(); o.D.st = 1; o.D.n = 0; o.D.lv = lv + 1; S.f.os = 1; S.ev.push({ k: 'dash', x: o.D.x, y }); return true; }
    if (o.g === 'mon') { L = near(S, o, 4).slice(0, 14); if (o.st || L.length < 3) return false; go(); o.st = 1; o.t = 1.7; }
    else if (o.g === 'shingi') { if (o.st === 1) { go(); topple(S, o, o.x < C / 2 ? 1 : -1); return true; } L = near(S, o, 5).slice(0, 14); if (o.st || L.length < 3) return false; go(); o.st = 2; o.t = 3; }
    else if (o.g === 'tai') { if (o.st) return false; go(); o.st = 1; o.t = 4.5; o.n = 0; o.busy = .9; o.w = g === 'danji' ? 2.6 : 1; o.cap = g === 'danji' ? 26 : 16; act(S, o, 0, 'hole'); return true; }
    else if (o.g === 'tako') { if (o.st || !hasM(S, o.l)) return false; go(); kite(S, o); return true; }
    else if (o.g === 'uma') { if (o.st === 2) return false; go(); o.st = 2; o.d = -wd(o.l); o.n = 0; act(S, o, 0, 'run'); return true; }
    else if (o.g === 'tsuji') { if (o.st > 1) return false; go(); slide(S, o); if (g === 'hashira') { const q = S.lg[S.lg.length - 1]; q.r = q.r0 = 1.25; q.left = 6; } return true; }
    else if (o.g === 'odori') { const h = S.en.find(e => live(e) && e.rg >= 0 && laneOf(e) === o.l && Math.abs(S.rg[e.rg].p - sOf(o.l, o.x)) < 1.5); if (!h) return false; go(); S.rg[h.rg].hold = S.t + 1; obChain(S, h); return true; }
    else if (o.g === 'kenka') { if (o.st) return false; L = near(S, o, 5).slice(0, 14); go(); o.st = 1; o.t = 4.5; shatter(S, Array.from({ length: 10 }, (_, i) => [o.x + (i % 3 - 1) * .3, y - 1 - i * .05]), 1, o.lv); }
    else if (o.g === 'kuma') { if (o.st) return false; go(); fling(S, o); if (g === 'uma') { o.n = Math.max(o.n, 5); o.two = 1; } return true; }
    else if (o.g === 'hanabi') { if (o.st) return false; go(); o.st = 1; o.t = .15; o.busy = .8; act(S, o, 0, 'go'); return true; }
    if (L.length) { act(S, o, L.length, 'fall'); if (o.g !== 'kenka') S.f.tg = Math.max(S.f.tg, L.length); L.forEach((e, i) => toss(S, e, (i & 1 ? 1 : -1) * (2 + (i * 5 % 9) * .7), -5 - i % 6)); } return true;
  }
  function meet(S, g, lv, n, l, x, w) { if (lv > 2 || n < linkN(S) - (lv > 1 ? 2 : 0)) return; for (const o of S.ob) if (o.l === l && Math.abs(o.x - x) < w) link(S, g, lv, n, o); for (const D of S.djs) if (D.l === l && !D.st && Math.abs(D.x - x) < w + .3) link(S, g, lv, n, { g: 'danji', i: 'd' + l, l, x: D.x, D }); }
  function kite(S, o) { const k = knot(S, o), c = takeM(S, o.l), n = c.length; S.gl.push({ l: o.l, oi: o.i, x: k.x1, y: k.y1 - 1.5, w: 1.1, d: k.x1 < C / 2 ? 1 : -1, n: 0, c: n, st: 0 }); act(S, o, n, 'go'); }
  function fling(S, o) { const L = near(S, o, 3.7).slice(0, 14); o.st = 1; o.t = 4; o.busy = .5; o.n = L.length; o.two = 0; S.f.tb = Math.max(S.f.tb, L.length); act(S, o, L.length, 'fall'); L.forEach((e, i) => toss(S, e, ((i * 5 % 7) - 3) * .7, -15 - i % 5)); }
  // ==== 各段の仕掛け: 3段に1つずつ。1発の玉で動かせるのは1つだけ。玉で仕込み、山か2発目でとどめを刺す ====
  const OBK = ['mon', 'shingi', 'tai', 'tako', 'uma', 'tsuji', 'odori', 'kenka', 'kuma', 'hanabi'];
  const OBX = { mon: [7.8, 4.4, 7.6], shingi: [5.6, 4.2, 8], tai: [5, 7.6, 5.4], tako: [3, 9.4, 5.6], uma: [8, 4, 7], tsuji: [8.2, 3.6, 7.8], odori: [6.4, 5.6, 6.4], kenka: [6, 5, 7], kuma: [5.4, 7.4, 4.6], hanabi: [3.4, 8.6, 6] }, OBS = [0, -1.3, 1.1, -.6];
  function mkOb(S) { const L = []; for (const g of OBK) if (S.gm[g]) for (let l = 0; l < 3; l++) L.push({ g, l, i: L.length + 1, x: Math.max(1.6, Math.min(C - 1.6, (S.ih === 'kagami' ? C - OBX[g][l] : OBX[g][l]) + OBS[S.wave % 4] * (l & 1 ? -1 : 1))), st: 0, t: 0, n: 0, d: l & 1 ? 1 : -1, busy: 0, w: 0, lv: 1, mk: 0, lock: 0, cap: 16 });
    for (let l = 0; l < 3; l++) { const q = L.filter(o => o.l === l).sort((a, b) => a.x - b.x); if (q.length < 2) continue; const gap = Math.min(2.4, 9 / (q.length - 1)); for (let i = 1; i < q.length; i++) q[i].x = Math.max(q[i].x, q[i - 1].x + gap); let m = C - 1.5; for (let i = q.length - 1; i >= 0; i--) { q[i].x = Math.min(q[i].x, m); m = q[i].x - gap; } }
    return L; }
  const laneOf = e => Math.min(2, Math.floor(Math.max(0, e.s) / SEG)), sOf = (l, x) => l * SEG + (l & 1 ? C - x : x), wd = l => l & 1 ? -1 : 1, live = e => !e.dead && !e.down;
  const near = (S, o, w) => S.en.filter(e => live(e) && e.ty !== 2 && !e.pu && laneOf(e) === o.l && e.s - o.l * SEG < C + .2 && Math.abs(e.s - sOf(o.l, o.x)) < w);
  const free = e => { e.tw = 0; e.fo = 0; e.wait = 0; e.run = 0; e.to = -1; };
  // 妖怪を投げ飛ばす。飛んだ妖怪は、下の段の妖怪にもぶつかる
  function toss(S, e, vx, vy, p) { const [x, y] = pos(e.s), l = laneOf(e); free(e); e.rg = -1; hurt(S, e, 4); if (e.dead) S.fe.push({ x: Math.max(.4, Math.min(C - .4, x)), y: y - .4, vx, vy, l: vy < -3 ? l - 1 : l, hit: 0, r: S.fe.length, p: p ? 1 : 0 }); else e.stun = 1; }
  const act = (S, o, n, t) => S.ev.push({ k: 'act', g: o.g, l: o.l, x: o.x, y: LY[o.l], n, t });
  // 破片: 1つで1体に当たる
  function shatter(S, cells, up, lv = 1) { S.f.slv = lv; S.f.sk = 0; cells.forEach((c, i) => S.sh.push({ x: c[0], y: c[1], vx: ((i * 7 % 13) - 6) * (up ? .95 : .75), vy: up ? -7 - i * 5 % 6 : -3 - i % 4, a: i, h: iv(S, 'kenka') ? 5 : 3 })); }
  function takeM(S, m) { const q = cur(S)[m]; if (!q) return []; const L = []; for (let r = 0; r < R; r++) for (let c = Math.max(0, q[0]); c <= Math.min(C - 1, q[1]); c++) { const k = S.b[idx(r, c)]; if (k) { if (k !== 3) L.push([c + .5, r + .5]); S.b[idx(r, c)] = 0; } } return L; }
  function breakLean(S, bi) { cur(S, S.off, bi).forEach(([a, z], m) => { const q = S.b.map((k, i) => i % C >= a && i % C <= z ? k : 0), v = held(q), L = q.map((k, i) => k && !v[i] ? i : -1).filter(i => i >= 0); if (L.filter(i => S.b[i] !== 3).length < 5) return; const cells = []; for (const i of L) { if (S.b[i] !== 3) cells.push([i % C + .5, ((i / C) | 0) + .5]); S.b[i] = 0; } shatter(S, cells, 0); S.f.han = (S.f.han || 0) + 1; S.ev.push({ k: 'smash', x: (a + z + 1) / 2, y: 4, n: cells.length }); }); }
  function topple(S, o, d) { begin(S, o, 1); const L = S.en.filter(e => e.tw === o.i && live(e)); L.forEach((e, i) => toss(S, e, d * (1.5 + i * .75), -2.5 - i * .55)); act(S, o, L.length, 'fall'); S.f.tg = Math.max(S.f.tg, L.length); if (L.length >= 8) { S.f.mlv = o.lv; spark(S, o.x, LY[o.l] - 2, 9); } o.st = 2; o.t = 3; if (iv(S, 'shingi')) for (let q = 1; q < 3; q++) { const p = S.ob.find(p => p.g === 'shingi' && p.l === (o.l + q) % 3), M = p.st === 1 ? [] : near(S, p, 6).slice(0, 14); if (M.length < 4) continue; M.forEach(e => { free(e); e.rg = -1; e.to = sOf(p.l, p.x); e.tw = p.i; }); p.st = 1; p.t = 6; p.n = M.length; act(S, p, M.length, 'go'); break; } }
  function slide(S, o) { begin(S, o, 1); const L = S.en.filter(e => live(e) && e.wait === o.i); L.forEach((e, i) => toss(S, e, wd(o.l) * (1.5 + (i * 5 % 11) * .7), -3 - i % 3)); act(S, o, L.length, 'fall'); S.f.tg = Math.max(S.f.tg, L.length); o.st = 2; o.t = 4; S.lg.push({ oi: o.i, cn: Math.min(6, L.length >> 1), x: o.x, y: LY[o.l] - .8, r: .75, r0: .75, l: Math.min(2, o.l + 1), air: 1, n: 0, left: 2, seen: {}, a: 0, hk: 1 }); }
  // 山が当たった妖怪が、列や塔の一部だった時は、まとめて吹き飛ぶ
  function obChain(S, h) {
    if (h.run > 0) { const l = laneOf(h), L = S.en.filter(e => live(e) && e.run > 0 && laneOf(e) === l && Math.abs(e.s - h.s) < 7); if (L.length > 2) { S.f.tg = Math.max(S.f.tg, L.length); S.f.mx = Math.max(S.f.mx, 1); S.ev.push({ k: 'act', g: 'mon', l, x: pos(h.s)[0], y: LY[l], n: L.length, t: 'fall' }); L.forEach((e, i) => toss(S, e, -wd(l) * (3 + (i * 5 % 9)), -4 - i % 5)); } return; }
    const o = S.ob.find(o => h.tw && h.tw === o.i || h.fo && h.fo === o.i || h.wait && o.g === 'tsuji' && h.wait === o.i); if (o) { if (o.g === 'shingi') topple(S, o, o.x < C / 2 ? 1 : -1); else if (o.g === 'tsuji') { if (o.n >= 4) slide(S, o); } else { const L = S.en.filter(e => live(e) && e.fo === o.i); act(S, o, L.length, 'fall'); L.forEach((e, i) => toss(S, e, ((i * 5 % 9) - 4) * 1.5, -5 - i % 5)); o.st = 3; o.t = 3; } return; }
    if (h.rg >= 0 && S.rg[h.rg].hold > S.t) { const G = S.rg[h.rg], L = S.en.filter(e => live(e) && e.rg === h.rg); G.hold = 0; S.f.tg = Math.max(S.f.tg, L.length); S.f.mx = Math.max(S.f.mx, 1); S.ev.push({ k: 'act', g: 'odori', l: laneOf(h), x: pos(Math.max(0, G.p))[0], y: LY[laneOf(h)], n: L.length, t: 'fall' }); L.forEach((e, i) => toss(S, e, (i & 1 ? 1 : -1) * (2 + i * .7), -4 - i % 6)); }
  }
  // 山の瓦が段を通った時(床板・熊手のてこ)
  function obTile(S, f, oy) {
    for (const o of S.ob) { const y = LY[o.l]; if (o.st || o.lock > 0 || y < oy || y > f.y) continue;
      if (o.g === 'tai' && hot(S, o.l) && Math.abs(f.x - o.x) < 1.6) { begin(S, o, 1); o.st = 1; o.t = 4.5; o.w = 1; o.cap = 16; o.n = 0; o.busy = .6; act(S, o, 0, 'hole'); return false; }
      if (o.g === 'kuma' && Math.abs(f.x - o.x) < .62) { begin(S, o, 1); fling(S, o); return true; } }
    return false;
  }
  const hot = (S, l) => iv(S, 'tai') || hotLane(S) === l, hotLane = S => Math.floor(S.t / 4.2) % 3, litTube = S => Math.floor(S.t / 3.4) % 3, drumLit = S => Math.floor(S.t / oBeat(S)) % 4 >= 2;
  const knot = (S, o) => { const m = cur(S)[o.l]; if (!m) return null; const u = .5 + .33 * Math.sin(S.t * 1.5 + o.l * 2.1), x1 = (m[0] + m[1] + 1) / 2, y1 = m[4] + 1, y0 = LY[o.l] - .1; return { x: o.x + (x1 - o.x) * u, y: y0 + (y1 - y0) * u, x0: o.x, y0, x1, y1 }; };
  const hasM = (S, m) => { const q = cur(S)[m]; if (!q) return false; let n = 0; for (let r = 0; r < R; r++) for (let c = q[0]; c <= q[1]; c++) if (S.b[idx(r, c)] && S.b[idx(r, c)] !== 3) n++; return n >= 5; };
  // 玉が仕掛けに触れた時。最初の1つだけ動く
  function obBall(S, B) {
    for (const o of S.ob) { const y = LY[o.l], dx = Math.abs(B.x - o.x), dy = y - B.y, d = B.vx < 0 ? -1 : 1; let ok = false; if (o.lock > 0) continue;
      if (o.g === 'mon' && !o.st && dx < .42 && dy > .35 && dy < 1.25) { const L = S.en.filter(e => e.wait === o.i); if (L.length > 1) { for (const e of L) { e.run = 3; e.wait = 0; } o.st = 1; o.t = 1.7; act(S, o, L.length, 'go'); ok = true; if (iv(S, 'mon')) for (const p of S.ob) if (p.g === 'mon' && p !== o && !p.st) { const M = S.en.filter(e => e.wait === p.i); for (const e of M) { e.run = 3; e.wait = 0; } p.st = 1; p.t = 1.7; if (M.length > 1) act(S, p, M.length, 'go'); } } }
      if (o.g === 'shingi') { if (!o.st && dx < .45 && dy > 0 && dy < .95) { const L = near(S, o, 5).slice(0, 14); if (L.length > 2) { L.forEach(e => { free(e); e.rg = -1; e.to = sOf(o.l, o.x); e.tw = o.i; }); o.st = 1; o.t = 5; o.n = L.length; act(S, o, L.length, 'go'); ok = true; } } else if (o.st === 1 && o.t < 4.3 && dx < .5 && dy > 0 && dy < .5 + o.n * .34) { topple(S, o, d); ok = true; } }
      if (o.g === 'tako' && !o.st && hasM(S, o.l)) { const k = knot(S, o); if (k && Math.hypot(k.x - B.x, k.y - B.y) < (T(S).gm && T(S).gm.tako ? .34 : .27)) { begin(S, o); kite(S, o); ok = true; } }
      if (o.g === 'uma' && !o.st && Math.hypot(B.x - o.x, dy - .4) < .62) { const L = iv(S, 'uma') ? near(S, o, 6.5).slice(0, 20) : near(S, o, 4.6).slice(0, 12); if (L.length > 3) { L.forEach(e => { free(e); e.rg = -1; e.fo = o.i; }); o.st = 1; o.t = 1.3; o.n = 0; act(S, o, L.length, 'go'); ok = true; } }
      if (o.g === 'tsuji') { if (!o.st && dx < .4 && dy > .5 && dy < 1.4) { o.st = 1; o.t = 0; o.n = 0; act(S, o, 0, 'go'); ok = true; } else if (o.st === 1 && o.n >= 4 && dx < .4 && dy > 0 && dy < 1.2) { slide(S, o); ok = true; } }
      if (o.g === 'odori' && dx < .45 && dy > .3 && dy < 1.3) { const G = S.rg.find(G => G && Math.abs(G.p - sOf(o.l, o.x)) < .7 && G.hold < S.t); if (G && drumLit(S)) { G.hold = S.t + 3.8; G.h0 = S.t; act(S, o, 0, 'go'); ok = true; if (iv(S, 'odori')) for (const H of S.rg) if (H && H !== G && H.p > 0 && H.p < LEN && !(H.hold > S.t)) { H.hold = S.t + 3.8; H.h0 = S.t; const [hx, hy] = pos(H.p); S.ev.push({ k: 'act', g: 'odori', l: laneOf({ s: H.p }), x: hx, y: hy, n: 0, t: 'go' }); } } else if (G) { S.ev.push({ k: 'miss', x: o.x, y }); ok = true; } }
      if (o.g === 'kenka' && !o.st && dx < .5 && dy > 0 && dy < .95) { const L = near(S, o, 4.6).slice(0, 16), c = Math.max(1.5, Math.min(C - 1.5, o.x + d * 1.6)); L.forEach((e, i) => { free(e); e.to = sOf(o.l, c) + ((i % 9) - 4) * .2; e.stun = 3; }); o.st = 1; o.t = 4.5; o.d = d; act(S, o, L.length, 'go'); ok = true; }
      if (o.g === 'hanabi' && !o.st && litTube(S) === o.l && (B.on || kid(S)) && dx < .5 && dy > 0 && dy < 1.1) { o.st = 1; o.t = .5; o.busy = .8; act(S, o, 0, 'go'); ok = true; if (iv(S, 'hanabi')) { let k = 0; for (const p of S.ob) if (p.g === 'hanabi' && p !== o && !p.st) { p.st = 1; p.t = .5 + .6 * ++k; p.busy = p.t + .3; p.lv = 1; S.f.u[p.i] = 1; act(S, p, 0, 'go'); } } }
      if (ok) { B.ob = 1; begin(S, o); return; } }
  }
  // 段の仕掛けを1刻み進める
  function lanes(S, dt) {
    for (const e of S.en) e.wait = 0;
    for (const o of S.ob) { if (o.busy > 0) o.busy -= dt; if (o.lock > 0) o.lock -= dt; if (o.g === 'uma' && (o.st === 1 || o.st === 2)) o.busy = .05; const m = sOf(o.l, o.x);
      const queue = () => { let lim = m - .5, n = 0; for (const e of S.en.filter(e => live(e) && !e.pu && !e.tw && !e.fo && !(e.run > 0) && !(e.to >= 0) && laneOf(e) === o.l && e.s < m).sort((a, b) => b.s - a.s)) { if (e.yk === 'wa' && o.g === 'tsuji') continue; if (e.s >= lim - .04) { e.wait = o.i; if (e.rg >= 0) e.rg = -1; n++; } lim = Math.min(lim, e.s) - .16; } o.n = n; };
      if (o.g === 'mon') { if (o.st) { o.t -= dt; if (o.t <= 0) { o.st = 0; o.t = 0; } } else { queue(); if (o.n) o.t += dt; if (o.n >= 15 || o.t > 7.5) { o.st = 1; o.t = 1.6; act(S, o, o.n, 'auto'); } } }
      else if (o.g === 'tsuji') { if (!o.st && iv(S, 'tsuji') && S.t > 1.5 + o.l) { o.st = 1; o.t = 0; o.n = 0; act(S, o, 0, 'go'); } if (o.st === 1) { queue(); o.t += dt; if (o.n >= (iv(S, 'tsuji') ? 20 : 16) || o.t > (iv(S, 'tsuji') ? 12 : 9)) { for (const e of S.en) if (e.wait === o.i) e.dash = iv(S, 'tsuji') ? .5 : 1.2; act(S, o, o.n, 'auto'); o.st = 2; o.t = 4; } } else if (o.st === 2) { o.t -= dt; if (o.t <= 0) o.st = 0; } }
      else if (o.g === 'shingi') { if (o.st) { o.t -= dt; if (o.st === 1) { o.n = S.en.filter(e => e.tw === o.i).length; if (o.t <= 0 || !o.n) { for (const e of S.en) if (e.tw === o.i) { free(e); e.stun = .8; } o.st = 2; o.t = 2.5; } } else if (o.t <= 0) o.st = 0; } }
      else if (o.g === 'tai') { if (o.st === 1) { o.t -= dt; o.w = Math.min(4.2, o.w + 5 * dt); if (o.n < o.cap) for (const e of S.en) if (live(e) && !e.pu && laneOf(e) === o.l && e.s - o.l * SEG < C && Math.abs(e.s - m) < o.w && o.n < o.cap) { o.n++; S.f.tb = Math.max(S.f.tb, o.n); toss(S, e, ((o.n * 5 % 7) - 3) * .5, -2, o.w >= 4.2); } if (o.t <= 0) { o.st = 2; o.t = 2; } } else if (o.st) { o.t -= dt; if (o.t <= 0) o.st = 0; } }
      else if (o.g === 'uma') { if (o.st === 0) { o.x += o.d * (iv(S, 'uma') ? 2.4 : 1.1) * dt; if (o.x > C - 1.2) o.d = -1; if (o.x < 1.2) o.d = 1; }
        else if (o.st === 3) { o.t -= dt; if (o.t <= 0) o.st = 0; }
        else { o.t -= dt; if (o.st === 1 && o.t <= 0) { o.st = 2; o.d = -wd(o.l); o.n = 0; act(S, o, 0, 'run'); } if (o.st === 2) { o.x += o.d * 5 * dt; for (const e of S.en) if (live(e) && !e.fo && !e.pu && laneOf(e) === o.l && o.n < (S.lgm.uma ? 6 : iv(S, 'uma') ? 16 : 9) && Math.abs(e.s - sOf(o.l, o.x)) < .6) { o.n++; S.f.tm = Math.max(S.f.tm, o.n); toss(S, e, o.d * (3 + o.n % 4), -6 - o.n % 3); } meet(S, 'uma', o.lv || 1, o.n + (S.en.filter(e => e.fo === o.i).length >> 2), o.l, o.x, .4); if (o.x < 1 || o.x > C - 1) { for (const e of S.en) if (e.fo === o.i) { free(e); e.stun = 1.2; } o.x = Math.max(1.2, Math.min(C - 1.2, o.x)); o.st = 3; o.t = 2.5; } }
          let i = 0; const h = sOf(o.l, o.x); for (const e of S.en) if (e.fo === o.i) { const g = h + .8 + i++ * .17, q = Math.max(o.l * SEG, Math.min(o.l * SEG + C - .1, g)); e.s += Math.max(-9 * dt, Math.min(9 * dt, q - e.s)); } } }
      else if (o.g === 'kuma') { if (o.st) { const t = o.t; o.t -= dt; if (t > 3.6 && o.t <= 3.6 && o.n >= 5) { let b = -1, bd = 9; cur(S).forEach(([a, z], i) => { const d = o.x < a ? a - o.x : o.x > z + 1 ? o.x - z - 1 : 0; if (d < bd && hasM(S, i)) { bd = d; b = i; } }); S.f.mlv = o.lv; for (const j of o.two ? cur(S).map((_, i) => i).filter(i => hasM(S, i)).slice(0, 2) : b < 0 ? [] : [b]) { const [, , necks, len] = cur(S)[j]; for (const c of necks) for (let r = len - 1; r >= 0; r--) if (S.b[idx(r, c)] === 3) { S.b[idx(r, c)] = 0; break; } dropLoose(S); act(S, o, o.n, 'snap'); } } if (o.t <= 0) o.st = 0; } }
      else if (o.g === 'kenka') { if (o.st) { o.t -= dt; if (o.t <= 0) o.st = 0; } }
      else if (o.g === 'hanabi') { if (o.st === 1) { o.t -= dt; if (o.t <= 0) { const m = cur(S).findIndex(([a, z], i) => o.x > a - .3 && o.x < z + 1.3 && hasM(S, i)), c = m >= 0 ? takeM(S, m) : Array.from({ length: 6 }, () => [o.x, 2]); shatter(S, c, 1, o.lv || 1); S.f.han = 1; act(S, o, c.length, 'fall'); o.st = 2; o.t = 4; } } else if (o.st) { o.t -= dt; if (o.t <= 0) o.st = 0; } } }
    S.gl = S.gl.filter(q => { const y = LY[q.l] - .7; if (!q.st) { q.y += 11 * dt; if (q.y >= y) { q.y = y; q.st = 1; S.ev.push({ k: 'thud', x: q.x, y: LY[q.l] }); } return true; } q.x += q.d * 8.5 * dt; for (const e of S.en) if (live(e) && laneOf(e) === q.l && e.s - q.l * SEG < C && q.n < (T(S).gm && T(S).gm.tako ? 11 : 6) && Math.abs(pos(e.s)[0] - q.x) < q.w) { q.n++; S.f.tm = Math.max(S.f.tm, q.n); toss(S, e, q.d * (3 + q.n % 4), -5 - q.n % 4); } meet(S, 'tako', lvOf(S, q), q.n, q.l, q.x, .4); if (q.x > .4 && q.x < C - .4) return true; act(S, { g: 'tako', l: q.l, x: q.x }, q.n, 'fall'); return false; });
    S.sh = S.sh.filter(q => { const oy = q.y, k0 = S.kills; q.vy += 20 * dt; q.x += q.vx * dt; q.y += q.vy * dt; if (q.x < .3 || q.x > C - .3) q.vx *= -.8; if (q.vy > 0) LY.forEach((y, l) => { if (y - .4 >= oy && y - .4 < q.y) meet(S, 'kake', S.f.slv, S.f.sk, l, q.x, .3); }); const sk = () => { S.f.sk += S.kills - k0; S.f.tb = Math.max(S.f.tb, S.f.sk); }; if (q.vy > 0) for (const e of S.en) { if (!live(e)) continue; const [x, y] = pos(e.s); if (Math.abs(x - q.x) < .72 && y >= oy - .2 && y <= q.y + .3) { if (q.a % 7 === 3) { S.ev.push({ k: 'boom', x: q.x, y }); for (const g of S.en) if (live(g)) { const [u, v] = pos(g.s); if (Math.hypot(u - q.x, v - y) < 1.7) hurt(S, g, 3); } sk(); return false; } hurt(S, e, 2); sk(); if (!--q.h) return false; q.y = y + .35; break; } } return q.y < 13; });
  }
  // 踊り: 各段のやぐらで足を止めて踊り、しばらくすると次へ進む
  function danceZ(S, G) { if (G.hold > S.t) return 0; const o = S.ob.find(o => o.g === 'odori' && Math.abs(G.p - sOf(o.l, o.x)) < .12); if (o) { G.d[o.l] = (G.d[o.l] || 0) + DT; if (G.d[o.l] < 4.2) return 0; } return zone(S, { s: Math.max(0, G.p) }); }
  const flags = () => ({ cut: {}, u: {}, mx: 0, mlv: 0, slv: 1, sk: 0, tg: 0, tm: 0, tb: 0 });
  const FLY = .45;
  function step(S) {
    if (S.phase !== 'wave') return; const dt = DT, tot = waves(S)[S.wave], boss = T(S).boss; S.t += dt;
    if (S.gm.tako || S.gm.kenka) { S.bt += dt; const bl = beatOf(S); if (S.bt >= bl) { S.bt -= bl; const o = S.bi; S.bi = (o + 1) % (S.gm.kenka ? 5 : 6);
      for (const q of S.sp) { const m = mAt(S, q.i % C, o); if (m < 0) continue; const x = dxOf(S.gm, m, S.bi) - dxOf(S.gm, m, o), y = dyOf(S.gm, m, S.bi) - dyOf(S.gm, m, o); if (q.i + y * C >= 0) { q.i += y * C; q.ty += y; } q.i += x; q.tx += x; }
      if (S.gm.kenka && S.shotN && dxOf(S.gm, 0, S.bi) < 1) breakLean(S, o); S.b = sway(S.b, S.gm, S.set, o, S.bi); if (S.shotN) dropLoose(S); S.ev.push({ k: S.gm.tako ? 'kite' : S.bi === 2 ? 'clash' : 'part' }); } }
    if (S.gm.odori) { const u = S.t / oBeat(S) | 0, v = (S.t - dt) / oBeat(S) | 0; if (u !== v) S.ev.push({ k: 'geta', q: u % 4 }); for (const G of S.rg) if (G) { G.z = danceZ(S, G); G.p += .95 * G.z * dt; } }

    yokai(S, dt); danjiri(S, dt); lanes(S, dt); if (S.sw.length) { swings(S, dt); dropLoose(S); } if (S.lg.length) logs(S, dt); if (S.um) umaGo(S.um, dt);

    if (boss) { taunt(S, dt); const c = Math.floor(S.t / 13); if (c > S.calls) { S.calls = c; if (S.balls < MODES[S.mode].balls) { S.balls++; S.ev.push({ k: 'ball' }); } } }
    while (S.spawned < tot && S.t >= when(S, S.spawned)) { S.en.push({ id: S.id++, s: 0, hp: 2, rage: 0, hit: 0, ty: kind(S, S.spawned) }); { const e = S.en[S.en.length - 1]; if (T(S).D.includes(S.wave) && S.spawned === tot >> 1) { e.rare = 1; e.ty = 0; S.ev.push({ k: 'daruma' }); } e.hp = [2, 1, 6][e.ty]; const yk = e.rare || e.ty ? '' : ykAt(S, S.spawned); if (yk) { e.yk = yk; e.hp = YHP[yk] || 2; e.yt = yk === 'tanuki' ? 0 : 1.5; } if (S.gm.odori && !e.ty && !e.rare && !e.yk) { let a = 0, i = 0; const G = T(S).G[S.wave]; while (S.spawned >= a + G[i]) a += G[i++]; if (!S.rg[i]) S.rg[i] = { p: -2.4, z: 1, d: {}, hold: 0, h0: 0 }; e.rg = i; e.th = (S.spawned - a) / G[i] * Math.PI * 2; e.s = -2.4; } } S.spawned++; }
    for (const e of S.en) { e.z = zone(S, e); if (e.run > 0) e.run -= dt; if (e.rg >= 0 && (e.rage > 0 || e.stun > 0 || e.to >= 0 || e.down)) { e.rg = -1; e.s = Math.max(0, e.s); } if (e.rg >= 0) e.s = ringAt(S, e, 0); else if (e.to >= 0) { const q = 12 * dt, g = e.to - e.s; if (Math.abs(g) <= q) { e.s = e.to; e.to = -1; } else e.s += Math.sign(g) * q; } else e.s += speed(e) * dt; if (e.stun > 0) e.stun -= dt; else if (e.dash > 0 && !(e.to >= 0)) e.dash -= dt; if (e.rage > 0) e.rage -= dt; if (e.hit > 0) e.hit -= dt; if (e.s >= LEN) { e.dead = true; if (e.rare) S.ev.push({ k: 'flee' }); else { S.lost++; S.town -= e.ty === 2 ? 3 : 1; S.ev.push({ k: 'leak' }); } } }
    if (S.ball) {
      const B = S.ball;
      for (let i = 0; i < 2; i++) { const out = [], t = moveBall(B, S.b, dt / 2, out); heavy(S, B, S.b, out, S.off, S.bi); const u = S.sw.length ? ballSwing(S, B) : ''; if (u === 'block') S.ev.push({ k: 'bounce', t: u, x: B.x, y: B.y }); if (t) B.bn++; if (S.ob.length && !B.ob) obBall(S, B); { const was = B.on, got = touch(B, S.en, 0, S); for (const e of got) { e.hit = .12; if (e.yk) yball(S, e); } if (got.length) S.ev.push({ k: 'pass', n: B.done ? B.nh2 : B.nh, x: B.x, y: B.y }); if (B.on && !was) S.f.lit = 1; if (B.on && !was) S.ev.push({ k: 'ignite', x: B.x, y: B.y }); } if (out.length) B.done = true; if (t) S.ev.push({ k: 'bounce', t, x: B.x, y: B.y }); for (const [r, c, k] of out) { if (k === 3) { cut(S, c); if (B.bn) S.f.bank = 1; } S.fall.push({ x: c + .5, y: r + .5, k: k >= 4 && !isPow(k) ? k : 1, d: 1 }); S.ev.push({ k: 'break', x: c + .5, y: r + .5, b: k }); } }
      dropLoose(S); swingStart(S); if (S.gm.kenka) S.lean = false; if (B.y > 14 || B.hit >= MAXHIT) { S.ev.push({ k: 'gone', x: B.x, y: B.y }); S.ball = null; }
    }
    S.sp = S.sp.filter(q => { q.t += dt / FLY; if (q.t < 1) return true; if (S.b[q.i]) { S.b[q.i] = 0; cut(S, q.i % C); const m = S.fall.length; dropLoose(S); if (S.fall.length > m) { S.chain++; S.ev.push({ k: 'chain', n: S.chain, x: q.tx, y: q.ty }); } else S.ev.push({ k: 'snap', x: q.tx, y: q.ty }); } return false; });
    // 花火: 1発で4体以上倒した山の花火玉は打ち上がり、同じ色の花火玉を全部はじけさせる
    S.hb = S.hb.filter(q => { q.t += dt / HANAT; if (q.t < 1) return true; S.han = (S.han || 0) + 1; const out = []; for (let i = 0; i < S.b.length; i++) if (S.b[i] === q.c) breakAt(S.b, (i / C) | 0, i % C, out); for (const [r, c, k] of out) { if (k === 3) cut(S, c); S.fall.push({ x: c + .5, y: r + .5, k: k >= 4 && !isPow(k) ? k : 1, d: 1 }); S.ev.push({ k: 'break', x: c + .5, y: r + .5, b: k }); } const m = S.fall.length; dropLoose(S); if (S.fall.length > m) S.f.han = (S.f.han || 0) + 1; S.ev.push({ k: 'burst', x: q.x, y: 1.6, c: q.c, n: out.length ? (S.f.han || 0) : 0 }); return false; });
    if (S.gm.kenka) S.lean = S.shotN > 0 && leaning(S.b, S.gm, S.set, S.bi);
    S.fall = S.fall.filter(f => {
      const oy = f.y; f.y += FALL_V * dt; let hit = null, hy = 0;
      if (f.big) { const D = S.djs.find(D => !D.st && Math.abs(D.x - f.x) < .95 && LY[D.l] >= oy && LY[D.l] <= f.y); if (D) { const o = { g: 'danji', i: 'd' + D.l, l: D.l, x: D.x }; begin(S, o, 1); D.lv = o.lv || 1; D.st = 1; D.n = 0; S.f.os = 1; S.ev.push({ k: 'dash', x: f.x, y: LY[D.l] }); return false; } if (S.ob.length && obTile(S, f, oy)) return false; }
      if (f.k === 7) { LY.forEach((y, l) => { if (y < oy || y > f.y) return; let n = 0; for (const e of S.en) if (!e.dead && !e.down) { const p = pos(e.s); if (Math.abs(p[1] - y) < .5 && Math.abs(p[0] - f.x) < 1.1) { n++; hurt(S, e, 2); } } if (n) S.ev.push({ k: 'hoko', x: f.x, y, n }); }); return f.y < 13; } // 鉾は3段とも貫く
      for (const e of S.en) { if (e.dead || e.down) continue; const [x, y] = pos(e.s); if (Math.abs(x - f.x) < (e.ty === 2 ? .85 : .55) && y >= oy - .3 && y <= f.y + .3) { hit = e; hy = y; break; } }
      if (f.k >= 10 && S.shot >= HANAN) { const y = LY.find(y => y >= oy && y <= f.y); if (y) { S.hb.push({ x: f.x, y, c: f.k, t: 0 }); S.ev.push({ k: 'shoot', x: f.x, y, c: f.k }); return false; } }
      if (hit) { S.ev.push({ k: 'land', x: f.x, y: hy, b: f.k }); if (f.big && S.ob.length) obChain(S, hit); if (f.k === 2) { S.ev.push({ k: 'boom', x: f.x, y: hy }); let n = 0; for (const g of S.en) if (!g.dead) { const [x, y] = pos(g.s); if (Math.hypot(x - f.x, y - hy) < (f.last ? LASTR : S.sk.to ? 1.6 : 1.9)) { n++; hurt(S, g, f.d + 1); } } if (!f.last) spark(S, f.x, hy, n); } else { if (f.k === 4) toll(S, f.x, hit); if (f.k === 5) rush(S, f.x, hit); if (f.k === 8) rake(S, f.x, hit); if (f.k === 6) { S.rl.push({ s: hit.s, left: 7, n: 4, seen: {} }); S.ev.push({ k: 'roll', x: f.x, y: hy }); } const hs = hit.s; hurt(S, hit, f.d); if (f.k === 1 && f.big && S.sk.ab && hs % SEG < C) oil(S, f, hs); } return false; }
      if (S.um && f.big && S.um.off <= 0 && oy <= UMAY && f.y >= UMAY && Math.abs(f.x - S.um.x) < .8) { S.um.off = 7; S.ev.push({ k: 'scare', x: S.um.x, y: UMAY }); }
      return f.y < 13;
    });
    // 御柱: 道を下って転がる。町まで届くと灯が1つ消える
    S.rl = S.rl.filter(q => { const v = 10 * dt; q.s += v; q.left -= v; for (const e of S.en) if (!e.dead && !e.down && !q.seen[e.id] && q.n > 0 && Math.abs(e.s - q.s) < .5) { q.seen[e.id] = 1; q.n--; hurt(S, e, 2); } if (q.s >= LEN) { S.town--; S.ev.push({ k: 'leak', log: 1 }); return false; } return q.left > 0; });
    S.sl = S.sl.filter(q => { const v = 9 * dt; q.x += q.dir * v; q.left -= v; for (const e of S.en) { if (e.dead || e.down || q.seen[e.id] || q.n < 1) continue; const [x, y] = pos(e.s); if (Math.abs(y - LY[q.l]) < .1 && Math.abs(x - q.x) < .35) { q.seen[e.id] = 1; q.n--; hurt(S, e, q.d); } } return q.left > 0 && q.n > 0 && q.x > 0 && q.x < C; });
    S.en = S.en.filter(e => !e.dead);
    let nx = false; if (S.shotN && quiet(S)) { const n = S.shot, back = S.shotN === 1 && n >= MODES[S.mode].back && backLeft(S) > 0, pay = n * n * 10 * Math.max(1, S.f.mx) + (S.f.yk || 0) * 500; if (S.f.neko && n >= 6 && S.nk < 2) { S.nk++; S.balls++; S.ev.push({ k: 'koban' }); } if (S.f.mx > 1) S.dan[S.f.mx]++; if (back) { S.back++; S.balls++; } S.best = Math.max(S.best, n); if (S.od) { const k = S.od.k, a = S.odn; if (k === 'dan' && S.f.mx >= 2 || k === 'dan3' && S.f.mx >= 3 || k === 'big' && n >= 15) S.odn++; if (S.odn > a && S.odn <= S.od.n) S.ev.push({ k: 'odai', n: S.odn, of: S.od.n }); } S.cheer += pay; S.ev.push({ k: 'result', n, back, pay, chain: S.chain, han: S.f.han || 0, mx: S.f.mx }); S.shotN = 0; if (false) { S.kl++; S.ev.push({ k: 'grow', lv: S.kl }); }
      if (boss && cracks(S, n)) { S.arm--; S.back = 0; S.last = 1; S.ev.push({ k: 'armor', left: S.arm }); if (S.arm <= 0) { S.phase = 'win'; return; } nx = true; }
      const F = S.f; for (const [id, ok] of [['hi', F.lit], ['to', S.chain > 0], ['ka', F.bell && n >= 12], ['om', F.two], ['mo', F.bank && n >= 8], ['ab', F.oya]]) if (ok) S.ev.push({ k: 'find', id });
      for (const e of S.en) if (e.down) { if (n >= FEVER) { e.dead = true; S.fv++; S.ev.push({ k: 'fever' }); } else { e.down = 0; e.hp = 2; const [x, y] = pos(e.s); S.ev.push({ k: 'rise', x, y, n }); } } S.en = S.en.filter(e => !e.dead); if (nx) scene(S); }
    if (left(S) < SCRAP && S.resp <= 0) S.resp = REHANG;
    if (S.resp > 0) { S.resp -= dt; if (S.resp <= 0) { if (S.ball || S.sp.length || S.lg.length || swinging(S) || S.hb.length || S.lean) S.resp = .02; else hang(S, S.turn + 1); } }
    if (S.town <= 0) { S.town = 0; S.phase = 'lose'; }
    else if (S.spawned >= tot && !S.en.length && quiet(S)) { S.wave++; if (S.wave >= waves(S).length) S.phase = 'win'; else { S.phase = 'prep'; S.town = Math.min(tw(S.stage, S.mode), S.town + Math.max(kid(S) ? 2 : 0, heal(S.stage))); hang(S, 0); } }
  }
  // 百鬼大祭: 本編とは別の盤。倒した数は点だけになり、勝ち負けには響かない
  const SEC = [[0, 3, 1], [4, 7, 6], [8, 11, 10]], FTIME = 8;
  function feverNew(seed) { const F = { t: 0, r: seed | 1, b: new Array(R * C).fill(0), re: [0, .15, .3], en: [], q: 0, id: 1, balls: [], cd: 0, fall: [], n: 0, pt: 0, mul: 0, lan: { x: 2, d: 1, off: 1 }, end: false, over: false, ev: [] }; return F; }
  const rnd = F => (F.r = (Math.imul(F.r, 1103515245) + 12345) & 0x7fffffff, (F.r >> 8) % 10000 / 10000);
  function fkill(F, e) { if (e.dead) return; e.dead = true; F.n++; const m = F.mul > 0 ? 3 : 1, p = (e.ty === 3 ? 3 : 1) * m; F.pt += p; F.ev.push({ k: 'kill', x: e.x, y: LY[e.l], n: F.n, p, ty: e.ty }); }
  function feverStep(F, a) {
    const dt = DT; F.t += dt; if (F.mul > 0) F.mul -= dt;
    if (!F.end) {
      SEC.forEach(([p, z, n], i) => { let any = false; for (let r = 0; r < R; r++) for (let c = p; c <= z; c++) if (F.b[idx(r, c)] && F.b[idx(r, c)] !== 3) any = true;
        if (any) return; F.re[i] -= dt; if (F.re[i] > 0) return; F.re[i] = .3; for (let r = 0; r < R; r++) for (let c = p; c <= z; c++) F.b[idx(r, c)] = r === 0 ? (c === n ? 3 : 0) : r <= 4 ? (rnd(F) < .22 ? 2 : 1) : 0; F.ev.push({ k: 'hang', i }); });
      F.q += dt; while (F.q > .033) { F.q -= .033; if (F.en.length < 60) { const l = Math.floor(rnd(F) * 3), v = rnd(F); F.en.push({ id: F.id++, l, d: l & 1 ? -1 : 1, x: l & 1 ? C + .4 : -.4, sp: 2.6 + rnd(F) * 1.6, ty: v < .1 ? 3 : v < .28 ? 1 : 0 }); } }
      F.cd -= dt; if (a !== null && a !== undefined && F.cd <= 0 && F.balls.length < 14) { F.cd = .11; const B = newBall(a, 0, {}); B.on = true; B.pc = 5; B.life = 3.5; F.balls.push(B); F.ev.push({ k: 'fire' }); }
      const L = F.lan; if (L.off > 0) { L.off -= dt; if (L.off <= 0) { L.d = rnd(F) < .5 ? 1 : -1; L.x = L.d > 0 ? .6 : C - .6; } } else { L.x += L.d * 3.4 * dt; if (L.x < .5 || L.x > C - .5) L.d = -L.d; }
      if (F.t >= FTIME) { F.end = true; F.balls = []; F.b.forEach((k, i) => { if (k) F.fall.push({ x: i % C + .5, y: ((i / C) | 0) + .5, k }); }); F.b.fill(0); F.ev.push({ k: 'end' }); }
    }
    for (const e of F.en) { e.x += e.d * e.sp * dt; if (e.x < -.6 || e.x > C + .6) e.dead = true; }
    for (const B of F.balls) { B.life -= dt; for (let i = 0; i < 2; i++) { const out = []; moveBall(B, F.b, dt / 2, out); for (const [r, c, k] of out) { F.fall.push({ x: c + .5, y: r + .5, k: k === 3 ? 1 : k }); F.ev.push({ k: 'break', x: c + .5, y: r + .5, b: k }); }
        const L = F.lan; if (L.off <= 0 && Math.hypot(B.x - L.x, B.y - 7.7) < .5) { L.off = 3.2; F.mul = 3; F.ev.push({ k: 'lantern', x: L.x, y: 7.7 }); } } }
    F.balls = F.balls.filter(B => B.y < 14 && B.life > 0 && B.hit < 12);
    const D = []; loose(F.b.slice(), D); for (const i of D) { F.fall.push({ x: i % C + .5, y: ((i / C) | 0) + .5, k: F.b[i] }); F.b[i] = 0; } if (D.length >= 10) { const p = D.length * 4 * (F.mul > 0 ? 3 : 1); F.pt += p; F.big = (F.big || 0) + 1; F.ev.push({ k: 'drop', n: D.length, p, x: D.reduce((q, i) => q + i % C + .5, 0) / D.length, y: 3 }); }
    F.fall = F.fall.filter(f => { const oy = f.y; f.y += FALL_V * dt; for (const e of F.en) { if (e.dead) continue; const y = LY[e.l]; if (Math.abs(e.x - f.x) < .55 && y >= oy - .3 && y <= f.y + .3) { if (f.k === 2) { F.ev.push({ k: 'boom', x: f.x, y }); for (const g of F.en) if (Math.hypot(g.x - f.x, LY[g.l] - y) < 1.9) fkill(F, g); } else fkill(F, e); return false; } } return f.y < 13; });
    F.en = F.en.filter(e => !e.dead); if (F.end && !F.fall.length) F.over = true;
  }
  // 日付から、その日の祭りを作る。同じ日なら誰でも同じ
  const FEST = ['nishinomiya', 'hadaka', 'todaiji', 'onbashira', 'hamamatsu', 'umako', 'gion', 'nebuta', 'gujo', 'kishiwada', 'nada', 'tori', 'chichibu'], BASIC = ['hi', 'mo', 'om', 'to', 'ka', 'ab', 'semai', 'mawari'];
  const IH = ['kaze', 'hayate', 'kagami', 'daruma', 'oya', 'kayaku', 'maze', 'maze', 'maze'], MZ2 = {'hadaka': ['tai', 'danji', 'kuma'], 'todaiji': ['shingi', 'hanabi'], 'onbashira': ['tai', 'uma', 'tsuji', 'danji', 'kuma', 'hanabi'], 'hamamatsu': ['mon', 'shingi', 'tai', 'uma', 'tsuji', 'danji', 'kuma', 'hanabi'], 'umako': ['danji', 'hanabi'], 'gion': ['danji', 'kuma'], 'nebuta': ['tai', 'uma', 'tsuji', 'danji', 'kuma', 'hanabi'], 'kishiwada': ['shingi', 'uma', 'tsuji', 'kuma'], 'nada': ['mon', 'uma', 'tsuji', 'danji', 'kuma', 'hanabi'], 'tori': ['shingi', 'tsuji', 'danji', 'hanabi'], 'chichibu': ['tai', 'uma', 'kuma']}, MZ3 = {'hamamatsu': ['kuma', 'hanabi'], 'umako': ['hanabi'], 'nada': ['uma', 'danji', 'hanabi'], 'chichibu': ['uma']};
  // お題: big=1発15体をn回 dan=2段以上をn回 dan3=3段をn回 lost=取り逃がしn体以内
  const odDone = S => !!S.od && (S.od.k === 'lost' ? S.phase === 'win' && S.lost <= S.od.n : S.odn >= S.od.n);
  function daily(key) {
    let h = 2166136261; for (const c of key) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; const F = { r: (h & 0x7fffffff) | 1 }; for (let i = 0; i < 5; i++) rnd(F);
    const mix = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd(F) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const m = +key.slice(5, 7), season = { 1: 'nishinomiya', 2: 'hadaka', 3: 'todaiji', 12: 'chichibu', 4: 'onbashira', 5: 'hamamatsu', 6: 'umako', 7: 'gion', 8: +key.slice(8) < 10 ? 'nebuta' : 'gujo', 9: 'kishiwada', 10: 'nada', 11: 'tori' }[m], L = key < '2026-12-27' ? FEST.filter(i => !['nishinomiya', 'umako', 'tori', 'todaiji', 'chichibu'].includes(i)) : FEST, base = season && L.includes(season) && rnd(F) < .3 ? season : L[Math.floor(rnd(F) * L.length)], t = STG[base], w = [0, 3, -3, 4, -4][Math.floor(rnd(F) * 5)];
    STG.today = { base, G: t.G.map(g => mix(g.slice(0, 4))), K: t.K, O: t.O, W: t.W.map(() => w), P: t.P.map(mix), D: rnd(F) < .5 ? [1, 3] : [0, 2], gm: t.gm, ban: BASIC[Math.floor(rnd(F) * BASIC.length)] };
    const Y = STG.today, pick = a => a[Math.floor(rnd(F) * a.length)]; Y.ih = pick(IH.filter(k => k === 'maze' ? MZ2[base] : k !== 'kagami' || OBK.some(g => t.gm[g] && g !== 'uma'))); if (Y.ih === 'daruma') Y.D = [0, 1, 2, 3]; if (Y.ih === 'oya') Y.O = Y.G.map(() => [0, 2]); if (Y.ih === 'maze') { Y.mz = pick(MZ2[base]); Y.gm = { ...t.gm, [Y.mz]: 1 }; }
    Y.od = pick([{ k: 'big', n: 3 }, { k: 'lost', n: 3 }].concat(Y.ih === 'maze' ? [{ k: 'dan', n: 2 }, { k: 'dan', n: 2 }].concat((MZ3[base] || []).includes(Y.mz) ? [{ k: 'dan3', n: 1 }, { k: 'dan3', n: 1 }] : []) : [])); return Y;
  }
  const clone = S => ({ ...S, b: S.b.slice(), en: S.en.map(e => ({ ...e })), fall: S.fall.map(f => ({ ...f })), sp: S.sp.map(q => ({ ...q })), sl: S.sl.map(q => ({ ...q, seen: { ...q.seen } })), rl: S.rl.map(q => ({ ...q, seen: { ...q.seen } })), rg: S.rg.map(q => ({ ...q, d: { ...q.d } })), hb: S.hb.map(q => ({ ...q })), um: S.um && { ...S.um }, djs: S.djs.map(q => ({ ...q })), dan: S.dan.slice(), gl: S.gl.map(q => ({ ...q })), sh: S.sh.map(q => ({ ...q })), ob: S.ob.map(q => ({ ...q })), sw: S.sw.map(q => ({ ...q, seen: { ...q.seen } })), lg: S.lg.map(q => ({ ...q, seen: { ...q.seen } })), fe: S.fe.map(q => ({ ...q })), f: { ...S.f, cut: { ...S.f.cut }, u: { ...S.f.u } }, ball: S.ball && { ...S.ball, seen: { ...S.ball.seen }, seen2: { ...S.ball.seen2 } }, ev: [] });
  // 今この角度で撃つと何体倒せるか(こどもの合図に使う)
  function peek(S, a) { const c = clone(S); if (!fire(c, a)) return 0; let i = 0; while (c.shotN && i++ < 700) { step(c); c.ev.length = 0; } return T(S).boss ? c.arm < S.arm ? 99 : (c.kills - S.kills) / 2 : c.kills - S.kills; }
  // 予告: 撃った後の動きを先に計算し、大きく動く物の通り道を返す
  function ghost(S, a, lim = 900) {
    const c = clone(S), k0 = S.kills; c.f = { ...c.f }; if (c.phase === 'prep') { start(c); c.t = 0; } if (!fire(c, a)) return null;
    let act = null; const lk = [], pts = [[c.ball.x, c.ball.y]], path = [], out = [], cols = new Set(); let i = 0, cut = 0, hot = -1;
    while (c.shotN && i++ < lim) { step(c); if (c.ball) { if (c.ball.on && hot < 0) { pts.push([c.ball.x, c.ball.y]); hot = pts.length - 1; } } for (const e of c.ev) { if (e.k === 'bounce' || e.k === 'gone' || e.k === 'fly' && c.ball) pts.push([e.x ?? c.ball.x, e.y]); if (e.k === 'act') act = e; if (e.k === 'link') lk.push(e); if (e.k === 'swing') cut = 1; if (e.k === 'fly') cut = 2; if (['thud', 'crash', 'logend', 'spill', 'dash'].includes(e.k)) path.push({ t: e.k, x: e.x, y: e.y }); } c.ev.length = 0;
      if (i % 3 === 0) { for (const q of c.sw) if (q.st < 2) { let m = null; for (const w of q.cells) { const p = cellAt(q, w); if (!m || p[1] > m[1]) m = p; } path.push({ t: q.st ? 'f' : 's', x: q.st ? q.x : m[0], y: q.st ? q.y : m[1], ps: q.t }); } for (const q of c.lg) path.push({ t: 'l', x: q.x, y: q.y, r: q.r }); for (const D of c.djs) if (D.st === 1) path.push({ t: 'c', x: D.x, y: LY[D.l] }); for (const q of c.gl) path.push({ t: 'g', x: q.x, y: q.y }); }
      if (cut === 1 && c.sw.some(q => q.st === 0 && q.t > 2.2) && !c.ball) break; }
    return { n: c.kills - k0, pts, path, cut, hot, act, lk, mx: c.f.mx };
  }
  const backN = S => MODES[S.mode].back, backLeft = S => Math.max(0, (kid(S) ? 5 : 2) - S.back);
  root.KZ = { backN, backLeft, IV, ivOf, hot, YK, YR, ykOf, sandy, laneOf, scene, ball0, sceneOf: S => BF[S.vr % 3][ARMOR - S.arm] || [], odDone, knot, hasM, hotLane, litTube, drumLit, laneOf, sOf, cur, ghost, cellAt, swinging, LNEED, OCAP, taiX, TEND, TCYC, TRUN, HANAT, HANAN, isPow, gateS, gateOpen, MSHUT, MCYC, UMAR, UMAY, RAKE, SEG, clone, peek, needB, GMK, mover, beatOf, dyOf, dxOf, ring, oBeat, SETS,  STG, FEST, daily, waves, wind, BEAT, ARMOR, AMIN, feverNew, feverStep, FTIME, FEVER, need, sparkNeed, C, R, LY, LEN, GUN, DT, MODES, tw, BF, danB, linkN, SPARK, IGNITE, pos, create, start, step, fire, canFire, aim, left, canLast, lastAt, useLast };
})(typeof globalThis !== 'undefined' ? globalThis : this);
