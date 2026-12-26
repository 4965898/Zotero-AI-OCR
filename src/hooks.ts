import {
  registerContextMenu,
  refreshAdvancedMenu,
  refreshEngineMenu,
  unregisterContextMenu,
} from "./modules/context-menu";
import { registerAutoOCR } from "./modules/auto-ocr";
import { registerAnnotationOCR } from "./modules/annotation-ocr";
import { getString, initLocale } from "./utils/locale";
import {
  registerPrefsScripts,
  syncPrefsWindowEngine,
} from "./modules/preferenceScript";

/**
 * 已执行过 onMainWindowLoad 的窗口。
 * 启动时 onStartup 的遍历与 Zotero 自己的窗口钩子可能对同一窗口各调用一次。
 */
const loadedWindows = new WeakSet<Window>();

/** 启动提示只在插件启动（或被重新启用）后的第一个窗口显示一次 */
let startupPopupShown = false;

/** 右键菜单依赖的偏好观察者（engine / advancedFeatures / customEngines），插件停用时注销 */
let menuObserverSymbols: symbol[] = [];

async function onStartup() {
  await Promise.all([
    Zotero.initializationPromise,
    Zotero.unlockPromise,
    Zotero.uiReadyPromise,
  ]);

  initLocale();

  registerPrefs();

  registerMenuObservers();

  registerAutoOCR();

  registerAnnotationOCR();

  await Promise.all(
    Zotero.getMainWindows().map((win) => onMainWindowLoad(win)),
  );

  addon.data.initialized = true;
}

async function onMainWindowLoad(win: _ZoteroTypes.MainWindow): Promise<void> {
  if (loadedWindows.has(win)) return;
  loadedWindows.add(win);

  // Zotero 11 每新开一个主窗口（文件 → 新建窗口）都会触发本钩子，启动提示只在
  // 插件启动后的第一个窗口显示一次；Zotero 7-10 只有一个主窗口，行为不变
  const popupWin = startupPopupShown
    ? null
    : new ztoolkit.ProgressWindow(addon.data.config.addonName, {
        closeOnClick: true,
        closeTime: -1,
      })
        .createLine({
          text: getString("startup-begin"),
          type: "default",
          progress: 0,
        })
        .show();
  startupPopupShown = true;

  win.MozXULElement.insertFTLIfNeeded(
    `${addon.data.config.addonRef}-mainWindow.ftl`,
  );

  try {
    // zotero-itemmenu 是窗口级元素，此时已存在；但本窗口可能还没有库视图
    // （Zotero 11 的本钩子先于库视图创建），所以只碰窗口级 DOM
    registerContextMenu(win);

    if (popupWin) {
      await new Promise((resolve) => setTimeout(resolve, 1000));

      popupWin.changeLine({
        progress: 100,
        text: getString("startup-finish"),
      });
    }
  } catch (e) {
    ztoolkit.log("Startup error:", e);
  } finally {
    popupWin?.startCloseTimer(3000);
  }
}

async function onMainWindowUnload(win: Window): Promise<void> {
  // unload 必须完整撤销 load：移除本插件注册的右键菜单。
  // ztoolkit 是整个插件共用的一份（不在窗口钩子里重建），只在插件停用时统一注销——
  // 多窗口下若在这里 unregisterAll，会把其他窗口仍在用的那份一起清掉
  loadedWindows.delete(win);
  unregisterContextMenu(win as _ZoteroTypes.MainWindow);
}

function onShutdown(): void {
  // 移除所有窗口中的右键菜单（未走 Zotero.MenuManager，需自行清理）
  for (const win of Zotero.getMainWindows()) {
    unregisterContextMenu(win);
  }
  for (const symbol of menuObserverSymbols) {
    Zotero.Prefs.unregisterObserver(symbol);
  }
  menuObserverSymbols = [];
  ztoolkit.unregisterAll();
  addon.data.alive = false;
  // @ts-expect-error addon instance key is not in the Zotero global type
  delete Zotero[addon.data.config.addonInstance];
}

function registerPrefs() {
  Zotero.PreferencePanes.register({
    pluginID: addon.data.config.addonID,
    src: rootURI + "content/preferences.xhtml",
    scripts: [rootURI + "content/prefs-init.js"],
    label: getString("prefs-title"),
    image: `chrome://${addon.data.config.addonRef}/content/icons/favicon.png`,
  });
}

/**
 * 监听右键菜单内容所依赖的三个 pref（引擎、高级功能、自定义引擎列表）：无论从右键
 * 菜单还是设置页修改，都刷新所有主窗口的「切换引擎」「高级选项」子菜单，并把已打开
 * 的设置页同步到新引擎。
 *
 * Zotero 的偏好观察者以 handler(新值) 调用；global 传 true 时 name 原样使用，
 * 不传则会被加上 extensions.zotero. 前缀。
 * 观察者是同步触发的，而触发它的可能正是某个菜单项的 command 事件，
 * 所以刷新延后到下一个 tick，避免重建正在关闭的弹出菜单。
 */
function registerMenuObservers() {
  const onMenuPrefChanged = () => {
    setTimeout(() => {
      if (!addon.data.alive) return;
      refreshEngineMenu();
      refreshAdvancedMenu();
      syncPrefsWindowEngine();
    }, 0);
  };
  for (const key of ["engine", "advancedFeatures", "customEngines"] as const) {
    const symbol = Zotero.Prefs.registerObserver(
      `${addon.data.config.prefsPrefix}.${key}`,
      onMenuPrefChanged,
      true,
    );
    menuObserverSymbols.push(symbol);
  }
}

async function onNotify(
  event: string,
  type: string,
  ids: Array<string | number>,
  extraData: { [key: string]: any },
) {
  ztoolkit.log("notify", event, type, ids, extraData);
}

async function onPrefsEvent(type: string, data: { [key: string]: any }) {
  switch (type) {
    case "load":
      registerPrefsScripts(data.window);
      break;
    default:
      return;
  }
}

function onShortcuts(type: string) {}

function onDialogEvents(type: string) {}

export default {
  onStartup,
  onShutdown,
  onMainWindowLoad,
  onMainWindowUnload,
  onNotify,
  onPrefsEvent,
  onShortcuts,
  onDialogEvents,
};
