import { assert } from "chai";
import { config } from "../package.json";

/**
 * 右键菜单在真实 Zotero 里的行为测试。
 *
 * 覆盖 Zotero 11 适配的几个点：菜单注册与子菜单按窗口填充、偏好观察者驱动的刷新、
 * 勾选状态按 hasAttribute("checked") 读取（兼容新旧两种 XUL 写法）、菜单图标同时
 * 提供 list-style-image 与 --menuitem-icon、unload 完整撤销 load。
 * 不依赖库里有任何条目。
 *
 * 模拟点击用 element.click()：它会异步派发恰好一次 command；合成的
 * Event("command") 不会送达 XUL 菜单项的监听器。click() 本身不翻转勾选属性，
 * 所以勾选项要先按 XUL 的写法改好 checked 再点击。
 */

const ENGINE_PREF = `${config.prefsPrefix}.engine`;
const ADVANCED_PREF = `${config.prefsPrefix}.advancedFeatures`;
const CUSTOM_ENGINES_PREF = `${config.prefsPrefix}.customEngines`;

const ROOT_ID = "zotero-itemmenu-aiocr-root";
const ENGINE_MENU_ID = "zotero-itemmenu-aiocr-switch-engine";
const ADVANCED_MENU_ID = "zotero-itemmenu-aiocr-advanced";
const PLUGIN_MENU_ID_PREFIX = "zotero-itemmenu-aiocr-";

type AnyWindow = any;
type AnyElement = any;

/** 找到挂有本插件右键菜单的主窗口 */
function getPluginWindow(): AnyWindow {
  const win = (Zotero.getMainWindows() as AnyWindow[]).find((w) => {
    try {
      return !!w.document?.getElementById(ROOT_ID);
    } catch {
      return false;
    }
  });
  assert.isOk(win, "main window with the AI OCR context menu");
  return win;
}

/** 某个子菜单里的全部 menuitem */
function getMenuItems(win: AnyWindow, menuId: string): AnyElement[] {
  const popup = win.document.getElementById(menuId)?.querySelector("menupopup");
  return popup ? [...popup.querySelectorAll("menuitem")] : [];
}

function dataAttr(item: AnyElement, name: string): string {
  return item?.getAttribute(name) || "";
}

function engineItems(win: AnyWindow): AnyElement[] {
  return getMenuItems(win, ENGINE_MENU_ID).filter((item) =>
    Boolean(dataAttr(item, "data-engine")),
  );
}

function findEngineItem(win: AnyWindow, engine: string): AnyElement {
  return engineItems(win).find(
    (item) => dataAttr(item, "data-engine") === engine,
  );
}

function featureItems(win: AnyWindow): AnyElement[] {
  return getMenuItems(win, ADVANCED_MENU_ID).filter((item) =>
    Boolean(dataAttr(item, "data-feature")),
  );
}

/** 与插件 isMenuItemChecked 相同的判据：有没有 checked 属性 */
function isChecked(item: AnyElement): boolean {
  return !!item && item.hasAttribute("checked");
}

function checkedEngines(win: AnyWindow): string[] {
  return engineItems(win)
    .filter(isChecked)
    .map((item) => dataAttr(item, "data-engine"));
}

function storedFeature(engine: string, feature: string): boolean | undefined {
  const stored = JSON.parse(
    Zotero.Prefs.get(ADVANCED_PREF, true) || "{}",
  ) as Record<string, Record<string, boolean>>;
  return stored[engine]?.[feature];
}

async function waitFor(
  condition: () => boolean,
  what: string,
  timeoutMs = 3000,
): Promise<void> {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    if (condition()) return;
    await Zotero.Promise.delay(20);
  }
  assert.fail(`Timed out waiting for: ${what}`);
}

/** 当前未选中的一个内置引擎，用来切换 */
function anotherEngine(current: string): string {
  return current === "MinerU-vlm" ? "MinerU-HTML" : "MinerU-vlm";
}

