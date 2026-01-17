#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import * as fs from "fs";
import * as path from "path";
import WavEncoder from "wav-encoder";

import { Mixer } from "./core/Mixer.js";
import { OscillatorPlugin } from "./plugins/Oscillator.js";
import { NoisePlugin } from "./plugins/NoiseGenerator.js";
import { KickDrumPlugin } from "./plugins/KickDrum.js";
import { SnareDrumPlugin } from "./plugins/SnareDrum.js";
import { HiHatPlugin } from "./plugins/HiHat.js";
import { PianoPlugin } from "./plugins/Piano.js";
import { AcousticGuitarPlugin } from "./plugins/AcousticGuitar.js";
import { PadSynthPlugin } from "./plugins/PadSynth.js";
import { ElectricGuitarPlugin, ElectricBassPlugin } from "./plugins/ElectricRock.js";
import { SawSynthPlugin } from "./plugins/SawSynth.js";
import { Score } from "./interfaces/Score.js";

// Initialize Engine
const mixer = new Mixer();
mixer.registerPlugin(new OscillatorPlugin());
mixer.registerPlugin(new NoisePlugin());
mixer.registerPlugin(new KickDrumPlugin());
mixer.registerPlugin(new SnareDrumPlugin());
mixer.registerPlugin(new HiHatPlugin());
mixer.registerPlugin(new PianoPlugin());
mixer.registerPlugin(new AcousticGuitarPlugin());
mixer.registerPlugin(new PadSynthPlugin());
mixer.registerPlugin(new ElectricGuitarPlugin());
mixer.registerPlugin(new ElectricBassPlugin());
mixer.registerPlugin(new SawSynthPlugin());

// Create Server
const server = new McpServer({
  name: "audio-gen",
  version: "1.0.0",
});

// Helper: Save WAV
async function saveWav(buffer: Float32Array, filename: string): Promise<string> {
    const audioData = {
        sampleRate: 44100,
        channelData: [buffer]
    };
    
    // Create output directory if not exists
    const outputDir = path.resolve(process.cwd(), "output");
    if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
    }

    const encoded = await WavEncoder.encode(audioData);
    const filePath = path.join(outputDir, filename);
    fs.writeFileSync(filePath, new Uint8Array(encoded));
    
    return filePath;
}

// Tool: List Instruments
server.tool(
  "list_instruments",
  "List available instruments and their presets",
  {},
  async () => {
    return {
      content: [{
        type: "text",
        text: JSON.stringify(mixer.getPlugins(), null, 2)
      }]
    };
  }
);

// Tool: Render Score
server.tool(
  "render_score",
  "Render a full musical score to a WAV file",
  {
    score: z.string().describe("JSON string of the Score object (tracks, events)"),
    filename: z.string().describe("Output filename (e.g. 'beat.wav')")
  },
  async ({ score, filename }) => {
    try {
      const scoreObj = JSON.parse(score) as Score;
      const buffer = mixer.render(scoreObj);
      
      // Check for silence
      let maxAmp = 0;
      for (let i = 0; i < buffer.length; i++) {
         if (Math.abs(buffer[i]) > maxAmp) maxAmp = Math.abs(buffer[i]);
      }
      
      if (maxAmp === 0) {
          return {
              content: [{
                  type: "text",
                  text: "Warning: Generated audio is completely silent (all zeros)."
              }],
              isError: true
          };
      }

      const filePath = await saveWav(buffer, filename);
      
      return {
        content: [{
          type: "text",
          text: `Successfully generated audio at: ${filePath}. Max Amplitude: ${maxAmp.toFixed(4)}`
        }]
      };
    } catch (error: any) {
      return {
        content: [{
          type: "text",
          text: `Error generating score: ${error.message}`
        }],
        isError: true
      };
    }
  }
);

// Tool: Generate Sound
server.tool(
  "generate_sound",
  "Generate a single sound effect or note",
  {
    instrument: z.string(),
    note: z.string(),
    duration: z.number(),
    preset: z.string().optional(),
    filename: z.string()
  },
  async ({ instrument, note, duration, preset, filename }) => {
     // Construct a mini score
     const score: Score = {
         tracks: [{
             instrumentId: instrument,
             events: [{
                 note,
                 duration,
                 velocity: 0.8,
                 startTime: 0,
                 preset
             }]
         }]
     };

     try {
        const buffer = mixer.render(score);
        const filePath = await saveWav(buffer, filename);
        return {
            content: [{
              type: "text",
              text: `Generated sound at: ${filePath}`
            }]
          };
     } catch (error: any) {
         return {
            content: [{
              type: "text",
              text: `Error: ${error.message}`
            }],
            isError: true
         };
     }
  }
);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Audio Gen MCP Server running on stdio");
}

main();
