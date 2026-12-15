const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const m = require('../scripts/shark-motion.js');

/* 11px 等宽字符画在真实视口里的盒子：24 列 × 5 行 ≈ 158×69。
   夹具用这个尺寸而不是随手编的数字 —— bounds 的全部意义就是「加上浮动也不探出视口」，
   盒子尺寸是它的输入。 */
const ART_W = 158, ART_H = 69;
const VIEW = { w: 900, h: 700, artW: ART_W, artH: ART_H };
const DT = 1 / 60;

const run = (frames, seed = 7, view = VIEW, pointerAt = null) => {
  const rand = m.mulberry32(seed);
  let s = m.initialState(view, rand);
  const out = [s];
  for (let i = 0; i < frames; i++) {
    s = m.step(s, view, DT, pointerAt ? pointerAt(s, i) : null);
    out.push(s);
  }
  return out;
};

/* 眼睛是最靠前的「身体」标志：它左边的列才是尾鳍的地盘。 */
const EYE_COL = Math.min(...m.FRAMES[0].map((r) => r.indexOf('O')).filter((i) => i >= 0));

/* 帧文本的「剪影」：把非空格字符统一成 '#'，只留空格骨架。
   字形每 tick 随机重排，比两帧是否同形只能比这一层。 */
const shapeOf = (art) => art.replace(/[^ \n]/g, '#');

/* ---- 字符画本身 ---- */

test('字符画每帧等宽等高，且只用可打印 ASCII', () => {
  assert.ok(m.FRAMES.length >= 2, '只有一帧就没有摆尾');
  assert.strictEqual(m.ROWS, m.FRAMES[0].length);
  assert.strictEqual(m.COLS, m.FRAMES[0][0].length);
  for (const [i, frame] of m.FRAMES.entries()) {
    assert.strictEqual(frame.length, m.ROWS, `第 ${i} 帧行数不是 ${m.ROWS}`);
    for (const [j, row] of frame.entries()) {
      assert.strictEqual(row.length, m.COLS,
        `第 ${i} 帧第 ${j} 行是 ${row.length} 列，应为 ${m.COLS}（胶水层只在 resize 时量一次盒子，帧不等宽别的帧就游出视口）`);
      assert.ok(/^[\x20-\x7e]*$/.test(row),
        `第 ${i} 帧第 ${j} 行含非 ASCII 可打印字符：${JSON.stringify(row)}（等宽字体里全角/表情字符占两格，整张网格会错位）`);
    }
  }
});

test('摆尾只动尾部：两帧在眼睛之前的列允许变，之后的列逐字相同', () => {
  const [a, b] = m.FRAMES;
  let moved = 0;
  for (let r = 0; r < m.ROWS; r++) {
    assert.strictEqual(a[r].slice(EYE_COL), b[r].slice(EYE_COL),
      `第 ${r} 行身体部分在两帧里不一样 —— 整只鲨鱼在抖，不是摆尾`);
    if (a[r].slice(0, EYE_COL) !== b[r].slice(0, EYE_COL)) moved++;
  }
  assert.ok(moved >= 2, `只有 ${moved} 行的尾部在变，看不出摆尾`);
});

test('frameFor 的剪影跟着尾鳍相位走，负相位也取得到存在的帧', () => {
  const shapes = m.FRAMES.map((f) => shapeOf(f.join('\n')));
  const seen = new Set();
  for (let ph = 0; ph < m.FRAMES.length * 3; ph += 0.25) {
    const art = m.frameFor({ tailPhase: ph, glyphPhase: 0 });
    seen.add(shapeOf(art));
    const rows = art.split('\n');
    assert.strictEqual(rows.length, m.ROWS, `相位 ${ph} 取到的帧行数不对`);
    for (const r of rows) assert.strictEqual(r.length, m.COLS, `相位 ${ph} 取到的帧列数不对`);
  }
  assert.strictEqual(seen.size, m.FRAMES.length, `只出现了 ${seen.size} 种剪影，应为 ${m.FRAMES.length} 种`);
  /* JS 的 % 会给出负余数，尾相位一旦为负就会索引到 undefined。 */
  for (const ph of [-3.2, -1.5, -0.25]) {
    assert.ok(shapes.includes(shapeOf(m.frameFor({ tailPhase: ph, glyphPhase: 0 }))), `负相位 ${ph} 取到了不存在的帧`);
  }
});

