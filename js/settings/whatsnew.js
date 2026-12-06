// 眠花糖机 — 更新提示（用户要的），还有给小梦的「用户还没用过的玩法」；更新提示：第一次打开时一段整体介绍，之后每次更新弹一个小窗简单说说更新了什么，样子和备份提醒一样。
// 能关、能「不再弹出更新通知」（设置 → 辅助功能里能再打开、能再看介绍）。只留最近几次的说明，不占地方。
// 进度只记在这台手机的 localStorage：mphoneSeenV（看过哪一版）、mphoneNoteOff（不再弹出）
// 公测只保留最新一版的更新内容。

var WN_INTRO = [
  '眠花糖机 · Muse 是一台和角色们一起生活的小手机。',
  '· 先去「设置」填好 API，才能和角色聊天',
  '· Chat：和角色私聊、建群；聊天窗口像微信，剧情窗口一起演一段故事；打完字点 ❄️ 请 TA 回复',
  '· 桌面上的书架、花房、星星瓶、慢信、盲盒、桌宠、记忆库……都是和角色有关的小地方',
  '· Prompt 页放世界书、预设和文风',
  '· 不懂的可以问消息列表最上面的 MianIN',
  '· 记得常备份：iPhone 删掉桌面图标会连数据一起清空'
];
var WN_NOTES = [
  { v: 238, d: '12月6日', items: [
    "桌面｜新增第二页，盲盒和捏崽居中。捏崽暂未开放。调整边框和全屏的桌面间距，两页切换时对齐。",
    "胶囊｜顶部预留一行标题，默认留空。写上标题才显示，两颗胶囊的位置保持稳定。",
    "Chat 美化｜四页可以分别编辑或一起预览，消息页支持搜索。外观文件按实际内容导出全局、Chat 或两者。",
    "MianIN 角色卡｜支持原创、同人、多人和修改，可导出 JSON 或导入后绑定专属世界书。",
    "角色设置｜声音卡片可以收起，默认状态栏增加角色数值。"
  ] },
  { v: 236, items: [
    "状态栏｜默认卡加了轻微透底，纯文本保留纸底和红边，角色设置里也能预览。MianIN 修改默认样式时会另存预设。",
    "MianIN 美化｜全局主题、Chat 四页、聊天窗口、剧情窗口分别预览和保存。单窗口 CSS 优先，消息头像可以用 CSS 做外框。",
    "样板房和预设｜可以先用样板房设计，再应用到具体窗口。卡片可另存或导出 DOCX；导入会存成预设并载入编辑框。",
    "预览加载｜美化卡有加载提示，样式准备好就先显示，慢图可以稍后补上。",
    "桌面胶囊｜点文字时输入框和「完成」留在键盘上方；点头像换图，选完或取消回到原编辑窗。",
    "聊天提示词｜私聊、群聊共用时间规则，时间放进场景；私聊的纪念日用法并入回复格式。"
  ] }
];

