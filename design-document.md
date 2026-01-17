# Design Document: Audio Gen MCP Server

## Overview
This project is a modular Audio Generation MCP Server. It allows AI models to generate audio files (sound effects, loops, music) by defining a structured JSON "score" or by calling specific synthesis tools.

## Architecture

The system is built on a "Synthesis Engine" that processes an "Audio Graph".
- **Plugins**: Individual instruments (Oscillators, Noise, Samplers) are Typescript classes implementing `InstrumentPlugin`.
- **Core**: Handles audio buffer management, mixing, and WAV encoding.
- **MCP Layer**: Exposes tools to the LLM to manipulate the core engine.

## Data Structures

### 1. The Note / Event
The fundamental unit of sound.
```typescript
interface AudioEvent {
  note: string; // "C4", "A#3", or "noise"
  startTime: number; // in seconds
  duration: number; // in seconds
  velocity: number; // 0.0 to 1.0 (volume)
  instrumentId: string; // "sine-wave", "drum-kit", etc.
}
```

### 2. The Score
A collection of events.
```typescript
interface Score {
  tempo: number; // BPM (optional context)
  tracks: {
     instrumentId: string;
     events: AudioEvent[];
  }[];
}
```

## Plugin System

Plugins must implement the `InstrumentPlugin` interface.

```typescript
export interface InstrumentPlugin {
  name: string; // e.g. "basic-oscillator"
  presets?: string[]; // e.g. ["sine", "square", "saw"]
  
  // Render a specific note into a Float32Array buffer
  render(
    note: string, 
    duration: number, 
    velocity: number, 
    sampleRate: number
  ): Float32Array;
}
```

## Core Audio Logic
- **Sample Rate**: Standard 44100Hz.
- **Mixing**: Simple additive mixing with clipping protection (tanh or hard clip).
- **Export**: Node `wav-encoder` to generate valid .wav headers.

## MCP Tools

1.  `list_instruments`: Returns available plugins.
2.  `generate_sound`: Generates a single sound effect or note.
    - Args: `instrument`, `note`, `duration`, `preset`.
3.  `render_score`: Renders a full multi-track score JSON.
    - Args: `scoreJson` (stringified).
4.  `layer_tracks`: Manually mixes two existing audio files (by path).

## Testing Strategy
- **Unit Tests**:
    - `Mixer.test.ts`: Verify math of adding arrays.
    - `Plugin.test.ts`: Verify specific plugins output non-zero buffers.
- **Integration Tests**:
    - Full render pipeline producing a valid WAV file.

## Dependencies
- `@modelcontextprotocol/sdk`: Communication.
- `wav-encoder`: File formatting.
- `zod`: Schema validation.
- `vitest`: Testing.