test('尾鳍按 TAIL_FPS 推进：一秒内剪影切换次数等于 TAIL_FPS', () => {
  const rand = m.mulberry32(6);
  let s = m.initialState(VIEW, rand);
  let prev = shapeOf(m.frameFor(s)), switches = 0;
  for (let i = 0; i < 60; i++) {
    s = m.step(s, VIEW, DT, null);
    const cur = shapeOf(m.frameFor(s));
    if (cur !== prev) switches++;
    prev = cur;
  }
  assert.ok(Math.abs(switches - m.CONST.TAIL_FPS) <= 1,
    `一秒内剪影切了 ${switches} 次，TAIL_FPS=${m.CONST.TAIL_FPS} 没对上`);
});

/* ---- 字形一直在变 ---- */

test('字形每个 tick 都换：相邻 tick 文本不同、剪影与尺寸不变、全可打印 ASCII', () => {
  const baseShape = shapeOf(m.FRAMES[0].join('\n'));
  let prev = null;
  for (let t = 0; t < 24; t++) {
    const art = m.frameFor({ tailPhase: 0, glyphPhase: t });
    assert.strictEqual(shapeOf(art), baseShape, `tick ${t} 剪影变了 —— 随机字形不该动到空格骨架`);
    const rows = art.split('\n');
    assert.strictEqual(rows.length, m.ROWS, `tick ${t} 行数变了`);
    for (const r of rows) {
      assert.strictEqual(r.length, m.COLS, `tick ${t} 列数变了（等宽字体里一格都不能少）`);
      assert.ok(/^[\x20-\x7e]*$/.test(r), `tick ${t} 出现非可打印 ASCII：${JSON.stringify(r)}`);
    }
    if (prev) {
      let diff = 0;
      for (let i = 0; i < art.length; i++) if (art[i] !== prev[i]) diff++;
      const cells = art.replace(/\s/g, '').length;
      assert.ok(diff > cells / 2, `tick ${t} 与上一 tick 只变了 ${diff}/${cells} 格，看不出「一直在变」`);
    }
    prev = art;
  }
});

test('每个字形都出自字形池：身体用 GLYPHS，眼睛只从 EYE_GLYPHS 里挑', () => {
  const rows = m.frameFor({ tailPhase: 0, glyphPhase: 3 }).split('\n');
  for (let r = 0; r < m.ROWS; r++) {
    for (let c = 0; c < m.COLS; c++) {
      const ch = rows[r][c], mask = m.FRAMES[0][r][c];
      if (mask === ' ') assert.strictEqual(ch, ' ', `空格 (${r},${c}) 被填了 ${ch}，剪影漏了`);
      else if (mask === 'O') assert.ok(m.EYE_GLYPHS.includes(ch), `眼睛格 (${r},${c}) 出了非眼睛字形 ${ch}`);
      else assert.ok(m.GLYPHS.includes(ch), `身体格 (${r},${c}) 出了池外字形 ${ch}`);
    }
  }
  assert.ok(!m.GLYPHS.includes(' '), '字形池里混进了空格');
  assert.ok(/^[\x21-\x7e]+$/.test(m.GLYPHS) && /^[\x21-\x7e]+$/.test(m.EYE_GLYPHS), '字形池必须是可打印非空格 ASCII');
});

test('字形按 GLYPH_FPS 推进：一秒内 glyphPhase 增量等于 GLYPH_FPS', () => {
  const rand = m.mulberry32(6);
  let s = m.initialState(VIEW, rand);
  const start = s.glyphPhase;
  for (let i = 0; i < 60; i++) s = m.step(s, VIEW, DT, null);
  assert.ok(Math.abs((s.glyphPhase - start) - m.CONST.GLYPH_FPS) < 1e-6,
    `一秒内 glyphPhase 推进了 ${(s.glyphPhase - start).toFixed(3)}，GLYPH_FPS=${m.CONST.GLYPH_FPS} 没对上`);
});

test('字形确定性：同一 state 两次 frameFor 逐字符相同，换 glyph tick 文本就不同', () => {
  const a = m.frameFor({ tailPhase: 1.2, glyphPhase: 4.7 });
  assert.strictEqual(a, m.frameFor({ tailPhase: 1.2, glyphPhase: 4.7 }), '同一状态两次渲染不一致');
  assert.notStrictEqual(a, m.frameFor({ tailPhase: 1.2, glyphPhase: 5.1 }), '换了 glyph tick 文本却没变');
});

/* ---- 运动 ---- */

test('确定性：同一 seed 跑 2000 步逐位相同，换 seed 就不同', () => {
  assert.deepStrictEqual(run(2000, 42), run(2000, 42));
  assert.notDeepStrictEqual(run(200, 1)[199], run(200, 2)[199], '夹具异常：换 seed 结果不变，随机源没接进去');
});

