# Audio Gen MCP Server

A modular Model Context Protocol (MCP) server for generating synthetic audio, loops, and effects programmatically.

## Features
- **Modular Synthesis Engine**: Built on a plugin architecture (Oscillators, Noise, etc.).
- **Common Notation**: Uses a simplified JSON "Score" format to represent tracks, notes, and events.
- **Layering**: Supports mixing multiple tracks with different instruments.
- **WAV Export**: Generates high-quality 44.1kHz WAV files locally.
- **Testing**: Full test suite with Vitest.

## Available Instruments

- **Synthesizers**:
  - `oscillator`: Basic waveforms (sine, square, saw, triangle).
  - `saw-synth`: A rich sawtooth synthesiser for leads and bass.
  - `pad-synth`: Atmospheric pad sounds.
  - `noise`: Noise generator (white, pink, brown).

- **Acoustic / Electric**:
  - `piano`: Basic synthesized piano.
  - `acoustic-guitar`: Plucked acoustic guitar emulation.
  - `electric-guitar`: Distorted rock guitar.
  - `electric-bass`: Clean electric bass guitar.

- **Drums**:
  - `kick`: Electronic kick drum.
  - `snare`: Synthetic snare drum.
  - `hihat`: Metallic hi-hats (closed/open).

## Tools

### 1. `list_instruments`
Returns a list of available instrument plugins and their presets.

### 2. `generate_sound`
Quickly generate a single sound effect or note.
*   **Args**:
    *   `instrument` (string): The instrument ID (e.g., "piano", "kick").
    *   `note` (string): Note name (e.g., "C4") or frequency.
    *   `duration` (number): Duration in seconds.
    *   `preset` (optional string): Specific preset to use.
    *   `filename` (string): Output filename (e.g., "sound.wav").

### 3. `render_score`
Render a complex multi-track composition.
*   **Args**:
    *   `score` (JSON string): Structure containing tempo and tracks.
    *   `filename` (string): Output filename.

#### Score Format Example
```json
{
  "tempo": 120,
  "tracks": [
    {
      "instrumentId": "kick",
      "events": [
        { "note": "C2", "duration": 0.1, "startTime": 0, "velocity": 1.0 },
        { "note": "C2", "duration": 0.1, "startTime": 1, "velocity": 1.0 },
        { "note": "C2", "duration": 0.1, "startTime": 2, "velocity": 1.0 },
        { "note": "C2", "duration": 0.1, "startTime": 3, "velocity": 1.0 }
      ]
    },
    {
      "instrumentId": "piano",
      "events": [
        { "note": "C4", "duration": 0.5, "startTime": 0, "velocity": 0.8 },
        { "note": "E4", "duration": 0.5, "startTime": 0.5, "velocity": 0.8 },
        { "note": "G4", "duration": 0.5, "startTime": 1.0, "velocity": 0.8 }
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

### MCP Configuration

Add this to your `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "audio-gen": {
      "command": "node",
      "args": [
        "D:\\mcp\\audio-gen\\dist\\index.js"
      ]
    }
  }
}
```

## Project Structure
- `src/core`: Audio engine logic (Mixer, Utils).
- `src/plugins`: Instrument implementations.
- `src/interfaces`: Shared TypeScript interfaces.
- `src/index.ts`: MCP Server entry point.
