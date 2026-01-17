import { InstrumentPlugin } from "../interfaces/InstrumentPlugin.js";

export class HiHatPlugin implements InstrumentPlugin {
  name = "hihat";
  description = "Synthesized hi-hat using filtered noise";
  presets = ["closed", "open", "click"];

  render(
    note: string | number,
    duration: number,
    velocity: number,
    sampleRate: number,
    preset: string = "closed"
  ): Float32Array {
    const numSamples = Math.ceil(duration * sampleRate);
    const buffer = new Float32Array(numSamples);
    
    let decay = 40; // Fast decay for closed hat
    if (preset === "open") {
        decay = 5; // Long decay
    } else if (preset === "click") {
        decay = 100;
    }

    let lastNoise = 0;

    for (let i = 0; i < numSamples; i++) {
        const t = i / sampleRate;

        // White noise
        const whiteNoise = Math.random() * 2 - 1;

        // High Pass Filter (Simple differentiator: y[n] = x[n] - x[n-1])
        // This removes low frequencies from the noise
        const highPassNoise = whiteNoise - lastNoise;
        lastNoise = whiteNoise;

        // Band Pass / Metallic approximation
        // To make it more hat-like, we could mix square waves at fixed high inharmonic frequencies
        // But high-passed noise is a good 'chhcch' sound.

        const envelope = Math.exp(-t * decay);

        let sample = highPassNoise * envelope * velocity;
        
        // Boost volume a bit because HPF reduces power
        sample *= 1.5; 

        // Clip
        if (sample > 1) sample = 1;
        if (sample < -1) sample = -1;

        buffer[i] = sample;
    }

    return buffer;
  }
}
