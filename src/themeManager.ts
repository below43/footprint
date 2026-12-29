import * as vscode from "vscode";

const SNAPSHOT_KEY="footprint.themeOriginals";
const LAST_APPLIED_KEY="footprint.themeLastApplied";
const LEGACY_SNAPSHOT_KEY="footprint.themeSnapshot";
type ThemeColors=Record<string,unknown>;
export type ColorTarget="statusBar"|"titleBar"|"statusBarAndTitleBar";

export async function applyWorkspaceTheme(
  context:vscode.ExtensionContext,
  color:string,
  foreground:string,
  target:ColorTarget
):Promise<void>{
  const config=vscode.workspace.getConfiguration();
  const existing=config.get<ThemeColors>("workbench.colorCustomizations",{});
  const lastApplied=context.workspaceState.get<ThemeColors>(LAST_APPLIED_KEY,{});
  const savedSnapshot=context.workspaceState.get<ThemeColors>(SNAPSHOT_KEY);
  const legacySnapshot=context.workspaceState.get<ThemeColors>(LEGACY_SNAPSHOT_KEY,{});
  const snapshot:ThemeColors={...savedSnapshot};
  const next={...existing};
  const statusBar:ThemeColors={
    "statusBar.background":color,
    "statusBar.foreground":foreground,
    "statusBar.inactiveBackground":color,
    "statusBar.inactiveForeground":foreground,
    "statusBarItem.hoverBackground":color,
    "statusBar.debuggingBackground":color,
    "statusBar.debuggingForeground":foreground
  };
  const titleBar:ThemeColors={
    "titleBar.activeBackground":color,
    "titleBar.activeForeground":foreground,
    "titleBar.inactiveBackground":color,
    "titleBar.inactiveForeground":foreground
  };
  const appliedNow:ThemeColors={
    ...(target === "titleBar" ? {} : statusBar),
    ...(target === "statusBar" ? {} : titleBar)
  };

  // Only previously recorded writes can safely be identified as Footprint's.
  for(const key of Object.keys(lastApplied)){
    if(!savedSnapshot && Object.hasOwn(legacySnapshot,key)){
      snapshot[key]=legacySnapshot[key];
    }
    if(existing[key] !== lastApplied[key]){
      if(Object.hasOwn(appliedNow,key)){
        if(Object.hasOwn(existing,key)) snapshot[key]=existing[key];
        else delete snapshot[key];
      }
    } else if(!Object.hasOwn(appliedNow,key)){
      if(Object.hasOwn(snapshot,key)) next[key]=snapshot[key];
      else delete next[key];
    }
    if(!Object.hasOwn(appliedNow,key)) delete snapshot[key];
  }

  for(const key of Object.keys(appliedNow)){
    if(!Object.hasOwn(lastApplied,key)){
      if(Object.hasOwn(existing,key)) snapshot[key]=existing[key];
      else delete snapshot[key];
    }
    next[key]=appliedNow[key];
  }

  await context.workspaceState.update(SNAPSHOT_KEY,snapshot);
  await config.update("workbench.colorCustomizations",next,vscode.ConfigurationTarget.Workspace);
  await context.workspaceState.update(LAST_APPLIED_KEY,appliedNow);
}
