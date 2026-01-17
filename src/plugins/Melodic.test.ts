import { describe, it, expect } from 'vitest';
import { PianoPlugin } from './Piano.js';
import { AcousticGuitarPlugin } from './AcousticGuitar.js';

describe('Melodic Instruments', () => {
    it('Piano generates buffer', () => {
        const piano = new PianoPlugin();
        // A4 = 440Hz
        const buffer = piano.render('A4', 1.0, 0.8, 44100);
        expect(buffer).toBeInstanceOf(Float32Array);
        expect(buffer.length).toBe(44100);
        // Check signal presence
        expect(Math.max(...buffer)).toBeGreaterThan(0);
        
        // Check silence at end (decay) for a very long note should be small, 
        // but 1s might still be ringing.
        // Let's check very end of buffer to ensure it's not NaN
        expect(buffer[buffer.length - 1]).not.toBeNaN();
    });

    it('Guitar generates buffer via Karplus-Strong', () => {
        const guitar = new AcousticGuitarPlugin();
        const buffer = guitar.render('E3', 1.0, 0.8, 44100);
        expect(buffer).toBeInstanceOf(Float32Array);
        expect(buffer.length).toBe(44100);
        
        // Initial part should be noisy (high variance)
        // End part should be periodic/sine-like
        
        expect(Math.max(...buffer)).toBeGreaterThan(0);
        expect(buffer[buffer.length - 1]).not.toBeNaN();
    });

    it('Guitar handles invalid freq gracefully', () => {
        const guitar = new AcousticGuitarPlugin();
        // Very low Hz or 0
        const buffer = guitar.render(0, 1.0, 0.8, 44100);
        // Should return empty or silent buffer of correct length
        expect(buffer.length).toBe(44100);
        expect(buffer[0]).toBe(0);
    });
});
