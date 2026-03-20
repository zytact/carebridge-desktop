# Carebridge Desktop

A desktop proctoring client for CareBridge built with Electron for monitoring interview sessions. The application detects policy violations such as blacklisted applications, unauthorized browser usage, unauthorized websites, and missing proctoring extension signals.

## Prerequisites

- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- [Bun](https://bun.sh/) (for package management and running scripts)

### Installing Bun

If you don't have Bun installed, run:

```bash
# macOS/Linux
curl -fsSL https://bun.sh/install | bash

# Windows (PowerShell)
powershell -c "irm bun.sh/install.ps1 | iex"

# Via npm
npm install -g bun

# Via Homebrew (macOS)
brew install bun
```

After installation, restart your terminal or source your profile to ensure Bun is available in your PATH.

## Installation

```bash
bun install
```

## Development

To run the application in development mode:

```bash
bun run start
```

This will launch the Electron app with hot-reloading enabled via Vite.

## Building

### Package for Distribution

To create a distributable package for your current platform:

```bash
bun run make
```

This will generate platform-specific installers in the `out/` directory:

- **macOS**: `.dmg` file
- **Windows**: `.exe` installer (Squirrel)
- **Linux**: `.deb`, `.rpm`, or `.zip` depending on your distribution

### Package Without Making Installers

To just package the app without creating installers:

```bash
bun run package
```

## Project Structure

```
carebridge-desktop/
├── src/
│   ├── main.ts              # Electron main process entry point
│   ├── preload.ts           # Preload script for secure IPC
│   ├── renderer.ts          # Renderer process entry point
│   ├── index.css            # Styles
│   ├── main/
│   │   ├── ipc/             # IPC handlers
│   │   │   ├── proctoring.ts
│   │   │   └── extension-bridge.ts
│   │   └── proctoring/      # Proctoring engine
│   │       ├── process-monitor.ts
│   │       ├── blacklist.ts
│   │       ├── browser-policy.ts
│   │       ├── website-policy.ts
│   │       └── extension-policy.ts
│   └── shared/
│       └── proctoring.ts    # Shared types
├── index.html               # Main HTML template
├── forge.config.ts          # Electron Forge configuration
└── package.json
```

## How It Works

The proctoring engine monitors the system for policy violations:

1. **Process Monitoring**: Periodically scans running processes and flags blacklisted applications (Zoom, Discord, Telegram, Slack, Teams, etc.)

2. **Browser Policy**: Ensures only one browser family is active during an interview session

3. **Website Policy**: Tracks open URLs and flags unauthorized websites

4. **Extension Policy**: Monitors for heartbeat signals from the Carebridge browser extension

Violations are displayed in the application's UI in real-time with clear categorization and details.

## Code Quality

Before committing changes, ensure code quality checks pass:

```bash
bun run lint && bun run format:check
```

To automatically fix formatting issues:

```bash
bun run format
```

## Available Scripts

| Command                | Description                        |
| ---------------------- | ---------------------------------- |
| `bun run start`        | Start the app in development mode  |
| `bun run package`      | Package the app for distribution   |
| `bun run make`         | Create installers for distribution |
| `bun run lint`         | Run ESLint                         |
| `bun run format`       | Format code with Prettier          |
| `bun run format:check` | Check code formatting              |
| `bun run publish`      | Publish the packaged app           |
