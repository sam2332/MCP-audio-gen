import { ElectricGuitarPlugin } from "./plugins/ElectricRock.js";

const guitar = new ElectricGuitarPlugin();
console.log("Rendering Guitar E3...");
const buffer = guitar.render("E3", 1.0, 1.0, 44100, "distortion");

console.log("Buffer length:", buffer.length);
let maxVal = 0;
let nonZeroCount = 0;
for(let i=0; i<buffer.length; i++) {
    const val = Math.abs(buffer[i]);
    if(val > maxVal) maxVal = val;
    if(val > 0.0001) nonZeroCount++;
}
console.log("Max Value:", maxVal);
console.log("Non-zero samples:", nonZeroCount);
console.log("First 10 samples:", buffer.slice(0, 10));