describe("context-menu", function () {
  let win: AnyWindow;
  let originalEngine: string;
  let originalAdvanced: string;
  let originalCustomEngines: string;

  before(function () {
    win = getPluginWindow();
    originalEngine = Zotero.Prefs.get(ENGINE_PREF, true) as string;
    originalAdvanced = Zotero.Prefs.get(ADVANCED_PREF, true) as string;
    originalCustomEngines = Zotero.Prefs.get(
      CUSTOM_ENGINES_PREF,
      true,
    ) as string;
  });

  after(function () {
    Zotero.Prefs.set(ENGINE_PREF, originalEngine, true);
    Zotero.Prefs.set(ADVANCED_PREF, originalAdvanced, true);
    Zotero.Prefs.set(CUSTOM_ENGINES_PREF, originalCustomEngines, true);
  });

  it("registers one AI OCR root menu with the action items", function () {
    const doc = win.document;
    assert.lengthOf(doc.querySelectorAll(`#${ROOT_ID}`), 1);
    for (const id of [
      "recognize",
      "batch",
      "annotation-batch",
      "page-range",
      "toc-bookmark",
      "cancel",
    ]) {
      assert.isOk(
        doc.getElementById(`${PLUGIN_MENU_ID_PREFIX}${id}`),
        `missing menu item: ${id}`,
      );
    }
  });

  it("gives menu icons in both the old and the Zotero 11 form", function () {
    const icon = "chrome://aiocr/content/icons/favicon@0.5x.png";
    const root = win.document.getElementById(ROOT_ID);
    assert.isTrue(root.classList.contains("menu-iconic"));
    assert.include(root.style.listStyleImage, icon);
    // Zotero 11（Firefox 153）的菜单图标改由 <html:img> 渲染 --menuitem-icon
    assert.include(root.style.getPropertyValue("--menuitem-icon"), icon);

    const item = win.document.getElementById(
      `${PLUGIN_MENU_ID_PREFIX}recognize`,
    );
    assert.isTrue(item.classList.contains("menuitem-iconic"));
    assert.include(item.style.getPropertyValue("--menuitem-icon"), icon);
  });

  it("fills the engine submenu for this window", function () {
    const engines = engineItems(win).map((item) =>
      dataAttr(item, "data-engine"),
    );
    assert.include(engines, "PP-OCRv6");
    assert.include(engines, "MinerU-vlm");
    assert.deepEqual(checkedEngines(win), [originalEngine]);
  });

  it("refreshes the submenus when the engine pref changes", async function () {
    const target = anotherEngine(Zotero.Prefs.get(ENGINE_PREF, true));
    Zotero.Prefs.set(ENGINE_PREF, target, true);

    await waitFor(
      () =>
        checkedEngines(win).length === 1 && checkedEngines(win)[0] === target,
      "engine submenu to check the new engine",
    );
    // 「高级选项」子菜单的首行是当前引擎名
    const header = getMenuItems(win, ADVANCED_MENU_ID)[0];
    assert.include(header.getAttribute("label"), target);
  });

  it("switches engine when an engine menu item is clicked", async function () {
    const target = anotherEngine(Zotero.Prefs.get(ENGINE_PREF, true));
    const item = findEngineItem(win, target);
    assert.isOk(item, `engine item not found: ${target}`);

    item.click();
    await waitFor(
      () => Zotero.Prefs.get(ENGINE_PREF, true) === target,
      "the engine pref to follow the click",
    );
    await waitFor(
      () =>
        checkedEngines(win).length === 1 && checkedEngines(win)[0] === target,
      "engine submenu to follow the click",
    );
  });

  it("saves the checked state a clicked feature item carries", async function () {
    // 依次模拟两种 XUL 写法的「勾选 → 取消」：
    // Zotero 7-10 写 checked="true"，Zotero 11 写空串（纯存在性）
    const forms: Array<{ name: string; check: (el: AnyElement) => void }> = [
      {
        name: 'checked="true" (Zotero 7-10)',
        check: (el) => el.setAttribute("checked", "true"),
      },
      {
        name: 'checked="" (Zotero 11)',
        check: (el) => el.setAttribute("checked", ""),
      },
    ];

    Zotero.Prefs.set(ENGINE_PREF, "PP-OCRv6", true);
    await waitFor(
      () => featureItems(win).length > 0,
      "advanced options for PP-OCRv6",
    );
    const feature = dataAttr(featureItems(win)[0], "data-feature");

    for (const form of forms) {
      let item = featureItems(win)[0];
      form.check(item);
      item.click();
      await waitFor(
        () => storedFeature("PP-OCRv6", feature) === true,
        `${form.name}: feature to be saved as on`,
      );
      await waitFor(
        () => isChecked(featureItems(win)[0]) === true,
        `${form.name}: submenu to show the feature as on`,
      );

      item = featureItems(win)[0];
      item.removeAttribute("checked");
      item.click();
      await waitFor(
        () => storedFeature("PP-OCRv6", feature) === false,
        `${form.name}: feature to be saved as off`,
      );
      await waitFor(
        () => isChecked(featureItems(win)[0]) === false,
        `${form.name}: submenu to show the feature as off`,
      );
    }
  });

  it("lists custom engines once they are saved", async function () {
    const custom = [
      {
        id: "custom-test-engine",
        name: "Test Engine",
        apiUrl: "http://127.0.0.1:9/v1/chat/completions",
        apiKey: "",
        model: "test-model",
        maxTokens: 4096,
        temperature: 0.1,
      },
    ];
    Zotero.Prefs.set(CUSTOM_ENGINES_PREF, JSON.stringify(custom), true);

    await waitFor(
      () => !!findEngineItem(win, custom[0].id),
      "custom engine to appear in the engine submenu",
    );
    assert.include(
      findEngineItem(win, custom[0].id).getAttribute("label"),
      custom[0].model,
    );
  });

  it("fully undoes and redoes the menu on unload and load", async function () {
    const hooks = Zotero[config.addonInstance].hooks;
    const doc = win.document;

    await hooks.onMainWindowUnload(win);
    assert.lengthOf(
      doc.querySelectorAll(`[id^="${PLUGIN_MENU_ID_PREFIX}"]`),
      0,
    );

    await hooks.onMainWindowLoad(win);
    assert.lengthOf(doc.querySelectorAll(`#${ROOT_ID}`), 1);
    assert.isAbove(engineItems(win).length, 0);
    assert.deepEqual(checkedEngines(win), [
      Zotero.Prefs.get(ENGINE_PREF, true),
    ]);
  });
});
