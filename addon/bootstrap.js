/**
 * Most of this code is from Zotero team's official Make It Red example[1]
 * or the Zotero 7 documentation[2].
 * [1] https://github.com/zotero/make-it-red
 * [2] https://www.zotero.org/support/dev/zotero_7_for_developers
 */

var chromeHandle;

/**
 * Load the plugin main script.
 * Zotero 11 (Firefox 148+) refuses `Services.scriptloader.loadSubScript` for
 * `file:`/`jar:file:` URIs unless `allowUnsafeURL: true` is passed, so fall
 * back to `loadSubScriptWithOptions`. On older Zotero the plain call succeeds
 * and the fallback never runs; re-execution is safe because the main script
 * guards instance creation (see src/index.ts).
 */
function loadPluginScript(rootURI, ctx) {
  const url = `${rootURI}/content/scripts/__addonRef__.js`;
  try {
    Services.scriptloader.loadSubScript(url, ctx);
  } catch (e) {
    Services.scriptloader.loadSubScriptWithOptions(url, {
      target: ctx,
      allowUnsafeURL: true,
    });
  }
}

function install(data, reason) {}

async function startup({ id, version, resourceURI, rootURI }, reason) {
  var aomStartup = Components.classes[
    "@mozilla.org/addons/addon-manager-startup;1"
  ].getService(Components.interfaces.amIAddonManagerStartup);
  var manifestURI = Services.io.newURI(rootURI + "manifest.json");
  chromeHandle = aomStartup.registerChrome(manifestURI, [
    ["content", "__addonRef__", rootURI + "content/"],
  ]);

  /**
   * Global variables for plugin code.
   * The `_globalThis` is the global root variable of the plugin sandbox environment
   * and all child variables assigned to it is globally accessible.
   * See `src/index.ts` for details.
   */
  const ctx = { rootURI };
  ctx._globalThis = ctx;

  loadPluginScript(rootURI, ctx);
  await Zotero.__addonInstance__.hooks.onStartup();
}

async function onMainWindowLoad({ window }, reason) {
  await Zotero.__addonInstance__?.hooks.onMainWindowLoad(window);
}

async function onMainWindowUnload({ window }, reason) {
  await Zotero.__addonInstance__?.hooks.onMainWindowUnload(window);
}

async function shutdown({ id, version, resourceURI, rootURI }, reason) {
  if (reason === APP_SHUTDOWN) {
    return;
  }

  await Zotero.__addonInstance__?.hooks.onShutdown();

  if (chromeHandle) {
    chromeHandle.destruct();
    chromeHandle = null;
  }
}

async function uninstall(data, reason) {}