function wnTimeline(notes) {
  var out = [];
  notes.forEach(function(n) { n.items.forEach(function(t) { out.push('· ' + t); }); });
  return out;
}
function wnGet(k) { try { return mphoneLocal.getItem(k); } catch (_) { return null; } }
function wnSet(k, v) { try { if (v === null) mphoneLocal.removeItem(k); else mphoneLocal.setItem(k, v); } catch (_) {} }
function wnSetEnabled(enabled) {
  wnSet('mphoneNoteOff', enabled ? null : '1');
  var toggle = document.getElementById('wnNotesOn');
  if (toggle) toggle.checked = enabled;
}
function wnShow(title, lines, okText, offText, onOff, onRead) {
  var ov = document.createElement('div');
  ov.className = 'mine-acc-overlay open';
  ov.innerHTML = '<div class="mine-acc-modal"><div class="mine-acc-title"></div><div class="stk-hint wn-text"></div>' +
    '<div class="mine-acc-actions"><button class="mine-acc-btn mine-acc-btn-close"></button><button class="mine-acc-btn mine-acc-btn-add"></button></div></div>';
  ov.querySelector('.mine-acc-title').textContent = title;
  var content = ov.querySelector('.wn-text');
  content.textContent = lines.join('\n');
  ov.querySelector('.wn-text').style.cssText = 'white-space:pre-line;font-size:12.5px;color:#776;max-height:50vh;overflow-y:auto;';
  var off = ov.querySelector('.mine-acc-btn-close'), ok = ov.querySelector('.mine-acc-btn-add');
  off.textContent = offText; ok.textContent = okText;
  ok.addEventListener('click', function() { ov.remove(); if (onRead) onRead(); });
  if (lines.some(function(line) { return line.indexOf('｜') >= 0; })) {
    content.replaceChildren();
    lines.forEach(function(line) {
      if (!line) return;
      var item = document.createElement('div');
      var split = line.indexOf('｜');
      if (split >= 0) {
        var heading = document.createElement('strong');
        heading.textContent = line.slice(0, split).replace(/^· /, '');
        item.append(document.createTextNode('· '), heading, document.createTextNode('  ' + line.slice(split + 1)));
      } else {
        item.textContent = line;
        if (line === '最近更新：') item.className = 'wn-date';
      }
      content.appendChild(item);
    });
  }
  if (onRead) {
    ov.classList.add('wn-update-overlay');
    off.setAttribute('aria-label', '拒收TD，退订更新通知');
    var close = document.createElement('button');
    close.type = 'button';
    close.className = 'mine-acc-btn wn-close';
    close.textContent = '关闭';
    close.title = '下次打开时再提醒';
    close.addEventListener('click', function() { ov.remove(); });
    ok.parentElement.appendChild(close);
  }
  off.addEventListener('click', function() { ov.remove(); if (onOff) onOff(); });
  (document.querySelector('.phone') || document.body).appendChild(ov);
}
// 打开时看一次：没看过介绍 → 介绍（带上这次的更新）；看过 → 只说比上次新的那几条
function wnCheck() {
  var cur = parseInt(MPHONE_V, 10), seen = parseInt(wnGet('mphoneSeenV'), 10);
  var fresh = WN_NOTES.filter(function(n) { return !(n.v <= seen); });
  if (seen >= cur) return;
  if (!seen) {
    wnSet('mphoneSeenV', String(cur));
    var lines = WN_INTRO.concat(fresh.length ? ['', '最近更新：'].concat(wnTimeline(fresh)) : []);
    wnShow('欢迎来到眠花糖机', lines, '确认', '拒收', function() { wnSetEnabled(false); });
    return;
  }
  if (!fresh.length || wnGet('mphoneNoteOff')) return;
  if (document.querySelector('.wn-update-overlay.open')) return;
  function markRead() { wnSet('mphoneSeenV', String(cur)); }
  wnShow('眠花糖机更新 · v' + cur, wnTimeline(fresh), '知道了', '拒收TD', function() {
    markRead();
    wnSetEnabled(false);
    showToast('已退订更新通知，设置 → 辅助功能里可以重新开启', 'plain');
  }, markRead);
}
onMphoneReady(function() {
  mphoneBootVisible.then(function() {
    function occupied() {
      return document.querySelector('#backupRemindOverlay.open, .app-screen.active, #settingsScreen.active');
    }
    if (!occupied()) { wnCheck(); return; }
    var observer = new MutationObserver(function() {
      if (occupied()) return;
      observer.disconnect();
      wnCheck();
    });
    observer.observe(document.querySelector('.phone'), { subtree: true, attributes: true, attributeFilter: ['class'] });
  });
});

// 设置 → 辅助功能：更新后告诉我 / 再看一次介绍
(function() {
  var t = document.getElementById('wnNotesOn'), b = document.getElementById('wnIntroBtn');
  if (t) {
    t.checked = !wnGet('mphoneNoteOff');
    t.addEventListener('change', function() { wnSetEnabled(this.checked); });
  }
  if (b) b.addEventListener('click', function() {
    wnShow('眠花糖机 · v' + MPHONE_V, WN_INTRO.concat(WN_NOTES.length ? ['', '最近更新：'].concat(wnTimeline(WN_NOTES)) : []), '确认', '关闭');
  });
})();

// 给小梦：用户还没用过的玩法（用户问「有什么好玩的」时祂挑几个介绍）
function wnUnusedFeatures() {
  var out = [];
  if (!charList.some(function(c) { return c.isGroup; })) out.push('群聊（消息页右上 + →「新建群聊」，能投票、抽奖、发红包、说悄悄话）');
  if (typeof assetStore !== 'undefined' && !assetStore.cyber.length) out.push('盲盒（桌面「盲盒」，用钱包里的钱抽，也能让 AI 做一套某部番的周边）');
  if (typeof letters !== 'undefined' && !letters.length) out.push('慢信（桌面「慢信」，写给未来的自己或角色，到日子才能拆）');
  if (typeof garden !== 'undefined' && !(garden && garden.species)) out.push('花房（桌面「花房」，养一盆花，还能分享给角色让 TA 悄悄来照顾）');
  if (typeof bookMetas !== 'undefined' && !bookMetas.length) out.push('一起看（书架右上「导入图书」放一本小说，聊天加号第二页「一起看」，边看边聊）');
  if (typeof petCfg !== 'undefined' && !(petCfg.pets || []).length) out.push('桌宠（桌面「桌宠」，捏一只像素小动物，或者用 Q 版的 TA）');
  if (typeof stars !== 'undefined' && !stars.length) out.push('星星瓶（角色每天会折一颗星星写给你，偶尔还有匿名的）');
  if (typeof assetStore !== 'undefined' && !assetStore.real.length) out.push('现实持有（我的 → 资产，记下现实里的东西，聊天时角色也能帮你记）');
  return out;
}
