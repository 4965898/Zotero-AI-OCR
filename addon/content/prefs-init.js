/*
 * AI OCR 偏好设置面板加载器。
 *
 * 通过 Zotero.PreferencePanes.register({ scripts: [...] }) 加载，运行在面板
 * 沙箱中（sandboxPrototype 为设置窗口）。Zotero 在面板 XHTML 片段插入文档后，
 * 会对片段根元素逐一派发 load 事件 —— 监听 document 捕获阶段的 load 并按
 * 面板 id 过滤，即可在面板 DOM 就绪时初始化，行为与旧版内联 onload 属性一致。
 * 内联事件处理器在 Zotero 11 起被 Chrome 基线 CSP 禁止，故改走官方 scripts 机制。
 */
(function () {
  const PANE_ID = "aiocr-prefs-tabbox";

  function onPaneLoad(event) {
    const target = event.target;
    if (!target || target.id !== PANE_ID) return;
    document.removeEventListener("load", onPaneLoad, true);
    try {
      Zotero.__addonInstance__.hooks.onPrefsEvent("load", {
        window: target.ownerDocument.defaultView,
      });
    } catch (e) {
      Zotero.logError(e);
    }
  }

  document.addEventListener("load", onPaneLoad, true);
})();
