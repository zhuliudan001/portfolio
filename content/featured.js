/* 精选项目策展数据。points[].依据 必须是仓库内真实代码路径（相对仓库根），且必须指向「具体文件」而非目录，
   由 tests/content.test.js 逐条校验：fs.existsSync + statSync().isFile()、不落 vendored 目录、
   components/<tag>/<tag>.vue 与 utils、store 下的 .js 依据还要被同项目别的文件引用
   （git grep -l，并排除 unpackage / node_modules / uni_modules：构建产物里的标签与路径字符串不算接线）。写不出这种依据的要点删除。
   页数、分包数、领域一律不在此手写——由 scan.js + curate.js 派生（同一测试文件里有正则哨兵）。
   accent 每组 light 对白字、dark 对 #0e0e0e 均 >= 4.5:1（同一测试文件校验），必须写成 #rrggbb 小写，不得简写。
   以下每条要点都在 2026-10-13 打开过对应文件核对：与代码不符的已改写，指向 vendored 代码（uni_modules / 第三方组件副本）的已改指第一方页面。
   round-1 换入的「健身（臻动力）」：组件目录存在 ≠ 已接线——草稿点名的 components/custom-barrage 在全项目里 0 处引用、
   渲染循环整段注释、模板里还留着「点击/关闭」调试按钮，故弹幕那条改指实际被 training-thase 页使用的 components/l-barrage。
   round-2 补的三条纪律：① 依据落在「文件存在」还不够，未被任何页面 import 的第一方文件同样不算证据
   （灵猫 utils/bluetooth.js 全站 0 引用且写的是 wx.* 而非 uni.*，已换成真被测试页 import 的 bluetoothManager.js）；
   ② 代码结构为真但跑不通的链路不许承诺（bluetoothManager.js:61 把 services 写成未定义标识符简写，
   发起搜索那条腿永远 reject，所以文案只写适配器/连接/断开这些站得住的部分；:65 onBluetoothDeviceFound 与
   :76 handleDeviceFound 都挂在这条死腿的 success 回调里，连「按 deviceId 去重」也承诺不了）；③ 引号里的界面文字逐字抄代码。
   round-3 裁定 A：灵猫 headline 不再以蓝牙开头——蓝牙那条支撑不住一个精选位的门面（调试页在 pages.json:159 有注册，
   但全项目 grep "bluetooth-test" 只命中这一行，无任何跳转入口）。oneLine 改为写在主流程里的三件事：
   站点预约（pages/book-now/book-now.vue:200 起「选择站点」跳 pages/book-site/book-site.vue，后者用 eventChannel 回传 selectSiteInfo；
   日期与时段格子按「已预约/不可约/已约 N 人」三态渲染，book-now.vue:72-91）、
   健康登记（info-register 两步表单 → sign/sign.vue 签字回传 → health_add）、推广收益（promotion-revenue/my-income 已结算/待结算 + 提现）。
   蓝牙要点保留，但把「独立的调试页、主流程走不到它」写在句子开头。
   round-4 补的三条纪律：① 计数哨兵同时拦汉字数词（从前只查 \d，放过了 I3/I2 点名的中文写法），文案里「数字或数词 + 页/分包」一律算手写计数；
   ② utils|store 下的 .js 依据必须被同项目别的文件按路径引用——生鲜/健身 的 store 只在 main.js 里以 './store' 导入、按路径查不到引用，
   那两条要点因此改指真正消费这些 state 的组件（navbar-top / custom-countdown），西有空间/store/index.js 由 request/ajax.js 按路径导入故保留；
   ③ 接线检查排除 unpackage / node_modules / uni_modules —— 构建产物里的 <tag> 与路径字符串不算第一方证据。
   round-5（2026-12-16 用户要求「最新的前置」）：精选按「最新提交者在前」摆放 —— 起初拼豆（lastCommit 2026-12-09）在首位，同日朗喻提交（2026-12-16）后接棒，其余九条相对顺序不动；首页顺序即数组顺序。
   round-6（2026-12-16 用户要求）：用扫描根之外的独立仓库「福汇小程序」替换「生鲜积分商城」，位置就地在原条目处；它是首个额外项目，
   目录由 scan-root.local.json 的可选 projects 数组提供，依据路径以「福汇小程序/」开头（该前缀不是扫描根的子目录）。
   round-7（2026-12-16 用户要求）：福汇小程序置顶为第一位；展示顺序以用户指定为准，round-5 的「最新提交者在前」不再是排序规则。
   round-8（2026-12-16 用户要求「要点重点不突出」）：全部精选要点按同一编辑口径重写 —— 每条只讲一个核心亮点，
   先用短语点题（如「自绘片区地图：」）再给关键实现，删去堆砌的次要细节；弱项（Vuex 状态、空态策略、按钮显隐等）
   从要点里撤下，条数保持 3–5 条。
   round-9（2026-12-16 用户要求「要点、概览与代码不符，重点不凸出」）：逐项目重读源码核对全部文案，纠正失实项并换掉死链路：
   福汇「离屏合成」→ 两张画布分别导出后叠放、version 不是幂等键（409 提示取服务端 msg）、第 5 条换自绘下拉刷新；
   朗喻撤下未接线的 requestWithRefresh（401 刷新队列零引用且会带空 token），改跨 tab storage 交接 + 请求壳；
   拼豆 oneLine 改为后端 AI 生成 + 代拼平台（旧 canvas 导出页与 pattern-editor 均无入口）、snapshot 是一次取回多轮再归组，
   换入真实接线的 401 单例重登队列，大屏适配改指现役 generate 页（pattern-editor 无 1440/1920 媒体查询）；
   飞鹰撤下「找回支付密码」（链接文案实为「忘记密码」且目标页是空壳）、分享海报无折行截断（超宽补省略号），
   换入拼团参团与图文发布；西有空间无 IoT 设备控制（门锁只读、改密页是壳），换场地预约与企业入驻；
   灵猫签名第二块画布的旋转结果从未被使用（回传的是未旋转原图），改登记签字闭环与预约选时段；
   健身换入跟练页弹幕缓冲；网签二维码拼的是订单号而非房源 id、实为「个人网签/经纪公司网签」两条线、WS 亮点改为按订单订阅的实时同步；
   一人一保是首次绑定微信而非「换绑」，补核验提交状态机；水利地图已移除未读角标、云台为四向操作盘且方向与变倍都是按住才动，
   补按 layerKey 路由与 storage 缓存兜底。
   round-10（2026-12-16 用户要求「不用局限于现有精选数量，值得展示的都可以展示出来」）：新增 6 条精选 ——
   美旗星拼豆（pixto，扫描根之外的纯 H5 单文件编辑器，依据前缀 pixto/）、青灵鹿ERP（erp-wxxcx，扫描根之外的 Vue 3 进销存，依据前缀 erp-wxxcx/）、
   生鲜积分商城、咸农技（xianning-technology）、港澳租车（港澳租车原新改，双端要点含 港澳租车司机端原新改/ 依据）、陪玩。
   每条同样逐条读源码核实：pixto 的 K-means 分支不可达（mode 恒为 ai）故不写，只写确实接线的多图层/连通填充/导出/单文件打包/AI 闭环；
   生鲜同城 tabbar 的 delta 计算有误，文案写「查栈内是否已有目标页」而不是「精确算 delta」；咸农技录音上滑取消的 sendLock 真机未复核，文案不承诺「必定不上传」；
   港澳租车地图选点页入口悬空（diqushu 零引用）改用订单详情轮询；陪玩的公众号登录/部分页面导入未导出函数，不作要点。
   round-11（2026-12-17 用户要求「项目详情不够突显专业」）：每条新增 overview（项目概述）作为详情页「概览」正文（不再重复 oneLine）；
   详情页要点改编号样式、信号词翻成工程标签（build.js 的 stackOf：形态 + Vue 版本 + 信号映射）挂在「技术栈」区块。 */
