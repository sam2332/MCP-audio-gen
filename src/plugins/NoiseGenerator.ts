import { InstrumentPlugin } from "../interfaces/InstrumentPlugin.js";

export class NoisePlugin implements InstrumentPlugin {
  name = "noise";
  description = "White and Pink noise generator for percussion and FX";
  presets = ["white", "pink", "brown"];

  render(
    note: string | number, // Ignored for noise usually, but could affect filter
    duration: number,
    velocity: number,
    sampleRate: number,
    preset: string = "white"
  ): Float32Array {
    const numSamples = Math.ceil(duration * sampleRate);
    const buffer = new Float32Array(numSamples);
    
    let lastOut = 0;

    for (let i = 0; i < numSamples; i++) {
        const white = Math.random() * 2 - 1;
        let sample = white;

        // Simple filtering for colors
        if (preset === "pink") {
            const b0 = 0.99886 * lastOut + white * 0.0555179;
            sample = b0; // Very basic approximation
            lastOut = b0;
        } else if (preset === "brown") {
            const b0 = (lastOut + (0.02 * white)) / 1.02;
            sample = b0 * 3.5; // Compensate gain
            lastOut = b0;
            white // purely to use the variable
        }

        // Apply simple envelope (percussive decay)
        const t = i / sampleRate;
        const envelope = Math.exp(-t * 10); // Check decay

        buffer[i] = sample * velocity * envelope;
    }

    return buffer;
  }
}
