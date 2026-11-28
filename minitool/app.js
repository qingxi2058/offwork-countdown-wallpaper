(function () {
  'use strict';

  const byId = (id) => document.getElementById(id);
  const timeInput = byId('off-time');
  const startTimeInput = byId('on-time');
  const salaryInput = byId('salary');
  const motionInput = byId('motion');
  const breakButtons = Array.from(document.querySelectorAll('[data-break]'));
  const themeButtons = Array.from(document.querySelectorAll('[data-palette]'));
  const cardCanvas = document.createElement('canvas');
  cardCanvas.width = 1;
  cardCanvas.height = 1;
  const saveButton = byId('save-card');
  const shareButton = byId('share-card');
  const printButton = byId('print-receipt');
  const receipt = byId('receipt');
  const receiptTime = byId('receipt-time');
  const receiptIncome = byId('receipt-income');
  const soundInput = byId('interaction-sound');
  const AudioContextType = window.AudioContext || window.webkitAudioContext;
  const paperFeed = byId('paper-feed');
  const paperGrip = byId('paper-grip');
  const fortunePanel = byId('fortune');
  const drawButton = byId('draw-fortune');
  const storageKey = 'offwork-preferences-v1';
  const paidSecondsPerDay = 8 * 60 * 60;
  const maxRecordSeconds = 24 * 60 * 60;
  const stampsPerPage = 5;
  const bookRewards = [
    ['准点下班通行证', '包背好，今天最后一个「收到」，我替你回个泡泡。', '下回来的时候，把包放在顺手的地方。', '准'],
    ['鱼店长代班券', '你放心发会儿呆。工位上那副若有所思的表情，我练过。', '下回让你看看，我模仿你上班有多像。', '闲'],
    ['茶水间双人座', '走，接水去。上次你刚说到「后来他们俩」，水就满了。后来呢？', '下回记得带杯子，我有个后续想听。', '座'],
    ['工位下午茶', '饼干要不要蘸咖啡？今天最值得开的会就这一场，咱俩边吃边定。', '下回咱俩开个会，能吃的那种。', '茶'],
    ['工位放风票', '我派你出去办件小事，看看楼下的风适不适合散步。回来口头汇报就行。', '下回给你派件小差事，得离开椅子。', '风'],
    ['鱼店长的备用钥匙', '钥匙拿好，靠窗的摸鱼位给你留着。下回推门进来，自己人就别敲门啦。', '下回再来，我有样一直随身带着的东西给你。', '钥']
  ];
  const stampNames = [
    '开张','冒泡','接水','伸腰','放风','零食','听歌','看云','歇脚','代班',
    '绿萝','午饭','晒暖','散步','留座','发呆','松肩','翻书','小憩','午休',
    '抬头','透气','吹风','绕路','出门','晚霞','收工','碰头','常客','钥匙'
  ];
  const checkinGoal = stampsPerPage * bookRewards.length;
  const buddyNames = ['蹲坑搭子', '发呆搭子', '搞钱搭子', '放风搭子'];
  const breakNames = { toilet: '带薪如厕', fish: '带薪摸鱼', daydream: '带薪发呆' };
  const breakKinds = Object.keys(breakNames);
  // Fortune indices are stored on receipts. Append new sets and keep old indices readable.
  const legacyFortuneCount = 9;
  const fortunes = [
    ['大吉', '准点下班', '到点合电脑，今天的小票就打到这里。'],
    ['小吉', '末班会议取消', '空出来的时间，留给路上的晚风。'],
    ['顺心签', '会议提早收尾', '最后一页讲完，离下班刚好还有空接杯水。'],
    ['小吉', '消息发得刚好', '手头这条回完，可以收工了。'],
    ['顺风签', '下班路上有好天气', '给自己留一段慢慢走的路。'],
    ['大吉', '晚饭吃到想吃的', '今天的找零，换成一口热乎的。'],
    ['小吉', '同事等你一起走', '这次可以直接回一句「走」。'],
    ['报喜签', '下班前来了好消息', '点开最后那条消息，明早的会取消了。'],
    ['小吉', '收尾任务顺手过了', '多出来的几分钟，留给自己。'],
    ['上上签', '准点下班', '电脑一合，今天收工。'],
    ['小吉', '今晚自在', '那条消息明天再回也行。'],
    ['顺风签', '会议取消', '空出来的时间，留给路上的晚风。'],
    ['如意签', '平安下班', '平平常常的一天，也值得好好吃顿饭。'],
    ['上上签', '散会刚好到点', '最后一句是「今天到这儿」，包也背好了。'],
    ['上上签', '准点收工', '打卡机一响，刚好赶上你那班车。'],
    ['吉签', '偷得片刻闲', '杯子还温着，刚好慢慢喝完。'],
    ['上签', '末班会议取消', '点开会议通知，最后一行是「已取消」。'],
    ['吉签', '有人等你下班', '搭子问「走吗」，你的包已经背好了。'],
    ['上签', '晚饭有伴', '同事追到电梯口，问你要不要一起去吃粉。'],
    ['上上签', '爱吃的还有一份', '排到你时，阿姨刚端出你爱吃的那道菜。'],
    ['吉签', '茶水间掉落零食', '去接水的时候，同事往你手里塞了块小饼干。'],
    ['上签', '今晚清静', '发出最后一句「收到」，下一声响是微波炉叮。'],
    ['上上签', '一路绿灯', '平常最久的那个路口，今天抬脚就能过。'],
    ['吉签', '晚霞正好', '刚出楼门，整条街都被照成了橘子色。'],
    ['上签', '地铁有座', '车门一开，靠边的空位刚好留给你。'],
    ['上上签', '一稿就过', '对方回了四个字：「这版可以。」'],
    ['吉签', '下班撸猫', '它把脑袋往你手心一顶。行，包等会儿再放。'],
    ['上签', '刚好赶上', '一路小跑到站台，司机还给你留着门。'],
    ['上上签', '奶茶有人请', '下午那杯奶茶，同事顺手给你也点上了。'],
    ['吉签', '回家有热饭', '每天上班的小盼头，就是回家掀开锅盖的那一下。'],
    ['上签', '耳机懂你', '下班的歌单一开，第一首就是你想听的。'],
    ['上上签', '周报少写一页', '刚开好文档，群里说「这周口头说说就行」。'],
    ['吉签', '电梯已到', '才伸手按键，电梯就叮了一声。今天这趟刚好接你。'],
    ['上签', '下班去约会', '手机亮了两下：「老地方，给你留了靠窗的位置。」'],
    ['吉签', '面包刚出炉', '路过面包店，纸袋递到手里还暖着。'],
    ['上上签', '约球成局', '群里最后一个人回了个「到」，球鞋总算没白带。'],
    ['吉签', '晚风搭子', '今天走慢一点吧。河边那排树，正好一路给你扇风。'],
    ['上签', '一人食开席', '挑张小桌，把最爱吃的那道菜点给自己。'],
    ['吉签', '快乐补给站', '烤红薯掰开冒热气，今天的快乐得用两只手捧。'],
    ['上上签', '赶上开场', '找到座位，灯刚暗下来，第一声鼓点正好落下。'],
    ['上签', '散步闻桂香', '回家拐了个弯，发现墙角那丛桂花开了。'],
    ['吉签', '纯过日子', '番茄切两半，鸡蛋打进碗。今晚的大事就这件。'],
    ['上签', '书店留了灯', '推开门，昨天没看完的那本书还在老位置。'],
    ['上上签', '出门见彩虹', '雨刚停，有人指了指天。你抬头，也分到一整道彩虹。'],
    ['吉签', '通勤有彩蛋', '公交拐过街角，窗玻璃里刚好装下一轮圆月亮。'],
    ['上签', '和朋友碰头', '隔着马路已经看见对方，绿灯一亮，两个人都笑了。'],
    ['吉签', '回家窝沙发', '包往旁边一放，靠垫往腰后一塞。好，今晚就坐这儿。'],
    ['上上签', '日落刚开场', '走出楼门那一下，天边还是粉的。来得及看完。'],
    ['上签', '冰箱有惊喜', '拉开冷冻层，上回给自己留的小雪糕还在。'],
    ['吉签', '给今天收个尾', '鱼店长把小票递过来：今天就忙到这儿，路上慢慢走。'],
    ['吉签', '下班撸狗', '牵引绳刚响，它已经在门口转了两圈。走，去遛弯。'],
    ['上签', '又是搞钱的一天', '打开电脑，先把今天最要紧的那件事搞定。'],
    ['吉签', '工作日摄入快乐', '同事掰了半块巧克力给你，刚好配手边的咖啡。'],
    ['上签', '工位有春天', '养了半个月的绿萝，今天悄悄冒了片新叶。'],
    ['上上签', '撤回得刚好', '错别字刚发出去，手比已读快了一步。'],
    ['吉签', '摸鱼一分钟', '转转椅子，看看窗外。那朵云怎么越看越像虾饺？'],
    ['上签', '搞钱搭子到位', '卡了半天的表格，隔壁工位教你一招就算完了。'],
    ['吉签', '今日宜发呆', '等进度条的这会儿，正好想清楚午饭吃什么。'],
    ['上上签', '灵感来串门', '刚起身去接水，标题自己蹦出来了。'],
    ['吉签', '早餐趁热吃', '豆浆刚好晾到能喝，饭团咬开还是热的。'],
    ['上签', '午休睡得香', '醒得比闹钟早一分钟，还能慢慢伸个懒腰。'],
    ['上上签', '今天有人接话', '你在会上刚说完，有人接了一句「我也试过」。'],
    ['吉签', '上班的小盼头', '抽屉拉开，昨天给自己留的那包栗子还在。'],
    ['上签', '极简开会', '议程只有一行。把这件事定了，大家就散会。'],
    ['吉签', '工位听歌自由', '耳机还有电，你爱听的那段前奏刚好响起。'],
    ['上签', '给自己留一口', '到茶水间切蛋糕，先给自己挑块有草莓的。'],
    ['上上签', '准时吃上午饭', '刚把饭端稳，饭搭子已经替你占好了座。'],
    ['吉签', '今天有点手气', '自助餐夹到最后一只虾，勺底还藏着一只。'],
    ['上签', '事情有回音', '等了两天的那封邮件，今天终于有了准话。'],
    ['吉签', '鱼店长请客', '今天店里请你发一分钟呆。我看店，你看云。'],
    ['上签', '顺手帮上忙', '你存的那张操作截图，刚好解了同事的急。'],
    ['上上签', '空出半小时', '原定的会提前讲完，日历上多出一小块空白。'],
    ['吉签', '下班看电影', '买到中间那排的票，爆米花也刚出锅。'],
    ['上签', '通勤有个好开头', '常去的早餐摊还记得，你的煎饼要多放葱。']
  ];
  const currentFortuneStart = 14;
  const themes = ['neon', 'warm', 'mono'];
  const quotes = [
    '喝口水，给自己充个电。',
    '发会儿呆，也是一种休息。',
    '杯子里的茶还热着，慢慢喝。',
    '事情一件件做，时间一格格走。',
    '今天的任务做完，就把电脑合上。',
    '鼠标还在动，我在想晚饭。',
    '刚才看起来很专心？我在等水开。',
    '工位上那杯水，比我先凉快下来。'
  ];
  const offQuotes = [
    '今天辛苦啦，休息一下吧。',
    '收拾一下，路上慢慢走。',
    '下班的风，等你出门。',
    '工位留给椅子，晚风留给你。',
    '电脑合上，晚饭开场。',
    '今天的消息，回到这儿。'
  ];

  const cardStates = {
    working: {
      label: '上班中',
      titles: ['爽班选手', '带薪高雅人士', '大脑降噪中', '工位主理人', '准点下班预备役', '午后续命选手', '慢慢开工选手'],
      quote: '喝口水，给自己充个电。'
    },
    off: { label: '已下班', titles: ['体面牛马', '今日顺利收工'], quote: '今天辛苦啦，休息一下吧。' },
    weekend: { label: '周末', titles: ['周末放松选手'], quote: '周末给自己留点空。' },
    late: { label: '深夜', titles: ['夜灯下的打工人'], quote: '夜深了，记得留一点时间休息。' }
  };

  const settings = {
    onTime: '09:00', offTime: '18:00', salary: null, theme: 'neon', motion: true, sound: true,
    checkinDays: [], openedPages: [], rewardOrder: [], drawnPicks: []
  };
  const timePattern = /^(?:[01]\d|2[0-3]):[0-5]\d$/;
  const salaryPattern = /^\d{1,7}(?:\.\d{1,2})?$/;
  const pad = (n) => String(n).padStart(2, '0');
  const money = (n) => '¥' + n.toFixed(2).replace(/\B(?=(\d{3})+\.)/g, ',');
  const miniTool = () => window.xhs && window.xhs.miniTool;
  const can = (method) => !!miniTool() && typeof miniTool()[method] === 'function';
  const motionMethods = ['startGyroscope', 'stopGyroscope', 'onGyroscopeChange', 'offGyroscopeChange'];

  let view = 'settings';
  let sharedCard = null;
  let dayLog = null;
  let lastSettlement = null;
  let settingsOrigin = null;
  let settingsScroll = 0;
  let lastRenderState = '';
  let stampedDate = '';
  let receiptPhase = 'closed';
  let fortuneTimer = 0;
  let fortuneDrawDate = '';
  let tomorrowTimer;
  let cupFeedbackTimer;
  let gyro = null;
  let gyroUnavailableDate = '';
  let stampTimer = 0;
  let paperDrag = null;
  let timerId = 0;
  let calendar = null;
  let cardSession = 0;
  let imageContext;
  let cardBusy = false;
  let nativeShareBusy = false;
  let soundContext;
  const sampleBuffers = {};
  let activeSample;
  let soundOutput;
  let muteRevision = 0;
  let recordingScript;
  let recordingSequence = 0;

  function loadShopRecordings() {
    if (!recordingScript) {
      recordingScript = new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = './shop-sounds.js';
        script.onload = resolve;
        script.onerror = () => {
          script.remove();
          recordingScript = null;
          reject(new Error('Sound file unavailable'));
        };
        document.head.appendChild(script);
      });
    }
    return recordingScript;
  }

  function recordedBuffer(kind) {
    if (!sampleBuffers[kind]) {
      sampleBuffers[kind] = loadShopRecordings()
        .then(() => decodeShopRecording(soundContext, kind))
        .catch(error => {
          delete sampleBuffers[kind];
          throw error;
        });
    }
    return sampleBuffers[kind];
  }
  let client = null;
  let storageReady;
  let pendingWrite = Promise.resolve();
  let writeTimedOut = false;
  let checkinStorage = 'unavailable';
  let confirmedCheckinDays = [];

  function message(id, value) {
    const element = byId(id);
    if (element.textContent !== value) element.textContent = value;
    element.hidden = !value;
  }

  function updateText(id, value) {
    const element = byId(id);
    if (element.textContent !== value) element.textContent = value;
  }

  function call(method, options, wait) {
    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        const error = new Error(method);
        error.timedOut = true;
        reject(error);
      }, wait);
      Promise.resolve().then(() => miniTool()[method](options)).then((result) => {
        clearTimeout(timeout);
        if (result && typeof result.errMsg === 'string' && result.errMsg.indexOf(':fail') !== -1) {
          reject(result);
        } else {
          resolve(result);
        }
      }, (error) => {
        clearTimeout(timeout);
        reject(error);
      });
    });
  }

  function getVersion(launchOptions) {
    const env = launchOptions && launchOptions.miniToolEnv;
    const value = env && env.buildVersion;
    if ((typeof value !== 'string' && typeof value !== 'number') || !/^[1-9]\d{6,}$/.test(String(value))) {
      return null;
    }
    const build = Number(value);
    return Number.isSafeInteger(build) ? Math.floor(build / 1000) : null;
  }

  function applyWindowInfo(info) {
    if (!info) return;
    const safeTop = info.safeArea && info.safeArea.top;
    let top = Number.isFinite(safeTop) && safeTop > 0 ? safeTop : 0;
    const buttons = info.menuButtons || {};
    const visible = (rect) => rect && rect.width > 0 && rect.height > 0 && Number.isFinite(rect.bottom);
    const rects = visible(buttons.capsule) ? [buttons.capsule] : [buttons.back, buttons.me, buttons.share];
    rects.forEach((rect) => { if (visible(rect)) top = Math.max(top, rect.bottom); });
    if (top > 0) document.documentElement.style.setProperty('--native-top', top + 'px');
    else document.documentElement.style.removeProperty('--native-top');
  }

  let windowQuery = 0;
  async function refreshWindowInfo() {
    if (client < 9490 || !can('getWindowInfo')) return;
    const query = ++windowQuery;
    try {
      const info = await call('getWindowInfo', {}, 1200);
      if (query === windowQuery) applyWindowInfo(info);
    } catch (error) {
      // The launch snapshot and CSS safe areas remain in effect.
    }
  }

  function parseSnapshot(raw) {
    if (typeof raw !== 'string' || raw.length > 2048) return null;
    try {
      if (encodeURIComponent(raw).replace(/%[\dA-F]{2}/g, '_').length > 2048) return null;
      const value = JSON.parse(raw);
      if (!value || ![1, 2, 3, 4].includes(value.version) || typeof value.status !== 'string' ||
          !Object.prototype.hasOwnProperty.call(cardStates, value.status)) return null;
      if (!cardStates[value.status].titles.includes(value.title) ||
          typeof value.date !== 'string' || !/^\d{4}\.\d{2}\.\d{2}$/.test(value.date)) return null;
      const modern = value.version === 4;
      if (modern) {
        if (typeof value.off !== 'boolean' || typeof value.showTime !== 'boolean' ||
            typeof value.showAmount !== 'boolean' || (!value.showTime && !value.showAmount)) return null;
      } else if (!Number.isInteger(value.remainingSeconds) ||
          value.remainingSeconds < 0 || value.remainingSeconds > 90000) return null;
      const off = modern ? value.off : value.remainingSeconds === 0;
      if (((value.status === 'off' || value.status === 'weekend') && !off) ||
          (value.status === 'working' && off)) return null;
      if (value.version < 3 && (!Number.isInteger(value.workedMinutes) ||
          value.workedMinutes < 0 || value.workedMinutes > 480 ||
          (value.status === 'weekend' && value.workedMinutes !== 0))) return null;
      const breaks = modern ? projectBreaks(value.breaks, value.showTime, value.showAmount) :
        value.version >= 2 ? cleanBreaks(value.breaks, value.version === 3 || validCents(value.cents)) : {};
      if (modern && !value.showTime && breakSummary(breaks).cents === null) return null;
      return {
        status: value.status,
        title: value.title,
        buddy: modern && buddyNames.includes(value.buddy) ? value.buddy : null,
        date: value.date,
        remainingSeconds: modern ? (off ? 0 : 3601) : value.remainingSeconds,
        theme: themes.includes(value.theme) ? value.theme : 'neon',
        showTime: !modern || value.showTime,
        breaks,
        fortune: value.version >= 2 && validFortune(value.fortune) ? value.fortune : null
      };
    } catch (error) {
      return null;
    }
  }

  function readSnapshot(options) {
    if (!options) return null;
    // The document specifies the payload key and launch API, but not the returned field path.
    const env = options.miniToolEnv;
    return parseSnapshot(options.miniToolSnapshotInfo) || parseSnapshot(env && env.miniToolSnapshotInfo);
  }

  async function initialize() {
    const options = window.xhs && window.xhs.launchOptions;
    client = getVersion(options);
    sharedCard = readSnapshot(options);
    if (options && options.miniToolEnv) applyWindowInfo(options.miniToolEnv.windowInfo);
    if (sharedCard) show('card', false);
    const knownPreferences = client === null ? null : readPreferences();
    if ((client === null || !sharedCard) && can('getLaunchOptions')) {
      try {
        const result = await call('getLaunchOptions', {}, 1200);
        if (client === null) client = getVersion(result);
        if (result && result.miniToolEnv && result.miniToolEnv.windowInfo) {
          applyWindowInfo(result.miniToolEnv.windowInfo);
        }
        if (!sharedCard) {
          sharedCard = readSnapshot(result);
          if (sharedCard) show('card', false);
        }
      } catch (error) {
        // Absent async launch data does not prevent a normal start.
      }
    }
    refreshWindowInfo();
    const canPersist = await (knownPreferences || readPreferences());
    checkinStorage = canPersist ? 'ready' : 'unavailable';
    startTimeInput.disabled = false;
    timeInput.disabled = false;
    salaryInput.disabled = false;
    themeButtons.forEach((button) => { button.disabled = false; });
    byId('start').disabled = false;
    bookEntries.forEach(button => { button.disabled = false; });
    byId('startup-message').hidden = true;
    byId('make-own').disabled = false;
    if (!sharedCard) {
      if (dayLog && dayLog.fortune && addCheckin(dateInfo(new Date()))) rememberSettings();
      showOwnCard(false);
    } else {
      byId('storage-message').hidden = true;
    }
    return canPersist;
  }

  async function readPreferences() {
    if (client < 9460 || !can('getStorage') || !can('setStorage')) {
      message('storage-message', '当前环境只保留本次设置。');
      return false;
    }
    try {
      const result = await call('getStorage', { key: storageKey, encrypt: true }, 1500);
      if (!result || result.errMsg !== 'getStorage:ok') throw new Error('getStorage');
      if (result.data === '' || result.data === null) return true;
      const saved = JSON.parse(result.data);
      if (!saved || typeof saved.offTime !== 'string' || !timePattern.test(saved.offTime) ||
          (saved.salary !== null && !(typeof saved.salary === 'number' && salaryPattern.test(String(saved.salary)))) ||
          !themes.includes(saved.theme) || typeof saved.motion !== 'boolean') {
        throw new Error('Invalid settings');
      }
      settings.offTime = saved.offTime;
      settings.onTime = timePattern.test(saved.onTime) && saved.onTime < saved.offTime
        ? saved.onTime : saved.offTime <= '09:00' ? '00:00' : '09:00';
      settings.salary = saved.salary;
      settings.theme = saved.theme;
      settings.motion = saved.motion;
      // Preserve intentional mutes when combining the older per-action controls.
      settings.sound = ['sound', 'doorSound', 'coinSound', 'printSound', 'fortuneSound', 'mascotSound']
        .every(key => saved[key] !== false);
      settings.checkinDays = Array.isArray(saved.checkinDays)
        ? Array.from(new Set(saved.checkinDays.filter(validCheckinDay))).slice(0, checkinGoal) : [];
      confirmedCheckinDays = settings.checkinDays.slice();
      const earned = Math.floor(settings.checkinDays.length / stampsPerPage);
      const opened = Array.isArray(saved.openedPages) ? saved.openedPages : saved.bonusOpened === true ? [0] : [];
      settings.openedPages = [...new Set(opened.filter(i => Number.isInteger(i) && i >= 0 && i < earned))];
      let migratedOrder = false;
      if (Array.isArray(saved.rewardOrder) && saved.rewardOrder.length === bookRewards.length &&
          new Set(saved.rewardOrder).size === bookRewards.length &&
          saved.rewardOrder.every(i => Number.isInteger(i) && i >= 0 && i < bookRewards.length)) {
        settings.rewardOrder = saved.rewardOrder;
      } else if (settings.openedPages.length) {
        // Earlier versions bound each opened page to its original catalogue entry.
        settings.rewardOrder = shuffleLetters(settings.openedPages);
        migratedOrder = true;
      }
      settings.drawnPicks = Array.isArray(saved.drawnPicks)
        ? [...new Set(saved.drawnPicks.filter(isCurrentPick))] : [];
      const lastPick = saved.dayLog && saved.dayLog.fortunePick;
      if (saved.dayLog && saved.dayLog.fortune && isCurrentPick(lastPick) && !settings.drawnPicks.includes(lastPick)) {
        settings.drawnPicks.push(lastPick);
      }
      const now = new Date();
      // A theme can be saved before the first run. Older settings may omit dayLog.
      dayLog = restoreDay(saved.dayLog, dateInfo(now).cardDate, now.getTime());
      if (migratedOrder) rememberSettings();
      return true;
    } catch (error) {
      message('storage-message', '读取上次设置失败，本次设置仅在当前页面使用。');
      return false;
    }
  }

  function rememberSettings() {
    const checkinDays = settings.checkinDays.slice();
    const data = JSON.stringify(Object.assign({}, settings, { dayLog }));
    pendingWrite = pendingWrite.then(async () => {
      if (!await storageReady || writeTimedOut) return;
      try {
        const result = await call('setStorage', { key: storageKey, data, encrypt: true }, 1600);
        if (!result || result.errMsg !== 'setStorage:ok') throw new Error('setStorage');
        checkinStorage = 'ready';
        confirmedCheckinDays = checkinDays;
        message('storage-message', '');
      } catch (error) {
        writeTimedOut = !!(error && error.timedOut);
        checkinStorage = 'pending-save';
        message('storage-message', '暂未确认保存，当前页面仍保留你的操作。');
      }
      if (view === 'card' && !sharedCard && dayLog) renderCheckin(dateInfo(new Date()));
    });
  }

  function dateInfo(now) {
    const year = now.getFullYear();
    const month = now.getMonth();
    const day = now.getDate();
    const key = year + '-' + month + '-' + day;
    if (calendar && calendar.key === key) return calendar;
    const weekday = now.getDay();
    let weekdays = 0;
    const monthLength = new Date(year, month + 1, 0).getDate();
    for (let d = 1; d <= monthLength; d += 1) {
      const dow = new Date(year, month, d).getDay();
      if (dow >= 1 && dow <= 5) weekdays += 1;
    }
    calendar = {
      key,
      dayLabel: '周' + '日一二三四五六'[weekday],
      cardDate: year + '.' + pad(month + 1) + '.' + pad(day),
      weekend: weekday === 0 || weekday === 6,
      dayNumber: Math.floor(Date.UTC(year, month, day) / 86400000),
      weekdays
    };
    return calendar;
  }

  function formatTime(seconds) {
    return [Math.floor(seconds / 3600), Math.floor(seconds % 3600 / 60), seconds % 60].map(pad).join(':');
  }

  function workTitle(now, status, remaining) {
    if (status !== 'working') return cardStates[status].titles[0];
    if (remaining <= 3600) return cardStates.working.titles[0];
    if (now.getHours() >= 12) return cardStates.working.titles[1];
    return cardStates.working.titles[now.getHours() < 10 ? 2 : 3];
  }

  function today(now) {
    const date = dateInfo(now);
    const parts = settings.offTime.split(':').map(Number);
    const end = new Date(now.getTime());
    end.setHours(parts[0], parts[1], 0, 0);
    const startParts = settings.onTime.split(':').map(Number);
    const start = new Date(now.getTime());
    start.setHours(startParts[0], startParts[1], 0, 0);
    const remaining = end.getTime() - now.getTime();
    const off = remaining <= 0;
    const remainingSeconds = Math.max(0, Math.ceil(remaining / 1000));
    const status = date.weekend ? 'weekend' : now.getHours() >= 22 ? 'late' : off ? 'off' : 'working';
    const lines = off ? offQuotes : quotes;
    return {
      date,
      off,
      endAt: end.getTime(),
      breakHours: start.getTime() === end.getTime()
        ? '下班设为 00:00，当天没有可计时时段。'
        : '周一至周五 ' + settings.onTime + '–' + settings.offTime + ' 可计时',
      canBreak: !date.weekend && !off && now >= start,
      rate: settings.salary === null ? null : settings.salary / date.weekdays / paidSecondsPerDay,
      status,
      title: workTitle(now, status, remainingSeconds),
      remainingSeconds: date.weekend ? 0 : remainingSeconds,
      quote: status === 'working' || status === 'off'
        ? lines[Math.floor(now.getTime() / 15000) % lines.length]
        : cardStates[status].quote
    };
  }

  function receiptTitle(card, buddy) {
    return buddy ? buddy + (hasOffStamp(card) ? '已下线' : '') : card.title;
  }

  function hasOffStamp(card) {
    return card.status !== 'weekend' && card.remainingSeconds === 0;
  }

  function cardTime(card) {
    if (card.status === 'weekend') return { label: '周末休息', text: '慢慢来', clock: false };
    if (card.remainingSeconds === 0) return { label: '状态', text: '已下班', clock: false };
    return { label: '距离下班还有', text: formatTime(card.remainingSeconds), clock: true };
  }

  function validCents(value) {
    return Number.isInteger(value) && value >= 0 && value <= 1000000000;
  }

  function validBreakSeconds(seconds) {
    return Number.isInteger(seconds) && seconds >= 0 && seconds <= maxRecordSeconds;
  }

  function projectBreaks(records, showTime, showAmount) {
    const result = {};
    if (!records || typeof records !== 'object') return result;
    breakKinds.forEach((kind) => {
      const record = records[kind];
      if (!record) return;
      const selected = {};
      if (showTime && validBreakSeconds(record.seconds)) selected.seconds = record.seconds;
      if (showAmount && validCents(record.cents)) selected.cents = record.cents;
      if (Object.keys(selected).length) result[kind] = selected;
    });
    return result;
  }

  function cleanBreaks(records, includeIncome) {
    const clean = {};
    if (!records || typeof records !== 'object') return clean;
    breakKinds.forEach((kind) => {
      const record = records[kind];
      if (!record || !validBreakSeconds(record.seconds)) return;
      clean[kind] = { seconds: record.seconds, cents: includeIncome && validCents(record.cents) ? record.cents : null };
    });
    return clean;
  }

  function emptyDay(date) {
    return { date, buddy: null, fortune: false, fortunePick: null, records: {}, active: null };
  }

  function restoreDay(saved, date, now) {
    const log = emptyDay(date);
    if (!saved) return log;
    const sameDay = saved.date === date;
    if (sameDay) {
      log.buddy = buddyNames.includes(saved.buddy) ? saved.buddy : null;
      log.fortune = saved.fortune === true;
      if (log.fortune && validFortune(saved.fortunePick)) log.fortunePick = saved.fortunePick;
      log.records = cleanBreaks(saved.records, true);
    }
    const active = saved.active;
    if (!active || !breakKinds.includes(active.kind) || !Number.isInteger(active.start) ||
        !Number.isInteger(active.endAt) || active.start > now || active.endAt <= active.start ||
        active.endAt - active.start > maxRecordSeconds * 1000 ||
        (active.rate !== null && (!Number.isFinite(active.rate) || active.rate < 0 || active.rate > 20))) return log;
    const timeOnly = active.timeOnly === true;
    const todayStart = new Date(now).setHours(0, 0, 0, 0);
    // A time-only session follows the user across midnight into the receipt on the day it ends.
    if (sameDay || (timeOnly && active.endAt > todayStart)) {
      log.active = Object.assign({}, active, { rate: timeOnly ? null : active.rate, timeOnly });
    }
    return log;
  }

  function breakSummary(records) {
    const totals = { seconds: 0, cents: null };
    breakKinds.forEach((kind) => {
      const record = records[kind];
      if (!record) return;
      if (validBreakSeconds(record.seconds)) totals.seconds += record.seconds;
      if (validCents(record.cents)) totals.cents = (totals.cents || 0) + record.cents;
    });
    return totals;
  }

  function durationText(seconds) {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor(seconds % 3600 / 60);
    return (hours ? hours + ' 小时 ' : '') +
      (hours || minutes ? minutes + ' 分 ' : '') + seconds % 60 + ' 秒';
  }

  function receiptValue(record) {
    const parts = [];
    if (Number.isFinite(record.seconds)) parts.push(durationText(record.seconds));
    if (Number.isFinite(record.cents)) parts.push(money(record.cents / 100));
    return parts.join(' · ');
  }

  function currentBreakTotals(active, now) {
    const seconds = Math.max(0, Math.floor((Math.min(now, active.endAt) - active.start) / 1000));
    const cents = active.rate === null ? null : Math.round(seconds * active.rate * 100);
    return { seconds, cents };
  }

  function addBreakTotals(previous, { seconds, cents }) {
    return {
      seconds: Math.min(maxRecordSeconds, seconds + (previous ? previous.seconds : 0)),
      cents: cents === null && (!previous || previous.cents === null) ? null :
        Math.min(1000000000, (cents || 0) + (previous && previous.cents || 0))
    };
  }

  function settleBreak(now, manual) {
    const active = dayLog.active;
    dayLog.active = null;
    const { seconds, cents } = currentBreakTotals(active, now);
    const previous = dayLog.records[active.kind];
    if (seconds) dayLog.records[active.kind] = addBreakTotals(previous, { seconds, cents });
    lastSettlement = { active, previous, seconds, cents, manual };
    rememberSettings();
  }

  function undoSettlement() {
    const now = Date.now();
    const settlement = lastSettlement;
    if (!settlement || !canUndoSettlement(now)) return;
    const { active, previous } = settlement;
    cancelReceiptExport();
    if (previous) dayLog.records[active.kind] = previous;
    else delete dayLog.records[active.kind];
    dayLog.active = Object.assign({}, active, { endAt: active.timeOnly ? active.endAt : today(new Date(now)).endAt });
    lastSettlement = null;
    rememberSettings();
    syncCountdown();
    breakButtons.find(button => button.dataset.break === active.kind).focus();
  }

  function canUndoSettlement(now) {
    return !!lastSettlement && lastSettlement.manual && !dayLog.active &&
      now < lastSettlement.active.endAt && (lastSettlement.active.timeOnly || today(new Date(now)).canBreak);
  }

  function syncDay(card, now) {
    if (!dayLog || dayLog.date !== card.date.cardDate) {
      if (dayLog) {
        cancelFortuneAnimation();
        cancelReceiptExport();
        setReceiptPhase('closed');
        receiptTime.checked = true;
        receiptIncome.checked = false;
      }
      lastSettlement = null;
      dayLog = restoreDay(dayLog, card.date.cardDate, now);
    }
    if (!dayLog.buddy) {
      dayLog.buddy = buddyNames[Math.floor(Math.random() * buddyNames.length)];
      rememberSettings();
    }
    if (dayLog.active && now >= dayLog.active.endAt) settleBreak(now, false);
  }

  function toggleBreak(kind) {
    if (sharedCard || view !== 'card') return;
    const now = new Date();
    const card = today(now);
    syncDay(card, now.getTime());
    if (dayLog.active && dayLog.active.kind === kind) {
      settleBreak(now.getTime(), true);
      if (kind === 'toilet') playSound('toiletEnd');
      pulse();
    } else if (!dayLog.active) {
      cancelReceiptExport();
      lastSettlement = null;
      const timeOnly = !card.canBreak;
      dayLog.active = {
        kind, start: now.getTime(), endAt: timeOnly ? now.getTime() + maxRecordSeconds * 1000 : card.endAt,
        rate: timeOnly ? null : card.rate, timeOnly
      };
      rememberSettings();
      playSound(kind);
      pulse();
    }
    syncCountdown();
  }

  function renderBreaks(card, now) {
    const active = dayLog.active;
    byId('break-panel').dataset.timing = String(!!active);
    byId('break-mute').hidden = typeof AudioContextType !== 'function';
    byId('break-mute').setAttribute('aria-pressed', String(settings.sound));
    updateText('break-mute', settings.sound ? '音效已开' : '音效已关');
    updateText('shift-settings', '工作日 ' + settings.onTime + '–' + settings.offTime + ' · 修改');
    byId('shift-settings').setAttribute('aria-label', '修改工作时间，当前为 ' + settings.onTime + ' 至 ' + settings.offTime);
    breakButtons.forEach((button) => {
      const selected = !!active && active.kind === button.dataset.break;
      button.disabled = !!active && !selected;
      button.setAttribute('aria-pressed', String(selected));
      const label = selected ? '结束' + breakNames[active.kind].slice(2) : breakNames[button.dataset.break];
      const text = button.querySelector('.break-label');
      if (text.textContent !== label) text.textContent = label;
    });
    byId('break-live').hidden = !active;
    updateText('break-note', active ? (active.timeOnly ? '本次只记时长。再点同一项结束。' : '再点同一项，结束并记进小票。') :
      card.canBreak ? '点一项开始计时。' : '点一项开始计时。休息时段只记时长。');

    const settlement = lastSettlement;
    byId('break-result').hidden = !settlement;
    byId('undo-result').hidden = !canUndoSettlement(now);
    if (settlement) {
      const name = breakNames[settlement.active.kind].slice(2);
      const detail = durationText(settlement.seconds) +
        (settlement.cents === null ? '' : ' · 约 ' + money(settlement.cents / 100));
      const summary = settlement.seconds ? name + ' ' + detail + '，已记进今日小票。' : '计时已结束，不满 1 秒未记入。';
      updateText('result-summary', summary);
      updateText('break-announcement', summary);
    } else if (active) {
      updateText('break-announcement', breakNames[active.kind] + '计时中。');
    } else {
      updateText('break-announcement', '');
    }
  }

  function renderLiveBreak(now) {
    const active = dayLog.active;
    if (!active) return;
    const totals = currentBreakTotals(active, now);
    updateText('break-timer', formatTime(totals.seconds));
    byId('break-live-amount').hidden = totals.cents === null;
    if (totals.cents !== null) updateText('break-live-amount', '约 ' + money(totals.cents / 100));
  }

  function validFortune(index) {
    return Number.isInteger(index) && index >= 0 && index < fortunes.length;
  }

  function dailyFortune(date, first, count) {
    return first + (date.dayNumber % count + count) % count;
  }

  function isCurrentPick(index) {
    return validFortune(index) && index >= currentFortuneStart;
  }

  function pickFortune() {
    const total = fortunes.length - currentFortuneStart;
    const all = Array.from({ length: total }, (_, i) => currentFortuneStart + i);
    let candidates = all.filter(i => !settings.drawnPicks.includes(i));
    if (!candidates.length) {
      const last = settings.drawnPicks[settings.drawnPicks.length - 1];
      candidates = all.filter(i => i !== last);
      settings.drawnPicks = [];
    }
    const choice = candidates[Math.floor(Math.random() * candidates.length)];
    settings.drawnPicks.push(choice);
    return choice;
  }

  function drawnFortune(date) {
    if (!dayLog.fortune || fortuneDrawDate === date.cardDate) return null;
    if (dayLog.fortunePick !== null) return dayLog.fortunePick;
    return dailyFortune(date, 0, legacyFortuneCount);
  }

  function fortuneLabel(index) {
    return fortunes[index][0] + ' · ' + fortunes[index][1];
  }

  function validCheckinDay(key) {
    if (typeof key !== 'string' || !/^\d{4}\.\d{2}\.\d{2}$/.test(key)) return false;
    const [year, month, day] = key.split('.').map(Number);
    const date = new Date(year, month - 1, day);
    const weekday = date.getDay();
    return date.getFullYear() === year && date.getMonth() === month - 1 &&
      date.getDate() === day && weekday >= 1 && weekday <= 5;
  }

  function addCheckin(date) {
    if (checkinStorage === 'unavailable' || date.weekend || settings.checkinDays.length >= checkinGoal ||
        settings.checkinDays.includes(date.cardDate)) return false;
    settings.checkinDays.push(date.cardDate);
    return true;
  }

  const book = byId('stamp-book');
  const bookEntries = [byId('counter-book')];
  let bookPage = 0;
  let bookVisit = 0;
  let bookSending = false;
  let bookOrigin;
  let bookScroll = 0;

  const bookMap = byId('book-map');
  const groups = bookRewards.map((reward, page) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = (page * stampsPerPage + 1) + '–' + ((page + 1) * stampsPerPage);
    const dots = document.createElement('span');
    dots.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < stampsPerPage; i++) dots.appendChild(document.createElement('i'));
    button.appendChild(dots);
    button.addEventListener('click', () => selectBookPage(page));
    bookMap.appendChild(button);
    return button;
  });

  function selectBookPage(page) {
    playSound('pageTab', 1 + page * .06);
    if (bookPage === page) return;
    bookVisit++;
    bookSending = false;
    byId('include-reward').checked = false;
    byId('book-prize-title').parentElement.classList.remove('just-opened');
    message('book-share-message', '');
    bookPage = page;
    updateText('stamp-touch-hint', '盖好的鱼章可以戳一戳。');
    setCommentOptions('book', false);
    renderStampBook(dateInfo(new Date()));
  }

  function nextStampHint(date, count) {
    const when = date.weekend || date.dayLabel === '周五' ? '周一' : '明天';
    return when + '再来盖第 ' + (count + 1) + ' 枚。';
  }

  function stampToday(date) {
    const count = confirmedCheckinDays.length;
    if (count === checkinGoal) return { title: '全册已集齐', detail: '三十枚鱼章都收齐啦。' };
    if (date.weekend) return { title: '周末只抽签', detail: '周一抽签时自动盖章。' };
    if (confirmedCheckinDays.includes(date.cardDate)) {
      return { title: '今日已盖章', detail: nextStampHint(date, count) };
    }
    if (checkinStorage === 'unavailable') {
      return { title: '暂时不能保存打卡', detail: '今天仍可以抽签。请在小红书里重新打开再试。' };
    }
    if (settings.checkinDays.includes(date.cardDate)) {
      if (checkinStorage !== 'pending-save') {
        return { title: '正在保存鱼章', detail: '今日签已抽好。' };
      }
      return {
        title: '鱼章还没确认保存',
        detail: writeTimedOut ? '重新打开小工具，看看这枚章是否已保存。' : '今日签已抽好，可以重试保存鱼章。'
      };
    }
    return { title: '今天还没盖章', detail: '抽今日签时自动盖章。' };
  }

  function canRetryStamp(date) {
    return checkinStorage === 'pending-save' && !writeTimedOut &&
      settings.checkinDays.includes(date.cardDate) && !confirmedCheckinDays.includes(date.cardDate);
  }

  function renderStampBook(date) {
    const count = confirmedCheckinDays.length;
    const ready = checkinStorage !== 'unavailable';
    const stampTodayCopy = stampToday(date);
    const pending = pendingReward(count);
    const goal = (bookPage + 1) * stampsPerPage;
    const full = count >= goal;
    const revealed = ready && settings.openedPages.includes(bookPage);
    const hasDrawn = dayLog && dayLog.date === date.cardDate && dayLog.fortune;
    const caption = pending !== -1 ? '有隐藏签可以拆啦' : count === checkinGoal ? '整册集齐，翻翻你的收藏' :
      date.weekend ? '周末只抽签，周一再盖章' :
      count ? '还差 ' + (stampsPerPage - count % stampsPerPage) + ' 枚，拆下一张签' : '工作日抽签，自动盖第一枚章';
    bookEntries.forEach(button => {
      const label = button.querySelector('.book-caption');
      if (label.textContent !== caption) label.textContent = caption;
      const progress = button.querySelector('.book-count');
      const value = ready ? count + '/' + checkinGoal + ' ›' : '翻开 ›';
      if (progress.textContent !== value) progress.textContent = value;
    });
    if (book.hidden) return;
    updateText('book-total', ready ? '已盖 ' + count + ' / ' + checkinGoal + ' 枚' : '打卡进度暂未确认');
    updateText('book-today', stampTodayCopy.title + '。' + stampTodayCopy.detail);
    groups.forEach((button, page) => {
      const first = page * stampsPerPage;
      const collected = ready ? Math.max(0, Math.min(stampsPerPage, count - first)) : 0;
      button.setAttribute('aria-pressed', String(page === bookPage));
      button.setAttribute('aria-label', '第 ' + (first + 1) + ' 至 ' + (first + stampsPerPage) + ' 枚，已盖 ' + collected + ' 枚');
      Array.from(button.lastElementChild.children).forEach((dot, i) => dot.classList.toggle('inked', i < collected));
    });
    updateText('book-page', '第 ' + (goal - stampsPerPage + 1) + '–' + goal + ' 枚');
    byId('book-prev').disabled = bookPage === 0;
    byId('book-next').disabled = bookPage + 1 === bookRewards.length;
    Array.from(byId('book-stamps').children).forEach((stamp, i) => {
      const index = bookPage * stampsPerPage + i;
      const stamped = ready && index < count;
      stamp.classList.toggle('stamped', stamped);
      const button = stamp.querySelector('button');
      const ink = button.querySelector('b');
      const number = '第 ' + (index + 1) + ' 枚';
      const name = stamped ? stampNames[index] : '鱼';
      if (ink.textContent !== name) ink.textContent = name;
      const label = stamp.querySelector('span');
      if (label.textContent !== number) label.textContent = number;
      const dateLabel = stamp.querySelector('small');
      const day = stamped ? confirmedCheckinDays[index].slice(5).replace('.', '/') : '';
      if (dateLabel.textContent !== day) dateLabel.textContent = day;
      button.disabled = !stamped;
      button.setAttribute('aria-label', stamped ? number + '，' + name + '，' + confirmedCheckinDays[index] : number + '待盖章');
    });
    byId('stamp-touch-hint').hidden = !ready || count <= bookPage * stampsPerPage;
    updateText('book-prize-state', revealed ? '店长私藏 · 上上签' : ready && full ? '隐藏款 · 待拆封' : '隐藏款 · 待解锁');
    byId('book-prize-title').parentElement.dataset.mark = revealed ? letterOnPage(bookPage)[3] : '';
    updateText('book-prize-title', revealed ? letterOnPage(bookPage)[0] : full && ready ? '抽屉开了！这张你来拆' : '鱼店长的神秘抽屉');
    updateText('book-prize-copy', !ready ? '当前环境暂时无法确认打卡进度，今天也可以抽趣味签。' :
      revealed ? letterOnPage(bookPage)[1] : full ? '店长从围裙里摸出一张签，倒扣在你面前。翻过来看看？' :
      count ? '还差 ' + (goal - count) + ' 枚解锁。\n' +
        (date.weekend || hasDrawn ? nextStampHint(date, count) : '今天这枚等你来盖。') :
      '集到第 ' + goal + ' 枚章，就能打开这层抽屉。');
    const prizeHint = byId('book-prize-hint');
    prizeHint.hidden = !ready || full;
    if (!prizeHint.hidden) updateText('book-prize-hint', settings.rewardOrder.length ?
      letterOnPage(bookPage)[2] : '你的那张，我藏好啦。');
    const nextLetter = byId('book-next-letter');
    nextLetter.hidden = !revealed;
    if (revealed) {
      const remaining = (bookPage + 2) * stampsPerPage - count;
      updateText('book-next-letter', bookPage === bookRewards.length - 1 ? '全册集齐，来晒晒你的三十枚鱼章。' :
        remaining <= 0 ? '下一张也已解锁，向后翻一页吧。' :
        letterOnPage(bookPage + 1)[2] + '（还差 ' + remaining + ' 枚）');
    }
    updateText('book-action', canRetryStamp(date) ? '重试保存鱼章' :
      ready && full && !revealed ? '翻开我的隐藏签' : hasDrawn ? '查看今日签' : '抽今日签');
    const actions = sharingCapabilities();
    byId('book-sharing').hidden = !ready || count === 0 || !Object.values(actions).some(Boolean);
    if (!actions.comment || byId('book-sharing').hidden) setCommentOptions('book', false);
    byId('book-comment-album-tip').hidden = !actions.album;
    byId('book-comment-open').setAttribute('aria-disabled', String(bookSending || nativeShareBusy));
    byId('book-sharing').setAttribute('aria-busy', String(bookSending || nativeShareBusy));
    byId('book-reveal-option').hidden = !revealed;
    byId('include-reward').disabled = bookSending || !revealed;
    [['book-comment', 'comment'], ['book-save', 'album'], ['book-note', 'note']].forEach(([id, action]) => {
      byId(id).hidden = !actions[action];
      byId(id).setAttribute('aria-disabled', String(bookSending || nativeShareBusy));
    });
    updateText('book-share-caption', revealed && byId('include-reward').checked
      ? '我拆到了「' + letterOnPage(bookPage)[0] + '」，你拆到哪张？' : '我在鱼店长这里打卡了 ' + count + ' 天。');

  }

  function shuffleLetters(fixedPages) {
    const ids = bookRewards.map((_, i) => i);
    const available = ids.filter(i => !fixedPages.includes(i));
    return ids.map(i => {
      if (fixedPages.includes(i)) return i;
      const randomIndex = Math.floor(Math.random() * available.length);
      return available.splice(randomIndex, 1)[0];
    });
  }

  function letterOnPage(page) {
    return bookRewards[settings.rewardOrder[page]];
  }

  function pendingReward(count) {
    return bookRewards.findIndex((_, i) => (i + 1) * stampsPerPage <= count && !settings.openedPages.includes(i));
  }

  function openBook(event) {
    cancelReceiptExport();
    playSound('book');
    const count = confirmedCheckinDays.length;
    const pending = pendingReward(count);
    bookPage = pending >= 0 ? pending : Math.min(Math.floor(count / stampsPerPage), bookRewards.length - 1);
    updateText('stamp-touch-hint', '盖好的鱼章可以戳一戳。');
    byId('include-reward').checked = false;
    bookVisit++;
    bookSending = false;
    message('book-share-message', '');
    bookOrigin = event.currentTarget;
    bookScroll = window.scrollY;
    book.hidden = false;
    book.parentNode.classList.add('book-open');
    stopGyroscope();
    renderStampBook(dateInfo(new Date()));
    byId('book-title').focus();
    window.scrollTo(0, 0);
  }

  function closeBook() {
    if (book.hidden) return;
    book.hidden = true;
    setCommentOptions('book', false);
    byId('book-prize-title').parentElement.classList.remove('just-opened');
    book.parentNode.classList.remove('book-open');
    if (bookOrigin.hidden) byId('counter-book').focus();
    else bookOrigin.focus();
    window.scrollTo(0, bookScroll);
    syncCountdown();
  }

  function actFromBook() {
    const date = dateInfo(new Date());
    if (canRetryStamp(date)) {
      checkinStorage = 'ready';
      renderCheckin(date);
      rememberSettings();
      return;
    }
    if (checkinStorage !== 'unavailable' && confirmedCheckinDays.length >= (bookPage + 1) * stampsPerPage && !settings.openedPages.includes(bookPage)) {
      if (!settings.rewardOrder.length) settings.rewardOrder = shuffleLetters([]);
      settings.openedPages.push(bookPage);
      rememberSettings();
      playSound('unwrap');
      renderCheckin(dateInfo(new Date()));
      const envelope = byId('book-prize-title').parentElement;
      envelope.classList.remove('just-opened');
      void envelope.offsetWidth;
      envelope.classList.add('just-opened');
      byId('book-prize-state').focus();
      return;
    }
    closeBook();
    if (view !== 'card') return;
    const now = new Date();
    if (dayLog.date === dateInfo(now).cardDate && dayLog.fortune) {
      playSound('book');
    } else drawFortune();
    byId('fortune-title').focus();
    fortunePanel.scrollIntoView({block: 'center'});
  }

  function renderCheckin(date) {
    renderStampBook(date);
    const ready = checkinStorage !== 'unavailable';
    const days = confirmedCheckinDays.length;
    const stamp = stampToday(date);
    byId('fortune-checkin').hidden = false;
    updateText('checkin-progress', stamp.title + (ready ? ' · ' + days + '/' + checkinGoal : ''));
    updateText('checkin-note', stamp.detail);
    const pending = pendingReward(days);
    byId('open-fortune-bonus').hidden = !ready || pending < 0;
    const latest = settings.openedPages[settings.openedPages.length - 1];
    byId('fortune-bonus').hidden = !ready || latest === undefined;
    if (latest !== undefined) {
      updateText('last-bonus-title', '上上签 · ' + letterOnPage(latest)[0]);
      updateText('last-bonus-copy', letterOnPage(latest)[1]);
    }
  }

  function renderFortune(card) {
    const drawing = fortuneDrawDate === card.date.cardDate;
    const pick = drawnFortune(card.date);
    const drawn = pick !== null;
    drawButton.hidden = drawn;
    drawButton.setAttribute('aria-disabled', String(drawing));
    if (!drawing) fortunePanel.dataset.phase = drawn ? 'result' : 'idle';
    byId('fortune-note').hidden = !drawn;
    byId('fortune-hint').hidden = drawn;
    updateText('fortune-hint', drawing ? '正在摇签…' :
      gyro && !gyro.cancelled && gyro.hasData ? '点卡片或摇手机，都能抽签。' : '每天可以抽一签。');
    byId('fortune-result').hidden = !drawn;
    byId('fortune-grade').hidden = !drawn;
    byId('fortune-cup-button').setAttribute('aria-label', drawn ? '再摇一下签筒' : '摇签筒，抽今日签');
    renderCheckin(card.date);
    if (!drawn) return;
    const fortune = fortunes[pick];
    updateText('fortune-grade', fortune[0]);
    updateText('fortune-line', fortuneLabel(pick));
    updateText('fortune-copy', fortune[2]);
  }

  function motionWanted(date) {
    return view === 'card' && !sharedCard && !document.hidden && dayLog &&
      dayLog.date === date && receiptPhase === 'closed' && client >= 9500 &&
      gyroUnavailableDate !== date;
  }

  function stopGyroscope() {
    if (!gyro || gyro.cancelled) return;
    const sensor = gyro;
    sensor.cancelled = true;
    clearTimeout(sensor.deadline);
    try {
      sensor.api.offGyroscopeChange(sensor.listener);
    } catch (error) {
      // A detached bridge can no longer deliver useful frames.
    }
    sensor.started.then(() => call('stopGyroscope', {}, 1200)).catch(() => {}).then(() => {
      if (gyro === sensor) gyro = null;
    });
  }

  function syncGyroscope(card) {
    const date = card.date.cardDate;
    if (gyro && (gyro.date !== date || !motionWanted(date))) stopGyroscope();
    if (gyro || !motionWanted(date) || !motionMethods.every(can)) return;

    const sensor = { api: miniTool(), date, cancelled: false, hasData: false, running: false, lastStrong: null, lastShake: -Infinity };
    gyro = sensor;
    const fail = () => {
      if (sensor.cancelled) return;
      gyroUnavailableDate = date;
      stopGyroscope();
      if (view === 'card' && !sharedCard && dayLog && dayLog.date === date) renderFortune(today(new Date()));
    };
    sensor.listener = (frame) => {
      if (sensor.cancelled || !sensor.running || !motionWanted(date) || !frame ||
          ![frame.x, frame.y, frame.z].every(Number.isFinite)) return;
      if (!sensor.hasData) {
        sensor.hasData = true;
        clearTimeout(sensor.deadline);
        renderFortune(today(new Date()));
      }
      if (frame.x * frame.x + frame.y * frame.y + frame.z * frame.z < 3.3 * 3.3) return;
      const at = performance.now();
      const last = sensor.lastStrong;
      const reverses = last && last.x * frame.x + last.y * frame.y + last.z * frame.z < 0;
      sensor.lastStrong = { x: frame.x, y: frame.y, z: frame.z, at };
      if (!reverses || at - last.at >= 240 || at - sensor.lastShake < 950) return;
      sensor.lastShake = at;
      if (!dayLog.fortune) drawFortune();
      else if (fortunePanel.dataset.phase === 'result') {
        const rect = fortunePanel.getBoundingClientRect();
        if (rect.bottom > 0 && rect.top < window.innerHeight) rattleCup();
      }
    };
    sensor.started = Promise.resolve().then(() => {
      if (sensor.cancelled) throw new Error('Gyroscope cancelled');
      sensor.api.onGyroscopeChange(sensor.listener);
      return sensor.api.startGyroscope({ interval: 'ui' });
    }).then((result) => {
      if (!result || result.errMsg !== 'startGyroscope:ok') throw new Error('Gyroscope unavailable');
      sensor.running = true;
    });
    sensor.started.catch(fail);
    sensor.deadline = setTimeout(fail, 2000);
  }

  function resetTomorrow() {
    clearTimeout(tomorrowTimer);
    byId('fortune-note').classList.remove('just-flipped');
    updateText('fortune-note', '明天再来翻牌');
  }

  function flipTomorrow(event) {
    event.stopPropagation();
    if (byId('fortune-note').hidden) return;
    resetTomorrow();
    playSound('book');
    const button = event.currentTarget;
    void button.offsetWidth;
    button.classList.add('just-flipped');
    updateText('fortune-note', '明天给你留一张');
    tomorrowTimer = setTimeout(resetTomorrow, 1400);
  }

  function cancelFortuneAnimation() {
    resetTomorrow();
    clearTimeout(cupFeedbackTimer);
    message('fortune-cup-feedback', '');
    clearTimeout(fortuneTimer);
    fortuneDrawDate = '';
    fortunePanel.classList.remove('revealing', 'with-confetti');
  }

  function drawFortune() {
    if (!book.hidden) return;
    if (view !== 'card' || sharedCard || document.hidden) return;
    const now = new Date();
    const card = today(now);
    syncDay(card, now.getTime());
    if (dayLog.fortune) return;
    playSound('fortune');
    const returnFocus = document.activeElement === drawButton;
    dayLog.fortune = true;
    dayLog.fortunePick = pickFortune();
    fortuneDrawDate = card.date.cardDate;
    addCheckin(card.date);
    rememberSettings();
    const animateReveal = document.body.dataset.interactionMotion === 'on';
    const reveal = () => {
      if (fortuneDrawDate !== card.date.cardDate) return;
      fortuneDrawDate = '';
      fortunePanel.classList.add('revealing');
      const fullMotion = document.body.dataset.motion === 'full';
      if (settings.motion && fullMotion) fortunePanel.classList.add('with-confetti');
      syncCountdown();
      if (returnFocus && (document.activeElement === drawButton || document.activeElement === document.body)) {
        byId('fortune-title').focus();
      }
      fortuneTimer = setTimeout(() => fortunePanel.classList.remove('revealing', 'with-confetti'), 280);
      pulse();
    };
    if (!animateReveal) {
      reveal();
      return;
    }
    fortunePanel.dataset.phase = 'shake';
    renderFortune(card);
    fortuneTimer = setTimeout(() => {
      fortunePanel.dataset.phase = 'lift';
      fortuneTimer = setTimeout(reveal, 95);
    }, 120);
  }

  function mascotMood(card) {
    if (card.remainingSeconds === 0) return 'happy';
    if (card.remainingSeconds <= 3600) return 'ready';
    if (card.title === cardStates.working.titles[2] || card.title === '慢慢开工选手') return 'sleep';
    return 'coffee';
  }

  function storeIsOpen(card) {
    return card.status !== 'weekend' && card.remainingSeconds > 0;
  }

  function renderStoreStatus(card) {
    const open = storeIsOpen(card);
    byId('store-status').dataset.open = String(open);
    updateText('store-status-label', open ? '营业中' : '打烊');
  }

  function renderCard(card) {
    const shared = !!sharedCard;
    const panel = byId('timer-panel');
    const records = shared ? card.breaks : dayLog.records;
    const totals = breakSummary(records);
    const time = shared ? {
      label: card.showTime ? '今日摸鱼时长' : '摸鱼合计 · 估算',
      text: card.showTime ? durationText(totals.seconds) : money(totals.cents / 100),
      clock: false
    } : cardTime(card);
    const hasStamp = hasOffStamp(card);
    const mascot = byId('mascot');
    renderStoreStatus(card);
    receipt.dataset.theme = shared ? card.theme : settings.theme;
    panel.dataset.status = card.status;
    mascot.dataset.mood = mascotMood(card);
    mascot.dataset.action = !shared && dayLog.active ? dayLog.active.kind : '';
    if (!shared && hasStamp && stampedDate !== card.date.cardDate) {
      stampedDate = card.date.cardDate;
      celebrate();
    }
    updateText('work-date', shared ? card.date : card.date.cardDate + ' ' + card.date.dayLabel);
    updateText('receipt-date', shared ? card.date : card.date.cardDate);
    updateText('card-status', cardStates[card.status].label);
    const buddy = shared ? card.buddy : dayLog.buddy;
    byId('card-status').hidden = !shared && time.text === cardStates[card.status].label;
    updateText('work-title', receiptTitle(card, buddy));
    byId('work-title').className = hasStamp ? 'stamp title-stamp' : 'marker';
    updateText('timer-label', time.label);
    updateText('timer', time.text);
    byId('timer').dataset.clock = time.clock;
    updateText('quote', shared ? cardStates[card.status].quote : card.quote);
    const fortune = shared ? card.fortune : drawnFortune(card.date);
    byId('receipt-fortune').hidden = fortune === null;
    updateText('receipt-fortune-text', fortune === null ? '' : fortuneLabel(fortune));
    if (!shared) syncReceiptOptions(totals.cents !== null);
    renderReceiptRecords(records, shared);
  }

  function renderReceiptRecords(records, shared) {
    const totals = breakSummary(records);
    const showReceiptTime = shared ? sharedCard.showTime : receiptTime.checked;
    const showReceiptAmount = totals.cents !== null && (shared || receiptIncome.checked);
    const selected = shared ? records : projectBreaks(records, showReceiptTime, showReceiptAmount);
    byId('receipt-duration-row').hidden = !showReceiptTime;
    byId('receipt-total').hidden = !showReceiptAmount;
    updateText('receipt-duration', showReceiptTime ? durationText(totals.seconds) : '');
    updateText('earned', showReceiptAmount ? money(totals.cents / 100) : '');
    byId('receipt-activities').hidden = !Object.keys(selected).length;
    breakKinds.forEach((kind) => {
      const row = byId('receipt-' + kind);
      const record = selected[kind];
      row.hidden = !record;
      const value = record ? receiptValue(record) : '';
      if (row.lastElementChild.textContent !== value) row.lastElementChild.textContent = value;
    });
  }

  function renderCountdown(force) {
    const now = new Date();
    const stamp = now.getTime();
    const card = today(now);
    syncDay(card, stamp);
    const clock = cardTime(card);
    const active = dayLog.active;
    const renderState = [card.date.cardDate, card.status, card.canBreak, storeIsOpen(card),
      card.off, card.title, card.quote, active && active.kind, checkinStorage].join('|');
    if (force || renderState !== lastRenderState) {
      lastRenderState = renderState;
      renderCard(card);
      renderBreaks(card, stamp);
      if (book.hidden) syncGyroscope(card);
      renderFortune(card);
      updateCardActions();
    }
    if (!book.hidden) return;
    updateText('timer', clock.text);
    renderLiveBreak(stamp);
    const savedCents = breakSummary(dayLog.records).cents;
    const live = active ? currentBreakTotals(active, stamp) : null;
    const runningCents = live ? live.cents : null;
    const hasEstimate = savedCents !== null || runningCents !== null;
    byId('live-earnings').hidden = !hasEstimate;
    if (hasEstimate) updateText('live-amount', money(((savedCents || 0) + (runningCents || 0)) / 100));

    if (receiptPhase === 'open' && active) {
      const records = Object.assign({}, dayLog.records);
      records[active.kind] = addBreakTotals(records[active.kind], live);
      renderReceiptRecords(records, false);
    }
  }

  function syncCountdown(force = true) {
    clearTimeout(timerId);
    if (view === 'card' && !sharedCard && !document.hidden) {
      renderCountdown(force);
      timerId = setTimeout(() => syncCountdown(false), 1000 - Date.now() % 1000);
    }
  }

  const particleCanvas = byId('particles');
  const reduceMotion = typeof window.matchMedia === 'function' ?
    window.matchMedia('(prefers-reduced-motion: reduce)') : {};
  const hasAnimationFrame = typeof window.requestAnimationFrame === 'function' &&
    typeof window.cancelAnimationFrame === 'function';
  const modestDevice = (navigator.hardwareConcurrency > 0 && navigator.hardwareConcurrency <= 4) ||
    (navigator.deviceMemory > 0 && navigator.deviceMemory <= 2);
  let droppedFrames = false;
  let particleContext;
  let particleFrame = 0;
  let particleStartTimer = 0;

  function stopConfetti() {
    if (particleFrame) cancelAnimationFrame(particleFrame);
    clearTimeout(particleStartTimer);
    particleFrame = 0;
    particleCanvas.hidden = true;
    particleCanvas.width = 1;
    particleCanvas.height = 1;
  }

  function updateMotion() {
    const full = !reduceMotion.matches && !modestDevice && !droppedFrames;
    document.body.dataset.motion = full && !document.hidden ? 'full' : 'reduced';
    document.body.dataset.interactionMotion = !reduceMotion.matches && !document.hidden ? 'on' : 'off';
    motionInput.disabled = !full || !hasAnimationFrame || particleContext === null;
    message('motion-message', reduceMotion.matches ? '已跟随系统「减少动态效果」。' :
      !full ? '已为设备精简彩纸等装饰动画。' : motionInput.disabled ? '当前环境未启用彩纸动效。' : '');
    if (reduceMotion.matches || document.hidden) finishPaperDrag();
    if (!full || view !== 'card' || sharedCard || document.hidden) stopConfetti();
  }

  // Motion Prompt #015 · MIT License (c) 2026 Shohei Ohtaki · https://showheyohtaki.github.io/motion-prompt/#015
  function playConfetti() {
    if (view !== 'card' || sharedCard || document.hidden || !settings.motion || motionInput.disabled) return;
    const bounds = byId('timer-box');
    const w = bounds.clientWidth;
    const h = bounds.clientHeight;
    if (!w || !h) return;
    if (particleContext === undefined) {
      try {
        particleContext = particleCanvas.getContext('2d');
      } catch (error) {
        particleContext = null;
      }
    }
    if (!particleContext) {
      updateMotion();
      return;
    }
    const ctx = particleContext;
    const scale = Math.min(1, Math.sqrt(90000 / (w * h)));
    particleCanvas.width = Math.max(1, Math.floor(w * scale));
    particleCanvas.height = Math.max(1, Math.floor(h * scale));
    particleCanvas.hidden = false;
    const originX = particleCanvas.width * .84;
    const originY = particleCanvas.height * .58;
    const palette = getComputedStyle(document.body);
    const colors = ['--frame', '--accent', '--fortune'].map((name) => palette.getPropertyValue(name).trim());
    const bits = Array.from({ length: 24 }, (_, i) => ({
      vx: -130 + Math.random() * 185,
      vy: -55 - Math.random() * 145,
      spin: Math.random() * 10 - 5,
      width: 3 + Math.random() * 5,
      color: colors[i % colors.length]
    }));
    let start = null;
    let previous = null;
    let lastDraw = -Infinity;
    let slowFrames = 0;
    function frame(stamp) {
      if (start === null) start = stamp;
      if (previous !== null) slowFrames = stamp - previous > 45 ? slowFrames + 1 : 0;
      previous = stamp;
      const t = (stamp - start) / 1000;
      if (slowFrames >= 5) {
        droppedFrames = true;
        updateMotion();
        return;
      }
      if (t >= .85 || document.hidden) {
        stopConfetti();
        return;
      }
      if (stamp - lastDraw >= 30) {
        lastDraw = stamp;
        ctx.clearRect(0, 0, particleCanvas.width, particleCanvas.height);
        ctx.globalAlpha = Math.min(1, (.85 - t) * 4);
        bits.forEach((bit) => {
          ctx.save();
          ctx.translate(originX + bit.vx * t, originY + bit.vy * t + 160 * t * t);
          ctx.rotate(bit.spin * t);
          ctx.fillStyle = bit.color;
          ctx.fillRect(0, 0, bit.width, 4);
          ctx.restore();
        });
      }
      particleFrame = requestAnimationFrame(frame);
    }
    particleFrame = requestAnimationFrame(frame);
  }

  const soundNotes = {
    pageTab: [[0, 660, 490, .09, .105]],
    deskBell: [[0, 1120, 1130, .19, .085], [.006, 1790, 1780, .105, .03]],
    birdCall: [[0, 980, 1730, .095, .075], [.115, 1290, 1970, .105, .065]],
    stamp: [[0, 820, 560, .043, .19], [.049, 465, 300, .091, .15]],
    mascot: [[0, 545, 1080, .12, .18], [.14, 710, 1450, .14, .15]],
    fish: [[0, 410, 990, .12, .11], [.07, 510, 1190, .09, .06]],
    toilet: [[0, 520, 238, .15, .25]],
    toiletEnd: [[0, 455, 194, .19, .24]],
    daydream: [[0, 740, 750, .28, .06]],
    fortune: [[0, 1340, 820, .038, .07], [.067, 1620, 980, .036, .06], [.16, 1150, 680, .055, .075]]
  };

  function readySound() {
    if (!settings.sound || typeof AudioContextType !== 'function') return false;
    try {
      if (!soundContext) {
        soundContext = new AudioContextType();
        soundOutput = soundContext.createGain();
        soundOutput.connect(soundContext.destination);
      }
      if (soundContext.state !== 'running') return soundContext.resume().then(() => soundContext.state === 'running', () => false);
      return true;
    } catch (error) {
      return false;
    }
  }

  async function playSound(kind, pitch = 1) {
    const recording = kind === 'coin' || kind === 'print' || kind === 'door';
    const sequence = recording ? ++recordingSequence : 0;
    const revision = muteRevision;
    if (!settings.sound) return;
    const requestTime = performance.now();
    const ready = readySound();
    if (ready !== true && (!await ready || document.hidden || performance.now() - requestTime > 550)) return;
    if (muteRevision !== revision || !settings.sound) return;
    try {
      if (kind === 'unwrap' || kind === 'book') {
        if (!sampleBuffers[kind]) {
          const flip = kind === 'book';
          const sampleRate = 22050;
          const buffer = soundContext.createBuffer(1, Math.round(sampleRate * (flip ? .28 : .22)), sampleRate);
          const data = buffer.getChannelData(0);
          let lastNoise = 0;
          for (let i = 0; i < data.length; i++) {
            const t = i / sampleRate;
            const noise = Math.random() * 2 - 1;
            const burst = flip
              ? Math.exp(-24 * Math.abs(t - .12)) * Math.min(1, t / .04, (.28 - t) / .04)
              : Math.exp(-55 * Math.abs(t - .047)) + .7 * Math.exp(-70 * Math.abs(t - .14));
            data[i] = flip ? (.7 * noise + .3 * lastNoise) * .18 * burst : (noise - lastNoise) * .065 * burst;
            lastNoise = noise;
          }
          sampleBuffers[kind] = buffer;
        }
        const rustle = soundContext.createBufferSource();
        rustle.buffer = sampleBuffers[kind];
        rustle.connect(soundOutput);
        rustle.onended = () => rustle.disconnect();
        rustle.start();
        return;
      }
      if (recording) {
        const buffer = await recordedBuffer(kind);
        if (sequence !== recordingSequence || document.hidden) return;
        if (!settings.sound || muteRevision !== revision) return;
        if (activeSample) activeSample.stop();
        const source = soundContext.createBufferSource();
        source.buffer = buffer;
        source.connect(soundOutput);
        source.onended = () => {
          source.disconnect();
          if (activeSample === source) activeSample = null;
        };
        source.start();
        activeSample = source;
        return;
      }
      const time = soundContext.currentTime;
      soundNotes[kind].forEach(([delay, frequency, peak, length, volume]) => {
        const start = time + delay;
        const tone = soundContext.createOscillator();
        const gain = soundContext.createGain();
        tone.type = kind === 'birdCall' || kind === 'deskBell' || kind === 'fish' || kind === 'mascot' || kind === 'daydream' ? 'sine' : 'triangle';
        tone.frequency.setValueAtTime(frequency * pitch, start);
        tone.frequency.exponentialRampToValueAtTime(peak * pitch, start + length * .33);
        tone.frequency.exponentialRampToValueAtTime(peak * pitch * .68, start + length);
        gain.gain.setValueAtTime(.0001, start);
        gain.gain.exponentialRampToValueAtTime(volume, start + .01);
        gain.gain.exponentialRampToValueAtTime(.0001, start + length);
        tone.connect(gain);
        gain.connect(soundOutput);
        tone.onended = () => {
          tone.disconnect();
          gain.disconnect();
        };
        tone.start(start);
        tone.stop(start + length + .01);
      });
    } catch (error) {
      // The action still works when sound output is unavailable.
    }
  }

  function pulse() {
    if (!reduceMotion.matches && client >= 9500 && can('vibrateShort')) {
      call('vibrateShort', { type: 'light' }, 1000).catch(() => {});
    }
  }

  function celebrate() {
    const panel = byId('timer-panel');
    panel.classList.add('stamping');
    stampTimer = setTimeout(() => panel.classList.remove('stamping'), 820);
    if (document.body.dataset.motion === 'full') particleStartTimer = setTimeout(playConfetti, 310);
    pulse();
  }

  function applyTheme(theme) {
    document.body.dataset.theme = theme;
    themeButtons.forEach((button) => {
      button.setAttribute('aria-pressed', String(button.dataset.palette === theme));
    });
  }

  function setReceiptPhase(phase) {
    receiptPhase = phase;
    finishPaperDrag();
    const open = phase === 'open';
    receipt.hidden = !open;
    byId('print-controls').hidden = !!sharedCard;
    printButton.setAttribute('aria-expanded', String(open));
    updateText('print-label', open ? '收起小票' : '打印今日摸鱼小票');
  }

  function printReceipt() {
    if (view !== 'card' || sharedCard) return;
    const opening = receiptPhase === 'closed';
    if (!opening) cancelReceiptExport();
    setReceiptPhase(opening ? 'open' : 'closed');
    if (opening) playSound('print');
    message('card-message', '');
    syncCountdown();
  }

  function beginPaperDrag(x, y, id) {
    if (receiptPhase !== 'open' || paperDrag || document.body.dataset.interactionMotion !== 'on') return false;
    paperDrag = { x, y, id };
    receipt.classList.add('is-tilting');
    return true;
  }

  function movePaperDrag(x, y, id) {
    if (!paperDrag || paperDrag.id !== id) return;
    const cap = (angle) => Math.max(-12, Math.min(12, angle));
    const horizontal = cap((x - paperDrag.x) / 6);
    receipt.style.setProperty('--tilt-x', -cap((y - paperDrag.y) / 5) + 'deg');
    receipt.style.setProperty('--tilt-y', horizontal + 'deg');
    receipt.style.setProperty('--tilt-shadow', 2 - horizontal / 2 + 'px');
  }

  function finishPaperDrag() {
    if (!paperDrag) return;
    paperDrag = null;
    receipt.classList.remove('is-tilting');
    ['--tilt-x', '--tilt-y', '--tilt-shadow'].forEach((name) => receipt.style.removeProperty(name));
  }

  function bindPaperDrag() {
    if (typeof window.PointerEvent === 'function' && typeof paperGrip.setPointerCapture === 'function') {
      paperGrip.addEventListener('pointerdown', (event) => {
        if (event.button !== 0 || !event.isPrimary || !beginPaperDrag(event.clientX, event.clientY, event.pointerId)) return;
        paperGrip.setPointerCapture(event.pointerId);
        event.preventDefault();
      });
      paperGrip.addEventListener('pointermove', (event) => movePaperDrag(event.clientX, event.clientY, event.pointerId));
      ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((type) => {
        paperGrip.addEventListener(type, (event) => {
          if (paperDrag && paperDrag.id === event.pointerId) finishPaperDrag();
        });
      });
    } else {
      paperGrip.addEventListener('touchstart', (event) => {
        const touch = event.changedTouches[0];
        if (beginPaperDrag(touch.clientX, touch.clientY, touch.identifier)) event.preventDefault();
      }, { passive: false });
      paperGrip.addEventListener('touchmove', (event) => {
        if (!paperDrag) return;
        const touch = Array.from(event.changedTouches).find((point) => point.identifier === paperDrag.id);
        if (!touch) return;
        if (event.cancelable) event.preventDefault();
        movePaperDrag(touch.clientX, touch.clientY, touch.identifier);
      }, { passive: false });
      ['touchend', 'touchcancel'].forEach((type) => {
        paperGrip.addEventListener(type, (event) => {
          if (paperDrag && Array.from(event.changedTouches).some((touch) => touch.identifier === paperDrag.id)) finishPaperDrag();
        });
      });
      paperGrip.addEventListener('mousedown', (event) => {
        if (event.button === 0 && beginPaperDrag(event.clientX, event.clientY, 'mouse')) event.preventDefault();
      });
      window.addEventListener('mousemove', (event) => movePaperDrag(event.clientX, event.clientY, 'mouse'));
      window.addEventListener('mouseup', () => { if (paperDrag && paperDrag.id === 'mouse') finishPaperDrag(); });
    }
    window.addEventListener('blur', finishPaperDrag);
  }

  function show(next, focus) {
    recordingSequence++;
    resetMascot();
    if (activeSample) {
      activeSample.stop();
      activeSample = null;
    }
    stopConfetti();
    stopGyroscope();
    cancelFortuneAnimation();
    clearTimeout(stampTimer);
    byId('timer-panel').classList.remove('stamping');
    view = next;
    cancelReceiptExport();
    const isCard = next === 'card';
    const ownCard = isCard && !sharedCard;
    byId('store-controls').hidden = false;
    byId('store-status').hidden = !isCard;
    byId('settings').hidden = isCard;
    byId('card').hidden = !isCard;
    byId('edit-settings').hidden = !ownCard;
    byId('cancel-settings').hidden = isCard;
    byId('own-details').hidden = !ownCard;
    byId('own-play').hidden = !ownCard;
    byId('shared-label').hidden = !isCard || !sharedCard;
    byId('make-own').hidden = !isCard || !sharedCard;
    byId('storage-message').hidden = !!sharedCard || !byId('storage-message').textContent;
    message('card-message', '');
    updateMotion();
    if (isCard && sharedCard) {
      setReceiptPhase('open');
      renderCard(sharedCard);
    }
    updateCardActions();
    syncCountdown();
    if (focus) byId(next + '-title').focus();
    window.scrollTo(0, 0);
  }

  function showOwnCard(focus) {
    if (sharedCard) {
      sharedCard = null;
      setReceiptPhase('closed');
    }
    applyTheme(settings.theme);
    show('card', focus);
  }

  function showSettings(event) {
    settingsOrigin = event.currentTarget;
    settingsScroll = window.scrollY;
    startTimeInput.value = settings.onTime;
    updateText('on-time-display', startTimeInput.value);
    timeInput.value = settings.offTime;
    updateText('off-time-display', timeInput.value);
    salaryInput.value = settings.salary === null ? '' : String(settings.salary);
    motionInput.checked = settings.motion;
    soundInput.checked = settings.sound;
    byId('more-settings').open = false;
    message('form-message', '');
    show('settings', true);
  }

  function returnFromSettings() {
    applyTheme(settings.theme);
    showOwnCard(false);
    if (settingsOrigin) settingsOrigin.focus();
    window.scrollTo(0, settingsScroll);
  }

  function submitSettings(event) {
    event.preventDefault();
    if (byId('start').disabled) return;
    const time = timeInput.value;
    const startTime = startTimeInput.value;
    const salary = salaryInput.value.trim();
    if (!timePattern.test(time)) {
      message('form-message', '请输入有效的下班时间，例如 18:00。');
      timeInput.focus();
      return;
    }
    if (!timePattern.test(startTime) || startTime >= time) {
      message('form-message', '请设置同一天的班次，上班时间要早于下班时间。');
      startTimeInput.focus();
      return;
    }
    if (salary && !salaryPattern.test(salary)) {
      byId('more-settings').open = true;
      message('form-message', '月薪请填数字，保留两位小数以内。');
      salaryInput.focus();
      return;
    }
    const shiftChanged = settings.onTime !== startTime || settings.offTime !== time;
    settings.onTime = startTime;
    settings.offTime = time;
    if (shiftChanged && lastSettlement && !lastSettlement.active.timeOnly) lastSettlement.manual = false;
    if (shiftChanged && dayLog && dayLog.active && !dayLog.active.timeOnly) {
      const now = new Date();
      const card = today(now);
      const active = dayLog.active;
      if (now.getTime() >= active.endAt) settleBreak(active.endAt, false);
      else if (!card.canBreak) settleBreak(now.getTime(), false);
      else active.endAt = card.endAt;
    }
    settings.salary = salary === '' ? null : Number(salary);
    if (!motionInput.disabled) settings.motion = motionInput.checked;
    settings.theme = document.body.dataset.theme;
    applySound(soundInput.checked);
    returnFromSettings();
    rememberSettings();
  }

  function drawCard(context, card, totals) {
    const palette = getComputedStyle(document.body);
    const color = (name) => palette.getPropertyValue('--' + name).trim();
    const ink = color('ink');
    const paper = color('paper');
    const frame = color('frame');
    const fortuneBg = color('fortune');
    const blue = color('accent');
    const redInk = color('red-ink');
    const sans = '"PingFang SC", "Noto Sans CJK SC", "Microsoft YaHei", sans-serif';
    const display = '"KuaiLe", ' + sans;
    const mono = 'Menlo, Consolas, monospace';
    const text = (label, x, y, size, weight, fill, family, maxWidth) => {
      context.fillStyle = fill;
      context.font = weight + ' ' + size + 'px ' + (family || sans);
      context.fillText(label, x, y, maxWidth || 620);
    };
    function rule(y) {
      context.strokeStyle = '#a49d8e';
      context.lineWidth = 2;
      context.setLineDash([8, 7]);
      context.beginPath();
      context.moveTo(56, y);
      context.lineTo(664, y);
      context.stroke();
      context.setLineDash([]);
    }
    function row(label, value, y, size) {
      text(label, 56, y, size, 600, ink, sans, 300);
      context.textAlign = 'right';
      text(value, 664, y, size, 700, ink, sans, 305);
      context.textAlign = 'left';
    }
    function paperOutline(inset) {
      const left = 26 + inset;
      const right = 694 - inset;
      const bottom = cardCanvas.height - left;
      context.beginPath();
      if (settings.theme !== 'neon') {
        context.rect(left, 285 + inset, right - left, bottom - 285 - inset);
        return;
      }
      context.moveTo(left, 285 + inset);
      context.lineTo(right, 285 + inset);
      context.lineTo(right, bottom - 4);
      const teeth = 28;
      const width = (right - left) / teeth;
      for (let i = 0; i < teeth; i++) {
        context.lineTo(right - (i + .5) * width, bottom - 14);
        context.lineTo(right - (i + 1) * width, bottom - 4);
      }
      context.closePath();
    }

    function marker(x, y, width, height, angle) {
      context.save();
      context.translate(x, y);
      context.rotate(angle);
      context.fillStyle = fortuneBg;
      context.beginPath();
      context.moveTo(0, 3);
      context.lineTo(width - 4, 0);
      context.lineTo(width, height - 3);
      context.lineTo(3, height);
      context.closePath();
      context.fill();
      context.restore();
    }

    function clip(x, y) {
      context.save();
      context.translate(x, y);
      context.rotate(.20);
      context.strokeStyle = '#3c5974';
      context.lineWidth = 3;
      context.beginPath();
      context.moveTo(1, 29);
      context.lineTo(1, 8);
      context.bezierCurveTo(1, -3, 22, -3, 22, 8);
      context.lineTo(22, 35);
      context.bezierCurveTo(22, 44, 9, 45, 9, 36);
      context.lineTo(9, 12);
      context.stroke();
      context.restore();
    }

    function fishSticker() {
      if (typeof Path2D !== 'function') return;
      context.save();
      context.translate(522, 401);
      context.scale(.76, .76);
      context.lineJoin = 'round';
      context.lineCap = 'round';
      ['fish-base', 'fish-eyes', 'fish-receipt'].forEach((id) => {
        const group = byId(id);
        Array.from(group.children).forEach((shape) => {
          const path = new Path2D(shape.getAttribute('d') || '');
          if (!shape.hasAttribute('d') && typeof path.ellipse === 'function') {
            const coordinate = (name) => Number(shape.getAttribute(name));
            path.ellipse(coordinate('cx'), coordinate('cy'), coordinate('rx'), coordinate('ry'), 0, 0, Math.PI * 2);
          }
          const fill = shape.getAttribute('fill') || group.getAttribute('fill');
          const stroke = shape.getAttribute('stroke') || group.getAttribute('stroke');
          if (fill && fill !== 'none') {
            context.fillStyle = fill;
            context.fill(path);
          }
          if (stroke && stroke !== 'none') {
            context.strokeStyle = stroke;
            context.lineWidth = Number(shape.getAttribute('stroke-width') || group.getAttribute('stroke-width'));
            context.stroke(path);
          }
        });
      });
      context.restore();
    }

    context.fillStyle = color('counter');
    context.fillRect(0, 0, cardCanvas.width, cardCanvas.height);
    context.save();
    context.shadowColor = 'rgba(54, 45, 26, .25)';
    context.shadowBlur = 17;
    context.shadowOffsetY = 9;
    context.fillStyle = paper;
    paperOutline(0);
    context.fill();
    context.restore();
    context.strokeStyle = '#716959';
    context.lineWidth = settings.theme === 'mono' ? 4 : 2;
    if (settings.theme === 'mono') context.setLineDash([14, 9]);
    paperOutline(0);
    context.stroke();
    context.setLineDash([]);
    if (settings.theme === 'warm') {
      paperOutline(8);
      context.stroke();
    }

    context.save();
    context.translate(360, 115);
    context.rotate(-.024);
    context.strokeStyle = ink;
    context.lineWidth = 4;
    context.fillStyle = ink;
    context.fillRect(-309, -64, 624, 141);
    context.fillStyle = frame;
    context.fillRect(-312, -69, 624, 138);
    context.strokeRect(-312, -69, 624, 138);
    context.strokeStyle = 'rgba(255,255,255,.74)';
    context.lineWidth = 2;
    context.strokeRect(-301, -58, 602, 116);
    context.textAlign = 'center';
    text('带薪摸鱼收银台', 0, 25, 69, 400, paper, display, 572);
    context.restore();
    const open = storeIsOpen(card);
    context.fillStyle = ink;
    context.fillRect(284, 205, 152, 48);
    context.strokeRect(284, 205, 152, 48);
    context.fillStyle = open ? fortuneBg : 'rgba(255, 255, 255, .42)';
    context.beginPath();
    context.arc(308, 229, 6, 0, Math.PI * 2);
    context.fill();
    context.textAlign = 'center';
    text(open ? '营业中' : '打烊', 373, 238, 24, 800, paper);
    context.textAlign = 'left';

    context.fillStyle = frame;
    context.fillRect(22, 274, 676, 28);
    context.strokeRect(22, 274, 676, 28);
    context.fillStyle = ink;
    context.fillRect(42, 283, 608, 9);
    context.fillStyle = fortuneBg;
    context.beginPath();
    context.arc(673, 288, 6, 0, Math.PI * 2);
    context.fill();
    text('今日摸鱼小票', 56, 351, 40, 400, ink, display);
    context.textAlign = 'right';
    text(card.date.cardDate, 664, 349, 26, 600, ink, mono);
    context.textAlign = 'left';
    rule(370);
    row(card.showTime ? '今日摸鱼时长' : '摸鱼合计 · 估算', cardStates[card.status].label, 413, 30);
    const mainValue = card.showTime ? durationText(totals.seconds) : money(totals.cents / 100);
    text(mainValue, 54, 481, 62, 400, ink, display, 460);
    fishSticker();

    context.save();
    context.translate(360, 580);
    context.rotate(-.021);
    context.translate(-360, -580);
    context.fillStyle = 'rgba(54, 45, 26, .15)';
    context.fillRect(51, 511, 624, 150);
    context.fillStyle = '#fff3be';
    context.fillRect(48, 506, 624, 150);
    clip(624, 492);
    text('今日运势', 70, 545, 30, 700, ink, sans);
    const fortuneLine = card.fortune === null ? '今日还没抽签' : fortuneLabel(card.fortune);
    context.font = '40px ' + display;
    marker(66, 570, Math.min(578, context.measureText(fortuneLine).width + 12), 24, -.012);
    text(fortuneLine, 70, 598, 40, 400, ink, display, 578);
    text(card.fortune === null ? '今天这张签，等你来翻。' : fortunes[card.fortune][2], 70, 638, 24, 500, ink, sans, 578);
    context.restore();

    if (Object.keys(card.breaks).length) text('摸鱼明细', 56, 706, 27, 700, ink);
    let y = 752;
    const firstBreak = y;
    breakKinds.forEach((kind) => {
      if (!card.breaks[kind]) return;
      text(breakNames[kind], 70, y, 25, 600, ink, sans, 160);
      context.textAlign = 'right';
      text(receiptValue(card.breaks[kind]), 664, y, 25, 700, ink, sans, 367);
      context.textAlign = 'left';
      y += 44;
    });
    if (y !== firstBreak) {
      context.fillStyle = blue;
      context.fillRect(54, firstBreak - 28, 4, y - firstBreak - 5);
    }
    rule(y - 12);
    if (card.showTime && totals.cents !== null) {
      const total = money(totals.cents / 100);
      text('摸鱼合计 · 估算', 56, y + 41, 30, 800, ink);
      context.font = '57px ' + display;
      const width = Math.min(350, context.measureText(total).width + 18);
      marker(660 - width, y + 21, width, 31, -.026);
      context.textAlign = 'right';
      text(total, 653, y + 46, 57, 400, ink, display, 350);
      context.textAlign = 'left';
      rule(y + 67);
      y += 80;
    }
    const title = receiptTitle(card, card.buddy);
    text('今日称号', 56, y + 37, 30, 700, ink);
    context.font = '42px ' + display;
    const titleWidth = Math.min(336, context.measureText(title).width + 20);
    if (hasOffStamp(card)) {
      context.strokeStyle = redInk;
      context.lineWidth = 2;
      context.strokeRect(656 - titleWidth, y - 8, titleWidth + 8, 62);
      context.strokeRect(660 - titleWidth, y - 4, titleWidth, 54);
    } else {
      marker(670 - titleWidth, y + 21, titleWidth, 20, -.025);
    }
    context.textAlign = 'right';
    text(title, 651, y + 36, 42, 400, hasOffStamp(card) ? redInk : ink, display, 316);
    context.textAlign = 'left';
    rule(y + 67);

    context.fillStyle = ink;
    for (let x = 0; x < 224; x += 16) {
      context.fillRect(250 + x, y + 89, x % 3 ? 3 : 5, 37);
      context.fillRect(257 + x, y + 89, 4, 37);
    }
    context.textAlign = 'center';
    text('谢谢惠顾，明天见', 360, y + 177, 36, 800, ink);
    text(card.quote, 360, y + 242, 27, 500, ink, sans, 608);
    context.textAlign = 'left';
  }

  function syncReceiptOptions(hasAmount) {
    const open = view === 'card' && !sharedCard && receiptPhase === 'open';
    byId('receipt-options').hidden = !open || !hasAmount;
    if (!hasAmount) {
      receiptTime.checked = true;
      receiptIncome.checked = false;
    }
    receiptTime.disabled = cardBusy;
    receiptIncome.disabled = cardBusy || !hasAmount;
    const both = receiptTime.checked && receiptIncome.checked;
    const neither = !receiptTime.checked && !receiptIncome.checked;
    byId('receipt-income-choice').hidden = !hasAmount;
    byId('receipt-privacy-tip').hidden = !hasAmount;
    const note = neither ? '请至少选一项。' : both ? '同时展示时长和金额，别人可以估算你的时薪。' : '';
    message('receipt-choice-note', note);
  }

  function updateCardActions() {
    const ownCard = view === 'card' && !sharedCard && receiptPhase === 'open';
    const actions = ownCard && getImageContext() ? sharingCapabilities() : {};
    const timing = Boolean(dayLog && dayLog.active);
    if (ownCard) syncReceiptOptions(Boolean(dayLog && breakSummary(dayLog.records).cents !== null));
    else byId('receipt-options').hidden = true;
    const blocked = cardBusy || nativeShareBusy;
    const hasAction = Object.values(actions).some(Boolean);
    const showActions = hasAction && !timing && (receiptTime.checked || receiptIncome.checked);
    [['save-card', 'album'], ['share-card', 'comment'], ['note-card', 'note']].forEach(([id, action]) => {
      byId(id).hidden = !actions[action] || !showActions;
      byId(id).setAttribute('aria-disabled', String(blocked));
    });
    byId('receipt-live-note').hidden = !ownCard || !timing;
    byId('receipt-share-wait').hidden = !timing || !hasAction;
    if (!actions.comment || !showActions) setCommentOptions('card', false);
    byId('card-comment-album-tip').hidden = !actions.album;
    byId('card-comment-open').setAttribute('aria-disabled', String(blocked));
    byId('card-actions').hidden = !showActions;
    byId('card-actions').setAttribute('aria-busy', String(cardBusy));
    updateActionPriority();
  }

  function updateActionPriority() {
    let primary = null;
    if (!dayLog || !dayLog.active) {
      const hasRecords = dayLog && Object.keys(dayLog.records).length > 0;
      if (receiptPhase === 'closed' && (hasRecords || drawButton.hidden)) primary = printButton;
      else if (!drawButton.hidden) primary = drawButton;
      else if (!shareButton.hidden) primary = shareButton;
    }
    [drawButton, printButton, shareButton].forEach((button) => {
      button.classList.toggle('primary', button === primary);
      button.classList.toggle('secondary', button !== primary);
    });
  }

  function getImageContext() {
    if (imageContext === undefined) {
      try {
        imageContext = typeof cardCanvas.toDataURL === 'function' ? cardCanvas.getContext('2d') : null;
      } catch (error) {
        imageContext = null;
      }
    }
    return imageContext;
  }

  async function prepareCardImage(card, dataOnly = false) {
    const context = getImageContext();
    if (!context) throw new Error('Canvas');
    if (document.fonts && typeof document.fonts.load === 'function') {
      try {
        await document.fonts.load('42px "KuaiLe"');
      } catch (error) {
        // The same system fallback as the visible receipt remains available.
      }
    }
    let data;
    try {
      const totals = breakSummary(card.breaks);
      cardCanvas.width = 720;
      cardCanvas.height = 1058 + 44 * Object.keys(card.breaks).length +
        (card.showTime && totals.cents !== null ? 80 : 0);
      drawCard(context, card, totals);
      data = cardCanvas.toDataURL('image/png');
      if (data.indexOf('data:image/png;base64,') !== 0 || data.length > 1398104) throw new Error('Image size');
    } finally {
      cardCanvas.width = 1;
      cardCanvas.height = 1;
    }
    return dataOnly ? data : writeImageFile(data);
  }

  async function writeImageFile(data) {
    const image = await call('writeTempFile', { data }, 5000);
    if (!image || typeof image.filePath !== 'string' || !image.filePath) throw new Error('Image file');
    return image.filePath;
  }

  function openNote(title, content, image) {
    return callNativeShare('postNote', {
      title, content, pageType: 'photo_publish',
      mediaInfo: { image_resources: [{ url: image }] }
    }, 120000);
  }

  function drawStampPoster(count, reward) {
    const poster = document.createElement('canvas');
    poster.width = 600;
    poster.height = 800;
    const ctx = poster.getContext('2d');
    if (!ctx) throw new Error('Canvas');
    const ink = '#24211d';
    const red = '#903529';
    function write(label, x, y, font, color) {
      ctx.fillStyle = color;
      ctx.font = font;
      ctx.fillText(label, x, y);
    }
    ctx.fillStyle = '#fff8e8';
    ctx.fillRect(0, 0, 600, poster.height);
    ctx.strokeStyle = red;
    ctx.lineWidth = 3;
    ctx.strokeRect(16, 16, 568, poster.height - 32);
    write('鱼店长的摸鱼小店', 44, 70, 'bold 24px sans-serif', red);
    write('摸鱼打卡本', 40, 140, '58px "KuaiLe", sans-serif', ink);
    write('我在这里打卡了 ' + count + ' 天', 44, 196, 'bold 32px sans-serif', ink);
    ctx.textAlign = 'center';
    stampNames.forEach((name, i) => {
      const x = 92 + i % stampsPerPage * 104;
      const y = 261 + Math.floor(i / stampsPerPage) * 81;
      const earned = i < count;
      ctx.beginPath();
      ctx.arc(x, y, 32, 0, Math.PI * 2);
      ctx.fillStyle = earned ? '#ffe5d5' : '#fffaf0';
      ctx.fill();
      ctx.strokeStyle = earned ? red : '#b9b1a3';
      ctx.lineWidth = earned ? 3 : 1;
      ctx.setLineDash(earned ? [] : [4, 4]);
      ctx.stroke();
      ctx.setLineDash([]);
      write(earned ? name : String(i + 1), x, y + 7, earned ? 'bold 20px sans-serif' : '20px sans-serif', earned ? red : '#756d60');
    });
    ctx.textAlign = 'left';
    write(count === checkinGoal ? '三十枚鱼章，全册集齐。' : count % stampsPerPage === 0 ?
      '第 ' + (count / stampsPerPage) + ' 张隐藏签已解锁。' : '还差 ' + (stampsPerPage - count % stampsPerPage) + ' 枚，就能解锁下一张签。',
      44, reward ? 723 : 751, 'bold 23px sans-serif', red);
    if (reward) {
      ctx.fillStyle = '#ffe5d5';
      ctx.fillRect(36, 737, 528, 40);
      write('我拆到了「' + reward[0] + '」', 52, 766, 'bold 24px sans-serif', red);
    }
    const image = poster.toDataURL('image/png');
    if (!image.startsWith('data:image/png;base64,') || image.length > 1398104) throw new Error('Image size');
    return image;
  }

  function setCommentOptions(surface, open) {
    const toggle = surface === 'card' ? shareButton : byId('book-comment');
    byId(surface + '-comment-options').hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
  }

  function toggleCommentOptions(surface, button) {
    if (button.hidden || button.getAttribute('aria-disabled') === 'true') return;
    setCommentOptions(surface, byId(surface + '-comment-options').hidden);
  }

  function cancelReceiptExport() {
    setCommentOptions('card', false);
    cardSession++;
    cardBusy = false;
    message('card-message', '');
  }

  async function callNativeShare(method, options, timeout) {
    if (nativeShareBusy) throw new Error('Share in progress');
    nativeShareBusy = true;
    updateCardActions();
    renderStampBook(dateInfo(new Date()));
    try {
      return await call(method, options, timeout);
    } finally {
      nativeShareBusy = false;
      updateCardActions();
      renderStampBook(dateInfo(new Date()));
    }
  }

  function sharingCapabilities() {
    const temp = can('writeTempFile');
    return {
      album: temp && client >= 9420 && can('saveImageToPhotosAlbum'),
      comment: temp && client >= 9490 && can('interactionOpenApi'),
      note: can('postNote')
    };
  }

  async function shareBook(action) {
    const note = action === 'note';
    const album = action === 'album';
    const count = confirmedCheckinDays.length;
    if (book.hidden || bookSending || nativeShareBusy || checkinStorage === 'unavailable' || !count || !sharingCapabilities()[action]) return;
    if (action === 'comment' && byId('book-comment-options').hidden) return;
    const reward = settings.openedPages.includes(bookPage) && byId('include-reward').checked ? letterOnPage(bookPage) : null;
    const visit = bookVisit;
    const stillHere = () => !book.hidden && visit === bookVisit && !document.hidden;
    bookSending = true;
    renderStampBook(dateInfo(new Date()));
    message('book-share-message', '正在准备打卡图…');
    try {
      if (document.fonts && document.fonts.ready) await document.fonts.ready;
      if (!stillHere()) return;
      const image = drawStampPoster(count, reward);
      const content = '我在鱼店长这里打卡了 ' + count + ' 天。' +
        (reward ? '我拆到了「' + reward[0] + '」，你拆到哪张？' : '今天的鱼章，收好啦。');
      if (album) {
        const filePath = await writeImageFile(image);
        if (!stillHere()) return;
        const result = await callNativeShare('saveImageToPhotosAlbum', { filePath }, 60000);
        if (!result || result.errMsg !== 'saveImageToPhotosAlbum:ok') throw new Error('Album');
      } else if (note) {
        await openNote('我的摸鱼打卡本', content, image);
      } else {
        const file = await writeImageFile(image);
        if (!stillHere()) return;
        const result = await callNativeShare('interactionOpenApi', {
          payload: { action: 'post_comment', content, media_bean: [{ media_type: 'image', cover_image_url: file }] },
          saveToAlbum: false
        }, 60000);
        if (!result || result.routed !== true) throw new Error('Comment editor');
      }
      if (!book.hidden && visit === bookVisit) {
        message('book-share-message', album ? '打卡图已存入相册，可到笔记评论区选图。' : note ? '' : '已打开评论编辑页。');
      }
    } catch (error) {
      if (stillHere()) message('book-share-message', album ? '未能确认保存。请检查相册权限后重试。' :
        note ? '笔记编辑页未能打开，请再试一次。' : sharingCapabilities().album ? '未能打开原笔记。可先存图，再去评论区选图。' : '未能打开原笔记。请从笔记里的小工具入口重试。');
    } finally {
      if (visit === bookVisit) {
        bookSending = false;
        renderStampBook(dateInfo(new Date()));
      }
    }
  }

  function commentText(card) {
    const totals = breakSummary(card.breaks);
    const value = receiptValue({ seconds: card.showTime ? totals.seconds : undefined, cents: totals.cents });
    return '打工摸鱼日记 · 今日摸鱼 ' + value + (card.buddy ? '。今天我是' + card.buddy + '，你是哪种搭子？' : '');
  }

  async function useCard(action) {
    const share = action === 'comment';
    const note = action === 'note';
    const button = note ? byId('note-card') : share ? shareButton : saveButton;
    if (view !== 'card' || sharedCard || !book.hidden || cardBusy || nativeShareBusy || receiptPhase !== 'open' || button.hidden) return;
    if (share && byId('card-comment-options').hidden) return;
    const session = cardSession;
    const now = new Date();
    const card = today(now);
    syncDay(card, now.getTime());
    if (receiptPhase !== 'open' || session !== cardSession || dayLog.active) {
      syncCountdown();
      return;
    }
    const sameReceipt = () => session === cardSession && view === 'card' && book.hidden && !dayLog.active &&
      receiptPhase === 'open' && dateInfo(new Date()).cardDate === card.date.cardDate;
    const stillOpen = () => sameReceipt() && !document.hidden;
    renderCard(card);
    const showTime = receiptTime.checked;
    const showAmount = receiptIncome.checked;
    if (!showTime && !showAmount) return;
    const ticket = {
      date: card.date, status: card.status, title: card.title, remainingSeconds: card.remainingSeconds, showTime, buddy: dayLog.buddy,
      breaks: projectBreaks(dayLog.records, showTime, showAmount), fortune: drawnFortune(card.date), quote: card.quote
    };
    cardBusy = true;
    updateCardActions();
    message('card-message', share ? '正在准备评论草稿…' : '正在准备图片…');

    try {
      if (note) {
        const image = await prepareCardImage(ticket, true);
        if (!stillOpen()) return;
        await openNote('今天我是' + (ticket.buddy || '摸鱼搭子'), commentText(ticket), image);
        if (stillOpen()) message('card-message', '');
      } else if (share) {
        const payload = {
          action: 'post_comment',
          content: commentText(ticket),
          miniToolSnapshotInfo: JSON.stringify({
            version: 4,
            status: ticket.status,
            title: ticket.title,
            buddy: ticket.buddy || undefined,
            date: ticket.date.cardDate,
            off: ticket.remainingSeconds === 0,
            showTime,
            showAmount,
            theme: settings.theme,
            fortune: ticket.fortune === null ? undefined : ticket.fortune,
            breaks: ticket.breaks
          })
        };
        const filePath = await prepareCardImage(ticket);
        payload.media_bean = [{ media_type: 'image', cover_image_url: filePath }];
        if (!stillOpen()) return;
        const result = await callNativeShare('interactionOpenApi', { payload, saveToAlbum: false }, 60000);
        if (!result || result.routed !== true) throw new Error('Comment editor');
        if (stillOpen()) message('card-message', '已打开评论编辑页。');
      } else {
        const filePath = await prepareCardImage(ticket);
        if (!stillOpen()) return;
        const result = await callNativeShare('saveImageToPhotosAlbum', { filePath }, 60000);
        if (!result || result.errMsg !== 'saveImageToPhotosAlbum:ok') throw new Error('Album');
        if (stillOpen()) message('card-message', '小票已存入相册。');
      }
    } catch (error) {
      if (stillOpen()) {
        message('card-message', note ? '笔记编辑页未能打开，请再试一次。' : share ? sharingCapabilities().album ? '未能打开原笔记。可先存图，再去评论区选图。' : '未能打开原笔记。请从笔记里的小工具入口重试。' : '未能确认保存。请检查相册权限后重试。');
      }
    } finally {
      if (session === cardSession) {
        cardBusy = false;
        updateCardActions();
      }
    }
  }

  function bindMascot() {
    const mascot = byId('mascot');
    const spot = mascot.parentElement;
    const counter = byId('timer-box');
    const counterSpeech = { button: mascot, stage: counter, bubble: byId('mascot-bubble') };
    const lines = [
      ['别卷了，先去接杯水', '水'],
      ['再熬一会儿就放风了', '放风'],
      ['眼睛看屏幕，脑子去买饭', '买饭'],
      ['饼先放放，我等的是饭', '饭'],
      ['摸鱼搭子，你也浮上来啦', '搭子'],
      ['这班上得我缺水', '缺水'],
      ['人还在，心已下班', '下班'],
      ['开会前先让我吐个泡', '泡'],
      ['我冒个泡，算回消息了', '泡'],
      ['你去接水，我替你看杯盖', '杯盖'],
      ['空调太冷，我成冻品了', '冻品'],
      ['我不背锅，我怕粘锅', '粘锅'],
      ['小票能报销鱼粮吗', '鱼粮'],
      ['谁把周一续杯了', '续杯'],
      ['老板路过，快装壁纸', '壁纸'],
      ['耳机一戴，海底免打扰', '免打扰'],
      ['我游一圈，算巡视工位', '巡视'],
      ['会开太久，我都腌入味了', '入味'],
      ['咖啡归你，杯套借我当被', '杯套'],
      ['周报怎么写？略有浮动', '浮动'],
      ['你老几？我老想下班。', '下班'],
      ['下班纯过日子，先蒸个蛋。', '蒸个蛋'],
      ['爱上工作的瞬间？工资到账那一秒。', '到账'],
      ['人类需要摸鱼，那鱼摸什么？', '摸什么']
    ];
    const surprises = [
      { line: ['叮！接水搭子集合', '集合'], sound: 'deskBell' },
      { line: ['啪！给搭子盖个鱼章', '鱼章'], sound: 'stamp' },
      { line: ['听！我学会鸟叫了', '鸟叫'], sound: 'birdCall' }
    ];
    let tapsUntilSurprise = 5;
    let surpriseBag = [];
    let lastSurprise = null;
    let remaining = [];
    let lastLine = null;
    let speechTimer = 0;
    let speaking = null;
    let drag = null;
    let skipClick = false;

    function nextLine() {
      if (!remaining.length) remaining = lines.slice();
      const alternatives = remaining.filter((line) => line !== lastLine);
      const available = alternatives.length ? alternatives : remaining;
      const line = available[Math.floor(Math.random() * available.length)];
      remaining.splice(remaining.indexOf(line), 1);
      lastLine = line;
      return line;
    }

    function clearSpeech() {
      clearTimeout(speechTimer);
      if (!speaking) return;
      speaking.stage.removeAttribute('data-mascot-speaking');
      speaking.stage.removeAttribute('data-surprise');
      speaking.bubble.textContent = '';
      speaking.button.classList.remove('is-tapped');
      speaking = null;
    }

    function tapMascot(target) {
      tapsUntilSurprise--;
      if (tapsUntilSurprise > 0) {
        say(target, nextLine(), true);
        return;
      }
      if (!surpriseBag.length) surpriseBag = surprises.slice();
      const choices = surpriseBag.filter(item => item !== lastSurprise);
      const special = choices[Math.floor(Math.random() * choices.length)];
      surpriseBag.splice(surpriseBag.indexOf(special), 1);
      lastSurprise = special;
      tapsUntilSurprise = 4 + Math.floor(Math.random() * 4);
      say(target, special.line, true, special.sound);
    }

    function say(target, [line, keyword], animateTap, specialSound) {
      clearSpeech();
      speaking = target;
      const start = line.lastIndexOf(keyword);
      const emphasis = document.createElement('strong');
      emphasis.className = 'mascot-emphasis';
      emphasis.textContent = keyword;
      target.bubble.append(document.createTextNode(line.slice(0, start)), emphasis,
        document.createTextNode(line.slice(start + keyword.length)));
      if (target === counterSpeech && document.body.dataset.interactionMotion === 'on') void target.bubble.offsetWidth;
      if (specialSound) target.stage.setAttribute('data-surprise', specialSound);
      target.stage.setAttribute('data-mascot-speaking', '');
      if (animateTap) playSound(specialSound || 'mascot');
      if (animateTap && document.body.dataset.interactionMotion === 'on') {
        void target.button.offsetWidth;
        target.button.classList.add('is-tapped');
      }
      speechTimer = setTimeout(clearSpeech, 2500);
    }

    function beginDrag(x, y, id) {
      if (drag) return false;
      skipClick = false;
      drag = { x, y, id, moved: false };
      return true;
    }

    function moveDrag(x, y, id) {
      if (!drag || drag.id !== id) return false;
      const dx = x - drag.x;
      const dy = y - drag.y;
      if (!drag.moved) {
        if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return false;
        drag.moved = true;
        skipClick = true;
        clearSpeech();
        mascot.classList.add('is-dragging');
      }
      const left = spot.offsetLeft;
      const top = spot.offsetTop;
      const limit = (delta, min, max) => Math.round(Math.max(min, Math.min(max, delta * .52)));
      const moveX = limit(dx, Math.max(-14, -left), counter.clientWidth - left - spot.offsetWidth);
      const moveY = limit(dy, Math.max(-20, -top), counter.clientHeight - top - spot.offsetHeight);
      mascot.style.setProperty('--fish-x', moveX + 'px');
      mascot.style.setProperty('--fish-y', moveY + 'px');
      return true;
    }

    function finishDrag(released) {
      if (!drag) return;
      const moved = drag.moved;
      drag = null;
      mascot.classList.remove('is-dragging');
      mascot.style.removeProperty('--fish-x');
      mascot.style.removeProperty('--fish-y');
      if (moved && released) {
        say(counterSpeech, ['别捏我，我也在摸鱼', '我'], false);
        pulse();
      }
    }

    mascot.addEventListener('click', (event) => {
      if ((event.detail > 0 || event.pointerType) && skipClick) {
        skipClick = false;
        return;
      }
      tapMascot(counterSpeech);
    });
    mascot.addEventListener('animationend', (event) => {
      if (event.animationName === 'mascot-tap') mascot.classList.remove('is-tapped');
    });

    if (typeof window.PointerEvent === 'function' && typeof mascot.setPointerCapture === 'function') {
      mascot.addEventListener('pointerdown', (event) => {
        if (event.button !== 0 || !event.isPrimary || !beginDrag(event.clientX, event.clientY, event.pointerId)) return;
        mascot.setPointerCapture(event.pointerId);
      });
      mascot.addEventListener('pointermove', (event) => moveDrag(event.clientX, event.clientY, event.pointerId));
      ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((type) => {
        mascot.addEventListener(type, (event) => {
          if (drag && drag.id === event.pointerId) finishDrag(type === 'pointerup');
        });
      });
    } else {
      mascot.addEventListener('touchstart', (event) => {
        const touch = event.changedTouches[0];
        beginDrag(touch.clientX, touch.clientY, touch.identifier);
      });
      mascot.addEventListener('touchmove', (event) => {
        const touch = drag && Array.from(event.changedTouches).find((point) => point.identifier === drag.id);
        if (touch && moveDrag(touch.clientX, touch.clientY, touch.identifier) && event.cancelable) event.preventDefault();
      }, { passive: false });
      ['touchend', 'touchcancel'].forEach((type) => {
        mascot.addEventListener(type, (event) => {
          if (!drag || !Array.from(event.changedTouches).some((touch) => touch.identifier === drag.id)) return;
          if (drag.moved && event.cancelable) event.preventDefault();
          finishDrag(type === 'touchend');
        }, { passive: false });
      });
      mascot.addEventListener('mousedown', (event) => {
        if (event.button === 0) beginDrag(event.clientX, event.clientY, 'mouse');
      });
      window.addEventListener('mousemove', (event) => moveDrag(event.clientX, event.clientY, 'mouse'));
      window.addEventListener('mouseup', () => {
        if (drag && drag.id === 'mouse') finishDrag(true);
      });
    }
    window.addEventListener('blur', () => finishDrag(false));
    return () => {
      finishDrag(false);
      clearSpeech();
    };
  }

  [startTimeInput, timeInput].forEach(input => {
    ['input', 'change'].forEach(name => input.addEventListener(name, () => updateText(input.id + '-display', input.value || '--:--')));
  });
  bookEntries.forEach(button => button.addEventListener('click', openBook));
  byId('book-stamps').addEventListener('click', event => {
    const button = event.target.closest('.stamp-touch');
    if (!button || button.disabled || book.hidden) return;
    const stamps = Array.from(byId('book-stamps').children);
    const index = bookPage * stampsPerPage + stamps.indexOf(button.parentElement);
    const date = confirmedCheckinDays[index];
    const detail = '第 ' + (index + 1) + ' 枚「' + stampNames[index] + '」· ' + date + ' 已盖章';
    const showingDetail = byId('stamp-touch-hint').textContent === detail;
    updateText('stamp-touch-hint', showingDetail ? '盖好的鱼章可以戳一戳。' : detail);
    playSound('stamp');
    button.classList.remove('pressed-stamp');
    void button.offsetWidth;
    button.classList.add('pressed-stamp');
  });
  [['book-prev', -1], ['book-next', 1]].forEach(([id, delta]) => byId(id).addEventListener('click', () => {
    selectBookPage(Math.max(0, Math.min(bookPage + delta, bookRewards.length - 1)));
  }));
  byId('include-reward').addEventListener('change', () => renderStampBook(dateInfo(new Date())));
  byId('book-comment').addEventListener('click', event => toggleCommentOptions('book', event.currentTarget));
  byId('book-comment-open').addEventListener('click', () => shareBook('comment'));
  byId('book-save').addEventListener('click', () => shareBook('album'));
  byId('book-note').addEventListener('click', () => shareBook('note'));
  byId('note-card').addEventListener('click', () => useCard('note'));
  byId('book-back').addEventListener('click', () => {
    if (view === 'card') playSound('coin');
    closeBook();
  });
  byId('fortune-note').addEventListener('click', flipTomorrow);
  byId('book-action').addEventListener('click', actFromBook);
  byId('settings-form').addEventListener('submit', submitSettings);
  byId('edit-settings').addEventListener('click', showSettings);
  byId('shift-settings').addEventListener('click', showSettings);
  byId('cancel-settings').addEventListener('click', returnFromSettings);
  byId('make-own').addEventListener('click', () => showOwnCard(true));
  byId('undo-result').addEventListener('click', undoSettlement);
  saveButton.addEventListener('click', () => useCard('album'));
  shareButton.addEventListener('click', event => toggleCommentOptions('card', event.currentTarget));
  byId('card-comment-open').addEventListener('click', () => useCard('comment'));
  printButton.addEventListener('click', printReceipt);
  [receiptTime, receiptIncome].forEach((input) => input.addEventListener('change', () => {
    syncCountdown();
    updateCardActions();
  }));
  byId('sound-options').hidden = typeof AudioContextType !== 'function';
  function applySound(enabled) {
    settings.sound = enabled;
    soundInput.checked = enabled;
    if (!enabled) {
      muteRevision++;
      if (activeSample) activeSample.stop();
    }
    if (soundOutput) soundOutput.gain.value = enabled ? 1 : 0;
  }
  byId('break-mute').addEventListener('click', () => {
    applySound(!settings.sound);
    rememberSettings();
    syncCountdown();
  });
  // The motion callback cannot unlock audio on its own in mobile WebViews.
  document.addEventListener('click', () => {
    if (!sharedCard && settings.sound && (!soundContext || soundContext.state !== 'running')) readySound();
  }, true);
  const moreSettings = byId('more-settings');
  moreSettings.querySelector('summary').addEventListener('click', () => {
    if (!byId('start').disabled) playSound('coin');
  });
  bindPaperDrag();
  themeButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const theme = button.dataset.palette;
      applyTheme(theme);
    });
  });
  breakButtons.forEach(button => button.addEventListener('click', () => toggleBreak(button.dataset.break)));
  const resetMascot = bindMascot();
  byId('open-fortune-bonus').addEventListener('click', openBook);
  function rattleCup(showFeedback = false) {
    const cupButton = byId('fortune-cup-button');
    if (showFeedback) {
      clearTimeout(cupFeedbackTimer);
      const open = byId('fortune-cup-feedback').hidden;
      message('fortune-cup-feedback', open ? '今日签已抽好，明天有新签。' : '');
      if (open) cupFeedbackTimer = setTimeout(() => message('fortune-cup-feedback', ''), 2400);
    }
    playSound('fortune');
    if (document.body.dataset.interactionMotion === 'on') {
      cupButton.classList.remove('cup-tapped');
      void cupButton.offsetWidth;
      cupButton.classList.add('cup-tapped');
    }
  }

  fortunePanel.addEventListener('click', (event) => {
    const cupButton = byId('fortune-cup-button');
    if (cupButton.contains(event.target) && fortunePanel.dataset.phase !== 'idle') {
      if (fortunePanel.dataset.phase === 'result') rattleCup(true);
      return;
    }
    if (byId('fortune-checkin').contains(event.target)) return;
    if (drawButton.contains(event.target) || fortunePanel.dataset.phase === 'idle') drawFortune();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    if (!book.hidden) closeBook();
    else if (view === 'settings' && settingsOrigin) returnFromSettings();
  });
  if (typeof reduceMotion.addEventListener === 'function') reduceMotion.addEventListener('change', updateMotion);
  else if (typeof reduceMotion.addListener === 'function') reduceMotion.addListener(updateMotion);

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (!nativeShareBusy) {
        cancelReceiptExport();
        bookVisit++;
        bookSending = false;
      }
      recordingSequence++;
      resetMascot();
      stopGyroscope();
      cancelFortuneAnimation();
    }
    updateMotion();
    syncCountdown();
    if (!document.hidden) {
      refreshWindowInfo();
      if (!book.hidden) renderStampBook(dateInfo(new Date()));
    }
  });
  window.addEventListener('pagehide', () => {
    resetMascot();
    stopGyroscope();
  });
  let resizeTimer = 0;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(refreshWindowInfo, 180);
  });

  updateMotion();

  storageReady = initialize();
}());
