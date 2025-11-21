# Quantum-to-Classical Correspondence Principle

Explore the correspondence principle by visualizing how quantum systems transition to classical behavior as ℏ approaches zero.

## Features

- **Interactive Dipole Sources**: Click on the canvas to add electromagnetic dipole radiation sources
- **Quantum Parameter Control**: Adjust Planck's constant (ℏ) to transition between quantum and classical regimes
- **Real-time Visualization**: Watch wave interference patterns and coherence lengths change dynamically
- **Accurate Physics**: Implements proper dipole radiation with sin²(θ)/r² intensity and exponential coherence decay

## Usage

Simply open `index.html` in a modern web browser. No build process or dependencies required!

### Controls

- **Click** on the canvas to add dipole radiation sources
- **Adjust ℏ slider** to transition between quantum (high ℏ) and classical (low ℏ) behavior
- **Frequency slider** controls the radiation wavelength
- **Reset Sources** clears all sources
- **Pause** button pauses/resumes the animation

### Physics Background

The **correspondence principle** states that quantum mechanics must reproduce classical physics in the limit where quantum effects become negligible (ℏ → 0 or large quantum numbers).

- **High ℏ (Quantum Regime)**: Large coherence length, strong wave interference patterns
- **Low ℏ (Classical Regime)**: Small coherence length, localized wave packets
- **Coherence Length**: λc = λ × (ℏ/ℏ₀)
- **Dipole Radiation**: Intensity ∝ sin²(θ)/r², where θ is angle from dipole axis

## Technical Details

- Pure HTML5/CSS3/JavaScript implementation
- Canvas-based real-time rendering
- Accurate electromagnetic dipole radiation physics
- Responsive design for various screen sizes
