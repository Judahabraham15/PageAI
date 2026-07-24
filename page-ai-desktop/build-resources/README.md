# App icons go here

electron-builder and `electron/main.ts` expect:

- `icon.png`  - 512x512 (or 1024x1024) PNG, used for Linux and as the
  BrowserWindow icon on all platforms during development
- `icon.ico`  - Windows icon (multi-resolution: 16/32/48/256px)
- `icon.icns` - macOS icon bundle

None are included here since no brand icon source was provided in this
migration. Until real assets are added, `BrowserWindow`'s icon option will
silently fall back to Electron's default icon, and `npm run dist` will fail
for the platform(s) missing their icon file. A quick way to generate all
three from one square PNG: https://www.electron.build/icons
