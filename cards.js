/* はるとんブロック カード（なにが 出るか わからない ごほうび） (c) はるとん */
(function () {
  'use strict';
  var R = HBRuntime;
  // type: chara（キャラ）／magic（まほう）／world（せかい）。star: 1〜4（大きいほど めずらしい）
  // unlock: てに いれると つかえるように なる。desc＝せつめい、toku＝とくちょう、serif＝きめぜりふ
  var CARDS = [
    { id: 'c_yuusha', type: 'chara', kind: 'yuusha', star: 1, desc: 'ぼうけんの はじまりの むらから やってきた。こまっている ひとを ほうっておけない。', toku: 'けんも まほうも つかえる オールラウンダー', serif: 'いくぞ！ ぼうけんの はじまりだ！' },
    { id: 'c_slime', type: 'chara', kind: 'slime', star: 1, desc: 'ぷるぷるの からだで どこへでも はねていく。じつは なかよく なりたい。', toku: 'ぽよんと はねて、ちいさな すきまも とおれる', serif: 'ぷるるん！ つかまえて ごらん！' },
    { id: 'c_robo', type: 'chara', kind: 'robo', star: 1, desc: 'はかせが つくった おてつだい ロボ。めいれいの とおりに うごくのが とくい。', toku: 'プログラムの とおりに ぴったり うごく', serif: 'メイレイ ヲ ドウゾ。ピポッ！' },
    { id: 'c_obake', type: 'chara', kind: 'obake', star: 1, desc: 'ふるい おしろに すんでいる。おどかすのが すきだけど、こわがりでもある。', toku: 'すうっと きえたり あらわれたり できる', serif: 'うらめし…… あ、こんにちは！' },
    { id: 'c_mahou', type: 'chara', kind: 'mahou', star: 2, desc: 'もりの おくで まほうを しゅぎょう している。ほんを よむのが だいすき。', toku: '3つの まほうを つかいわける ちしきの もちぬし', serif: 'じゅもんの じかんだよ。そーれっ！' },
    { id: 'c_dragon', type: 'chara', kind: 'dragon', star: 2, desc: 'やまの てっぺんに すむ わかい ドラゴン。そらを とぶのが じまん。', toku: 'おおきな つばさで どこまでも とんでいく', serif: 'ガオー！ そらの おうさまは ぼくだ！' },
    { id: 'c_golem', type: 'chara', kind: 'golem', star: 2, desc: 'いわで できた おおきな おう。ボスの まを まもっている。', toku: 'とても かたくて、たいりょくが おおい', serif: 'ここを とおりたければ ワシを たおせ！' },
    { id: 'c_niji', type: 'chara', kind: 'niji_slime', star: 3, unlock: true, desc: 'にじが でた ひにだけ うまれる、なないろの スライム。', toku: 'ひかりで いろが かわる めずらしい からだ', serif: 'なないろ パワーで ぽよよーん！' },
    { id: 'c_kage', type: 'chara', kind: 'kage_yuusha', star: 3, unlock: true, desc: 'ゆうしゃの かげから うまれた、もう ひとりの ゆうしゃ。', toku: 'くらやみに とけこんで うごく', serif: 'ひかりが あれば、かげも ある。' },
    { id: 'c_koori', type: 'chara', kind: 'koori_dragon', star: 3, unlock: true, desc: 'こおりの くにの ドラゴン。いきを ふくと ゆきが ふる。', toku: 'つめたい いきで なんでも こおらせる', serif: 'ひえひえに して あげよう！' },
    { id: 'c_hoshi', type: 'chara', kind: 'hoshi_obake', star: 3, unlock: true, desc: 'よぞらから おりてきた おばけ。からだの なかに ほしが ひかる。', toku: 'くらい ところで きらきら ひかる', serif: 'ほしに ねがいを…… こめちゃった！' },
    { id: 'c_kinrobo', type: 'chara', kind: 'kin_robo', star: 4, unlock: true, desc: 'でんせつの はかせが のこした、きんいろの ロボ。せかいに 1たい だけ。', toku: 'すべての パーツが きんで できている', serif: 'キンキラ モード、キドウ！' },
    { id: 'c_kindra', type: 'chara', kind: 'kin_dragon', star: 4, unlock: true, desc: '100ねんに 1ど あらわれる、きんいろに かがやく ドラゴン。', toku: 'つばさを ひろげると あたりが ひかる', serif: 'わが かがやきを みよ！' },
    { id: 'c_yami', type: 'chara', kind: 'yami_golem', star: 4, unlock: true, desc: 'いわの おうが やみの ちからで すがたを かえた。さいごの ボス。', toku: 'やみの オーラで まもられている', serif: 'ひかりなど…… のみこんで くれる！' },
    { id: 'm_kaze', type: 'magic', magic: 'kaze', name: 'かぜの まほう', star: 2, unlock: true, desc: 'くるくる まわる かぜの うず。はやしの せいれいが おしえてくれた。', toku: '「まほうを うつ」で えらべるように なる', serif: 'ふきとべ！ つむじかぜ！' },
    { id: 'm_hoshi', type: 'magic', magic: 'hoshi', name: 'ほしの まほう', star: 3, unlock: true, desc: 'よぞらの ほしを ひとつ かりて うつ、とっておきの まほう。', toku: '「まほうを うつ」で えらべるように なる', serif: 'ながれぼし、いっけー！' },
    { id: 'w_umi', type: 'world', bg: 'umi', name: 'うみの せかい', star: 2, unlock: true, desc: 'なみの おとが きこえる、ひろい うみ。さかなが およいでいる。', toku: '「せかい」の けしきで えらべるように なる', serif: 'ざぶーん！ うみへ しゅっぱつ！' },
    { id: 'w_kazan', type: 'world', bg: 'kazan', name: 'かざんの せかい', star: 3, unlock: true, desc: 'まっかな ようがんが ながれる、あつい あつい かざん。', toku: '「せかい」の けしきで えらべるように なる', serif: 'あちちっ！ でも ゆうしゃは まけない！' }
  ].filter(function (c) { return c.type !== 'chara' || R.KINDS[c.kind]; });
  var WEIGHT = { 1: 46, 2: 30, 3: 18, 4: 6 };
  var KIRA = 12;   // キラカードに なる かくりつ（％）
  var COL = { 1: '#8A96A8', 2: '#2E9E55', 3: '#1A66D9', 4: '#E0A100' };
  var RNAME = { 1: 'ふつう', 2: 'いいね', 3: 'レア', 4: 'げきレア' };
  var TNAME = { chara: 'キャラ', magic: 'まほう', world: 'せかい' };

  function load() { try { return JSON.parse(localStorage.getItem('hb_cards') || '{}'); } catch (e) { return {}; } }
  function save(o) { try { localStorage.setItem('hb_cards', JSON.stringify(o)); } catch (e) {} }
  function stars(n) { var s = ''; for (var i = 0; i < n; i++) s += '★'; return s; }
  function cname(c) { return c.name || R.KINDS[c.kind].name; }
  function pick(rand) {
    rand = rand || Math.random;
    var r = rand() * 100, star = r < WEIGHT[4] ? 4 : r < WEIGHT[4] + WEIGHT[3] ? 3 : r < WEIGHT[4] + WEIGHT[3] + WEIGHT[2] ? 2 : 1;
    var list = CARDS.filter(function (c) { return c.star === star; });
    return list[Math.floor(rand() * list.length)];
  }
  function css() {
    if (document.getElementById('hbcardcss')) return;
    var s = document.createElement('style'); s.id = 'hbcardcss';
    s.textContent = '.hbc{position:relative;overflow:hidden;width:150px;height:200px;border-radius:14px;border:5px solid #2B3140;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;margin:6px auto;font-weight:bold;box-shadow:0 5px 0 rgba(0,0,0,.25);background:#fff}' +
      '.hbc.back{background:repeating-linear-gradient(45deg,#1F4E79 0 12px,#2B6CB0 12px 24px);color:#FFE27A;font-size:64px;cursor:pointer;animation:hbwig 1.1s ease-in-out infinite}' +
      '.hbc.shake{animation:hbshake .09s linear infinite}.hbc.pop{animation:hbpop .45s ease-out}' +
      '.hbc canvas{width:114px;height:84px}.hbc .st{font-size:20px;margin-top:10px;letter-spacing:2px}.hbc .nm{font-size:15px;color:#2B3140;text-align:center}' +
      '.hbc .tp{position:absolute;top:6px;left:6px;font-size:10px;color:#fff;background:#2B3140;border-radius:6px;padding:1px 5px}' +
      /* キラカード：にじいろの わく＋ひかりが はしる */
      '.hbc.kira{border-color:transparent!important;background:linear-gradient(#fff,#fff) padding-box,linear-gradient(135deg,#FF5F6D,#FFC371,#7CFFB2,#5FC3FF,#C77DFF,#FF5F6D) border-box;background-size:100% 100%,300% 300%;animation:hbrain 2.4s linear infinite}' +
      '.hbc.kira.pop{animation:hbpop .45s ease-out,hbrain 2.4s linear infinite}' +
      '.hbc.kira::after{content:"";position:absolute;inset:-40%;background:linear-gradient(115deg,transparent 40%,rgba(255,255,255,.85) 50%,transparent 60%);animation:hbshine 1.8s ease-in-out infinite;pointer-events:none}' +
      '.hbc .kb{position:absolute;top:5px;right:6px;font-size:11px;color:#fff;background:linear-gradient(90deg,#FF5F6D,#C77DFF);border-radius:6px;padding:1px 5px}' +
      '.hbalb{display:grid;grid-template-columns:repeat(6,1fr);gap:8px;max-height:56vh;overflow:auto}' +
      '.hbalb .hbc{width:auto;height:132px;margin:0;border-width:3px;box-shadow:none;cursor:pointer}.hbalb .hbc canvas{width:76px;height:56px}.hbalb .hbc .st{font-size:13px;margin-top:14px}.hbalb .hbc .tp,.hbalb .hbc .kb{font-size:9px;top:3px}.hbalb .hbc .nm{font-size:12px}' +
      '.hbalb .hbc.no{background:#E3E7EE;color:#9AA4B5;font-size:34px;border-color:#9AA4B5;cursor:default}' +
      '.hbdet{display:flex;gap:16px;align-items:flex-start}.hbdet .hbc{flex:none;margin:0}' +
      '.hbdet dl{margin:0;font-size:15px;line-height:1.55}.hbdet dt{font-size:12px;color:#fff;background:#3F51B5;display:inline-block;border-radius:6px;padding:1px 8px;margin-top:8px}.hbdet dd{margin:3px 0 0}' +
      '.hbserif{margin-top:10px;background:#FFF6D6;border:3px solid #E0A100;border-radius:14px;padding:8px 12px;font-size:17px;font-weight:bold}' +
      '@keyframes hbwig{0%,100%{transform:rotate(-4deg)}50%{transform:rotate(4deg)}}' +
      '@keyframes hbshake{0%{transform:translate(-5px,2px) rotate(-3deg)}50%{transform:translate(5px,-2px) rotate(3deg)}100%{transform:translate(-5px,2px) rotate(-3deg)}}' +
      '@keyframes hbpop{0%{transform:scale(.2) rotate(-20deg)}70%{transform:scale(1.15)}100%{transform:scale(1)}}' +
      '@keyframes hbrain{0%{background-position:0 0,0% 50%}100%{background-position:0 0,300% 50%}}' +
      '@keyframes hbshine{0%{transform:translateX(-60%)}100%{transform:translateX(60%)}}';
    document.head.appendChild(s);
  }
  function pic(c) {   // カードの え
    if (c.type === 'chara') return HBApp.ui.thumb({ kind: c.kind });
    var cv = document.createElement('canvas'), x;
    if (c.type === 'magic') {
      cv.width = 76; cv.height = 56; x = cv.getContext('2d');
      x.fillStyle = '#1F2A4A'; x.fillRect(0, 0, 76, 56);
      x.save(); x.translate(38, 28); x.scale(2, 2); HBShot(x, { type: c.magic, vx: 1 }, 0, 0, 2); x.restore();
    } else {
      cv.width = R.W; cv.height = R.H; x = cv.getContext('2d'); HBBack(x, c.bg, 0, R.W);
    }
    return cv;
  }
  function face(c, kira) {
    var u = HBApp.ui, kids = [
      u.el('div', { className: 'tp', textContent: TNAME[c.type] }),
      u.el('div', { className: 'st', style: 'color:' + COL[c.star], textContent: stars(c.star) }), pic(c),
      u.el('div', { className: 'nm', textContent: cname(c) })];
    if (kira) kids.push(u.el('div', { className: 'kb', textContent: '✨キラ' }));
    return u.el('div', { className: 'hbc' + (kira ? ' kira' : ''), style: 'border-color:' + COL[c.star] }, kids);
  }
  function where(c) {
    if (c.type === 'magic') return '「たたかう」の「まほうを うつ」で えらべる';
    if (c.type === 'world') return 'ぶたいの下の けしきで えらべる';
    return c.unlock ? '「＋ キャラを ふやす」で えらべる' : 'はじめから つかえる キャラ';
  }
  function detail(c, all) {
    css(); var u = HBApp.ui, n = all[c.id] || 0, k = all['k_' + c.id] || 0;
    var f = face(c, k > 0);
    var dl = u.el('dl', {}, [
      u.el('dt', { textContent: 'せつめい' }), u.el('dd', { textContent: c.desc }),
      u.el('dt', { textContent: 'とくちょう' }), u.el('dd', { textContent: c.toku }),
      u.el('dt', { textContent: 'つかえる ところ' }), u.el('dd', { textContent: where(c) }),
      u.el('dt', { textContent: 'もっている かず' }), u.el('dd', { textContent: n + 'まい' + (k ? '（うち ✨キラ ' + k + 'まい）' : '') })]);
    u.openDlg([u.el('h2', { textContent: cname(c) + '　' + stars(c.star) + ' ' + RNAME[c.star] }),
      u.el('div', { className: 'hbdet' }, [f, u.el('div', {}, [dl])]),
      u.el('div', { className: 'hbserif', textContent: '💬「' + c.serif + '」' }),
      u.el('div', { className: 'acts' }, [u.el('button', { textContent: '◀ アルバムへ', onclick: album }), u.el('button', { className: 'ok', textContent: 'とじる', onclick: u.closeDlg })])], 560);
  }

  var queue = [], last = {};
  function busy() { var m = document.getElementById('mask'); return m && m.classList.contains('show'); }
  setInterval(function () { if (queue.length && window.HBApp && !busy()) open(queue.shift()); }, 400);

  var WHY = { down: 'てきを やっつけた ごほうび！', save: 'ほぞんした ごほうび！', gacha: 'ごほうびガチャ！', bug: 'バグを なおした ごほうび！', shiro: 'まおうの しろに たどりついた ごほうび！' };
  function open(reason) {
    css(); var u = HBApp.ui, got = pick(), kira = Math.random() * 100 < KIRA, done = false;
    var title = u.el('h2', { textContent: (WHY[reason] || 'ごほうび！') + ' カードを めくろう' });
    var back = u.el('div', { className: 'hbc back', textContent: '？' });
    var hold = u.el('div', { style: 'min-height:216px' }, [back]);
    var msg = u.el('div', { style: 'text-align:center;font-size:16px;font-weight:bold;min-height:44px', textContent: '👆 カードを おしてね。なにが 出るかな…？' });
    var serif = u.el('div', { className: 'hbserif', style: 'display:none;text-align:center' });
    var acts = u.el('div', { className: 'acts' }, []);
    back.onclick = function () {
      if (done) return; done = true; back.className = 'hbc back shake'; msg.textContent = 'ドキドキ……'; u.sound('pipo');
      var wait = kira || got.star >= 3 ? 1600 : 900;
      if (kira) setTimeout(function () { msg.textContent = '……！？ なにか ひかってる！'; back.style.boxShadow = '0 0 28px 10px #FFE27A'; }, 700);
      setTimeout(function () {
        var all = load(), first = !all[got.id], n = (all[got.id] || 0) + 1; all[got.id] = n;
        if (kira) all['k_' + got.id] = (all['k_' + got.id] || 0) + 1;
        save(all);
        var f = face(got, kira); f.classList.add('pop'); hold.innerHTML = ''; hold.appendChild(f);
        u.sound(kira || got.star >= 3 ? 'kirarin' : 'pon');
        title.textContent = kira ? '🌈 キラキラカードが 出た！ 🌈' : got.star >= 3 ? '✨ ' + RNAME[got.star] + 'カードが 出た！ ✨' : 'カードを ゲット！';
        msg.textContent = !first ? 'これで ' + n + 'まいめ！' : got.unlock ? 'あたらしく つかえる！ ' + where(got) : 'はじめての カード！「カード」ボタンで いつでも 見られるよ';
        serif.textContent = '💬「' + got.serif + '」'; serif.style.display = '';
        acts.appendChild(u.el('button', { textContent: 'くわしく 見る', onclick: function () { detail(got, load()); } }));
        acts.appendChild(u.el('button', { className: 'ok', textContent: 'やったね', onclick: u.closeDlg }));
        if (first && got.unlock && window.HBApp && HBApp.refreshUnlocks) HBApp.refreshUnlocks();
      }, wait);
    };
    u.openDlg([title, hold, msg, serif, acts], 400);
  }
  function album() {
    css(); var u = HBApp.ui, all = load(), have = 0, kiras = 0, grid = u.el('div', { className: 'hbalb' });
    CARDS.forEach(function (c) {
      if (all[c.id]) {
        have++; if (all['k_' + c.id]) kiras++;
        var f = face(c, all['k_' + c.id] > 0); f.onclick = function () { detail(c, all); };
        if (all[c.id] > 1) f.appendChild(u.el('div', { style: 'font-size:11px;color:#5B6470', textContent: '×' + all[c.id] }));
        grid.appendChild(f);
      } else grid.appendChild(u.el('div', { className: 'hbc no', textContent: '？' }));
    });
    u.openDlg([u.el('h2', { textContent: 'カード　' + have + ' / ' + CARDS.length + ' まい' + (kiras ? '　✨キラ ' + kiras : '') }), grid,
      u.el('div', { style: 'font-size:13px;color:#5B6470', textContent: 'カードを おすと くわしく 見られるよ。てきを やっつけたり ほぞんすると もらえる。★が 多いほど めずらしい。ときどき ✨キラカード も 出るよ。' }),
      u.el('div', { className: 'acts' }, [u.el('button', { className: 'ok', textContent: 'とじる', onclick: u.closeDlg })])], 720);
  }

  window.HBCards = {
    CARDS: CARDS, WEIGHT: WEIGHT, KIRA: KIRA, pick: pick, album: album,
    has: function (kind) { var all = load(); return CARDS.some(function (c) { return c.kind === kind && all[c.id] > 0; }); },
    hasItem: function (id) { return load()[id] > 0; },
    // reason: 'down'（やっつけた・1かいの スタートで 1まい）／'save'（ほぞん・10ぷんに 1まい）
    award: function (reason) {
      var now = Date.now();
      if (reason === 'save' && last.save && now - last.save < 10 * 60 * 1000) return;
      last[reason] = now; setTimeout(function () { queue.push(reason); }, reason === 'down' ? 1200 : 0);
    }
  };
}());
