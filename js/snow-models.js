/* Everything you see on the mountain, built from simple shapes in code: no model or picture files. T is three.js. */
App.snowModels = T => {
  const color = h => new T.Color(h), V = (x, y, z) => new T.Vector3(x, y, z), lit = new T.MeshLambertMaterial({ vertexColors: true }), flat = new T.MeshLambertMaterial({ vertexColors: true, flatShading: true });
  /* gives a shape its colours (by height and direction), moves it into place, and joins several into one */
  function shape(geo, tint, move) {
    let g = geo.index ? geo.toNonIndexed() : geo; if (move) g.applyMatrix4(move); const p = g.attributes.position, n = g.attributes.normal, out = new Float32Array(p.count * 3), fixed = typeof tint === 'function' ? null : color(tint);
    for (let i = 0; i < p.count; i++) { const c = fixed || tint(p.getX(i), p.getY(i), p.getZ(i), n.getY(i)); out.set([c.r, c.g, c.b], i * 3); } g.setAttribute('color', new T.BufferAttribute(out, 3)); return g;
  }
  function join(list) {
    const g = new T.BufferGeometry(), total = list.reduce((n, x) => n + x.attributes.position.count, 0);
    for (const k of ['position', 'normal', 'color']) { const a = new Float32Array(total * 3); let at = 0; list.forEach(x => { a.set(x.attributes[k].array, at); at += x.attributes[k].array.length; }); g.setAttribute(k, new T.BufferAttribute(a, 3)); } list.forEach(x => x.dispose()); return g;
  }
  const at = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => new T.Matrix4().compose(V(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), V(sx, sy, sz));
  const WHITE = color('#ffffff'), wobble = (g, k, seed) => { const p = g.attributes.position, key = {}; let q = seed; for (let i = 0; i < p.count; i++) { const id = [p.getX(i), p.getY(i), p.getZ(i)].map(v => v.toFixed(2)).join(); if (!key[id]) { q = (q * 9301 + 49297) % 233280; key[id] = 1 + (q / 233280 - .5) * k; } p.setXYZ(i, p.getX(i) * key[id], p.getY(i) * key[id], p.getZ(i) * key[id]); } g.computeVertexNormals(); return g; };

  function spruce(kind) {
    const green = color(['#1c6b47', '#2a7d50', '#176050'][kind]), frost = color('#f4f9ff'), list = [shape(new T.CylinderGeometry(.13, .19, 1.1, 6), '#5b4130', at(0, .5, 0))], tiers = 5;
    for (let i = 0; i < tiers; i++) { const k = i / (tiers - 1), r = 1.62 - k * 1.12, h = 1.75 - k * .45, y = 1.45 + i * .98; list.push(shape(wobble(new T.ConeGeometry(r, h, 9, 2), .16, 7 + i * 31 + kind * 101), (x, Y) => { const t = T.MathUtils.clamp((Y - (y - h / 2)) / h, 0, 1); return green.clone().lerp(frost, .04 + Math.pow(t, 1.15) * .95); }, at((i % 2 ? .05 : -.05), y, 0, 0, i * 1.3 + kind))); }
    return join(list);
  }
  const rock = seed => { const g = wobble(new T.IcosahedronGeometry(1, 1), .5, seed); return shape(g, (x, y, z, n) => (n > .45 ? color('#fbfdff') : color('#6e7b8b').lerp(color('#9aa7b6'), Math.max(0, y)))); };
  const stump = () => join([shape(new T.CylinderGeometry(.42, .5, .62, 10), '#7a5438', at(0, .28, 0)), shape(new T.SphereGeometry(.45, 10, 6, 0, 7, 0, 1.6), '#fbfdff', at(0, .55, 0, 0, 0, 0, 1, .42, 1))]);
  const log = () => join([shape(new T.CylinderGeometry(.3, .33, 4.8, 9), '#6d4a31', at(0, .28, 0, 0, 0, Math.PI / 2)), shape(new T.CylinderGeometry(.25, .28, 4.5, 8, 1, false, 0, Math.PI), '#ffffff', at(0, .4, 0, 0, 0, Math.PI / 2, 1, 1, 1))]);
  const snowman = () => join([shape(new T.SphereGeometry(.62, 16, 12), '#ffffff', at(0, .5, 0)), shape(new T.SphereGeometry(.44, 16, 12), '#ffffff', at(0, 1.25, 0)), shape(new T.SphereGeometry(.31, 16, 12), '#ffffff', at(0, 1.82, 0)), shape(new T.ConeGeometry(.07, .42, 8), '#f97316', at(0, 1.82, .45, Math.PI / 2)), ...[[-.11, 1.92, .27], [.11, 1.92, .27], [0, 1.35, .42], [0, 1.15, .43]].map(p => shape(new T.SphereGeometry(.045, 8, 6), '#1f2937', at(...p))), shape(new T.TorusGeometry(.33, .09, 8, 16), '#e11d48', at(0, 1.57, 0, Math.PI / 2)), shape(new T.CylinderGeometry(.24, .24, .32, 14), '#1e293b', at(0, 2.2, 0)), shape(new T.CylinderGeometry(.4, .4, .05, 16), '#1e293b', at(0, 2.05, 0)), shape(new T.CylinderGeometry(.03, .03, .8, 5), '#5b4130', at(-.65, 1.4, 0, 0, 0, 1.1)), shape(new T.CylinderGeometry(.03, .03, .8, 5), '#5b4130', at(.65, 1.4, 0, 0, 0, -1.1))]);
  function hut() { const roof = (s) => shape(new T.BoxGeometry(3.7, .34, 6), '#fbfdff', at(s * 1.35, 3.62, 0, 0, 0, -s * .72)); return join([shape(new T.BoxGeometry(4.6, 2.6, 5), '#8a5a3a', at(0, 1.3, 0)), shape(new T.CylinderGeometry(0, 3.2, 2.1, 4, 1), '#7a4d30', at(0, 3.5, 0, 0, Math.PI / 4, 0, 1, 1, 1.05)), roof(1), roof(-1), shape(new T.BoxGeometry(.7, 1.6, .7), '#64748b', at(1.2, 4.6, -1.2)), shape(new T.BoxGeometry(1.1, 1.9, .1), '#5b3a26', at(-1, .95, 2.53)), shape(new T.BoxGeometry(1.1, .9, .1), '#ffd873', at(1.05, 1.5, 2.53)), shape(new T.BoxGeometry(.1, .9, 1.3), '#ffd873', at(-2.33, 1.5, 0)), shape(new T.BoxGeometry(.1, .9, 1.3), '#ffd873', at(2.33, 1.5, 0))]); }
  function star() { const s = new T.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? .23 : .5, a = i * Math.PI / 5 + Math.PI / 2; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } const g = new T.ExtrudeGeometry(s, { depth: .14, bevelEnabled: true, bevelSize: .05, bevelThickness: .05, bevelSegments: 2 }); g.translate(0, 0, -.07); return g; }

  /* a mesh between two points, for arms and legs */
  const rod = new T.CylinderGeometry(1, .86, 1, 10), ball = new T.SphereGeometry(1, 14, 10), UP = V(0, 1, 0);
  function limb(group, r, mat) { const m = new T.Mesh(rod, mat), a = new T.Mesh(ball, mat); m.castShadow = a.castShadow = true; group.add(m, a); return (p, q) => { const d = q.clone().sub(p), l = d.length(); m.position.copy(p).addScaledVector(d, .5); m.quaternion.setFromUnitVectors(UP, d.multiplyScalar(1 / Math.max(l, 1e-4))); m.scale.set(r, l, r); a.position.copy(q); a.scale.setScalar(r * .98); }; }

  /* The rider. Forward is -Z, he stands sideways and looks where he is going. pose({crouch, arms, grab, time, speed}) */
  function rider(look) {
    const root = new T.Group(), M = c => new T.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: .2 }), jacket = M(look.jacket), pants = M(look.pants), skin = M('#c98b60'), dark = M('#1f2937'), glove = M(look.glove), helmet = M(look.helmet), add = (g, m, s, p, parent = root) => { const o = new T.Mesh(g, m); if (s) o.scale.set(...s); if (p) o.position.set(...p); o.castShadow = true; parent.add(o); return o; };
    const plan = new T.Shape(), hw = .15, hl = .62; plan.moveTo(-hw, -hl); plan.absarc(0, -hl, hw, Math.PI, Math.PI * 2, false); plan.lineTo(hw, hl); plan.absarc(0, hl, hw, 0, Math.PI, false); plan.lineTo(-hw, -hl);
    const bg = new T.ExtrudeGeometry(plan, { depth: .035, bevelEnabled: false, curveSegments: 10, steps: 1 }); bg.rotateX(-Math.PI / 2); const bp = bg.attributes.position; for (let i = 0; i < bp.count; i++) { const z = Math.abs(bp.getZ(i)); bp.setY(i, bp.getY(i) + Math.max(0, z - .5) ** 2 * 1.5); } bg.computeVertexNormals();
    const deck = M(look.board); deck.side = T.DoubleSide; add(bg, deck); const stripe = add(new T.BoxGeometry(.08, .012, 1.0), M(look.stripe), null, [0, .042, 0]); stripe.castShadow = false;
    [-.27, .27].forEach(z => add(new T.BoxGeometry(.3, .17, .16), dark, null, [.03, .12, z]));
    const legs = [0, 1].map(() => [limb(root, .092, pants), limb(root, .098, pants)]), arms = [0, 1].map(() => [limb(root, .072, jacket), limb(root, .06, jacket)]), hands = [0, 1].map(() => add(ball, glove, [.075, .075, .075])), hips = add(ball, pants, [.165, .15, .19]), body = add(ball, jacket, [.19, .31, .23]), chestStripe = add(ball, M(look.stripe), [.196, .1, .236]);
    const head = new T.Group(); root.add(head); add(ball, skin, [.125, .14, .125], [0, 0, -.015], head); add(new T.SphereGeometry(1, 18, 12, 0, 7, 0, 1.75), helmet, [.158, .165, .165], [0, .025, .012], head); add(new T.BoxGeometry(.235, .085, .07), dark, null, [0, .015, -.118], head); add(new T.BoxGeometry(.2, .06, .03), new T.MeshLambertMaterial({ color: look.lens, emissive: look.lens, emissiveIntensity: .35 }), null, [0, .015, -.15], head);
    const tail = [0, 1, 2].map(() => limb(root, .045, M(look.stripe)));
    root.pose = ({ crouch = .35, arms: up = .3, grab = 0, time = 0, speed = 0, twist = 0 }) => {
      const c = crouch, hip = V(-.12 * c - .02, .8 - .3 * c, 0), chest = V(hip.x + .1 + .2 * c, hip.y + .42 - .1 * c, -.03); hips.position.copy(hip); body.position.copy(hip).lerp(chest, .62); body.rotation.z = -(.24 + .5 * c); chestStripe.position.copy(body.position); chestStripe.rotation.z = body.rotation.z;
      [-.27, .27].forEach((z, i) => { const foot = V(.02, .16, z), knee = foot.clone().lerp(hip, .5); knee.x += .16 + .16 * c; knee.z += (z > 0 ? .05 : -.05); const top = hip.clone(); top.z += z * .36; legs[i][0](top, knee); legs[i][1](knee, foot); });
      const sway = Math.sin(time * 6) * .03; [-1, 1].forEach((k, i) => { const sh = chest.clone().add(V(-.02, .03, k * .2)), low = V(.16, .1, -.05), open = chest.clone().add(V(.12 + twist * k * .12, -.12 + up * .42 + sway * k, k * (.5 + up * .16))), hand = i === 0 && grab ? open.lerp(low, grab) : open, elbow = sh.clone().lerp(hand, .5).add(V(.02, -.09, k * .05)); arms[i][0](sh, elbow); arms[i][1](elbow, hand); hands[i].position.copy(hand); });
      head.position.copy(chest).add(V(.05, .27, -.03)); head.rotation.set(.12, .35 * twist, 0); const nape = chest.clone().add(V(-.04, .16, .06)); let p = nape; tail.forEach((t, i) => { const q = p.clone().add(V(Math.sin(time * 9 - i) * .05, .02 - (speed < 6 ? .1 : 0) + Math.sin(time * 11 - i * 1.4) * .04, .13)); t(p, q); p = q; });
    };
    root.pose({}); return root;
  }

  /* the penguin slides on its belly; standing = true for the ones who watch at the finish */
  function penguin(scarf = '#e11d48', standing = false) {
    const g = new T.Group(), inner = new T.Group(), M = c => new T.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: .2 }), black = M('#1e293b'), white = M('#ffffff'), orange = M('#fb923c'), head = new T.Group(), add = (m, s, p, geo = ball, r, to = inner) => { const o = new T.Mesh(geo, m); o.scale.set(...s); o.position.set(...p); if (r) o.rotation.set(...r); o.castShadow = true; to.add(o); return o; }, face = (m, s, [x, y, z], geo, r) => add(m, s, [x, y - 1.05, z], geo, r, head); g.add(inner); inner.add(head); head.position.y = 1.05;
    add(black, [.4, .56, .38], [0, .6, .04]); add(white, [.33, .47, .33], [0, .55, -.1]); face(black, [.3, .29, .29], [0, 1.2, 0]); face(white, [.24, .21, .18], [0, 1.18, -.15]); face(orange, [.1, .24, .08], [0, 1.13, -.38], new T.ConeGeometry(1, 1, 10), [-Math.PI / 2, 0, 0]); [-.1, .1].forEach(x => { face(white, [.085, .085, .05], [x, 1.28, -.26]); face(black, [.042, .042, .03], [x, 1.28, -.305]); add(orange, [.13, .05, .2], [x * 1.7, .05, -.1]); });
    const wings = [-1, 1].map(k => { const w = add(black, [.08, .32, .17], [k * .42, .68, 0]); w.rotation.z = k * .35; return w; }); add(M(scarf), [.27, .27, .5], [0, .97, 0], new T.TorusGeometry(1, .27, 8, 20), [Math.PI / 2, 0, 0]); add(M(scarf), [.09, .3, .05], [.16, .8, -.34]);
    if (!standing) { inner.rotation.x = -Math.PI / 2 + .12; inner.position.set(0, .42, .6); head.rotation.x = 1.25; head.position.set(0, 1.0, .06); } g.move = (t, k = 1) => wings.forEach((w, i) => { w.rotation.z = (i ? 1 : -1) * (.5 + Math.abs(Math.sin(t * 7)) * .9 * k); }); return g;
  }
  return { T, V, at, color, shape, join, lit, flat, spruce, rock, stump, log, snowman, hut, star, rider, penguin };
};
