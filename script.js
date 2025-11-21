// Physical constants and simulation parameters
const c = 299792458; // Speed of light (m/s)
const hbar_0 = 1.054571817e-34; // Reduced Planck constant (J·s)

// Visualization constants
const PIXEL_SAMPLE_STEP = 2; // Pixel sampling step for performance
const INTENSITY_SCALE_FACTOR = 100; // Scaling factor for field intensity visualization

// Canvas and simulation state
let canvas, ctx;
let width, height;
let sources = [];
let time = 0;
let isPaused = false;
let animationId = null;

// Simulation parameters
let hbar_relative = 1.0; // ℏ/ℏ₀ (1.0 = full quantum, 0.01 = nearly classical)
let frequency = 1e12; // Frequency in Hz (1 THz default)

// Dipole source class
class DipoleSource {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.phase = Math.random() * 2 * Math.PI; // Random initial phase
        this.amplitude = 1.0;
        this.dipoleAngle = Math.random() * Math.PI; // Random dipole orientation
    }
    
    // Calculate the electric field contribution at a point (px, py)
    getFieldAt(px, py, t, wavelength, coherenceLength) {
        const dx = px - this.x;
        const dy = py - this.y;
        const r = Math.sqrt(dx * dx + dy * dy);
        
        if (r < 5) return { Ex: 0, Ey: 0 }; // Avoid singularity at source
        
        // Calculate angle from dipole axis
        const angle = Math.atan2(dy, dx);
        const theta = angle - this.dipoleAngle; // Angle relative to dipole axis
        
        // Dipole radiation pattern: proportional to sin(theta)
        const angularPattern = Math.abs(Math.sin(theta));
        
        // Wave number
        const k = 2 * Math.PI / wavelength;
        
        // Phase calculation
        const phase = k * r - 2 * Math.PI * frequency * t + this.phase;
        
        // Coherence decay: exponential decay beyond coherence length
        const coherenceFactor = Math.exp(-r / coherenceLength);
        
        // Amplitude decay: 1/r for far field dipole radiation
        const amplitudeFactor = (wavelength / r) * angularPattern * coherenceFactor;
        
        // Electric field oscillation
        const E = this.amplitude * amplitudeFactor * Math.cos(phase);
        
        // Field components (perpendicular to radial direction for transverse wave)
        const Ex = -E * Math.sin(angle);
        const Ey = E * Math.cos(angle);
        
        return { Ex, Ey };
    }
}

// Initialize the application
function init() {
    canvas = document.getElementById('canvas');
    ctx = canvas.getContext('2d');
    
    // Set canvas resolution
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);
    
    width = rect.width;
    height = rect.height;
    
    // Event listeners
    canvas.addEventListener('click', handleCanvasClick);
    document.getElementById('hbar-slider').addEventListener('input', handleHbarChange);
    document.getElementById('frequency-slider').addEventListener('input', handleFrequencyChange);
    document.getElementById('reset-btn').addEventListener('click', resetSources);
    document.getElementById('pause-btn').addEventListener('click', togglePause);
    
    // Window resize
    window.addEventListener('resize', handleResize);
    
    // Initial update
    updateInfo();
    
    // Start animation
    animate();
}

// Handle canvas click to add source
function handleCanvasClick(event) {
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    
    sources.push(new DipoleSource(x, y));
    updateInfo();
}

// Handle ℏ slider change
function handleHbarChange(event) {
    hbar_relative = parseFloat(event.target.value);
    document.getElementById('hbar-value').textContent = hbar_relative.toFixed(2);
    updateInfo();
}

// Handle frequency slider change
function handleFrequencyChange(event) {
    frequency = parseFloat(event.target.value) * 1e12; // Convert THz to Hz
    document.getElementById('frequency-value').textContent = (frequency / 1e12).toFixed(2);
    updateInfo();
}

// Reset all sources
function resetSources() {
    sources = [];
    updateInfo();
}

// Toggle pause
function togglePause() {
    isPaused = !isPaused;
    const btn = document.getElementById('pause-btn');
    btn.textContent = isPaused ? 'Resume' : 'Pause';
}

// Handle window resize
function handleResize() {
    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);
    width = rect.width;
    height = rect.height;
}

// Calculate wavelength
function getWavelength() {
    return c / frequency; // λ = c/f
}

// Calculate coherence length based on quantum parameter
function getCoherenceLength() {
    const lambda = getWavelength();
    // Coherence length scales with ℏ
    // In quantum regime (high ℏ): large coherence length
    // In classical regime (low ℏ): small coherence length
    const baseCoherence = lambda * 50; // Base coherence in pixels
    return baseCoherence * hbar_relative;
}

// Calculate quantum parameter
function getQuantumParameter() {
    // Quantum parameter: ℏω/kT or similar measure
    // Here we use ℏ_relative as a proxy
    return hbar_relative;
}

