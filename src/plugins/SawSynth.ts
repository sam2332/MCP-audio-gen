import { InstrumentPlugin } from "../interfaces/InstrumentPlugin.js";
import { AudioUtils } from "../core/AudioUtils.js";

export class SawSynthPlugin implements InstrumentPlugin {
  name = "sawsynth";
  description = "Thick 'Supersaw' synthesizer for EDM leads and basses";
  presets = ["lead", "bass", "wobble"];

  render(
    note: string | number,
    duration: number,
    velocity: number,
    sampleRate: number,
    preset: string = "lead"
  ): Float32Array {
    const freq = typeof note === "string" ? AudioUtils.noteToFreq(note) : note;
    if (freq <= 0) return new Float32Array(Math.ceil(duration * sampleRate));

    const numSamples = Math.ceil(duration * sampleRate);
    const buffer = new Float32Array(numSamples);

    // Configuration
    let detuneAmount = 0.004; // Percentage
    let numOscillators = 3;
    
    // Filter Envelope (Low Pass)
    let cutoffStart = 2000;
    let cutoffEnd = 100;
    let filterAttack = 0.01;
    let filterDecay = 0.2;
    let filterResonance = 0.5;

    if (preset === "bass") {
        numOscillators = 3;
        detuneAmount = 0.005;
        cutoffStart = 800; // Plucky bass
        cutoffEnd = 50;
        filterDecay = 0.15;
    } else if (preset === "wobble") {
        // We handle wobble manually in the loop
        cutoffStart = 400;
        cutoffEnd = 1200;
    }

    // Oscillators phases
    const phases = new Float32Array(numOscillators);
    const freqs = new Float32Array(numOscillators);
    
    // Setup detuned frequencies
    // Center, +/- detune
    if (numOscillators >= 1) freqs[0] = freq;
    if (numOscillators >= 2) freqs[1] = freq * (1 - detuneAmount);
    if (numOscillators >= 3) freqs[2] = freq * (1 + detuneAmount);
    if (numOscillators >= 4) freqs[3] = freq * (1 - detuneAmount * 2);
    if (numOscillators >= 5) freqs[4] = freq * (1 + detuneAmount * 2);

    // Filter state
    let lastOut = 0;

    for (let i = 0; i < numSamples; i++) {
        const t = i / sampleRate;
        
        // 1. Generate Raw SuperSaw
        let sample = 0;
        for (let o = 0; o < numOscillators; o++) {
            // Sawtooth: 2 * (t - floor(t + 0.5))
            // using phase accumulation
            phases[o] += freqs[o] / sampleRate;
            if (phases[o] > 1) phases[o] -= 1;
            
            // Standard Anti-aliased-ish saw
            sample += 2 * (phases[o] - 0.5); 
        }
        sample /= numOscillators;

        // 2. Filter Calculation
        // Simple One-Pole Lowpass: y[n] = y[n-1] + alpha * (x[n] - y[n-1])
        // To make it resonant is complex in 10 lines, sticking to LP for brightness control
        
        let cutoff = cutoffStart;
        if (preset !== "wobble") {
            // Pluck Envelope
            if (t < filterAttack) {
                 cutoff = cutoffEnd + (cutoffStart - cutoffEnd) * (t / filterAttack);
            } else {
                 const decayProgress = (t - filterAttack) / filterDecay;
                 cutoff = cutoffStart - (cutoffStart - cutoffEnd) * Math.min(1, decayProgress);
            }
        } else {
            // LFO for Wobble
            const lfo = Math.sin(2 * Math.PI * 3 * t); // 3Hz wobble
            cutoff = 400 + (lfo + 1) * 400; 
        }
        
        // Alpha calculation for simple LP
        const dt = 1.0 / sampleRate;
        const rc = 1.0 / (2.0 * Math.PI * cutoff);
        let alpha = dt / (rc + dt);
        if (alpha > 1) alpha = 1;
        
        lastOut = lastOut + alpha * (sample - lastOut);
        
        let output = lastOut;

        // 3. Amp Envelope (ADSR)
        let amp = 1.0;
        const attack = 0.01;
        const release = 0.1;
        if (i < attack * sampleRate) {
            amp = i / (attack * sampleRate);
        } else if (i > numSamples - release * sampleRate) {
            amp = (numSamples - i) / (release * sampleRate);
        }
        
        buffer[i] = output * amp * velocity;
    }

    return buffer;
  }
}
