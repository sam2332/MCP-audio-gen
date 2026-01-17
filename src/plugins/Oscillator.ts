import { InstrumentPlugin } from "../interfaces/InstrumentPlugin.js";
import { AudioUtils } from "../core/AudioUtils.js";

export class OscillatorPlugin implements InstrumentPlugin {
  name = "oscillator";
  description = "Basic wave generator (sine, square, saw, triangle)";
  presets = ["sine", "square", "saw", "triangle"];

  render(
    note: string | number,
    duration: number,
    velocity: number,
    sampleRate: number,
    preset: string = "sine"
  ): Float32Array {
    const freq = typeof note === "string" ? AudioUtils.noteToFreq(note) : note;
    const numSamples = Math.ceil(duration * sampleRate);
    const buffer = new Float32Array(numSamples);
    
    for (let i = 0; i < numSamples; i++) {
        const t = i / sampleRate;
        // Apply simple envelope to avoid clicks
        const envelope = this.getEnvelope(i, numSamples, sampleRate);
        
        let sample = 0;
        
        switch (preset) {
            case "square":
                sample = Math.sign(Math.sin(2 * Math.PI * freq * t));
                break;
            case "saw":
                 sample = 2 * (freq * t - Math.floor(0.5 + freq * t));
                 break;
            case "triangle":
                sample = 2 * Math.abs(2 * (freq * t - Math.floor(freq * t + 0.5))) - 1;
                break;
            case "sine":
            default:
                sample = Math.sin(2 * Math.PI * freq * t);
                break;
        }

        buffer[i] = sample * velocity * envelope;
    }

    return buffer;
  }

  private getEnvelope(index: number, total: number, sampleRate: number): number {
      // 0.01s attack, 0.01s release
      const attackSamples = 0.01 * sampleRate;
      const releaseSamples = 0.01 * sampleRate;
      
      if (index < attackSamples) {
          return index / attackSamples;
      }
      if (index > total - releaseSamples) {
          return (total - index) / releaseSamples;
      }
      return 1.0;
  }
}