const FEATURED = [
  {
    dir: '福汇小程序', slug: 'fuhui-mini', name: '福汇小程序', monogram: '福',
    accent: { light: '#b91c1c', dark: '#fca5a5' },
    oneLine: '产业空间综合服务运营平台',
    overview: '产业园区综合服务小程序，覆盖空间推荐、片区与房源地图、企业需求、活动报名、问卷调研和园区服务等模块。前端独立负责各业务模块开发与上线交付，重点实现自绘片区地图组件与后台可配的表单体系。',
    points: [
      { text: '自绘片区地图：底图与透明标注层分两张画布离屏绘制、分别导出后叠放，片区名自动落点，点位名称八向避让且引线互不交叉', 依据: '福汇小程序/components/fuhui-canvas-hotspot/fuhui-canvas-hotspot.vue' },
      { text: '地图点选：movable-view 承接缩放拖动，点击用 boundingClientRect 反算底图像素坐标，射线法命中片区', 依据: '福汇小程序/components/fuhui-image-hotspot/fuhui-image-hotspot.vue' },
      { text: '片区数据仓库：内存与 Storage 缓存先出图，后台静默刷新，版本号比对决定是否回调重绘，请求序号丢弃过期响应', 依据: '福汇小程序/utils/hotspot-store.js' },
      { text: '后台可配表单：问卷与活动报名共用一套 schema 渲染，图片与附件即选即传、答案按类型归一化为路径或对象数组', 依据: '福汇小程序/components/fuhui-dynamic-form/fuhui-dynamic-form.vue' },
      { text: '自绘下拉刷新：scrollTop 为 0 且纵向手势才接管，0.5 阻尼跟手、过阈值触发，父层未置刷新态时超时自动收起', 依据: '福汇小程序/components/fuhui-refresh/fuhui-refresh.vue' },
    ],
  },
  {
    dir: '朗喻小程序', slug: 'langyu-mini', name: '朗喻小程序', monogram: '朗',
    accent: { light: '#8a5a1e', dark: '#e3b878' },
    oneLine: '浴室柜品牌展示与预约定制',
    overview: '浴室柜品牌展示与预约定制小程序，包含品牌首页、产品列表、产品详情与预约定制等页面。前端负责页面开发、接口联调与登录鉴权，重点处理视频轮播、自绘导航栏和产品详情交互。',
    points: [
      { text: '首页轮播：视频与图片混排，pic 为视频地址时按扩展名识别，cover-view 压在原生 video 上叠标题与「即刻探索」按钮', 依据: '朗喻小程序/pages/index/index.vue' },
      { text: '自绘导航栏：详情页关掉原生导航，按状态栏高度撑开固定白底返回栏并占位，底部操作条让出安全区', 依据: '朗喻小程序/pages/product/detail.vue' },
      { text: '跨 tab 传参：tabBar 页不能带 query，首页把品类 id 写入 storage 一次性交接，列表 onShow 取走并在筛选字典返回后选中对应项重拉', 依据: '朗喻小程序/pages/product/list.vue' },
      { text: '静默登录：uni.login 换 code 再换 token，并发调用共享同一个 pending Promise，完成后 finally 清空', 依据: '朗喻小程序/request/auth.js' },
      { text: '请求封装：token 与 Authorization 双头并带，业务码 0/100 分流，silent 模式让首屏失败不弹窗，loading 可配遮罩', 依据: '朗喻小程序/request/ajax.js' },
    ],
  },
  {
    dir: '拼豆小程序', slug: 'pindou-mini', name: '拼豆小程序', monogram: '拼',
    accent: { light: '#a21caf', dark: '#e879f9' },
    oneLine: 'AI 生成拼豆图纸与博主代拼平台',
    overview: '面向拼豆爱好者的 AI 图纸生成与博主代拼交易平台：用户上传照片生成拼豆图纸，也可下单由认证博主手工代拼寄出。前端负责图纸生成进度、代拼订单、钱包提现与 H5 图纸编辑器接入等模块，并完成桌面端大屏适配。',
    points: [
      { text: '手写 SSE：小程序没有 EventSource，用 enableChunked + onChunkReceived 拼帧，半截 UTF-8 字节留到下一块再解，不支持时降级轮询', 依据: '拼豆小程序/request/index.js' },
      { text: '静默重登队列：无 token 先静默登录再发请求；401 时单例重登，期间并发失败请求挂进 loginSubscribers 重放，重试上限防死循环', 依据: '拼豆小程序/request/ajax.js' },
      { text: '代拼订单：提出修改、答复、延期、发货与评价统一走底部弹窗；验收快照一次取回 current/history，按轮次倒序归组', 依据: '拼豆小程序/pages/order-detail/order-detail.vue' },
      { text: 'H5 图纸编辑：web-view 承载外部编辑器，uuid 拼进路径、token 走 query 交给 H5 鉴权，返回后重拉图纸', 依据: '拼豆小程序/pages/pattern-h5/pattern-h5.vue' },
      { text: '大屏适配：桌面档左侧让出侧边栏，图纸生成页切「左预览右参数」两栏，预览区按 1440/1920 两档放宽限宽', 依据: '拼豆小程序/pages/generate/generate.vue' },
    ],
  },
  {
    dir: '飞鹰传媒', slug: 'feiying-media', name: '飞鹰传媒', monogram: '飞',
    accent: { light: '#b45309', dark: '#fbbf24' },
    oneLine: '沙龙、圈子与拼团内容平台',
    overview: '内容与活动类小程序，涵盖沙龙活动、圈子社区、萌宝专区、团购下单与音频听书等业务。前端负责活动报名、图文发布、拼团支付、分享海报与音频播放等页面，并完成多业务线的分包组织。',
    points: [
      { text: '支付分流：余额支付先校验是否设过密码，已设弹六位密码层、未设引导去设置；微信支付直连 requestPayment', 依据: '飞鹰传媒/buy-orders/confirm-order/confirm-order.vue' },
      { text: '拼团参团：五个团位回填已参团成员，未参团自动补进空位标「待支付」，已参团则隐藏支付区', 依据: '飞鹰传媒/buy-orders/group-buying/share-buying.vue' },
      { text: '图文发布：讨论与书评共用一套表单模板，标题正文分级校验（书评正文需满 100 字），编辑保留旧图、新图上传后合并提交', 依据: '飞鹰传媒/shalong/post-comments/post-comments.vue' },
      { text: '分享海报：远程头像与封面 getImageInfo 预载，canvas 4 倍缩放绘圆角卡片，标题超宽补省略号，导出后授权存入相册', 依据: '飞鹰传媒/components/share-poster/share-poster.vue' },
      { text: '音频进度：滑块拖动按总时长折算秒数（向上取整），松手时 audioContext.seek 定位，播完自动归零', 依据: '飞鹰传媒/mengbao-zone/audio-detail/audio-detail.vue' },
    ],
  },
  {
    dir: '西有空间', slug: 'xiyou-space', name: '西有空间', monogram: '西',
    accent: { light: '#0f766e', dark: '#2dd4bf' },
    oneLine: '智慧园区：自绘车牌键盘与场地预约',
    overview: '面向园区业主与入驻企业的智慧园区小程序，提供物业服务、场地预约、企业入驻信息维护与停车缴费等功能。前端负责自绘车牌键盘与车牌输入、场地预约、企业信息等模块的开发与接口联调。',
    points: [
      { text: '车牌键盘：省份键盘与数字字母键盘双模切换，末行附港澳学警临挂键', 依据: '西有空间/components/car-keyboard/car-keyboard.vue' },
      { text: '车牌输入：七个常规格加一个「新能源」格全部禁用系统键盘，选省后自动切字母数字键盘、删空回省份键盘', 依据: '西有空间/pages/parking-payment/parking-payment.vue' },
      { text: '场地预约：可约日期跳过周日，时段按整点生成（当天自当前 +6 小时起），已约时段置灰并拦截跨区间选择', 依据: '西有空间/service-center/venue-reserve/venue-reserve.vue' },
      { text: '企业入驻：公司名输入 500ms 防抖调企查查联想，下拉回填 KeyNo 与全称；logo、相册上传后合并提交', 依据: '西有空间/service-center/edit-company-info/edit-company-info.vue' },
      { text: '水电明细：按入住状态门控加载，首屏累加前七条为近七日总量，逐日分页列出并支持下拉刷新', 依据: '西有空间/service-center/smart-meter/smart-meter.vue' },
    ],
  },
  {
    dir: '灵猫健康服务', slug: 'lingmao-health', name: '灵猫健康服务', monogram: '灵',
    accent: { light: '#be185d', dark: '#f472b6' },
    oneLine: '站点预约、健康登记与推广收益',
    overview: '健康服务预约小程序，涵盖站点预约、健康信息登记、员工管理与推广收益等模块。前端负责预约选时段、手写签字与健康档案提交、推广二维码及分享海报等功能实现。',
    points: [
      { text: '手写签名：触控点首尾相接逐段增量描线，微信端先铺白底避免导出黑底图', 依据: '灵猫健康服务/components/signature/signature.vue' },
      { text: '登记签字：基础信息经 storage 交接，签字图上传后由事件通道回传链接，再合并成健康档案提交', 依据: '灵猫健康服务/info-register/more-info/more-info.vue' },
      { text: '推广码海报：底图与现绘二维码在离屏画布整幅合成，按 3 倍尺寸导出，相册拒权引导去设置', 依据: '灵猫健康服务/promotion-revenue/promotion-code/promotion-code.vue' },
      { text: '预约选时段：日期条本地排期，时段按天拉取后拆起止，当日已过标「不可约」、已约标「已预约」并禁点', 依据: '灵猫健康服务/pages/book-now/book-now.vue' },
      { text: '蓝牙调试页：适配器初始化、连接、断开与关闭全 Promise 化，errCode 10001 弹窗提示后重试初始化；独立页面，主流程无入口', 依据: '灵猫健康服务/pages/bluetooth-test/bluetoothManager.js' },
    ],
  },
  {
    dir: '健身', slug: 'zhendongli', name: '臻动力', monogram: '臻',
    accent: { light: '#166534', dark: '#86efac' },
    oneLine: '训练课程、社区与商城合体的健身应用',
    overview: '集训练课程、运动社区、商城下单与代理经营于一体的健身应用，包含跟练课时、训练打卡、商品管理与会员成长等模块。前端负责跟练页的状态联动、弹幕与分享海报等交互实现，并完成用户端与代理端的分包组织。',
    points: [
      { text: 'canvas 弹幕：measureText 量每条字宽接龙排起点，16ms 定时器逐帧左移，整轮播完自动重排重播', 依据: '健身/components/l-barrage/l-barrage.vue' },
      { text: '弹幕缓冲：发言按进度折算已练秒数先存本地并限 5 秒一条，整轮播完才并入弹幕列表，训练结束统一补发', 依据: '健身/pages/training-thase/training-thase.vue' },
      { text: '状态联动：暂停经 300ms 防抖改写 start 并 dispatch 一次，倒计时、弹幕与跟练视频同看 store.start 同步停走', 依据: '健身/pages/training-thase/training-thase.vue' },
      { text: '分享海报：底图、头像、推广码三张远程图计数预载齐才绘制，头像圆形裁剪，2 倍尺寸导出后经相册授权保存', 依据: '健身/subPackages2/share-friend/share-friend.vue' },
      { text: '日历组件：自算周、月两套网格并补齐上下月日期，按区间拉训练日志回填打卡日', 依据: '健身/components/k-calendar/k-calendar.vue' },
    ],
  },
  {
    dir: '二手房网签', slug: 'ershoufang-wangqian', name: '二手房网签', monogram: '二',
    accent: { light: '#1d4ed8', dark: '#60a5fa' },
    oneLine: '双端网签合同与实时状态同步',
    overview: '面向二手房交易的网签办理小程序，买卖双方分别完成网签合同、资金监管协议与预告登记的填写与签署。前端负责买卖双端页面、合同表单校验、实时状态同步与扫码绑定等模块。',
    points: [
      { text: '双端流程：买卖双方页面成对，个人网签与经纪公司网签两条线均覆盖网签合同、资金监管协议与预告登记', 依据: '二手房网签/pages.json' },
      { text: '实时同步：WebSocket 按订单订阅推送，双端签署进度即时刷新，双方齐填自动弹确认；30 秒心跳 + 指数退避重连', 依据: '二手房网签/pages/ywtb/broker-seller.vue' },
      { text: '表单驱动：字段元数据表统一驱动渲染与校验，required/disabled/checkbox/select 控制形态，错误字段自动滚动定位', 依据: '二手房网签/pages/ywtb/broker-seller-contract.vue' },
      { text: '金额大写：四位分组进位万/亿/兆转中文大写，含零值折叠与角分处理，小写输入联动生成大写', 依据: '二手房网签/utils/amountToChinese.js' },
      { text: '扫码绑定：卖方页 canvas 2d 现绘 sellHouseID_ 拼订单号二维码，买方扫码按订单号绑定', 依据: '二手房网签/pages/ywtb/broker-seller.vue' },
    ],
  },
  {
    dir: '一人一保', slug: 'yiren-yibao', name: '一人一保', monogram: '一',
    accent: { light: '#0e7490', dark: '#22d3ee' },
    oneLine: '入户参保核验与手写签字闭环',
    overview: '面向基层的入户参保核验小程序，支持入户任务创建与跟踪、参保状态核验、本人手写签字与档案图片上传。前端负责签名合成、核验提交流转、双业务线导航与微信绑定等模块。',
    points: [
      { text: '签名合成：手写笔迹按 0.14 比例旋转 180° 贴到远程文书底图，整幅 canvas 重绘导出', 依据: '一人一保/pages/sign/sign.vue' },
      { text: '签名交接：storage 一次性传递，onShow 读取即上传并清除，七牛 fileURL 写入 eleSignature', 依据: '一人一保/pages/create-task/create-task.vue' },
      { text: '双线导航：自定义 tabbar 按 tabbarType 整套换成敲门行动页面组，redirectTo 跳转并携带业务线参数', 依据: '一人一保/components/custom-tabbar/custom-tabbar.vue' },
      { text: '手机号绑定：59 秒倒计时防重发，验证码与 uni.login 的 code 一并提交绑定微信', 依据: '一人一保/components/verify-phone/verify-phone.vue' },
      { text: '核验提交：并行拉取四组字典，提交状态按字典顺序取下一档；未参保与已参保分支联动必填，特定会员类型直接拦截', 依据: '一人一保/pages/task-details/task-details.vue' },
    ],
  },
  {
    dir: '水利地图', slug: 'shuili-map', name: '水利地图', monogram: '水',
    accent: { light: '#3f6212', dark: '#a3e635' },
    oneLine: '聚合图层地图与海康云台监控',
    overview: '水利设施地图与视频监控小程序，按图层展示水库、河道、点位与卫星电话等要素，并接入海康摄像头的实时预览与云台控制。前端负责地图图层联动、点位详情、直播取流与云台控制页面开发。',
    points: [
      { text: '云台控制：四向操作盘按角度旋转渲染，方向与变倍均按住开始、松开停止，预置位按摄像头只取一次', 依据: '水利地图/pages/camera/preview.vue' },
      { text: '直播取流：业务绑定取 httpsflv 喂 live-player，URL 每 4 分钟静默刷新，取流失败给「重新加载」遮罩，多摄像头横滑切换', 依据: '水利地图/pages/camera/preview.vue' },
      { text: '图层联动：一次聚合接口取全量图层，标签带数量、图例按状态计数筛选，marker 序号回查筛选列表弹点位卡', 依据: '水利地图/pages/index/index.vue' },
      { text: '点位详情：按 layerKey 路由详情接口并以 storage 缓存兜底，字段有无逐块渲染，富文本走 mp-html，安置人数仅安置点显示', 依据: '水利地图/pages/point-info/point-info.vue' },
      { text: '跨页交接：卫星电话清单经 storage 一次性读取即清除，点击 wx_phone 直接拨号', 依据: '水利地图/pages/satellite-phone/satellite-phone.vue' },
    ],
  },
  {
    dir: 'pixto', slug: 'pixto', name: '美旗星拼豆', monogram: '美',
    accent: { light: '#6d28d9', dark: '#c4b5fd' },
    oneLine: '单文件拼豆图纸编辑器，离线可用',
    overview: '纯 H5 的拼豆图纸编辑器，单个 HTML 文件即可离线运行：支持多图层绘制、选区移动、色号识别、图纸导出与 AI 图纸生成对接。项目由本人独立设计与开发，包含自研构建脚本与端到端测试。',
    points: [
      { text: '多图层与百步历史：图层可增删、复制、锁定、隐藏与调不透明度，合并可见层按层序混色并量化回色卡；撤销重做上限 100 步，一笔只记一次', 依据: 'pixto/src/doc.js' },
      { text: '可见色连通填充：填充、轮廓选区与同色连选都先合成可见图层，再按可见颜色做 4 邻域连通；隐藏层不参与，锁定层只读不写', 依据: 'pixto/src/state.js' },
      { text: '图纸导出：支持 2K/4K/8K 图纸与像素 PNG，图例、坐标与水印齐全；自写 QR 编码生成扫码图，并可导出 VOX 模型', 依据: 'pixto/src/exporter.js' },
      { text: '零依赖单文件打包：正则解析 import/export，按序把模块包成 IIFE 注入依赖，内联 CSS 与 base64 logo，产出单文件直接双击运行', 依据: 'pixto/build.js' },
      { text: 'AI 图纸闭环：模拟登录后上传图片、提交生成、每 3 秒轮询取矩阵并映射回本地色号；编辑后只回写差异格，再触发重出图纸与海报', 依据: 'pixto/src/dialogs.js' },
    ],
  },
  {
    dir: 'erp-wxxcx', slug: 'qinglinglu-erp', name: '青灵鹿ERP', monogram: '青',
    accent: { light: '#0369a1', dark: '#7dd3fc' },
    oneLine: '进销存 ERP：单据、库存、财务与报表',
    overview: '面向中小企业的进销存 ERP 微信小程序，覆盖商品、客户与供应商、采购、销售、库存、财务和报表等模块。前端在既有项目基础上补齐报价单、销项发票、成品入库、原料出库与基础资料等模块，并统一设计令牌与页面样式。',
    points: [
      { text: '分页封装：usePaginatedList 管筛选函数、防重入与 hasMore，列表页配下拉刷新与空态', 依据: 'erp-wxxcx/utils/request.js' },
      { text: '七牛直传：取 token 后按区域域名直传，业务字段只存相对 key，展示时拼完整地址，失败回退中转', 依据: 'erp-wxxcx/utils/upload.js' },
      { text: '选品联动：报价单带 id:qty 跳选品页，eventChannel 回传后合并已有行、剔除未选行并实时重算', 依据: 'erp-wxxcx/pages/sales/quote-form.vue' },
      { text: '配置化报表：12 份报表共用一套筛选、列与合计渲染，「复制表格」以制表符拼接进剪贴板', 依据: 'erp-wxxcx/pages/report/detail.vue' },
      { text: '设计令牌：App.vue 定义页面级 CSS 变量与公共类，全站样式块统一引用令牌', 依据: 'erp-wxxcx/App.vue' },
    ],
  },
  {
    dir: '生鲜积分商城', slug: 'shengxian-mall', name: '生鲜积分商城', monogram: '生',
    accent: { light: '#15803d', dark: '#4ade80' },
    oneLine: '消费币兑换、自营商城与同城外卖',
    overview: '集消费币兑换、自营商城与同城外卖于一体的本地生活商城小程序。前端负责同城配送时段、核销码与核销流程、城市切换及多业务线分包等模块。',
    points: [
      { text: '同城二级 tabbar 自绘：分包用不了原生 tabBar，点单先查页面栈里有没有目标页，有则回退，否则重推，回退失败再用 navigateTo 兜底', 依据: '生鲜积分商城/components/same-city-tabbar/same-city-tabbar.vue' },
      { text: '送达时段动态生成：当前时间加前置量后按间隔向上取整到刻度；当天已过期时段不再出现，切到次日从 9:00 排到 24:00', 依据: '生鲜积分商城/components/select-delivery-time/select-delivery-time.vue' },
      { text: '到店核销码：购买成功页与订单详情页用 canvas 2d 配合 qrcode 生成核销码图；订单详情每 2.5 秒轮询核销状态并在「待使用」与「已使用」间切换', 依据: '生鲜积分商城/same-city/order-details/order-details.vue' },
      { text: '扫码分流核销：扫码结果按参数拆型，收币码与付币码跳转账页，核销码弹「订单核销」确认框，确认后调核销接口', 依据: '生鲜积分商城/utils/pay-scan-code.js' },
      { text: '城市状态跨页同步：顶部导航用 mapState 读城市列表与当前城市喂 picker，选中后 commit 写回 Vuex 并 $emit change 通知宿主页', 依据: '生鲜积分商城/components/navbar-top/navbar-top.vue' },
    ],
  },
  {
    dir: 'xianning-technology', slug: 'xianning-tech', name: '咸农技', monogram: '咸',
    accent: { light: '#854d0e', dark: '#fde047' },
    oneLine: '语音农技问答与视频课程',
    overview: '面向农户的农技问答与视频课程小程序，包含问题发布、语音问答、专家解答与视频课程学习。前端负责按住说话录音、语音播放、地图区域限制与课程断点续播等交互。',
    points: [
      { text: '按住说话上滑取消：接入微信同声传译录音识别，按住说话、上移越过阈值切「取消发送」并上锁，松手校验时长后上传', 依据: 'xianning-technology/components/record/record.vue' },
      { text: '波形语音互斥播放：按秒数生成波形条并用固定种子保证高度稳定，点击或续播时 seek 到已播秒数，事件总线广播让同屏其它语音暂停', 依据: 'xianning-technology/components/playVioce/playVioce.vue' },
      { text: '401 并发排队重登：遇 401 置刷新标记并等待单飞登录，其它请求进队列；登成后当前请求重放并逐条处理队列，失败清登录态并提示「登录已过期，请重新进入」', 依据: 'xianning-technology/util/http.js' },
      { text: '地图选点限区域：发布页拖动或缩放地图结束后逆地理编码回填地址，关键词联想搜索，城市不符就提示「当前区域暂未开放」且不写区域 id', 依据: 'xianning-technology/pagesA/publish/publish.vue' },
      { text: '课程断点续播：按已看秒数初始化起播点并续播，进度只增记最大观看秒数，十秒节流上报，退出时补报', 依据: 'xianning-technology/pagesA/course/course.vue' },
    ],
  },
  {
    dir: '港澳租车原新改', slug: 'gangao-rentcar', name: '港澳租车', monogram: '港',
    accent: { light: '#c2410c', dark: '#fb923c' },
    oneLine: '港澳跨境包车：乘客下单与司机抢单双端',
    overview: '港澳跨境包车乘客端与司机端双端小程序：乘客选择行程、使用优惠下单支付，司机在抢单大厅接单并推进行程状态。前端负责双端页面、五列时间选择器、订单状态流转与司机位置轮询等模块。',
    points: [
      { text: '五列联动：年月日时分按配置跨度与最短提前分钟逐列裁剪，非法范围提示「时间范围无效（开始时间晚于结束时间）」', 依据: '港澳租车原新改/components/time-picker-wrapper/time-picker-wrapper.vue' },
      { text: '优惠试算：按券与积分调预览接口重算实付，积分超上限截断，提交后拉起微信支付', 依据: '港澳租车原新改/pages/zhuche-pay/zhuche-pay.vue' },
      { text: '抢单大厅：司机端每 10 秒轮询公单，onHide 清定时器，按「今天」「明天以后」切换列表', 依据: '港澳租车司机端原新改/pages/index/index.vue' },
      { text: '行程推进：状态 6–8 逐级确认到达乘客点、已接到乘客与到达目的地，按权限拨乘客或客服，大陆号补 +86', 依据: '港澳租车司机端原新改/pages/map-detail/map-detail2.vue' },
      { text: '乘客跟踪：订单进入状态 6 到 9 后每 5 秒轮询司机位置，组件卸载时清掉定时器', 依据: '港澳租车原新改/pages/order-detail/order-detail.vue' },
    ],
  },
  {
    dir: '陪玩', slug: 'peiwan', name: '陪玩', monogram: '陪',
    accent: { light: '#4338ca', dark: '#a5b4fc' },
    oneLine: '游戏陪玩平台：多租户请求层与下单支付',
    overview: '面向游戏陪玩的多租户平台小程序，支持按租户配置服务、自定义下单、打手选择以及余额与微信支付。前端负责多租户请求层、登录态维护、自定义下单表单与支付流程等实现。',
    points: [
      { text: '租户缓存：getTenantInfo 用共享 Promise 以 appid 换租户，失败重置，ensureTenantId 等待结果', 依据: '陪玩/request/tenant.js' },
      { text: '刷新队列：100/401/403 并发进 requestQueue 等单飞刷新重放，超 3 次转静默重登单例', 依据: '陪玩/request/ajax.js' },
      { text: '主动续期：登录以 code 与租户 appid 换 token 并记时，每 30 分钟检查，满 23 小时提前刷新', 依据: '陪玩/request/auth.js' },
      { text: '自定义下单：custom_form.fields 按控件渲染并校验必填，选打手走全局事件，时长乘单价算实付', 依据: '陪玩/pages/order/create.vue' },
      { text: '双通道支付：并行取订单与余额，余额不足禁用余额，返回 pay_params 才拉起 requestPayment', 依据: '陪玩/pages/order/pay.vue' },
    ],
  },
];

module.exports = { FEATURED };
