/* はるとんブロック ブロックの定義（名前・色・ことばは独自のもの） (c) はるとん */
(function () {
  'use strict';
  var CAT = {
    ev: ['きっかけ', '#C0392B'], mo: ['うごく', '#1E8E3E'], lo: ['みせる', '#C75B12'], so: ['ならす', '#0E8A8A'],
    ba: ['たたかう', '#6A1B9A'], ct: ['ながれ', '#3F51B5'], se: ['たしかめる', '#7B5A3C'], op: ['けいさん', '#C2185B'], va: ['かぞえる', '#546E7A'],
    ko: ['コイン・おみせ', '#B7791F']
  };
  window.HBCats = CAT;
  var KEYS = [['→ みぎ', 'right'], ['← ひだり', 'left'], ['↑ うえ', 'up'], ['↓ した', 'down'], ['スペース', 'space']];
  var SNDS = [['ピポッ', 'pipo'], ['ポン', 'pon'], ['キラリン', 'kirarin'], ['ブブー', 'bubu'], ['ガオー', 'gao'], ['シャキン', 'shakin']];
  function MAGS() {   // さいしょの 3つ＋カードで てに いれた まほう
    return Object.keys(HBRuntime.MAGICS).filter(function (k) {
      return HBRuntime.BASE_MAGICS.indexOf(k) >= 0 || (window.HBCards && HBCards.hasItem('m_' + k));
    }).map(function (k) { return [HBRuntime.MAGICS[k], k]; });
  }
  function ITEMOPTS(kind) {
    return function () { var I = HBRuntime.ITEMS; return Object.keys(I).filter(function (k) { return !kind || I[k].kind === kind; }).map(function (k) { return [I[k].name, k]; }); };
  }
  var BGS = [['はじまりの むら', 'kiyosu'], ['まおうの しろの なか', 'shironaka'], ['そうげん', 'sougen'], ['どうくつ', 'doukutsu'], ['よぞら', 'yozora']];
  var COLS = Object.keys(HBRuntime.COLOR_NAMES).map(function (k) { return [HBRuntime.COLOR_NAMES[k], k]; });
  function whoOpts() { var a = (window.HBApp ? HBApp.spriteNames() : []).map(function (n) { return [n, n]; }); return a.length ? a : [['（だれも いない）', '']]; }
  function varOpts() { var a = (window.HBApp ? HBApp.varNames() : []).map(function (n) { return [n, n]; }); return a.length ? a : [['（まだ ない）', '']]; }

  function st(type, style, msg, args, extra) {   // 上下につながるブロック
    var d = { type: type, style: style, message0: msg, args0: args || [], previousStatement: null, nextStatement: null, inputsInline: true };
    for (var k in (extra || {})) d[k] = extra[k];
    return d;
  }
  function out(type, style, msg, args, check) {
    return { type: type, style: style, message0: msg, args0: args || [], output: check || null, inputsInline: true };
  }
  function v(name, check) { var a = { type: 'input_value', name: name }; if (check) a.check = check; return a; }
  function dd(name, opts) { return { type: 'field_dropdown', name: name, options: opts }; }
  var DO = { message1: '%1', args1: [{ type: 'input_statement', name: 'DO' }] };

  Blockly.common.defineBlocksWithJsonArray([
    { type: 'hb_num', style: 'lit', message0: '%1', args0: [{ type: 'field_number', name: 'NUM', value: 0 }], output: 'Number' },
    { type: 'hb_text', style: 'lit', message0: '%1', args0: [{ type: 'field_input', name: 'TEXT', text: '' }], output: 'String' },
    { type: 'hb_start', style: 'ev', message0: '▶ スタートが おされたら', nextStatement: null },
    { type: 'hb_key', style: 'ev', message0: '%1 キーが おされたら', args0: [dd('KEY', KEYS)], nextStatement: null },
    st('hb_move', 'mo', '%1 ほ すすむ', [v('N', 'Number')]),
    st('hb_dx', 'mo', 'よこ（x）に %1 うごく', [v('N', 'Number')]),
    st('hb_dy', 'mo', 'たて（y）に %1 うごく', [v('N', 'Number')]),
    st('hb_goto', 'mo', 'よこ（x）%1 たて（y）%2 の ばしょへ いく', [v('X', 'Number'), v('Y', 'Number')]),
    st('hb_bounce', 'mo', 'はしまで きたら もどる'),
    st('hb_rot', 'mo', 'むきの かわりかたを %1 に する', [dd('STYLE', [['みぎ ひだり だけ', 'lr'], ['ぐるっと まわる', 'all']])]),
    out('hb_xpos', 'mo', 'よこ（x）の ばしょ', [], 'Number'),
    out('hb_ypos', 'mo', 'たて（y）の ばしょ', [], 'Number'),
    st('hb_face', 'mo', '%1 を むく', [dd('DIR', [['みぎ', 'right'], ['ひだり', 'left']])]),
    st('hb_turn', 'mo', 'うしろを むく'),
    st('hb_camfollow', 'mo', 'がめんが この キャラを おいかける'),
    st('hb_show', 'lo', 'すがたを だす'),
    st('hb_hide', 'lo', 'すがたを かくす'),
    { type: 'hb_whenhit', style: 'ba', message0: 'たいりょくが へったら', nextStatement: null },
    { type: 'hb_whendown', style: 'ba', message0: 'たいりょくが 0 に なったら', nextStatement: null },
    st('hb_sethp', 'ba', 'たいりょくを %1 に する', [v('N', 'Number')]),
    st('hb_addhp', 'ba', 'たいりょくを %1 ふやす', [v('N', 'Number')]),
    out('hb_hp', 'ba', 'たいりょく', [], 'Number'),
    st('hb_magic', 'ba', '%1 の まほうを うつ', [dd('TYPE', MAGS)]),
    st('hb_slash', 'ba', 'けんで きる'),
    st('hb_say', 'lo', '%1 と %2 びょう はなす', [v('T'), v('S', 'Number')]),
    st('hb_nextpose', 'lo', 'つぎの ポーズに する'),
    st('hb_sound', 'so', '%1 の おとを ならす', [dd('SND', SNDS)]),
    st('hb_sounddone', 'so', '%1 の おとを さいごまで ならす', [dd('SND', SNDS)]),
    st('hb_wait', 'ct', '%1 びょう まつ', [v('S', 'Number')]),
    st('hb_forever', 'ct', 'ずっと くりかえす', [], { message1: DO.message1, args1: DO.args1, nextStatement: undefined }),
    st('hb_repeat', 'ct', '%1 かい くりかえす', [v('N', 'Number')], DO),
    st('hb_if', 'ct', 'もしも %1 なら', [v('C', 'Boolean')], DO),
    st('hb_waituntil', 'ct', '%1 に なるまで まつ', [v('C', 'Boolean')]),
    st('hb_stopall', 'ct', 'ぜんぶ とめる', [], { nextStatement: undefined }),
    out('hb_keydown', 'se', '%1 キーが おされている', [dd('KEY', KEYS)], 'Boolean'),
    out('hb_touchcolor', 'se', '%1 の せんに さわった', [dd('COLOR', COLS)], 'Boolean'),
    out('hb_touchsprite', 'se', '%1 に さわった', [{ type: 'field_dropdown', name: 'WHO', options: [['', '']] }], 'Boolean'),
    out('hb_timer', 'se', 'とけい', [], 'Number'),
    st('hb_resettimer', 'se', 'とけいを 0 に もどす'),
    out('hb_random', 'op', '%1 から %2 までの どれか', [v('A', 'Number'), v('B', 'Number')], 'Number'),
    out('hb_lt', 'op', '%1 < %2', [v('A'), v('B')], 'Boolean'),
    out('hb_gt', 'op', '%1 > %2', [v('A'), v('B')], 'Boolean'),
    out('hb_eq', 'op', '%1 = %2', [v('A'), v('B')], 'Boolean'),
    st('hb_setvar', 'va', '%1 を %2 に する', [{ type: 'field_dropdown', name: 'VAR', options: [['', '']] }, v('N', 'Number')]),
    st('hb_addvar', 'va', '%1 を %2 ふやす', [{ type: 'field_dropdown', name: 'VAR', options: [['', '']] }, v('N', 'Number')]),
    st('hb_addcoin', 'ko', 'コインを %1 まい ふやす', [v('N', 'Number')]),
    out('hb_coins', 'ko', 'コインの かず', [], 'Number'),
    out('hb_pay', 'ko', 'コインを %1 まい はらえた', [v('N', 'Number')], 'Boolean'),
    st('hb_shop', 'ko', 'おみせを ひらく'),
    st('hb_buy', 'ko', '%1 を かう', [dd('ITEM', ITEMOPTS())]),
    out('hb_has', 'ko', '%1 を もっている', [dd('ITEM', ITEMOPTS())], 'Boolean'),
    st('hb_eat', 'ko', '%1 を たべる', [dd('ITEM', ITEMOPTS('たべもの'))]),
    st('hb_wear', 'ko', '%1 を みにつける', [dd('ITEM', ITEMOPTS('かざり'))]),
    st('hb_losehalf', 'ko', 'もちものと コインを はんぶん おとす'),
    st('hb_hideme', 'ko', 'ものかげに かくれる（たいりょくが へっていく）'),
    st('hb_unhide', 'ko', 'かくれるのを やめる'),
    out('hb_hiding', 'ko', 'かくれている', [], 'Boolean'),
    st('hb_ad', 'ko', 'おしらせ %1 を %2 びょう だす', [v('T'), v('S', 'Number')]),
    st('hb_jump', 'mo', 'ジャンプする（つよさ %1）', [v('N', 'Number')]),
    out('hb_zpos', 'mo', 'たかさ', [], 'Number'),
    st('hb_camturn', 'mo', 'カメラを %1 ど まわす（3D）', [v('N', 'Number')]),
    st('hb_view', 'mo', 'がめんを %1 に する', [dd('VIEW', [['3D', '3d'], ['2D', '2d']])]),
    st('hb_setbg', 'mo', 'けしきを %1 に する', [dd('BG', BGS)]),
    st('hb_gacha', 'ko', 'ごほうびの カードガチャを まわす'),
    out('hb_var', 'va', '%1', [{ type: 'field_dropdown', name: 'VAR', options: [['', '']] }], 'Number')
  ]);
  // 中身がその場で変わるプルダウン（キャラの名前・変数の名前）
  function dyn(type, field, gen) {
    var base = Blockly.Blocks[type].init;
    Blockly.Blocks[type].init = function () {
      base.call(this);
      var old = this.getField(field), input = old.getParentInput(), idx = input.fieldRow.indexOf(old);
      input.removeField(field);
      input.insertFieldAt(idx, new Blockly.FieldDropdown(gen), field);
    };
  }
  dyn('hb_touchsprite', 'WHO', whoOpts);
  dyn('hb_setvar', 'VAR', varOpts); dyn('hb_addvar', 'VAR', varOpts); dyn('hb_var', 'VAR', varOpts);

  var styles = { lit: { colourPrimary: '#FFFFFF' } }, cstyles = {};
  Object.keys(CAT).forEach(function (k) { styles[k] = { colourPrimary: CAT[k][1] }; cstyles[k] = { colour: CAT[k][1] }; });
  window.HBTheme = Blockly.Theme.defineTheme('haruton', {
    base: Blockly.Themes.Classic, blockStyles: styles, categoryStyles: cstyles, startHats: true,
    fontStyle: { family: '"Hiragino Maru Gothic ProN","BIZ UDGothic","Yu Gothic UI",sans-serif', weight: 'bold', size: 12 },
    componentStyles: { workspaceBackgroundColour: '#FBFAF6', toolboxBackgroundColour: '#2F3542', toolboxForegroundColour: '#FFFFFF',
                       flyoutBackgroundColour: '#E9ECF2', flyoutOpacity: 0.96 }
  });

  function n(x) { return { shadow: { type: 'hb_num', fields: { NUM: x } } }; }
  function t(x) { return { shadow: { type: 'hb_text', fields: { TEXT: x } } }; }
  function B(type, inputs) { var o = { kind: 'block', type: type }; if (inputs) o.inputs = inputs; return o; }
  function C(k, contents, custom) {
    var o = { kind: 'category', name: CAT[k][0], categorystyle: k };
    if (custom) o.custom = custom; else o.contents = contents;
    return o;
  }
  window.HBToolbox = { kind: 'categoryToolbox', contents: [
    C('ev', [B('hb_start'), B('hb_key')]),
    C('mo', [B('hb_move', { N: n(10) }), B('hb_dx', { N: n(10) }), B('hb_dy', { N: n(10) }), B('hb_goto', { X: n(0), Y: n(0) }),
             B('hb_bounce'), B('hb_rot'), B('hb_face'), B('hb_turn'), B('hb_camfollow'), B('hb_jump', { N: n(16) }), B('hb_zpos'), B('hb_camturn', { N: n(45) }), B('hb_view'), B('hb_setbg'), B('hb_xpos'), B('hb_ypos')]),
    C('lo', [B('hb_say', { T: t('やあ!'), S: n(2) }), B('hb_nextpose'), B('hb_show'), B('hb_hide')]),
    C('so', [B('hb_sound'), B('hb_sounddone')]),
    C('ba', [B('hb_magic'), B('hb_slash'), B('hb_face'), B('hb_turn'), B('hb_sethp', { N: n(3) }), B('hb_addhp', { N: n(-1) }), B('hb_hp'), B('hb_whenhit'), B('hb_whendown')]),
    C('ct', [B('hb_wait', { S: n(1) }), B('hb_repeat', { N: n(10) }), B('hb_forever'), B('hb_if'), B('hb_waituntil'), B('hb_stopall')]),
    C('se', [B('hb_keydown'), B('hb_touchcolor'), B('hb_touchsprite'), B('hb_timer'), B('hb_resettimer')]),
    C('op', [B('hb_random', { A: n(1), B: n(10) }), B('hb_lt', { A: n(0), B: n(50) }), B('hb_gt', { A: n(0), B: n(50) }), B('hb_eq', { A: n(0), B: n(50) })]),
    C('ko', [B('hb_addcoin', { N: n(1) }), B('hb_coins'), B('hb_pay', { N: n(10) }), B('hb_shop'), B('hb_buy'), B('hb_has'), B('hb_eat'), B('hb_wear'),
             B('hb_losehalf'), B('hb_hideme'), B('hb_unhide'), B('hb_hiding'), B('hb_ad', { T: t('はじまりの むらへ ようこそ！'), S: n(3) }), B('hb_setbg'), B('hb_gacha')]),
    C('va', null, 'HB_VARS')
  ] };
  window.HBVarFlyout = function () {
    var list = [{ kind: 'button', text: 'あたらしい へんすう', callbackKey: 'hbNewVar' }];
    if (HBApp.varNames().length) {
      var first = HBApp.varNames()[0];
      list.push({ kind: 'block', type: 'hb_setvar', fields: { VAR: first }, inputs: { N: n(0) } },
                { kind: 'block', type: 'hb_addvar', fields: { VAR: first }, inputs: { N: n(1) } },
                { kind: 'block', type: 'hb_var', fields: { VAR: first } });
    }
    return list;
  };
}());

/* 数字のあな：全角の数字・マイナスも うけつける（Blockly 本体は かえず、ここで ならす） */
(function () {
  var F = Blockly.FieldNumber, old = F && F.prototype.doClassValidation_;
  if (!old) return;
  F.prototype.doClassValidation_ = function (v) {
    if (typeof v === 'string') v = v.replace(/[０-９]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0xFEE0); }).replace(/[－−ー‐]/g, '-').replace(/[．。]/g, '.').replace(/\s|　/g, '');
    return old.call(this, v);
  };
}());