// Update information display
function updateInfo() {
    const lambda = getWavelength();
    const coherenceLength = getCoherenceLength();
    const quantumParam = getQuantumParameter();
    
    // Convert to nanometers for display (rough approximation for visualization)
    const coherenceLengthNm = (coherenceLength * lambda * 1e9 / 100).toFixed(2);
    
    document.getElementById('coherence-length').textContent = coherenceLengthNm;
    document.getElementById('quantum-param').textContent = quantumParam.toFixed(3);
    document.getElementById('source-count').textContent = sources.length;
}

// Main animation loop
function animate() {
    if (!isPaused) {
        time += 0.016; // Approximately 60 FPS
        draw();
    }
    animationId = requestAnimationFrame(animate);
}

// Draw the visualization
function draw() {
    // Clear canvas with black background
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, width, height);
    
    if (sources.length === 0) {
        // Draw instruction text
        ctx.fillStyle = '#666666';
        ctx.font = '20px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('Click to add dipole radiation sources', width / 2, height / 2);
        return;
    }
    
    const wavelength = getWavelength();
    const coherenceLength = getCoherenceLength();
    
    // Convert wavelength to pixels for visualization
    const wavelengthPixels = 50; // Base wavelength in pixels
    
    // Create image data for field visualization
    const imageData = ctx.createImageData(width, height);
    const data = imageData.data;
    
    // Sample every few pixels for performance
    for (let y = 0; y < height; y += PIXEL_SAMPLE_STEP) {
        for (let x = 0; x < width; x += PIXEL_SAMPLE_STEP) {
            let Ex_total = 0;
            let Ey_total = 0;
            
            // Sum contributions from all sources
            for (let source of sources) {
                const field = source.getFieldAt(x, y, time, wavelengthPixels, coherenceLength);
                Ex_total += field.Ex;
                Ey_total += field.Ey;
            }
            
            // Calculate field intensity
            const intensity = Math.sqrt(Ex_total * Ex_total + Ey_total * Ey_total);
            
            // Map intensity to color
            const normalizedIntensity = Math.min(intensity * INTENSITY_SCALE_FACTOR, 1);
            
            // Color mapping: blue (low) -> cyan -> yellow -> red (high)
            let r, g, b;
            if (normalizedIntensity < 0.25) {
                // Blue to Cyan
                const t = normalizedIntensity * 4;
                r = 0;
                g = Math.floor(t * 255);
                b = 255;
            } else if (normalizedIntensity < 0.5) {
                // Cyan to Green
                const t = (normalizedIntensity - 0.25) * 4;
                r = 0;
                g = 255;
                b = Math.floor((1 - t) * 255);
            } else if (normalizedIntensity < 0.75) {
                // Green to Yellow
                const t = (normalizedIntensity - 0.5) * 4;
                r = Math.floor(t * 255);
                g = 255;
                b = 0;
            } else {
                // Yellow to Red
                const t = (normalizedIntensity - 0.75) * 4;
                r = 255;
                g = Math.floor((1 - t) * 255);
                b = 0;
            }
            
            // Fill the pixel block
            for (let dy = 0; dy < PIXEL_SAMPLE_STEP; dy++) {
                for (let dx = 0; dx < PIXEL_SAMPLE_STEP; dx++) {
                    const px = x + dx;
                    const py = y + dy;
                    if (px < width && py < height) {
                        const index = (py * width + px) * 4;
                        data[index] = r;
                        data[index + 1] = g;
                        data[index + 2] = b;
                        data[index + 3] = 255;
                    }
                }
            }
        }
    }
    
    ctx.putImageData(imageData, 0, 0);
    
    // Draw source positions
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#FF00FF';
    ctx.lineWidth = 2;
    
    for (let source of sources) {
        // Draw source as a white circle
        ctx.beginPath();
        ctx.arc(source.x, source.y, 5, 0, 2 * Math.PI);
        ctx.fill();
        
        // Draw dipole orientation
        const dipoleLength = 15;
        const dx = Math.cos(source.dipoleAngle) * dipoleLength;
        const dy = Math.sin(source.dipoleAngle) * dipoleLength;
        
        ctx.beginPath();
        ctx.moveTo(source.x - dx, source.y - dy);
        ctx.lineTo(source.x + dx, source.y + dy);
        ctx.stroke();
    }
    
    // Draw quantum/classical regime indicator
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '16px Arial';
    ctx.textAlign = 'left';
    
    let regimeText = '';
    if (hbar_relative > 0.7) {
        regimeText = 'Quantum Regime: Strong interference, large coherence length';
        ctx.fillStyle = '#00FFFF';
    } else if (hbar_relative > 0.3) {
        regimeText = 'Transition Regime: Mixed quantum-classical behavior';
        ctx.fillStyle = '#FFFF00';
    } else {
        regimeText = 'Classical Regime: Weak interference, small coherence length';
        ctx.fillStyle = '#FF8800';
    }
    
    ctx.fillText(regimeText, 10, 25);
}

// Initialize when DOM is loaded
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