test('内核不改写入参：step / pulse / clampInto 都只返回新状态', () => {
  const s = m.initialState(VIEW, m.mulberry32(4));
  const snap = JSON.stringify(s);
  m.step(s, VIEW, DT, { x: 500, y: 300 });
  m.pulse(s);
  m.clampInto(s, { w: 300, h: 200, artW: ART_W, artH: ART_H });
  assert.strictEqual(JSON.stringify(s), snap, '内核改写了入参状态 —— 胶水层靠返回值推进，改写入参会让同一天刷新的路线对不上');
});

test('不越界：整只字符画连同上下浮动始终留在视口内，且不靠贴边夹取过活', () => {
  const b = m.bounds(VIEW);
  const frames = run(6000);
  let pinned = 0;
  frames.forEach((s, i) => {
    assert.ok(s.x >= b.minX - 1e-9 && s.x <= b.maxX + 1e-9, `第 ${i} 帧横向越界：${s.x}`);
    assert.ok(s.y >= b.minY - 1e-9 && s.y <= b.maxY + 1e-9, `第 ${i} 帧纵向越界：${s.y}`);
    const top = m.renderY(s);
    assert.ok(top >= -1e-9 && top + ART_H <= VIEW.h + 1e-9, `第 ${i} 帧加上浮动后探出视口：${top}`);
    if (s.x <= b.minX + 0.5 || s.x >= b.maxX - 0.5 || s.y <= b.minY + 0.5 || s.y >= b.maxY - 0.5) pinned++;
  });
  assert.ok(pinned / frames.length < 0.05,
    `${(100 * pinned / frames.length).toFixed(1)}% 的帧贴在边界上 —— 说明是夹取在兜底而不是掉头在工作`);
});

test('视口比字符画还小时退化成贴边，不算出负区间把自己夹爆', () => {
  const tiny = { w: 120, h: 60, artW: ART_W, artH: ART_H };
  const b = m.bounds(tiny);
  assert.ok(b.maxX >= b.minX && b.maxY >= b.minY, `极窄屏下算出负区间：${JSON.stringify(b)}`);
  const rand = m.mulberry32(3);
  let s = m.initialState(tiny, rand);
  for (let i = 0; i < 300; i++) {
    s = m.step(s, tiny, DT, null);
    assert.ok(Number.isFinite(s.x) && Number.isFinite(s.y), `第 ${i} 帧坐标不是有限数：${s.x},${s.y}`);
    assert.ok(s.x >= b.minX && s.x <= b.maxX && s.y >= b.minY && s.y <= b.maxY, `第 ${i} 帧越界：${s.x},${s.y}`);
  }
});

test('撞墙掉头：朝右撞右墙后翻转朝向并开始左游，反之亦然', () => {
  const b = m.bounds(VIEW);
  /* 起点离墙半步：一帧的位移是 SPEED/60 ≈ 0.97px，离墙 1px 时这一步刚好够不着墙，测不出掉头。 */
  const right = { x: b.maxX - 0.5, y: 300, dir: 1, speed: m.CONST.SPEED, tailPhase: 0, glyphPhase: 0, bobPhase: 0, startle: 0, pulse: 0 };
  const a = m.step(right, VIEW, DT, null);
  assert.strictEqual(a.dir, -1, '撞右墙后没掉头');
  assert.strictEqual(a.x, b.maxX, '撞墙那一帧没被夹回边界内');
  const c = m.step(a, VIEW, DT, null);
  assert.ok(c.x < a.x, '掉头后仍在往右游');

  const left = Object.assign({}, right, { x: b.minX + 0.5, dir: -1 });
  const d = m.step(left, VIEW, DT, null);
  assert.strictEqual(d.dir, 1, '撞左墙后没掉头');
  assert.strictEqual(d.x, b.minX, '撞左墙那一帧没被夹回边界内');
});

test('朝向只有左右两档：字符画不能旋转，dir 恒为 ±1 且两个方向都会出现', () => {
  const frames = run(3000, 11);
  const seen = [...new Set(frames.map((s) => s.dir))].sort();
  assert.deepStrictEqual(seen, [-1, 1], `3000 帧里只出现过朝向 [${seen}]`);
  for (const s of frames) assert.ok(s.dir === 1 || s.dir === -1, `dir 变成了 ${s.dir}`);
});

