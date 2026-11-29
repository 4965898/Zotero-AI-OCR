import {
  registerContextMenu,
  refreshAdvancedMenu,
  unregisterContextMenu,
} from "./modules/context-menu";
import { registerAutoOCR } from "./modules/auto-ocr";
import { registerAnnotationOCR } from "./modules/annotation-ocr";
import { getString, initLocale } from "./utils/locale";
import { registerPrefsScripts } from "./modules/preferenceScript";
import { createZToolkit } from "./utils/ztoolkit";

async function onStartup() {
  await Promise.all([
    Zotero.initializationPromise,
    Zotero.unlockPromise,
    Zotero.uiReadyPromise,
  ]);

  initLocale();

  registerPrefs();

  registerAutoOCR();

  registerAnnotationOCR();

  await Promise.all(
    Zotero.getMainWindows().map((win) => onMainWindowLoad(win)),
  );

  addon.data.initialized = true;
}

async function onMainWindowLoad(win: _ZoteroTypes.MainWindow): Promise<void> {
  addon.data.ztoolkit = createZToolkit();

  win.MozXULElement.insertFTLIfNeeded(
    `${addon.data.config.addonRef}-mainWindow.ftl`,
  );

  const popupWin = new ztoolkit.ProgressWindow(addon.data.config.addonName, {
    closeOnClick: true,
    closeTime: -1,
  })
    .createLine({
      text: getString("startup-begin"),
      type: "default",
      progress: 0,
    })
    .show();

  try {
    registerContextMenu(win);

    await new Promise((resolve) => setTimeout(resolve, 1000));

    popupWin.changeLine({
      progress: 100,
      text: getString("startup-finish"),
    });
  } catch (e) {
    ztoolkit.log("Startup error:", e);
  } finally {
    popupWin.startCloseTimer(3000);
  }
}

async function onMainWindowUnload(win: Window): Promise<void> {
  // Zotero 11 起 unload 必须完整撤销 load：移除本插件注册的右键菜单
  unregisterContextMenu(win as _ZoteroTypes.MainWindow);
  ztoolkit.unregisterAll();
}

function onShutdown(): void {
  // 移除所有窗口中的右键菜单（未走 Zotero.MenuManager，需自行清理）
  for (const win of Zotero.getMainWindows()) {
    unregisterContextMenu(win);
  }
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
