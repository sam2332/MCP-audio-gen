# Copilot Instructions for Audio Gen MCP Server

This is an MCP (Model Context Protocol) server for procedural audio generation. It uses a plugin-based architecture to synthesize sounds and render musical scores.

## Architecture & Components

- **Entry Point (`src/index.ts`)**:
  - Initializes `McpServer` and `Mixer`.
  - Registers MCP tools (`list_instruments`, `render_score`, `generate_sound`).
  - Handles WAV encoding and file I/O to `output/`.

- **Core Engine (`src/core/`)**:
  - `Mixer.ts`: The central audio engine. Manages plugins and handles the mixing of tracks.
  - `AudioUtils.ts`: Utilities for frequency conversion (e.g., "C4" -> 261.63Hz).

- **Plugins (`src/plugins/`)**:
  - Implement the `InstrumentPlugin` interface (`src/interfaces/InstrumentPlugin.ts`).
  - Responsible for generating raw audio buffers (`Float32Array`).
  - Examples: `OscillatorPlugin`, `NoisePlugin`.

- **Interfaces (`src/interfaces/`)**:
  - `Score`: Defines the simplified JSON music notation.
  - `InstrumentPlugin`: Contract for all audio generators.

## Key Developer Workflows

- **Build**: `npm run build` (Compiles TS to `dist/`).
- **Test**: `npm test` (Runs Vitest).
- **Run**: Execute `node dist/index.js` (typically managed by an MCP client).

## Code Conventions & Patterns

### Audio Generation
- **Sample Rate**: Fixed at **44,100 Hz**.
- **Format**: Mono `Float32Array` buffers (-1.0 to 1.0).
- **Envelopes**: Plugins should implement basic ADSR or similar envelopes to prevent clicking (see `OscillatorPlugin` private methods).
- **IO**: Output files are written to `output/`.

### Creating New Instruments
1. Create a class in `src/plugins/` implementing `InstrumentPlugin`.
2. Define `name`, `description`, and `presets`.
3. Implement `render()` to return a `Float32Array`.
4. Register the plugin in `src/index.ts`: `mixer.registerPlugin(new MyNewPlugin());`.

### Handling Scores
- Scores are passed as JSON strings to the `render_score` tool.
- Parse them using `JSON.parse()` and cast to `Score` interface.
- Tracks in a score reference instruments by their `instrumentId` (matches plugin `name`).

### Tool Definitions (`src/index.ts`)
- Use Zod for schema validation.
- Return standard MCP `content` array with `text` type.
- Wrap tool logic in `try/catch` and return `isError: true` on failure.

## Common Dependencies
- `@modelcontextprotocol/sdk`: MCP server implementation.
- `wav-encoder`: Encoding raw buffers to WAV format.
- `vitest`: Unit testing framework.
