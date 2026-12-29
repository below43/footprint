import * as assert from "node:assert";
import type { ColorTarget } from "../src/themeManager";

const Module = require("node:module");

let colors: Record<string, unknown> = {};

const vscodeStub = {
  ConfigurationTarget: { Workspace: 2 },
  workspace: {
    getConfiguration: () => ({
      get: () => colors,
      update: async (_key: string, value: Record<string, unknown>) => {
        colors = value;
      }
    })
  }
};

function createContext(): any {
  const state = new Map<string, unknown>();
  return {
    workspaceState: {
      get: (key: string, fallback: unknown) => state.get(key) ?? fallback,
      update: async (key: string, value: unknown) => {
        state.set(key, value);
      }
    }
  };
}

describe("Footprint color target", () => {
  let apply: (context: any, target: ColorTarget) => Promise<void>;

  before(() => {
    const load = Module._load;
    Module._load = function (request: string, ...args: unknown[]) {
      return request === "vscode" ? vscodeStub : load.call(this, request, ...args);
    };
    const { applyWorkspaceTheme } = require("../src/themeManager");
    Module._load = load;
    apply = (context, target) =>
      applyWorkspaceTheme(context, "#789d66", "#ffffff", target);
  });

  it("colors the footer and header together", async () => {
    colors = { "editor.background": "#000000" };

    await apply(createContext(), "statusBarAndTitleBar");

    assert.strictEqual(colors["statusBar.background"], "#789d66");
    assert.strictEqual(colors["statusBar.inactiveBackground"], "#789d66");
    assert.strictEqual(colors["titleBar.activeBackground"], "#789d66");
    assert.strictEqual(colors["titleBar.inactiveBackground"], "#789d66");
    assert.strictEqual(colors["editor.background"], "#000000");
  });

  it("restores the user's header color when returning to footer only", async () => {
    colors = { "titleBar.activeBackground": "#112233" };
    const context = createContext();

    await apply(context, "statusBar");
    assert.strictEqual(colors["titleBar.activeBackground"], "#112233");

    await apply(context, "statusBarAndTitleBar");
    await apply(context, "statusBar");

    assert.strictEqual(colors["titleBar.activeBackground"], "#112233");
    assert.strictEqual(colors["titleBar.inactiveBackground"], undefined);
  });

  it("preserves matching colors whose ownership is unknown", async () => {
    colors = {
      "statusBar.background": "#789d66",
      "statusBar.foreground": "#ffffff",
      "statusBarItem.hoverBackground": "#789d66",
      "statusBar.debuggingBackground": "#789d66",
      "statusBar.debuggingForeground": "#ffffff"
    };

    await apply(createContext(), "titleBar");

    assert.strictEqual(colors["statusBar.background"], "#789d66");
    assert.strictEqual(colors["titleBar.activeBackground"], "#789d66");
  });

  it("restores a matching user color after switching the header on and off", async () => {
    colors = {
      "titleBar.activeBackground": "#789d66",
      "titleBar.activeForeground": "#ffffff",
      "titleBar.inactiveBackground": "#789d66",
      "titleBar.inactiveForeground": "#ffffff"
    };
    const original = { ...colors };
    const context = createContext();

    await apply(context, "statusBarAndTitleBar");
    await apply(context, "statusBar");

    for (const [key, value] of Object.entries(original)) {
      assert.strictEqual(colors[key], value);
    }
  });

  it("preserves a user edit made while a target is managed", async () => {
    colors = {};
    const context = createContext();
    await apply(context, "statusBarAndTitleBar");
    colors["titleBar.activeBackground"] = "#123456";

    await apply(context, "statusBarAndTitleBar");
    await apply(context, "statusBar");

    assert.strictEqual(colors["titleBar.activeBackground"], "#123456");
    assert.strictEqual(colors["titleBar.inactiveBackground"], undefined);
  });

  it("restores tracked legacy colors when changing targets", async () => {
    colors = {
      "statusBar.background": "#789d66",
      "statusBar.foreground": "#ffffff"
    };
    const context = createContext();
    await context.workspaceState.update("footprint.themeSnapshot", {
      "statusBar.background": "#123456"
    });
    await context.workspaceState.update("footprint.themeLastApplied", { ...colors });

    await apply(context, "titleBar");

    assert.strictEqual(colors["statusBar.background"], "#123456");
    assert.strictEqual(colors["statusBar.foreground"], undefined);
    assert.strictEqual(colors["titleBar.activeBackground"], "#789d66");
  });
});
