/* ASCII 巡游鲨鱼的运动内核。纯函数 + 常量，不碰 DOM、不读时钟、不发网络请求。
   本文件源码会被 scripts/build.js 剥掉末尾的 CommonJS 导出语句之后原样内联进 index.html，
   因此有两条硬约束（tests/shark.test.js 与构建期的可内联锁一起钉住）：
   ① 全文不出现外部依赖调用的字面串（连注释里都不行，锁是扫全文的）；
   ② 导出只允许文件末尾那一处，且这个词组不能再出现在别处 —— 注释里写了也会让「只有一处」的
      判定失败，所以本文件从头到尾只有末尾那一次它。 */

const CONST = {
  SPEED: 58,            // px/s 巡游速度
  BOB_AMPLITUDE: 8,     // px 上下浮动幅度
  BOB_RATE: 1.2,        // rad/s 浮动角频率
  TAIL_FPS: 5,          // 尾鳍帧率
  GLYPH_FPS: 12,        // 字形刷新率：整只鲨鱼的 ASCII 字符每秒重排 12 次
  STARTLE_RADIUS: 150,  // px 指针惊扰半径
  STARTLE_SPEED: 2.4,   // 受惊时的速度倍数
  RELAX_SECONDS: 1.2,   // 惊扰衰减时长
  PULSE_SECONDS: 0.6,   // 点击脉冲时长
  PULSE_SPEED: 1.5,     // 点击脉冲的速度倍数
  DT_CAP: 0.05,         // 单帧 dt 上限，防止切回标签页时一步跳出去
};

/* 鲨鱼剪影：空格是海水，其余格是身体。两帧只在尾部（左侧）不同，头与躯干逐格相同 ——
   这是「摆尾」的底盘。'O' 标记眼睛，其余身体格只是占位（'#'）——
   真正上屏的字形由 frameFor() 按 glyphPhase 现挑：剪影固定、字符一直在变。
   每帧必须等宽等高：胶水层只在 resize 时量一次 offsetWidth/offsetHeight，
   帧尺寸不一致会让它按某一帧的盒子去夹边界，别的帧就游出视口。 */
const FRAMES = [
  [
    String.raw`####           #####            `,
    String.raw`########   #################    `,
    String.raw`########################O##O####`,
    String.raw`##############################  `,
    String.raw`######     ################     `,
    String.raw`###           #####             `,
  ],
  [
    String.raw`###            #####            `,
    String.raw`######     #################    `,
    String.raw`########################O##O####`,
    String.raw`##############################  `,
    String.raw`########   ################     `,
    String.raw`####          #####             `,
  ],
];
const ROWS = FRAMES[0].length;
const COLS = FRAMES[0][0].length;

/* 字形池：全是可打印 ASCII、等宽字体里都占一格；空格不在池里，空一格剪影就漏了。
   眼睛另用一组圆字形（O/o/0/@），随机换但始终读得出是眼睛。 */
const GLYPHS = String.raw`#@%&$*+=~^<>|/\_-:;`;
const EYE_GLYPHS = 'Oo0@';

const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);

/* mulberry32：32 位种子 PRNG。浏览器端用 Date.now() 按天播种（同一天刷新起点一致），
   测试端注入固定 seed，因此可复现。 */
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* 可活动范围：x 用整只字符画的宽度，y 额外让出浮动幅度，
   这样加上 renderY() 的正弦偏移后仍然不会探出视口。
   视口比字符画还小时（极窄屏）退化成贴左/居中，而不是算出负区间把自己夹爆。 */
function bounds(view) {
  const maxX = Math.max(0, view.w - view.artW);
  const spanY = view.h - view.artH - CONST.BOB_AMPLITUDE * 2;
  const minY = spanY >= 0 ? CONST.BOB_AMPLITUDE : Math.max(0, (view.h - view.artH) / 2);
  const maxY = spanY >= 0 ? minY + spanY : minY;
  return { minX: 0, maxX, minY, maxY };
}

function initialState(view, rand) {
  const b = bounds(view);
  return {
    x: b.minX + rand() * (b.maxX - b.minX),
    y: b.minY + rand() * (b.maxY - b.minY),
    dir: rand() < 0.5 ? -1 : 1,
    speed: CONST.SPEED,
    tailPhase: rand() * FRAMES.length,
    glyphPhase: rand() * CONST.GLYPH_FPS,
    bobPhase: rand() * Math.PI * 2,
    startle: 0,
    pulse: 0,
  };
}

