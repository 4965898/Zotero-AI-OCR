export { isWindowAlive, getPane, getSelectedItems };

/**
 * Check if the window is alive.
 * Useful to prevent opening duplicate windows.
 * @param win
 */
function isWindowAlive(win?: Window) {
  return win && !Components.utils.isDeadWrapper(win) && !win.closed;
}

/**
 * 一次库操作应作用于的 ZoteroPane。
 *
 * Zotero 11 起支持多个主窗口和多个库标签，`Zotero.getActiveZoteroPane()` 给出的是
 * 全局活动窗口，在窗口刚打开还没有库视图时可能指向别的窗口；右键菜单这类操作必须
 * 作用于触发它的那个窗口。传入窗口时用该窗口自己的 ZoteroPane，未传或窗口已关闭
 * 时回退到全局活动窗口（Zotero 7-10 只有一个主窗口，两种写法等价）。
 * @param win
 */
function getPane(win?: Window): _ZoteroTypes.ZoteroPane | null {
  if (win && isWindowAlive(win)) {
    const pane = (win as any).ZoteroPane;
    if (pane) return pane;
  }
  return Zotero.getActiveZoteroPane();
}

/**
 * 取某个主窗口里选中的条目（即 ZoteroPane.getSelectedItems()）。
 * @param win
 */
function getSelectedItems(win?: Window): Zotero.Item[] {
  const pane = getPane(win);
  return pane ? pane.getSelectedItems() : [];
}
