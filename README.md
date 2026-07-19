# Trigonometria 🔺

**Trigonometria** is a premium, interactive web application designed to calculate the area of any triangle and visualize its shape in real-time. Whether you are solving using basic measurements, trigonometric values, or coordinates, this website computes all geometric properties and breaks down the mathematics step-by-step.

---

## Key Features

1. **Multiple Solving Methods**:
   * 📐 **Base & Height**: Standard geometric area formula.
   * 🔺 **Three Sides (SSS)**: Solves via Heron's Formula with triangle inequality checking.
   * 🔄 **Side-Angle-Side (SAS)**: Calculates area using two sides and their included angle.
   * ⏱️ **ASA & AAS**: Solves using side-angle configurations (with support for both Degrees and Radians).
   * 📍 **Vertices (Coordinate Geometry)**: Computes area using the vertices formula for Cartesian coordinates and checks for collinearity.

2. **Real-time Scaled Visualization**:
   * Renders the exact triangle shape inside an SVG viewport as you type.
   * Dynamically centers and scales the triangle, keeping its proportions intact.
   * Displays vertices ($A$, $B$, $C$), interior angle arcs, and side length values aligned automatically outside the shape bounds.

3. **In-depth Geometric Analysis**:
   * Computes the **Area**, **Perimeter**, and **Semiperimeter**.
   * Provides all individual **Angles** (both in Degrees and Radians) and **Side Lengths**.
   * Computes special circles associated with the triangle: **Inradius ($r$)** and **Circumradius ($R$)**.

4. **Interactive Math Solver**:
   * Displays the mathematical formulas and provides step-by-step algebraic substitutions.
   * Renders equations beautifully using LaTeX syntax via the lightweight KaTeX CDN.

5. **Premium User Interface**:
   * Responsive layout optimized for desktop and mobile devices.
   * Elegant glassmorphic dark theme with glowing backdrop-filter visuals, gradient buttons, and micro-interactions.
   * One-click copying of structured math results to the clipboard.

---

## Project Structure

```text
my-first-project/
├── index.html     # HTML structure and inputs
├── style.css      # Premium Glassmorphic design and animations
├── app.js         # Math formulas, SVG coordinate transformations, and UI state
├── package.json   # Vite development server settings
└── README.md      # Documentation (this file)
```

---

## Getting Started

To run the application locally:

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed.

### Installation
1. Clone or download this project workspace.
2. In your terminal, navigate to the root directory and install dependencies:
   ```bash
   npm install
   ```

### Running the Development Server
Run the local Vite development server:
```bash
npm run dev
```

The terminal will provide a local address (usually `http://localhost:5173`). Open this link in your browser to interact with **Trigonometria**!
