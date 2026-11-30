/* Karateka: figura articolata (karategi bianco, cintura nera) con camminata.
   Ogni parte è costruita col perno sull'articolazione, l'arto pende verso -Y e il fronte guarda +Z. */
'use strict';
const KARATEKA = (() => {
  const GI = '#f2efe6', GI2 = '#e2ddd0', SKIN = '#c98f68', HAIR = '#1d1712', BELT = '#141414';
  const giO = { m: MAT.PAPER }, gi2O = { m: MAT.PAPER }, skO = { m: MAT.PLAIN, g: 0.12 };
  // misure (m): persona di 175 cm
  const HIP_Y = 0.94, HIP_X = 0.088, THIGH = 0.43, SHIN = 0.44, SH_Y = 0.47, SH_X = 0.182, UARM = 0.29, FARM = 0.25, NECK_Y = 0.555;

  /* scala/sposta un pezzo: frame con assi scalati per ottenere sezioni ellittiche */
  const ell = (b, c, sx, sy, sz, fn) => {
    const F0 = b.F;
    if (!F0) b.frame(c, [sx, 0, 0], [0, sy, 0], [0, 0, sz]);
    else {
      const t = (v, k) => [v[0] * k, v[1] * k, v[2] * k];
      b.frame([F0.C[0] + F0.X[0] * c[0] + F0.Y[0] * c[1] + F0.Z[0] * c[2], F0.C[1] + F0.X[1] * c[0] + F0.Y[1] * c[1] + F0.Z[1] * c[2], F0.C[2] + F0.X[2] * c[0] + F0.Y[2] * c[1] + F0.Z[2] * c[2]],
        t(F0.X, sx), t(F0.Y, sy), t(F0.Z, sz));
    }
    fn(); b.F = F0;
  };

  const parts = {
    pelvis(b) {
      // pantaloni sui fianchi e falde della giacca sotto la cintura
      b.sph(0, -0.03, 0, 0.165, GI, Object.assign({ s: [1, 0.62, 0.74] }, giO));
      ell(b, [0, 0, 0], 1, 1, 0.68, () => b.cyl(0, -0.02, 0, 0.178, 0.2, GI, Object.assign({ r2: 0.168, seg: 18 }, giO)));
    },
    torso(b) {
      ell(b, [0, 0, 0], 1, 1, 0.62, () => {
        b.cyl(0, 0.17, 0, 0.168, 0.26, GI, Object.assign({ r2: 0.19, seg: 18 }, giO));        // vita → petto
        b.sph(0, 0.36, 0, 0.19, GI, Object.assign({ s: [1, 0.72, 1], seg: 18 }, giO));        // petto e spalle
      });
      // cintura nera attorno alla vita, nodo e due capi davanti
      const N = 18;
      for (let i = 0; i < N; i++) {
        const a0 = i / N * 2 * Math.PI, a1 = (i + 1) / N * 2 * Math.PI, R = 0.176;
        b.beam([Math.cos(a0) * R, 0.065, Math.sin(a0) * R * 0.7], [Math.cos(a1) * R, 0.065, Math.sin(a1) * R * 0.7], 0.016, 0.05, BELT, { g: 0.12 });
      }
      b.box(0, 0.066, 0.128, 0.06, 0.05, 0.03, BELT, { g: 0.12 });
      b.beam([-0.012, 0.05, 0.138], [-0.05, -0.17, 0.142], 0.012, 0.044, BELT, { g: 0.12 });
      b.beam([0.012, 0.05, 0.138], [0.045, -0.165, 0.14], 0.012, 0.044, BELT, { g: 0.12 });
      // bavero incrociato (sinistro sopra destro) e scollo a V
      b.beam([-0.075, 0.535, 0.03], [0.07, 0.11, 0.122], 0.014, 0.05, GI2, gi2O);
      b.beam([0.075, 0.535, 0.03], [-0.035, 0.2, 0.112], 0.012, 0.05, GI2, gi2O);
      b.sph(0, 0.47, 0.055, 0.05, SKIN, Object.assign({ s: [0.9, 1.3, 0.55] }, skO));
      b.cyl(0, 0.545, 0, 0.05, 0.1, SKIN, skO);                                               // collo
    },
    head(b) {
      b.sph(0, 0.11, 0.008, 0.103, SKIN, Object.assign({ s: [0.9, 1.15, 1.02], seg: 18 }, skO));
      b.sph(0, 0.142, -0.014, 0.106, HAIR, { s: [0.94, 1.02, 1.0], seg: 18, g: 0.2 });          // capelli corti
      b.sph(0, 0.098, 0.106, 0.019, SKIN, Object.assign({ s: [0.8, 1.2, 1] }, skO));          // naso
      for (const s of [-1, 1]) {
        b.sph(s * 0.093, 0.105, 0.0, 0.022, SKIN, Object.assign({ s: [0.5, 1.1, 0.8] }, skO)); // orecchie
        b.sph(s * 0.034, 0.127, 0.094, 0.011, '#20160f', { g: 0.5 });                           // occhi
        b.box(s * 0.035, 0.148, 0.098, 0.034, 0.007, 0.01, HAIR, {});                           // sopracciglia
      }
      b.box(0, 0.06, 0.102, 0.04, 0.007, 0.01, '#9a5a48', {});                                  // bocca
    },
    uarm(b) {
      b.sph(0, -0.01, 0, 0.06, GI, giO);
      b.cyl(0, -UARM / 2, 0, 0.054, UARM, GI, Object.assign({ r2: 0.06, seg: 14 }, giO));
    },
    farm(b) {
      b.sph(0, 0, 0, 0.056, GI, giO);
      b.cyl(0, -0.085, 0, 0.056, 0.17, GI, Object.assign({ r2: 0.058, seg: 14 }, giO));        // manica larga a 3/4
      b.cyl(0, -0.2, 0, 0.03, 0.08, SKIN, Object.assign({ r2: 0.036 }, skO));                  // polso
      b.sph(0, -0.282, 0.004, 0.043, SKIN, Object.assign({ s: [0.5, 1.15, 0.95] }, skO));      // mano
      b.sph(0.006, -0.255, 0.04, 0.018, SKIN, Object.assign({ s: [0.8, 1.6, 0.9] }, skO));      // pollice
    },
    thigh(b) {
      b.sph(0, 0, 0, 0.092, GI, giO);
      b.cyl(0, -THIGH / 2, 0, 0.074, THIGH, GI, Object.assign({ r2: 0.094, seg: 14 }, giO));
    },
    shin(b) {
      b.sph(0, 0, 0, 0.074, GI, giO);
      b.cyl(0, -0.2, 0, 0.07, 0.4, GI, Object.assign({ r2: 0.074, seg: 14 }, giO));            // pantalone largo
      b.cyl(0, -0.41, 0, 0.038, 0.07, SKIN, Object.assign({ r2: 0.042 }, skO));                // caviglia
    },
    foot(b) {
      b.sph(0, -0.038, 0.045, 0.05, SKIN, Object.assign({ s: [0.92, 0.6, 2.15] }, skO));       // piede scalzo
      b.sph(0, -0.03, -0.01, 0.042, SKIN, Object.assign({ s: [1, 0.85, 1.05] }, skO));         // tallone
    },
  };

  /* matrici di supporto */
  const rx = a => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]); };
  const rz = a => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); };
  const T = (x, y, z) => M4.compose(x, y, z, 0);
  const RY = a => M4.compose(0, 0, 0, a);
  const mul = (...ms) => ms.reduce((a, b) => M4.mul(a, b));

  /* posa: ph fase del passo (rad), w quanto sta camminando (0..1.3) */
  function pose(ph, w) {
    const s = Math.sin(ph), c = Math.cos(ph), sw = v => Math.max(0, v);
    const leg = (p) => {
      const sp = Math.sin(p), cp = Math.cos(p);
      const hip = 0.4 * w * sp;                                    // avanti positivo
      const knee = w * (0.06 + 0.95 * sw(cp) * sw(cp) + 0.12 * sw(-sp));
      const ank = -(hip - knee) * 0.85 - 0.25 * w * sw(-Math.sin(p - 0.5)) * sw(-cp);
      return { hip, knee, ank };
    };
    return {
      bob: -0.012 * w + 0.02 * w * Math.cos(2 * ph),
      sway: 0.018 * w * c,
      pYaw: 0.08 * w * s, tYaw: -0.13 * w * s, roll: 0.035 * w * c,
      L: leg(ph), R: leg(ph + Math.PI),
      armL: -0.36 * w * s, armR: 0.36 * w * s,
      elbL: 0.22 + 0.32 * w * sw(-s), elbR: 0.22 + 0.32 * w * sw(s),
      lean: 0.05 * Math.min(1, w), w,
    };
  }

  /* elenco {key, m} delle parti per una posa, a partire dalla matrice del corpo (piedi a terra, fronte +Z) */
  function matrices(root, P) {
    const out = [];
    const pel = mul(root, T(P.sway, HIP_Y + P.bob, 0), RY(P.pYaw), rz(P.roll));
    out.push(['pelvis', pel]);
    const tor = mul(pel, RY(P.tYaw), rx(P.lean), rz(-P.roll * 1.4));
    out.push(['torso', tor]);
    out.push(['head', mul(tor, T(0, NECK_Y, 0), RY(-(P.pYaw + P.tYaw) * 0.8), rx(-P.lean * 0.8))]);
    for (const [sd, L, arm, elb] of [[-1, P.L, P.armL, P.elbL], [1, P.R, P.armR, P.elbR]]) {
      const th = mul(pel, T(sd * HIP_X, 0, 0), rz(-P.roll), rx(-L.hip));
      const sh = mul(th, T(0, -THIGH, 0), rx(L.knee));
      out.push(['thigh', th], ['shin', sh], ['foot', mul(sh, T(0, -SHIN, 0), rx(-L.ank))]);
      const ua = mul(tor, T(sd * SH_X, SH_Y, 0), rz(sd * 0.07), rx(-arm));
      out.push(['uarm', ua], ['farm', mul(ua, T(0, -UARM, 0), rx(-elb))]);
    }
    return out;
  }

  /* figura ferma in un unico pezzo (per l'attrezzo "Karateka 175 cm" del catalogo) */
  function buildStatic(b) {
    const P = pose(0, 0);
    for (const [k, m] of matrices(M4.compose(0, 0, 0, 0), P)) {
      b.frame([m[12], m[13], m[14]], [m[0], m[1], m[2]], [m[4], m[5], m[6]], [m[8], m[9], m[10]]);
      parts[k](b);
    }
    b.frame(null);
  }

  /* ===== karateka vero: modello con ossa (skin) guidato dalla stessa camminata =====
     Le ossa si riconoscono dai nomi (Mixamo, Character Creator, Blender, 3ds Max…). Tutto avviene nello spazio
     della mesh: il riposo di ogni osso è l'inversa della sua matrice di bind, le rotazioni si danno nel telaio del
     corpo (sinistra, su, avanti) e si sommano lungo la catena, così non contano gli assi interni delle singole ossa. */
  const R3 = {
    I: [1, 0, 0, 0, 1, 0, 0, 0, 1],
    aa(ax, a) {
      const [x, y, z] = V3.norm(ax), c = Math.cos(a), s = Math.sin(a), t = 1 - c;
      return [t * x * x + c, t * x * y + s * z, t * x * z - s * y, t * x * y - s * z, t * y * y + c, t * y * z + s * x, t * x * z + s * y, t * y * z - s * x, t * z * z + c];
    },
    mul(a, b) {
      const o = new Array(9);
      for (let c = 0; c < 3; c++) for (let r = 0; r < 3; r++) o[c * 3 + r] = a[r] * b[c * 3] + a[3 + r] * b[c * 3 + 1] + a[6 + r] * b[c * 3 + 2];
      return o;
    },
    ap(m, v) { return [m[0] * v[0] + m[3] * v[1] + m[6] * v[2], m[1] * v[0] + m[4] * v[1] + m[7] * v[2], m[2] * v[0] + m[5] * v[1] + m[8] * v[2]]; },
    arc(a, b) {   // rotazione più corta che porta la direzione a sulla direzione b
      const u = V3.norm(a), v = V3.norm(b), d = Math.max(-1, Math.min(1, V3.dot(u, v)));
      if (d > 0.99999) return R3.I.slice();
      let ax = V3.cross(u, v);
      if (V3.len(ax) < 1e-6) ax = Math.abs(u[0]) < 0.9 ? V3.cross(u, [1, 0, 0]) : V3.cross(u, [0, 1, 0]);
      return R3.aa(ax, Math.acos(d));
    },
  };
  const ROLES = [
    ['hips', /^(hips?|pelvis)$/], ['head', /^head$/], ['neck', /neck/],
    ['thigh', /(up_?leg|thigh|upper_?leg)$/], ['shin', /((^|[^p])leg|calf|shin|lower_?leg|knee)$/], ['foot', /(foot|ankle)$/], ['toe', /toe(base|s)?$/],
    ['clav', /(shoulder|clavicle|collar)$/], ['uarm', /((^|[^e])arm|upper_?arm|shldr)$/], ['farm', /(fore_?arm|lower_?arm|elbow)$/], ['hand', /(hand|wrist)$/],
  ];
  function boneInfo(raw) {
    let n = raw.replace(/^.*[:|]/, '').replace(/[_.](\d+|end)$/i, '').replace(/^(mixamorig\d*|cc_base_|def[-_]|bip0?1[ _]?|b_|bone_)/i, '');
    let side = '';
    const low = n.toLowerCase();
    if (/left/.test(low) || /(^|[_.\s])l([_.\s]|$)/.test(low) || /^l[A-Z]/.test(n)) side = 'L';
    else if (/right/.test(low) || /(^|[_.\s])r([_.\s]|$)/.test(low) || /^r[A-Z]/.test(n)) side = 'R';
    const core = low.replace(/left|right/g, '').replace(/(^|[_.\s])[lr]([_.\s]|$)/g, '$1').replace(/^[lr](?=[a-z])/, n.match(/^[lr][A-Z]/) ? '' : '$&').replace(/[\s_.]+/g, '_').replace(/^_|_$/g, '');
    if (/twist|roll|share|end|nub|top/.test(core)) return { side, role: '' };
    const r = ROLES.find(([, re]) => re.test(core));
    return { side, role: r ? r[0] : '' };
  }
  function makeRig(skel) {
    const sk = skel.skins[0], J = sk.joints, nj = J.length, nodes = skel.nodes;
    const jointOf = new Map(J.map((ni, j) => [ni, j]));
    const B = J.map((_, j) => M4.invert(sk.ibm.subarray(j * 16, j * 16 + 16)));
    const par = J.map(ni => { let p = nodes[ni].parent; while (p >= 0 && !jointOf.has(p)) p = nodes[p].parent; return p >= 0 ? jointOf.get(p) : -1; });
    const order = [], seen = new Set(), visit = j => { if (seen.has(j)) return; seen.add(j); if (par[j] >= 0) visit(par[j]); order.push(j); };
    for (let j = 0; j < nj; j++) visit(j);
    const L = J.map((_, j) => par[j] >= 0 ? M4.mul(M4.invert(B[par[j]]), B[j]) : B[j]);
    const pos = j => [B[j][12], B[j][13], B[j][14]];
    const info = J.map(ni => boneInfo(nodes[ni].name));
    const pick = (role, side) => { const c = []; info.forEach((b, j) => { if (b.role === role && b.side === (side || '')) c.push(j); }); return c; };
    const depth = j => { let d = 0; for (let p = par[j]; p >= 0; p = par[p]) d++; return d; };
    const first = (role, side) => pick(role, side).sort((a, b) => depth(a) - depth(b))[0];
    const bone = { hips: first('hips'), head: first('head') };
    for (const sd of ['L', 'R']) for (const r of ['thigh', 'shin', 'foot', 'toe', 'clav', 'uarm', 'farm', 'hand']) bone[r + sd] = first(r, sd);
    const need = ['hips', 'head', 'thighL', 'thighR', 'shinL', 'shinR', 'footL', 'footR', 'uarmL', 'uarmR', 'farmL', 'farmR'];
    const miss = need.filter(k => bone[k] == null);
    if (miss.length) throw new Error('Ossa non riconosciute: ' + miss.join(', '));
    // catena della schiena: dalle anche alla testa
    const chain = []; for (let p = par[bone.head]; p >= 0 && p !== bone.hips; p = par[p]) chain.unshift(p);
    const necks = chain.filter(j => info[j].role === 'neck'), spine = chain.filter(j => info[j].role !== 'neck');
    // telaio del corpo nello spazio della mesh
    const Xl = V3.norm(V3.sub(pos(bone.thighL), pos(bone.thighR)));
    let Yu = V3.sub(pos(bone.head), pos(bone.hips)); Yu = V3.norm(V3.sub(Yu, V3.mul(Xl, V3.dot(Yu, Xl))));
    const Zf = V3.cross(Xl, Yu);
    const legLen = V3.len(V3.sub(pos(bone.thighL), pos(bone.shinL))) + V3.len(V3.sub(pos(bone.shinL), pos(bone.footL)));
    const dirOf = (a, b) => V3.norm(V3.sub(pos(b), pos(a)));
    // braccia: dalla posa a T (o ad A) a penzoloni lungo i fianchi
    const armDown = {}, elbAx = {};
    for (const sd of ['L', 'R']) {
      armDown[sd] = R3.arc(dirOf(bone['uarm' + sd], bone['farm' + sd]), V3.mul(Yu, -1));
      elbAx[sd] = V3.cross(dirOf(bone['farm' + sd], bone['hand' + sd] != null ? bone['hand' + sd] : bone['farm' + sd]), Zf);
      if (V3.len(elbAx[sd]) < 1e-4) elbAx[sd] = Xl;
    }
    // gambe: nella posa di riposo possono essere divaricate; camminando vanno sotto le anche
    const legAx = {}, legAng = {};
    for (const sd of ['L', 'R']) {
      const d0 = dirOf(bone['thigh' + sd], bone['foot' + sd]), down = V3.mul(Yu, -1);
      const fr = V3.norm(V3.sub(d0, V3.mul(Zf, V3.dot(d0, Zf))));   // solo l'apertura laterale
      let ax = V3.cross(fr, down); const s = V3.len(ax);
      legAx[sd] = s > 1e-5 ? V3.mul(ax, 1 / s) : Zf; legAng[sd] = Math.asin(Math.min(1, s));
    }
    // dita: un po' piegate (mano rilassata). Si piegano verso il palmo: con il braccio giù il palmo guarda la coscia
    const fingers = [];
    for (const sd of ['L', 'R']) {
      const h = bone['hand' + sd]; if (h == null) continue;
      const hd = dirOf(bone['farm' + sd], h);
      J.forEach((ni, j) => {
        if (j === h) return;
        let p = par[j], under = false; while (p >= 0) { if (p === h) { under = true; break; } p = par[p]; }
        if (!under || /end|nub/i.test(nodes[ni].name)) return;
        const thumb = /thumb/i.test(nodes[ni].name);
        fingers.push({ j, sd, thumb, ax: V3.cross(hd, V3.mul(Yu, -1)) });
      });
    }
    const A = R3, X = Xl, Y = Yu, Z = Zf;
    const mats = new Float32Array(16 * nj), W = new Array(nj), D = new Array(nj);
    let unit = legLen / 0.87;   // provvisorio: gamba di circa 87 cm
    const rig = {
      bone, unit, mats, Xl, Yu, Zf,
      /* P: posa della camminata (KARATEKA.pose); t: secondi (respiro) */
      pose(P, t) {
        const rel = new Map(), u = rig.unit, br = Math.sin((t || 0) * 1.7) * 0.012;
        rel.set(bone.hips, A.mul(A.aa(Y, -P.pYaw), A.aa(Z, -P.roll)));
        const n = Math.max(1, spine.length);
        spine.forEach((j, i) => rel.set(j, A.mul(A.mul(A.aa(Y, -P.tYaw / n), A.aa(X, P.lean / n + (i === n - 1 ? -br : br * 0.5))), A.aa(Z, P.roll * 1.4 / n))));
        const hd = [...necks, bone.head];
        hd.forEach(j => rel.set(j, A.mul(A.aa(Y, (P.pYaw + P.tYaw) * 0.8 / hd.length), A.aa(X, -P.lean * 0.8 / hd.length))));
        for (const sd of ['L', 'R']) {
          const lg = P[sd], arm = sd === 'L' ? P.armL : P.armR, elb = sd === 'L' ? P.elbL : P.elbR, out = sd === 'L' ? 1 : -1;
          const add = legAng[sd] * (0.55 + 0.45 * Math.min(1, P.w || 0));
          rel.set(bone['thigh' + sd], A.mul(A.mul(A.aa(Z, P.roll), A.aa(X, -lg.hip)), A.aa(legAx[sd], add)));
          rel.set(bone['shin' + sd], A.aa(X, lg.knee));
          rel.set(bone['foot' + sd], A.mul(A.aa(X, -lg.ank), A.aa(legAx[sd], -add)));
          // braccio: giù lungo il fianco, un po' staccato, e oscillazione; l'avambraccio si piega in avanti
          const ua = A.mul(A.mul(A.aa(Z, out * 0.16), A.aa(X, -arm)), armDown[sd]);
          rel.set(bone['uarm' + sd], { abs: ua });
          rel.set(bone['farm' + sd], { abs: A.mul(ua, A.aa(elbAx[sd], elb)) });
        }
        for (const f of fingers) rel.set(f.j, A.aa(f.ax, f.thumb ? 0.1 : 0.22));
        // D = rotazione accumulata lungo la catena, nel telaio del corpo; le braccia ({abs}) rispetto al busto
        const off = V3.add(V3.mul(X, -P.sway * u), V3.mul(Y, P.bob * u));
        let torso = rel.get(bone.hips);
        for (const j of spine) torso = A.mul(torso, rel.get(j));
        for (const j of order) {
          const p = par[j], Dp = p >= 0 ? D[p] : A.I, r = rel.get(j);
          D[j] = !r ? Dp : r.abs ? A.mul(torso, r.abs) : A.mul(Dp, r);
          const b = B[j], R = D[j];
          // parte 3x3 di B (con la sua scala) ruotata da R; posizione dalla catena dei genitori
          const c0 = A.ap(R, [b[0], b[1], b[2]]), c1 = A.ap(R, [b[4], b[5], b[6]]), c2 = A.ap(R, [b[8], b[9], b[10]]);
          let t3;
          if (p >= 0) t3 = M4.tp(W[p], [L[j][12], L[j][13], L[j][14]]);
          else t3 = V3.add([b[12], b[13], b[14]], off);
          W[j] = new Float32Array([c0[0], c0[1], c0[2], 0, c1[0], c1[1], c1[2], 0, c2[0], c2[1], c2[2], 0, t3[0], t3[1], t3[2], 1]);
          mats.set(M4.mul(W[j], sk.ibm.subarray(j * 16, j * 16 + 16)), j * 16);
        }
        return mats;
      },
      /* da spazio della mesh a metri: fronte +Z, su +Y, piedi a terra, bacino sull'origine */
      fitFrom(list, height) {   // list: array di vertici (8 numeri per vertice) già in posa
        const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
        for (const verts of list) for (let i = 0; i < verts.length; i += 8) {
          const v = [verts[i], verts[i + 1], verts[i + 2]], q = [V3.dot(v, X), V3.dot(v, Y), V3.dot(v, Z)];
          for (let c = 0; c < 3; c++) { if (q[c] < lo[c]) lo[c] = q[c]; if (q[c] > hi[c]) hi[c] = q[c]; }
        }
        rig.unit = (hi[1] - lo[1]) / height;
        const hp = pos(bone.hips), s = 1 / rig.unit, cx = V3.dot(hp, X), cz = V3.dot(hp, Z);
        rig.fit = new Float32Array([X[0] * s, Y[0] * s, Z[0] * s, 0, X[1] * s, Y[1] * s, Z[1] * s, 0, X[2] * s, Y[2] * s, Z[2] * s, 0, -cx * s, -lo[1] * s, -cz * s, 1]);
        rig.size = [(hi[0] - lo[0]) * s, height, (hi[2] - lo[2]) * s];
        return rig.fit;
      },
    };
    return rig;
  }

  return { parts, pose, matrices, buildStatic, makeRig, boneInfo, STRIDE: 1.42 };
})();