function clampInto(state, view) {
  const b = bounds(view);
  return Object.assign({}, state, { x: clamp(state.x, b.minX, b.maxX), y: clamp(state.y, b.minY, b.maxY) });
}

function pulse(state) {
  return Object.assign({}, state, { pulse: 1 });
}

/* 一帧前推。字符画不能旋转，所以朝向只有左右两档：dir 为 ±1。
   指针落在惊扰半径内就受惊提速；指针挡在正前方时掉头，否则它会顶着指针游过去。
   （没有随机转向：撞墙掉头 + 指针惊扰已经够它「活」，随机项只会让同一天刷新的路线对不上。） */
function step(state, view, dt, pointer) {
  const s = clamp(dt, 0, CONST.DT_CAP);
  const b = bounds(view);
  let { x, y, dir, tailPhase, glyphPhase, bobPhase, startle, pulse: p } = state;

  tailPhase += s * CONST.TAIL_FPS;
  glyphPhase += s * CONST.GLYPH_FPS;
  bobPhase += s * CONST.BOB_RATE;
  startle = Math.max(0, startle - s / CONST.RELAX_SECONDS);
  p = Math.max(0, p - s / CONST.PULSE_SECONDS);

  if (pointer) {
    const cx = x + view.artW / 2;
    const cy = y + view.artH / 2;
    if (Math.hypot(pointer.x - cx, pointer.y - cy) < CONST.STARTLE_RADIUS) {
      startle = 1;
      if ((pointer.x - cx) * dir > 0) dir = -dir;
    }
  }

  const speed = CONST.SPEED
    * (1 + (CONST.STARTLE_SPEED - 1) * startle)
    * (1 + (CONST.PULSE_SPEED - 1) * p);
  x += dir * speed * s;

  if (x >= b.maxX) { x = b.maxX; dir = -1; }
  else if (x <= b.minX) { x = b.minX; dir = 1; }
  y = clamp(y, b.minY, b.maxY);

  return { x, y, dir, speed, tailPhase, glyphPhase, bobPhase, startle, pulse: p };
}

/* 字形索引：同一 tick + 同一格给出同一个字形（确定性），相邻 tick 之间互不相关。
   Math.imul 保证按 32 位整数乘加，不落到浮点上去。 */
function glyphIndex(tick, r, c, n) {
  let h = Math.imul(tick + 1, 0x9e3779b1) ^ Math.imul(r + 1, 0x85ebca6b) ^ Math.imul(c + 1, 0xc2b2ae35);
  h = Math.imul(h ^ (h >>> 15), 0x27d4eb2f);
  h ^= h >>> 13;
  return (h >>> 0) % n;
}

/* 当前帧文本：剪影跟着尾鳍相位走，字形跟着 glyphPhase 走 ——
   于是同一帧剪影在连续 tick 上就是同一头鲨鱼换了一身字符。
   两个相位都可能是负的，JS 的 % 会给出负余数，所以先 floor 再归一。 */
function frameFor(state) {
  const n = FRAMES.length;
  const base = FRAMES[((Math.floor(state.tailPhase) % n) + n) % n];
  const tick = Math.floor(state.glyphPhase);
  const rows = [];
  for (let r = 0; r < ROWS; r++) {
    let row = '';
    for (let c = 0; c < COLS; c++) {
      const ch = base[r][c];
      if (ch === ' ') row += ' ';
      else if (ch === 'O') row += EYE_GLYPHS[glyphIndex(tick, r, c, EYE_GLYPHS.length)];
      else row += GLYPHS[glyphIndex(tick, r, c, GLYPHS.length)];
    }
    rows.push(row);
  }
  return rows.join('\n');
}

function renderY(state) {
  return state.y + Math.sin(state.bobPhase) * CONST.BOB_AMPLITUDE;
}

module.exports = {
  CONST, FRAMES, ROWS, COLS, GLYPHS, EYE_GLYPHS,
  mulberry32, bounds, initialState, clampInto, pulse, step, frameFor, renderY,
};
