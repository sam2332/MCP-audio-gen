import { describe, it, expect } from 'vitest';
import { OscillatorPlugin } from './Oscillator.js';

describe('OscillatorPlugin', () => {
    const plugin = new OscillatorPlugin();

    it('should generate a buffer of correct length', () => {
        const buffer = plugin.render("A4", 1.0, 1.0, 44100);
        expect(buffer.length).toBe(44100);
    });

    it('should generate silence for 0 velocity', () => {
        const buffer = plugin.render("A4", 0.1, 0, 44100);
        const sum = buffer.reduce((acc, val) => acc + Math.abs(val), 0);
        expect(sum).toBe(0);
    });

    it('should generate different data for different presets', () => {
        const sine = plugin.render("A4", 0.1, 1.0, 44100, "sine");
        const square = plugin.render("A4", 0.1, 1.0, 44100, "square");
        
        // They shouldn't be identical
        expect(sine).not.toEqual(square);
    });
});
