import { InstrumentPlugin } from "../interfaces/InstrumentPlugin.js";
import { Score } from "../interfaces/Score.js";
import { AudioUtils } from "./AudioUtils.js";

export class Mixer {
  private plugins: Map<string, InstrumentPlugin> = new Map();
  private sampleRate = 44100;

  constructor() {}

  registerPlugin(plugin: InstrumentPlugin) {
    this.plugins.set(plugin.name, plugin);
  }

  getPlugins() {
      return Array.from(this.plugins.values()).map(p => ({
          name: p.name,
          description: p.description,
          presets: p.presets
      }));
  }

  render(score: Score): Float32Array {
    // 1. Calculate total duration
    let totalDuration = 0;
    
    if (score.loopDuration) {
        totalDuration = score.loopDuration;
    } else {
        score.tracks.forEach(track => {
          track.events.forEach(event => {
            const end = event.startTime + event.duration;
            if (end > totalDuration) totalDuration = end;
          });
        });
        // Add some tail if not looping
        totalDuration += 1.0; 
    }

    // 2. Create master buffer
    const numSamples = Math.ceil(totalDuration * this.sampleRate);
    const masterBuffer = new Float32Array(numSamples);

    // 3. Render each event and mix
    score.tracks.forEach(track => {
      const plugin = this.plugins.get(track.instrumentId);
      if (!plugin) {
        console.warn(`Instrument ${track.instrumentId} not found, skipping track.`);
        return;
      }

      track.events.forEach(event => {
        const eventBuffer = plugin.render(
          event.note,
          event.duration,
          event.velocity,
          this.sampleRate,
          event.preset
        );

        const startIndex = Math.floor(event.startTime * this.sampleRate);
        
        // MIXING LOOP
        for (let i = 0; i < eventBuffer.length; i++) {
          let targetIndex = startIndex + i;
          
          if (score.loopDuration) {
              // Wrap around logic for seamless looping
              targetIndex = targetIndex % numSamples;
              masterBuffer[targetIndex] += eventBuffer[i];
          } else {
              if (targetIndex < masterBuffer.length) {
                masterBuffer[targetIndex] += eventBuffer[i];
              }
          }
        }
      });
    });

    // 4. Limiter / Clipper (prevent distortion)
    for (let i = 0; i < masterBuffer.length; i++) {
        masterBuffer[i] = Math.max(-1, Math.min(1, masterBuffer[i]));
    }

    return masterBuffer;
  }
}