test('上下浮动幅度不超过 BOB_AMPLITUDE，且确实在浮动', () => {
  const rand = m.mulberry32(2);
  let s = m.initialState(VIEW, rand);
  let lo = Infinity, hi = -Infinity;
  for (let i = 0; i < 1200; i++) {
    s = m.step(s, VIEW, DT, null);
    const off = m.renderY(s) - s.y;
    lo = Math.min(lo, off);
    hi = Math.max(hi, off);
  }
  assert.ok(lo >= -m.CONST.BOB_AMPLITUDE - 1e-9 && hi <= m.CONST.BOB_AMPLITUDE + 1e-9,
    `浮动偏移跑到 [${lo.toFixed(2)}, ${hi.toFixed(2)}]，超出 ±BOB_AMPLITUDE=${m.CONST.BOB_AMPLITUDE}`);
  assert.ok(hi - lo > m.CONST.BOB_AMPLITUDE, `摆幅只有 ${(hi - lo).toFixed(2)}px，BOB_AMPLITUDE 没起作用`);
});

test('dt 有上限：切回标签页的大步长按 DT_CAP 推进，负 dt 原地不动', () => {
  const s = { x: 300, y: 300, dir: 1, speed: m.CONST.SPEED, tailPhase: 0, glyphPhase: 0, bobPhase: 0, startle: 0, pulse: 0 };
  const want = m.CONST.SPEED * m.CONST.DT_CAP;
  const out = m.step(s, VIEW, 30, null);
  assert.ok(Math.abs((out.x - s.x) - want) < 1e-9,
    `dt=30s 的一帧走了 ${(out.x - s.x).toFixed(2)}px，应按 DT_CAP=${m.CONST.DT_CAP}s 走 ${want.toFixed(2)}px`);
  const neg = m.step(s, VIEW, -5, null);
  assert.strictEqual(neg.x, s.x, '负 dt 让它倒退了一格');
  assert.strictEqual(neg.tailPhase, s.tailPhase, '负 dt 推进了尾鳍相位');
  assert.strictEqual(neg.glyphPhase, s.glyphPhase, '负 dt 推进了字形相位');
});

test('位移用的是本帧更新后的朝向与速度（不是上一帧的）', () => {
  const cap = m.CONST.DT_CAP;
  const cx = 300 + ART_W / 2, cy = 300 + ART_H / 2;
  const p = { x: 300, y: 300, dir: 1, speed: m.CONST.SPEED, tailPhase: 0, glyphPhase: 0, bobPhase: 0, startle: 0, pulse: 0 };
  const s = m.step(p, VIEW, cap, { x: cx + 40, y: cy });
  const fresh = s.dir * s.speed * cap;
  const stale = p.dir * p.speed * cap;
  assert.ok(Math.abs(fresh - stale) > 0.1, '夹具退化：本帧与上一帧的朝向/速度差得太小，这条断言分不出对错');
  assert.ok(Math.abs((s.x - p.x) - fresh) < 1e-9,
    `位移没按本帧朝向×速度走：实测 ${(s.x - p.x).toFixed(6)}，应为 ${fresh.toFixed(6)}（沿用上一帧会是 ${stale.toFixed(6)}）`);
});

/* ---- 指针与点击 ---- */

test('怕人：指针落在惊扰半径内就提速，挡在正前方时掉头，背后与半径外都不掉头', () => {
  const b = m.bounds(VIEW);
  const cx = (b.minX + b.maxX) / 2, cy = (b.minY + b.maxY) / 2;
  const base = { x: cx - ART_W / 2, y: cy - ART_H / 2, dir: 1, speed: m.CONST.SPEED, tailPhase: 0, glyphPhase: 0, bobPhase: 0, startle: 0, pulse: 0 };

  const ahead = m.step(base, VIEW, DT, { x: cx + 40, y: cy });
  assert.strictEqual(ahead.startle, 1, '指针在惊扰半径内却没受惊');
  assert.strictEqual(ahead.dir, -1, '指针挡在正前方却没掉头 —— 它会顶着指针游过去');
  assert.ok(ahead.speed > m.CONST.SPEED, '受惊没提速');

  const behind = m.step(base, VIEW, DT, { x: cx - 40, y: cy });
  assert.strictEqual(behind.startle, 1, '指针在背后却没受惊');
  assert.strictEqual(behind.dir, 1, '指针在背后却掉头了 —— 它会掉头迎上去');

  const far = m.step(base, VIEW, DT, { x: cx + m.CONST.STARTLE_RADIUS * 2, y: cy });
  assert.strictEqual(far.startle, 0, '指针在惊扰半径外却受惊了');
  assert.strictEqual(far.speed, m.CONST.SPEED, '没受惊却提速了');
});

