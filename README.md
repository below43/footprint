# Footprint

**See which VS Code window you're looking at.**

## Overview 

If you work on several projects at once, you probably have several VS Code windows open too.

And when they're all using the same dark theme, **they can start to look exactly the same.**

Footprint automatically gives each workspace or folder a **distinctive colour in the VS Code Status Bar**, so you can recognise your projects at a glance.

**Open a project. Footprint gives it a colour.**

## Built for people with too many VS Code windows

Footprint gives every VS Code workspace and folder its own color. It is an automatic workspace color solution for VS Code, giving every project window a stable visual identity without configuration.

When you have several projects open at once, it is easy to lose track of which window belongs to which project. Footprint gives each workspace a distinctive, deterministic status bar color so you can identify it at a glance.

It is a little like the Peacock extension, except Footprint automatically selects a stable workspace color for you instead of requiring you to choose one for each project.

**No setup. No project files.**

## In use

Different directories and workspaces get different stable status bar colors:

![Three VS Code workspaces with different Footprint status bar colors](images/readme-workspaces-transparent.png)

The interface stays intentionally small:

![Footprint status bar menu showing Automatic and Custom options](images/readme-menu-transparent.png)

## How it works

Footprint derives a stable identity from the workspace location and uses it to select a color from a curated palette.

The same workspace gets the same color every time:

**Same workspace, same color, every time.**

Different workspaces are assigned colors independently, so opening or closing another workspace never changes an existing workspace's color.

colors are generated locally. No account or external service is required.

### Automatic or custom

Click the **Layout Panel** icon in the VS Code Status Bar:

- **✓ Automatic** — let Footprint choose the workspace color.
- **Custom…** — choose your own color.

When a custom color is active, **Custom…** opens the current color so you can edit it. Select **Automatic** to return to the generated color.

### Why Footprint?

If you regularly work across several VS Code windows, Footprint makes it easier to recognize the one you want without adding project-specific setup or extra UI.

### Features

- Automatic deterministic workspace colors
- Custom workspace colors
- Active and inactive status bar theming
- Color the Status Bar (footer), Title Bar (header), or both
- Perceptual color selection
- No project configuration required
- No external services
- VS Code only

### Settings

- `footprint.enableStatusBarColor` - enable or disable Footprint color theming
- `footprint.colorTarget` - choose where the color appears:
  - `statusBar` (default) - footer only
  - `statusBarAndTitleBar` - footer and header
  - `titleBar` - header only

Title Bar colors require the custom title bar (`"window.titleBarStyle": "custom"`).

### Privacy

Footprint generates colors locally from workspace identity. It does not send workspace paths or project information to an external service.

### About

Footprint is a Waka Apps project by Andrew Drake.

[waka.nz](https://waka.nz)

## Build and test

Prerequisite:

- Node.js and npm installed

From the project root:

```bash
npm install
npm run compile
npm test
```

Useful scripts:

- `npm run compile` - compile extension source into `dist/`
- `npm test` - compile tests into `dist-test/` and run Mocha
- `npm run watch` - recompile on file changes

## Packaging for distribution

Create a VSIX package from the project root:

```bash
npm run package
```

This runs `npm run compile` and then `vsce package`, producing a `.vsix` file in the project root (for example, `footprint-1.2.5.vsix`).

Optional checks before packaging:

```bash
npm test
```

## Local testing checklist

Test in an Extension Development Host:

1. Compile the extension:

```bash
npm run compile
```

2. Press `F5` in VS Code to open an Extension Development Host window.
3. In that window, open a folder or workspace.
4. Confirm the status bar is colored in both active and inactive window states.
5. Change `footprint.colorTarget` to `statusBar` and confirm only the status bar is colored.
6. Change `footprint.colorTarget` to `statusBarAndTitleBar` and confirm both are colored.


Fast iteration while editing:

```bash
npm run watch
```

Then run `Developer: Reload Window` in the Extension Development Host after code changes.

Test the packaged extension exactly as users install it:

```bash
npm run package
code --install-extension footprint-<version>.vsix
```

Reload VS Code and verify the same behavior in a normal window.

## License

MIT
