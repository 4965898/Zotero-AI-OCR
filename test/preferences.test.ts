import { assert } from "chai";
import { config } from "../package.json";

/**
 * 偏好设置面板在真实 Zotero 里的行为测试：真的打开设置窗口并切到本插件的面板。
 *
 * 覆盖：「自定义命名模板」那一行的显隐（hidden 在 Zotero 11 是纯存在性布尔属性，
 * 旧写法 setAttribute("hidden", "false") 会让它永远不显示）；引擎在别处（右键菜单）
 * 被切换时已打开的设置页跟着同步；设置窗口关闭后不再被插件引用。
 */

const NOTE_NAMING_PREF = `${config.prefsPrefix}.noteNaming`;
const ENGINE_PREF = `${config.prefsPrefix}.engine`;

type AnyWindow = any;

function addonState(): any {
  return Zotero[config.addonInstance].data;
}

async function waitFor(
  condition: () => boolean,
  what: string,
  timeoutMs = 5000,
): Promise<void> {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    if (condition()) return;
    await Zotero.Promise.delay(50);
  }
  assert.fail(`Timed out waiting for: ${what}`);
}

/** 找到已载入本插件面板的设置窗口 */
function findPluginPrefsWindow(): AnyWindow | null {
  const wm = Components.classes[
    "@mozilla.org/appshell/window-mediator;1"
  ].getService(Components.interfaces.nsIWindowMediator);
  const enumerator = wm.getEnumerator("zotero:pref");
  while (enumerator.hasMoreElements()) {
    const win = enumerator.getNext() as AnyWindow;
    try {
      if (win.document?.getElementById("aiocr-prefs-tabbox")) return win;
    } catch {
      /* 窗口正在关闭 */
    }
  }
  return null;
}

/** 打开设置窗口并切到本插件的面板，等面板脚本完成初始化 */
async function openPluginPane(): Promise<AnyWindow> {
  const pane = (Zotero.PreferencePanes as any).pluginPanes.find(
    (p: any) => p.pluginID === config.addonID,
  );
  assert.isOk(pane, "the plugin preference pane is registered");

  Zotero.Utilities.Internal.openPreferences(pane.id);

  let win: AnyWindow = null;
  await waitFor(
    () => {
      win = findPluginPrefsWindow();
      return !!win && addonState().prefs?.window === win;
    },
    "the plugin preference pane to load",
    20000,
  );
  return win;
}

/** 关闭设置窗口，并等插件放掉对它的引用 */
async function closePrefs(win: AnyWindow): Promise<void> {
  win.close();
  await waitFor(
    () => addonState().prefs?.window == null,
    "the plugin to release the closed preferences window",
  );
}

describe("preferences pane", function () {
  this.timeout(30000);

  it("shows the custom naming template row only in custom naming mode", async function () {
    const original = Zotero.Prefs.get(NOTE_NAMING_PREF, true);
    try {
      Zotero.Prefs.set(NOTE_NAMING_PREF, "default", true);
      let win = await openPluginPane();
      assert.isTrue(
        win.document.getElementById("aiocr-custom-naming-row").hidden,
        "template row hidden in default naming mode",
      );
      await closePrefs(win);

      Zotero.Prefs.set(NOTE_NAMING_PREF, "custom", true);
      win = await openPluginPane();
      assert.isFalse(
        win.document.getElementById("aiocr-custom-naming-row").hidden,
        "template row shown in custom naming mode",
      );
      await closePrefs(win);
    } finally {
      Zotero.Prefs.set(NOTE_NAMING_PREF, original, true);
    }
  });

  it("follows engine changes made outside the preferences window", async function () {
    const original = Zotero.Prefs.get(ENGINE_PREF, true) as string;
    const target = original === "MinerU-vlm" ? "MinerU-HTML" : "MinerU-vlm";
    try {
      const win = await openPluginPane();

      // 等同于在右键菜单里切换引擎
      Zotero.Prefs.set(ENGINE_PREF, target, true);

      await waitFor(
        () => win.document.getElementById("aiocr-engine")?.value === target,
        "the engine dropdown to follow the pref",
      );
      await waitFor(
        () =>
          (
            win.document.getElementById("aiocr-advanced-features-container")
              ?.textContent || ""
          ).includes(target),
        "the advanced features tab to follow the pref",
      );
      await closePrefs(win);
    } finally {
      Zotero.Prefs.set(ENGINE_PREF, original, true);
    }
  });
});
