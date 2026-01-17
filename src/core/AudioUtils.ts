export class AudioUtils {
  static noteToFreq(note: string): number {
    if (note === "noise") return 0;
    
    // Simple lookup or calculation could go here.
    // implementing a basic equal temperament calculator
    // A4 = 440Hz
    const notes = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
    const standardFreq = 440;
    const standardOctave = 4;
    
    // Regex to parse "C4", "A#3"
    const match = note.match(/^([A-G]#?)(\d+)$/);
    if (!match) return 0;
    
    const noteName = match[1];
    const octave = parseInt(match[2]);
    
    const semitonesFromA4 = 
      (octave - standardOctave) * 12 + 
      (notes.indexOf(noteName) - notes.indexOf("A"));
      
    return standardFreq * Math.pow(2, semitonesFromA4 / 12);
  }

  static createBuffer(seconds: number, sampleRate: number): Float32Array {
    return new Float32Array(Math.ceil(seconds * sampleRate));
  }
}
