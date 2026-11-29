// @ts-check Let TS check this config file

import zotero from "@zotero-plugin/eslint-config";

export default zotero({
  overrides: [
    {
      files: ["**/*.ts"],
      rules: {
        // We disable this rule here because the template
        // contains some unused examples and variables
        "@typescript-eslint/no-unused-vars": "off",
      },
    },
    {
      // Node 脚本（如 fix-prefs.js）运行于 Node 环境，可用 console
      files: ["scripts/**/*.js"],
      languageOptions: {
        globals: {
          console: "readonly",
        },
      },
    },
    {
      // 偏好设置面板脚本运行于 Zotero 面板沙箱（sandboxPrototype 为设置窗口），
      // Zotero 与 document 由宿主环境提供
      files: ["addon/content/prefs-init.js"],
      languageOptions: {
        globals: {
          Zotero: "readonly",
          document: "readonly",
        },
      },
    },
  ],
});
