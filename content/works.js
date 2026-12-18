/* 作品列表补充项目（v2 严格面试官标准：每条要点必须是有自研机制、硬约束与失败路径的技术实现，
   达不到的要点删掉，项目没有达标要点就撤出列表）。
   与 featured.js 同构：dir/slug/name/monogram/accent/oneLine/overview/points[].text/依据。
   要点 1–5 条，每条必须带真实源码依据；这些项目与 featured 同样生成 case/<slug>.html，
   只是不上首页「精选项目」，统一列在 projects.html 的「全部作品」列表。 */
const WORKS = [
  {
    dir: 'gushici', slug: 'gushici', name: '古诗词', monogram: '古',
    accent: { light: '#7e22ce', dark: '#d8b4fe' },
    oneLine: '诵读习作、实时 PK 与分享海报',
    overview: '古诗词学习与诵读社区，支持跟读录音、习作保存、分享海报生成以及好友实时 PK 答题。',
    points: [
      { text: '实时 PK 答题：WebSocket 建连并在被动断开时自动重连，答题消息经 Vuex 分发结算对错、超时与得分', 依据: 'gushici/App.vue' },
    ],
  },
  {
    dir: '论坛', slug: 'luntan', name: '你的身边社区', monogram: '你',
    accent: { light: '#9f1239', dark: '#fda4af' },
    oneLine: '打卡地图与邀请海报生成',
    overview: '本地生活社区小程序，提供打卡地图、动态浏览与邀请海报分享。',
    points: [
      { text: '打卡地图：区分打卡点与动态两类覆盖物标记，缩放结束按比例重算图标尺寸与气泡字号', 依据: '论坛/pages/index/index.vue' },
      { text: '邀请海报：Canvas 裁圆头像、measureText 居中昵称并折行文案，导出后存入相册', 依据: '论坛/pages/share/share.vue' },
    ],
  },
  {
    dir: '保卫视界短视频', slug: 'baowei-video', name: '保卫视界短视频', monogram: '保',
    accent: { light: '#b91c1c', dark: '#fca5a5' },
    oneLine: '短视频上下滑播放与分享图生成',
    overview: '短视频浏览小程序，采用竖向滑动播放并按窗口复用播放器实例，支持生成分享图。',
    points: [
      { text: '短视频流：swiper 滑动配 VideoContext 实例池，只保留相邻实例并按播放进度切换广告层', 依据: '保卫视界短视频/pages/video-details/video-details.vue' },
    ],
  },
  {
    dir: '名城记忆', slug: 'mingcheng-jiyi', name: '名城记忆', monogram: '名',
    accent: { light: '#b45309', dark: '#fcd34d' },
    oneLine: '古城探秘打卡与明信片合成',
    overview: '古城文旅打卡小程序，提供探索地图打卡、明信片合成与作品分享。',
    points: [
      { text: '明信片合成：离屏画布四倍缩放绘圆角框并裁切导出', 依据: '名城记忆/components/postcard/postcard.vue' },
      { text: '地图打卡：按经纬度距离与 min_distance 比较，超出范围提示「您不在范围内」', 依据: '名城记忆/pages/explore-map/explore-map.vue' },
    ],
  },
  {
    dir: '人予实业', slug: 'renyu-shiye', name: '人予实业', monogram: '人',
    accent: { light: '#4d7c0f', dark: '#bef264' },
    oneLine: '产品展示与堆叠手势轮播',
    overview: '产品展示型小程序，首页提供堆叠手势轮播与分类商品展示。',
    points: [
      { text: '堆叠轮播：按相对索引给卡片套位置类叠放，支持自动轮播与手势滑动切换', 依据: '人予实业/pages/index/index.vue' },
    ],
  },
  {
    dir: '桎选宠物', slug: 'zhixuan-pet', name: '桎选宠物', monogram: '桎',
    accent: { light: '#4338ca', dark: '#a5b4fc' },
    oneLine: '宠物门店收银与寄养管理',
    overview: '宠物门店收银与寄养管理小程序，覆盖商品下单、结算收款与寄养订单。',
    points: [
      { text: 'H5 扫码器：enumerateDevices 枚举摄像头逐档回退 getUserMedia，离屏 canvas 抽帧交 jsQR 解码，无摄像头降级手输', 依据: '桎选宠物/components/h5-scanner/h5-scanner.vue' },
      { text: '五列时间选择：年月日时分逐列联动，禁用早于当前时间的选项并自动纠正非法值', 依据: '桎选宠物/components/date-time-picker/date-time-picker.vue' },
    ],
  },
  {
    dir: '信华仁', slug: 'xinhuaren', name: '信华仁', monogram: '信',
    accent: { light: '#475569', dark: '#cbd5e1' },
    oneLine: '商品保修报修与购买凭证管理',
    overview: '商品保修与报修管理小程序，支持购买凭证上传、图片压缩与报修记录管理。',
    points: [
      { text: '图片压缩：按最大像素等比缩放宽高，H5 用 canvas 重绘导出，小程序走 canvasToTempFilePath', 依据: '信华仁/components/w-compress/compress.js' },
    ],
  },
  {
    dir: '互感器预约服务', slug: 'huganqi-yuyue', name: '互感器预约服务', monogram: '互',
    accent: { light: '#57534e', dark: '#d6d3d1' },
    oneLine: '互感器检定预约与可约量日历',
    overview: '互感器检定预约小程序，提供可约日期月历、每日可约量与时段余量联动选择。',
    points: [
      { text: '自算月历：按当月首日星期与上下月天数补齐网格，接口返回的不开放日期置灰禁选', 依据: '互感器预约服务/pages/appointment-time/appointment-time.vue' },
      { text: '余量联动：切换时段重新拉取每日已约量并回填可约量，余量为零禁用并提示更换日期', 依据: '互感器预约服务/pages/appointment-time/appointment-time.vue' },
    ],
  },
  {
    dir: '工资条', slug: 'gongzitiao', name: '工资条', monogram: '工',
    accent: { light: '#78350f', dark: '#fcd34d' },
    oneLine: '手写签名与工资条合成',
    overview: '员工工资条签署小程序，支持手写签名、工资条底图合成与结果导出。',
    points: [
      { text: '手写签名：Canvas 触摸轨迹逐段描线，通过回调把笔迹交给页面', 依据: '工资条/components/signature/signature.vue' },
      { text: '签名合成：笔迹旋转后叠到工资条底图，整幅 Canvas 导出图片', 依据: '工资条/pages/sign/sign.vue' },
    ],
  },
  {
    dir: '饲料门市', slug: 'siliao-menshi', name: '饲料门市', monogram: '饲',
    accent: { light: '#065f46', dark: '#a7f3d0' },
    oneLine: '混料营养计算与离线兜底',
    overview: '饲料门市配料计算小程序，按原料斤数加权计算营养指标，支持离线本地计算。',
    points: [
      { text: '登录重发：请求层统一前置登录，业务码 100 清 token 后重新登录并重发请求', 依据: '饲料门市/request/ajax.js' },
    ],
  },
];

module.exports = { WORKS };
