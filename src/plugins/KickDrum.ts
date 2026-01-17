import { InstrumentPlugin } from "../interfaces/InstrumentPlugin.js";
import { AudioUtils } from "../core/AudioUtils.js";

export class KickDrumPlugin implements InstrumentPlugin {
  name = "kick";
  description = "Synthesized kick drum with frequency sweep";
  presets = ["standard", "deep", "punchy"];

  render(
    note: string | number,
    duration: number,
    velocity: number,
    sampleRate: number,
    preset: string = "standard"
  ): Float32Array {
    // Note: Kick usually ignores frequency input, using its own sweep
    // But we can use 'note' as a base frequency if provided
    
    let startFreq = 150;
    let endFreq = 50;
    let decayTime = 0.3;

    if (preset === "deep") {
        startFreq = 100;
        endFreq = 30;
        decayTime = 0.5;
    } else if (preset === "punchy") {
        startFreq = 200;
        endFreq = 60;
        decayTime = 0.2;
    }

    if (typeof note === "string") {
        const freq = AudioUtils.noteToFreq(note);
        if (freq > 0) {
            startFreq = freq;
            endFreq = freq / 3;
        }
    } else if (typeof note === "number" && note > 0) {
        startFreq = note;
        endFreq = note / 3;
    }

    const numSamples = Math.ceil(duration * sampleRate);
    const buffer = new Float32Array(numSamples);
    
    // Phase accumulator
    let phase = 0;

    for (let i = 0; i < numSamples; i++) {
        const t = i / sampleRate;
        
        // Frequency sweep envelope (exponential drop usually sounds better for kicks)
        // Simple linear interpolation of frequency for simplicity here, or exponential
        // Let's do exponential frequency drop
        const freqEnvelope = Math.exp(-t * (sampleRate / (decayTime * 1000))); // roughly
        // Actually simpler: linear drop over a short time is often enough for simple synth
        // Let's use a dedicated sweep ratio
        const progress = t / Math.min(duration, decayTime);
        const currentFreq = startFreq + (endFreq - startFreq) * Math.min(1, progress);

        // Advance phase
        phase += (2 * Math.PI * currentFreq) / sampleRate;

        // Amplitude envelope (fast attack, exponential decay)
        const ampEnvelope = Math.exp(-t * (preset === "deep" ? 5 : 10));
        
        if (i < 0.005 * sampleRate) {
            // Quick attack
             buffer[i] = Math.sin(phase) * (i / (0.005 * sampleRate)) * velocity;
        } else {
             buffer[i] = Math.sin(phase) * ampEnvelope * velocity;
        }
    }

    return buffer;
  }
}
