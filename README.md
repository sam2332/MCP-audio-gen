# Audio Gen MCP Server

A modular Model Context Protocol (MCP) server for generating synthetic audio, loops, and effects programmatically.

## Features
- **Modular Synthesis Engine**: Built on a plugin architecture (Oscillators, Noise, etc.).
- **Common Notation**: Uses a simplified JSON "Score" format to represent tracks, notes, and events.
- **Layering**: Supports mixing multiple tracks with different instruments.
- **WAV Export**: Generates high-quality 44.1kHz WAV files locally.
- **Testing**: Full test suite with Vitest.

## Tools

### 1. `list_instruments`
Returns a list of available instrument plugins and their presets.

### 2. `generate_sound`
Quickly generate a single sound effect or note.
*   **Args**: `instrument` (string), `note` (string), `duration` (number), `preset` (optional), `filename` (string)

### 3. `render_score`
Render a complex multi-track composition.
*   **Args**: `score` (JSON string), `filename` (string)

#### Score Format Example
```json
{
  "tempo": 120,
  "tracks": [
    {
      "instrumentId": "oscillator",
      "events": [
        { "note": "C4", "duration": 0.5, "startTime": 0, "velocity": 0.8 },
        { "note": "E4", "duration": 0.5, "startTime": 0.5, "velocity": 0.8 }
      ]
    }
  ]
}
```

## Setup & Development

### Installation
```bash
npm install
```

### Build
```bash
npm run build
```
This compiles the TypeScript source to `./dist`.

### Run Tests
```bash
npm test
```

### Debugging in VS Code
1. Ensure the "MCP Server" extension is installed (if available).
2. Uses `.vscode/mcp.json` for configuration.
3. Open the "Run and Debug" side bar and launch "Audio Gen Server" (if a launch config exists) or attach via the MCP client features.

## Project Structure
- `src/core`: Audio engine logic (Mixer, Utils).
- `src/plugins`: Instrument implementations.
- `src/interfaces`: Shared TypeScript interfaces.
- `src/index.ts`: MCP Server entry point.
