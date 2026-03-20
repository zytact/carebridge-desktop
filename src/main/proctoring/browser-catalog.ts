export type BrowserDefinition = {
  id: string;
  label: string;
  executables: string[];
  aliases: string[];
};

export const BROWSER_CATALOG: BrowserDefinition[] = [
  {
    id: 'chrome',
    label: 'Google Chrome',
    executables: ['chrome', 'google-chrome', 'google chrome', 'chrome.exe'],
    aliases: ['google chrome'],
  },
  {
    id: 'firefox',
    label: 'Mozilla Firefox',
    executables: ['firefox', 'firefox.exe'],
    aliases: ['firefox'],
  },
  {
    id: 'safari',
    label: 'Safari',
    executables: ['safari'],
    aliases: ['safari'],
  },
  {
    id: 'opera',
    label: 'Opera',
    executables: ['opera', 'opera.exe', 'opera gx'],
    aliases: ['opera gx', 'opera browser'],
  },
  {
    id: 'edge',
    label: 'Microsoft Edge',
    executables: ['msedge', 'msedge.exe', 'microsoft-edge', 'microsoft edge'],
    aliases: ['microsoft edge'],
  },
  {
    id: 'helium',
    label: 'Helium',
    executables: ['helium'],
    aliases: ['helium'],
  },
  {
    id: 'chromium',
    label: 'Chromium',
    executables: ['chromium', 'chromium-browser', 'chromium.exe'],
    aliases: ['chromium browser'],
  },
  {
    id: 'ungoogled-chromium',
    label: 'Ungoogled Chromium',
    executables: ['ungoogled-chromium', 'ungoogled chromium'],
    aliases: ['ungoogled chromium'],
  },
  {
    id: 'thorium',
    label: 'Thorium',
    executables: ['thorium', 'thorium.exe'],
    aliases: ['thorium'],
  },
  {
    id: 'zen',
    label: 'Zen Browser',
    executables: ['zen', 'zen-browser', 'zen browser'],
    aliases: ['zen browser'],
  },
  {
    id: 'arc',
    label: 'Arc Browser',
    executables: ['arc', 'arc browser'],
    aliases: ['arc browser'],
  },
  {
    id: 'comet',
    label: 'Comet',
    executables: ['comet', 'comet browser'],
    aliases: ['comet browser'],
  },
  {
    id: 'dia',
    label: 'Dia Browser',
    executables: ['dia', 'dia browser'],
    aliases: ['dia browser'],
  },
  {
    id: 'chatgpt-atlas',
    label: 'ChatGPT Atlas',
    executables: ['chatgpt-atlas', 'chatgpt atlas'],
    aliases: ['chatgpt atlas', 'atlas browser'],
  },
  {
    id: 'librewolf',
    label: 'LibreWolf',
    executables: ['librewolf', 'librewolf.exe'],
    aliases: ['librewolf'],
  },
  {
    id: 'mullvad-browser',
    label: 'Mullvad Browser',
    executables: ['mullvad-browser', 'mullvad browser'],
    aliases: ['mullvad browser'],
  },
  {
    id: 'tor-browser',
    label: 'Tor Browser',
    executables: ['tor-browser', 'tor browser', 'firefox.real'],
    aliases: ['tor browser'],
  },
];