test('受惊会衰减：指针移开后 RELAX_SECONDS 内速度回落到巡航值', () => {
  let s = { x: 200, y: 300, dir: 1, speed: m.CONST.SPEED, tailPhase: 0, glyphPhase: 0, bobPhase: 0, startle: 1, pulse: 0 };
  const window = Math.ceil(m.CONST.RELAX_SECONDS / DT);
  let prev = Infinity, zeroAt = -1;
  for (let i = 1; i <= window * 3; i++) {
    s = m.step(s, VIEW, DT, null);
    assert.ok(s.speed <= prev + 1e-12, `第 ${i} 帧速度反而回升了：${prev.toFixed(3)} → ${s.speed.toFixed(3)}`);
    prev = s.speed;
    if (s.startle === 0 && zeroAt < 0) zeroAt = i;
  }
  assert.ok(zeroAt > 0 && Math.abs(zeroAt - window) <= 1,
    `受惊在第 ${zeroAt} 帧才归零，RELAX_SECONDS=${m.CONST.RELAX_SECONDS}s（${window} 帧）没对上`);
  assert.strictEqual(s.speed, m.CONST.SPEED, '衰减结束后速度没回到巡航值');
});

test('点击脉冲：置位期间提速，PULSE_SECONDS 后归零，且不改朝向', () => {
  const s0 = { x: 200, y: 300, dir: 1, speed: m.CONST.SPEED, tailPhase: 0, glyphPhase: 0, bobPhase: 0, startle: 0, pulse: 0 };
  const a = m.pulse(s0);
  assert.strictEqual(a.pulse, 1, 'pulse() 没把脉冲置成 1');
  assert.strictEqual(s0.pulse, 0, 'pulse() 改写了入参');

  const window = Math.ceil(m.CONST.PULSE_SECONDS / DT);
  let s = a, zeroAt = -1, peak = 0;
  for (let i = 1; i <= window * 3; i++) {
    s = m.step(s, VIEW, DT, null);
    if (s.pulse > 0) assert.ok(s.speed > m.CONST.SPEED, `第 ${i} 帧脉冲还没衰减完却没提速`);
    else assert.strictEqual(s.speed, m.CONST.SPEED, `第 ${i} 帧脉冲已归零却仍在提速`);
    if (s.pulse === 0 && zeroAt < 0) zeroAt = i;
    peak = Math.max(peak, s.speed);
  }
  assert.ok(zeroAt > 0 && Math.abs(zeroAt - window) <= 1,
    `脉冲在第 ${zeroAt} 帧才归零，PULSE_SECONDS=${m.CONST.PULSE_SECONDS}s（${window} 帧）没对上`);
  assert.ok(peak <= m.CONST.SPEED * m.CONST.PULSE_SPEED + 1e-9,
    `峰值 ${peak.toFixed(1)} 超过增益上限 ${(m.CONST.SPEED * m.CONST.PULSE_SPEED).toFixed(1)}`);
  assert.strictEqual(s.dir, 1, '脉冲不该改朝向');
  assert.strictEqual(s.startle, 0, '没指针却受惊了');
});

/* ---- 内联契约 ---- */

const KERNEL = path.join(__dirname, '..', 'scripts', 'shark-motion.js');
const kernelSource = () => fs.readFileSync(KERNEL, 'utf8');

test('可内联性：源码无外部依赖、module.exports 只有一处、剥完能解析', () => {
  const src = kernelSource();
  assert.ok(!/require\s*\(/.test(src), 'shark-motion.js 引入了依赖，内联进浏览器就是坏代码');
  assert.strictEqual((src.match(/module\.exports\s*=/g) || []).length, 1, 'module.exports 不止一处');
  const body = src.slice(0, src.lastIndexOf('module.exports'));
  assert.doesNotThrow(() => new Function(body), '剥掉导出后剩下的源码不是合法脚本');
});

test('胶水层调用的每个内核符号都在内联源码里声明过，且整段脚本拼起来仍能解析', () => {
  const { sharkScript } = require('../scripts/template.js');
  const src = kernelSource();
  const body = src.slice(0, src.lastIndexOf('module.exports'));
  const inline = sharkScript(body).match(/<script>([\s\S]*?)<\/script>/)[1];
  assert.doesNotThrow(() => new Function(inline), '内联后的整段脚本（胶水 + 内核）解析不了');
  /* 只查「胶水里出现过哪些内核符号」这一半：改名/删掉内核函数而忘了改胶水，
     产物在浏览器里就是 ReferenceError，而构建期与单元测试都跑不到那一行。 */
  for (const name of ['FRAMES', 'mulberry32', 'initialState', 'clampInto', 'step', 'pulse', 'frameFor', 'renderY']) {
    assert.ok(new RegExp(`\\b(?:function|const|let|var)\\s+${name}\\b`).test(body),
      `胶水层用了 ${name}，但内核源码里没有声明它`);
  }
});
