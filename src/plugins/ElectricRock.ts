import { InstrumentPlugin } from "../interfaces/InstrumentPlugin.js";
import { AudioUtils } from "../core/AudioUtils.js";

export class ElectricGuitarPlugin implements InstrumentPlugin {
  name = "electric_guitar";
  description = "Electric guitar with distortion/overdrive effects";
  presets = ["clean", "overdrive", "distortion", "palm-mute"];

  render(
    note: string | number,
    duration: number,
    velocity: number,
    sampleRate: number,
    preset: string = "distortion"
  ): Float32Array {
    const freq = typeof note === "string" ? AudioUtils.noteToFreq(note) : note;
    if (freq <= 0) return new Float32Array(Math.ceil(duration * sampleRate));

    const numSamples = Math.ceil(duration * sampleRate);
    const rawBuffer = new Float32Array(numSamples);

    // Karplus-Strong setup
    const N = Math.round(sampleRate / freq);
    const ringBuffer = new Float32Array(N);
    
    // Initialize burst (pluck)
    for (let i = 0; i < N; i++) {
        ringBuffer[i] = (Math.random() * 2 - 1);
    }

    // Feedback decay
    let decay = 0.996; // Long sustain for electric
    if (preset === "palm-mute") decay = 0.85;

    // Generate raw string sound
    let currentSample = 0;
    for (let i = 0; i < numSamples; i++) {
        const pointer = i % N;
        const prevSample = ringBuffer[pointer];
        // Lowpass filter in the loop
        const nextSample = (ringBuffer[pointer] + ringBuffer[(pointer + 1) % N]) * 0.5 * decay;
        ringBuffer[pointer] = nextSample;
        
        rawBuffer[i] = nextSample;
    }

    // Post-processing: Apply Amp/Distortion
    const outputBuffer = new Float32Array(numSamples);
    
    // Drive settings
    let drive = 1.0;
    if (preset === "overdrive") drive = 20.0;
    if (preset === "distortion") drive = 50.0;
    if (preset === "palm-mute") drive = 15.0; // Chunky

    for (let i = 0; i < numSamples; i++) {
        let x = rawBuffer[i] * drive * velocity;

        // Simple waveshaping for distortion
        if (preset !== "clean") {
            // Soft clipping (tanh-like approximation)
            if (x > 1) x = 1;
            else if (x < -1) x = -1;
            else x = (3 * x - x * x * x) / 2; // Soft clip polynomial
        }

        outputBuffer[i] = x;
    }

    return outputBuffer;
  }
}

export class ElectricBassPlugin implements InstrumentPlugin {
    name = "electric_bass";
    description = "Electric bass guitar";
    presets = ["fingered", "picked", "slap"];
  
    render(
      note: string | number,
      duration: number,
      velocity: number,
      sampleRate: number,
      preset: string = "fingered"
    ): Float32Array {
      const freq = typeof note === "string" ? AudioUtils.noteToFreq(note) : note;
      if (freq <= 0) return new Float32Array(Math.ceil(duration * sampleRate));
  
      const numSamples = Math.ceil(duration * sampleRate);
      const buffer = new Float32Array(numSamples);
  
      // Karplus-Strong setup
      const N = Math.round(sampleRate / freq);
      const ringBuffer = new Float32Array(N);
      
      // Initialize burst
      for (let i = 0; i < N; i++) {
          if (preset === "fingered") {
             // Softer attack (lowpass the noise)
             ringBuffer[i] = (Math.random() * 2 - 1);
             if (i > 0) ringBuffer[i] = (ringBuffer[i] + ringBuffer[i-1]) * 0.5;
          } else {
             // Picked/Slap is bright
             ringBuffer[i] = (Math.random() * 2 - 1);
          }
      }
  
      let decay = 0.995;
  
      for (let i = 0; i < numSamples; i++) {
          const pointer = i % N;
          // Standard KS LP filter
          const nextSample = (ringBuffer[pointer] + ringBuffer[(pointer + 1) % N]) * 0.5 * decay;
          ringBuffer[pointer] = nextSample;
          
          // Boost bass frequencies slightly (naive)? No, KS is naturally balanced.
          // Just clean up amplitude.
          buffer[i] = nextSample * velocity * 2.5; // Boost gain a bit
      }
      
      return buffer;
    }
}
