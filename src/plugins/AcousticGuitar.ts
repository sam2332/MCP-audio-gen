import { InstrumentPlugin } from "../interfaces/InstrumentPlugin.js";
import { AudioUtils } from "../core/AudioUtils.js";

export class AcousticGuitarPlugin implements InstrumentPlugin {
  name = "guitar";
  description = "Synthesized guitar using Karplus-Strong string synthesis";
  presets = ["nylon", "steel", "muted"];

  render(
    note: string | number,
    duration: number,
    velocity: number,
    sampleRate: number,
    preset: string = "nylon"
  ): Float32Array {
    const freq = typeof note === "string" ? AudioUtils.noteToFreq(note) : note;
    
    // Safety check for frequency to avoid infinite loops or memory crashes with huge buffers
    if (freq <= 0) return new Float32Array(Math.ceil(duration * sampleRate));

    const numSamples = Math.ceil(duration * sampleRate);
    const buffer = new Float32Array(numSamples);

    // Karplus-Strong Algorithm
    // L = SampleRate / Frequency
    const N = Math.round(sampleRate / freq);
    
    // Ring buffer (delay line)
    const ringBuffer = new Float32Array(N);
    
    // Initialize with noise (Simulates the pluck)
    for (let i = 0; i < N; i++) {
        // Nylon is softer noise, Steel is harsher
        if (preset === "nylon") {
             ringBuffer[i] = (Math.random() * 2 - 1) * 0.8;
             // Smooth the initial noise for nylon for softer attack
             if (i > 0) ringBuffer[i] = (ringBuffer[i] + ringBuffer[i-1]) * 0.5;
        } else {
            // Steel
            ringBuffer[i] = (Math.random() * 2 - 1);
        }
    }

    // Feedback decay factor
    // 0.996 is long sustain, 0.9 is short (muted)
    let decay = 0.993; // Standardish
    
    if (preset === "muted") {
        decay = 0.90;
    } else if (preset === "steel") {
        decay = 0.996; // Steel strings ring longer
    }

    // Apply Low Pass Filter stretch factor for nylon (more damping)
    const stretch = preset === "nylon" ? 0.5 : 0.5; 

    // Pointer for ring buffer
    let ptr = 0;
    
    for (let i = 0; i < numSamples; i++) {
        // Karplus-Strong update:
        // y[i] = 0.5 * (y[i-N] + y[i-N-1])
        
        const currentVal = ringBuffer[ptr];
        
        // Next value calculation (feedback)
        const nextPtr = (ptr + 1) % N;
        const nextVal = ringBuffer[nextPtr];
        
        // Simple averaging low-pass filter
        let newVal = (currentVal + nextVal) * stretch * decay;
        
        // Write back to buffer
        ringBuffer[ptr] = newVal;
        
        buffer[i] = currentVal * velocity;

        ptr = nextPtr;
    }

    return buffer;
  }
}
