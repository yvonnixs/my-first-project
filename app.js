document.addEventListener("DOMContentLoaded", () => {
    // DOM Elements - Tabs & Navigation
    const tabs = document.querySelectorAll(".tab-trigger");
    const contents = document.querySelectorAll(".tab-content");
    const asaTypeSelect = document.getElementById("asa-type");
    const asaInputs = document.getElementById("asa-inputs");
    const aasInputs = document.getElementById("aas-inputs");
    
    // DOM Elements - Buttons
    const btnCalculate = document.getElementById("btn-calculate");
    const btnCopy = document.getElementById("btn-copy");
    
    // DOM Elements - Error & Results
    const errorBox = document.getElementById("error-message");
    const errorText = document.getElementById("error-text");
    const resArea = document.getElementById("res-area");
    const resPerimeter = document.getElementById("res-perimeter");
    const resSemiperimeter = document.getElementById("res-semiperimeter");
    const resAngleA = document.getElementById("res-angleA");
    const resAngleB = document.getElementById("res-angleB");
    const resAngleC = document.getElementById("res-angleC");
    const resSideA = document.getElementById("res-sideA");
    const resSideB = document.getElementById("res-sideB");
    const resSideC = document.getElementById("res-sideC");
    const resInradius = document.getElementById("res-inradius");
    const resCircumradius = document.getElementById("res-circumradius");
    
    const mathFormula = document.getElementById("math-formula");
    const mathSteps = document.getElementById("math-steps");
    
    // DOM Elements - SVG Visualizer
    const svgPolygon = document.getElementById("svg-polygon");
    const labelA = document.getElementById("label-A");
    const labelB = document.getElementById("label-B");
    const labelC = document.getElementById("label-C");
    const sideLabelA = document.getElementById("side-a");
    const sideLabelB = document.getElementById("side-b");
    const sideLabelC = document.getElementById("side-c");
    const arcA = document.getElementById("angle-arc-A");
    const arcB = document.getElementById("angle-arc-B");
    const arcC = document.getElementById("angle-arc-C");

    let currentTab = "base-height";

    // -------------------------------------------------------------
    // 1. Navigation & UI Event Handlers
    // -------------------------------------------------------------
    
    // Switch tabs
    tabs.forEach(tab => {
        tab.addEventListener("click", () => {
            tabs.forEach(t => {
                t.classList.remove("active");
                t.setAttribute("aria-selected", "false");
            });
            contents.forEach(c => c.classList.remove("active"));
            
            tab.classList.add("active");
            tab.setAttribute("aria-selected", "true");
            
            currentTab = tab.dataset.tab;
            const targetContent = document.getElementById(`content-${currentTab}`);
            if (targetContent) targetContent.classList.add("active");
            
            hideError();
            calculateAndVisualize();
        });
    });

    // Toggle between ASA and AAS input panels
    if (asaTypeSelect) {
        asaTypeSelect.addEventListener("change", (e) => {
            if (e.target.value === "asa") {
                asaInputs.classList.remove("hidden");
                aasInputs.classList.add("hidden");
            } else {
                asaInputs.classList.add("hidden");
                aasInputs.classList.remove("hidden");
            }
            calculateAndVisualize();
        });
    }

    // Attach real-time calculation to all numeric inputs
    const inputs = document.querySelectorAll("input");
    inputs.forEach(input => {
        input.addEventListener("input", () => {
            calculateAndVisualize();
        });
        
        // Also listen to radio changes
        if (input.type === "radio") {
            input.addEventListener("change", () => {
                calculateAndVisualize();
            });
        }
    });

    btnCalculate.addEventListener("click", calculateAndVisualize);

    btnCopy.addEventListener("click", copyResultsToClipboard);

    // -------------------------------------------------------------
    // 2. Math Utility Functions
    // -------------------------------------------------------------
    
    function radToDeg(rad) {
        return (rad * 180) / Math.PI;
    }

    function degToRad(deg) {
        return (deg * Math.PI) / 180;
    }

    function formatNum(num, decimals = 4) {
        if (isNaN(num) || !isFinite(num)) return "-";
        
        // Strip trailing zeros after formatting
        let formatted = parseFloat(num.toFixed(decimals));
        // If it's effectively an integer, show it as integer
        if (Math.abs(formatted - Math.round(formatted)) < 1e-9) {
            return Math.round(formatted).toString();
        }
        return formatted.toString();
    }

    function showError(message) {
        errorText.textContent = message;
        errorBox.classList.remove("hidden");
    }

    function hideError() {
        errorBox.classList.add("hidden");
    }

    // -------------------------------------------------------------
    // 3. Core Calculation & Solving Logic
    // -------------------------------------------------------------
    
    function calculateAndVisualize() {
        hideError();
        let result = null;

        try {
            switch (currentTab) {
                case "base-height":
                    result = solveBaseHeight();
                    break;
                case "three-sides":
                    result = solveThreeSides();
                    break;
                case "side-angle-side":
                    result = solveSAS();
                    break;
                case "angle-side-angle":
                    result = solveASA_AAS();
                    break;
                case "coordinates":
                    result = solveCoordinates();
                    break;
            }
            
            if (result) {
                updateResultsUI(result);
                drawTriangle(result.vertices, result.sides, result.angles);
            }
        } catch (err) {
            showError(err.message);
            clearResultsUI();
        }
    }

    // Solve Base & Height
    function solveBaseHeight() {
        const b = parseFloat(document.getElementById("bh-base").value);
        const h = parseFloat(document.getElementById("bh-height").value);

        if (isNaN(b) || b <= 0) throw new Error("Base length must be a positive number.");
        if (isNaN(h) || h <= 0) throw new Error("Height must be a positive number.");

        const area = 0.5 * b * h;
        
        // For visual representation & additional properties, assume an isosceles triangle:
        // base at bottom, vertex C centered vertically above it.
        const a = Math.sqrt((b / 2) ** 2 + h ** 2);
        const c = b;
        const side_b = a; // isosceles sides: a = side_b, c = base

        const perimeter = b + 2 * a;
        const s = perimeter / 2;
        
        // Angles:
        const angleA = Math.atan2(h, b / 2); // angle opposite to side a
        const angleB = angleA;               // opposite to side b
        const angleC = Math.PI - 2 * angleA; // opposite to side c

        // Circle properties
        const inradius = area / s;
        const circumradius = (a * side_b * c) / (4 * area);

        // Coordinates for visualizer
        const vertices = [
            { x: 0, y: 0 },     // A (bottom-left)
            { x: b, y: 0 },     // B (bottom-right)
            { x: b / 2, y: h }  // C (top-middle)
        ];

        // Steps breakdown (KaTeX HTML format)
        const formula = "\\text{Area} = \\frac{1}{2} \\times b \\times h";
        const steps = [
            { text: "Given Base (b)", math: `b = ${formatNum(b)}` },
            { text: "Given Height (h)", math: `h = ${formatNum(h)}` },
            { text: "Substitute into the Area formula", math: `\\text{Area} = \\frac{1}{2} \\times ${formatNum(b)} \\times ${formatNum(h)}` },
            { text: "Calculate final area", math: `\\text{Area} = ${formatNum(area)}` }
        ];

        return {
            area, perimeter, s,
            sides: { a, b: side_b, c },
            angles: { A: angleA, B: angleB, C: angleC },
            inradius, circumradius,
            vertices,
            formula, steps,
            method: "Base & Height"
        };
    }

    // Solve SSS (Three Sides)
    function solveThreeSides() {
        const a = parseFloat(document.getElementById("sss-a").value);
        const b = parseFloat(document.getElementById("sss-b").value);
        const c = parseFloat(document.getElementById("sss-c").value);

        if (isNaN(a) || a <= 0) throw new Error("Side a must be a positive number.");
        if (isNaN(b) || b <= 0) throw new Error("Side b must be a positive number.");
        if (isNaN(c) || c <= 0) throw new Error("Side c must be a positive number.");

        // Triangle Inequality check
        if (a + b <= c || a + c <= b || b + c <= a) {
            throw new Error("Invalid sides. The sum of any two sides must be strictly greater than the third side (Triangle Inequality Theorem).");
        }

        const s = (a + b + c) / 2;
        const areaSq = s * (s - a) * (s - b) * (s - c);
        const area = Math.sqrt(areaSq);
        const perimeter = a + b + c;

        // Law of Cosines for angles: cos(A) = (b^2 + c^2 - a^2) / 2bc
        const angleA = Math.acos((b*b + c*c - a*a) / (2 * b * c));
        const angleB = Math.acos((a*a + c*c - b*b) / (2 * a * c));
        const angleC = Math.PI - angleA - angleB;

        const inradius = area / s;
        const circumradius = (a * b * c) / (4 * area);

        // Compute local coordinates: A at (0,0), B at (c,0), C at (x_c, y_c)
        const cosA = Math.cos(angleA);
        const sinA = Math.sin(angleA);
        const x_c = b * cosA;
        const y_c = b * sinA;

        const vertices = [
            { x: 0, y: 0 },
            { x: c, y: 0 },
            { x: x_c, y: y_c }
        ];

        const formula = "\\text{Area} = \\sqrt{s(s-a)(s-b)(s-c)}";
        const steps = [
            { text: "Calculate the Semiperimeter (s)", math: `s = \\frac{a + b + c}{2} = \\frac{${formatNum(a)} + ${formatNum(b)} + ${formatNum(c)}}{2} = ${formatNum(s)}` },
            { text: "Apply Heron's Formula", math: `\\text{Area} = \\sqrt{${formatNum(s)}(${formatNum(s)} - ${formatNum(a)})(${formatNum(s)} - ${formatNum(b)})(${formatNum(s)} - ${formatNum(c)})}` },
            { text: "Simplify differences", math: `\\text{Area} = \\sqrt{${formatNum(s)} \\times ${formatNum(s-a)} \\times ${formatNum(s-b)} \\times ${formatNum(s-c)}}` },
            { text: "Compute product inside root", math: `\\text{Area} = \\sqrt{${formatNum(areaSq)}}` },
            { text: "Take the square root", math: `\\text{Area} = ${formatNum(area)}` }
        ];

        return {
            area, perimeter, s,
            sides: { a, b, c },
            angles: { A: angleA, B: angleB, C: angleC },
            inradius, circumradius,
            vertices,
            formula, steps,
            method: "Heron's Formula (Three Sides)"
        };
    }

    // Solve SAS (Side-Angle-Side)
    function solveSAS() {
        const a = parseFloat(document.getElementById("sas-a").value);
        const b = parseFloat(document.getElementById("sas-b").value);
        let angleVal = parseFloat(document.getElementById("sas-angle").value);
        const unit = document.querySelector('input[name="sas-angle-unit"]:checked').value;

        if (isNaN(a) || a <= 0) throw new Error("Side a must be a positive number.");
        if (isNaN(b) || b <= 0) throw new Error("Side b must be a positive number.");
        if (isNaN(angleVal) || angleVal <= 0) throw new Error("Angle must be positive.");

        let angleRad = angleVal;
        if (unit === "deg") {
            if (angleVal >= 180) throw new Error("Angle in a triangle must be strictly less than 180°.");
            angleRad = degToRad(angleVal);
        } else {
            if (angleVal >= Math.PI) throw new Error("Angle in a triangle must be strictly less than π radians.");
        }

        // Area = 0.5 * a * b * sin(C)
        const sinC = Math.sin(angleRad);
        const area = 0.5 * a * b * sinC;

        // Law of Cosines for third side c: c^2 = a^2 + b^2 - 2ab cos(C)
        const cosC = Math.cos(angleRad);
        const c = Math.sqrt(a*a + b*b - 2 * a * b * cosC);
        
        const perimeter = a + b + c;
        const s = perimeter / 2;

        // Remaining angles
        const angleA = Math.acos((b*b + c*c - a*a) / (2 * b * c));
        const angleB = Math.PI - angleRad - angleA;

        const inradius = area / s;
        const circumradius = (a * b * c) / (4 * area);

        // Local coordinates: place C at (0,0), A at (b,0), B at (a*cosC, a*sinC)
        const vertices = [
            { x: b, y: 0 },                 // Vertex A
            { x: a * cosC, y: a * sinC },   // Vertex B
            { x: 0, y: 0 }                  // Vertex C
        ];

        // Format degrees for KaTeX
        const displayAngle = unit === "deg" ? `${formatNum(angleVal)}^\\circ` : `${formatNum(angleVal)}\\text{ rad}`;

        const formula = "\\text{Area} = \\frac{1}{2} a b \\sin(C)";
        const steps = [
            { text: "Given side a", math: `a = ${formatNum(a)}` },
            { text: "Given side b", math: `b = ${formatNum(b)}` },
            { text: "Given included Angle C", math: `C = ${displayAngle}` },
            { text: "Substitute into SAS formula", math: `\\text{Area} = \\frac{1}{2} \\times ${formatNum(a)} \\times ${formatNum(b)} \\times \\sin(${displayAngle})` },
            { text: "Compute sine value", math: `\\sin(${displayAngle}) = ${formatNum(sinC)}` },
            { text: "Calculate area", math: `\\text{Area} = 0.5 \\times ${formatNum(a)} \\times ${formatNum(b)} \\times ${formatNum(sinC)} = ${formatNum(area)}` }
        ];

        return {
            area, perimeter, s,
            sides: { a, b, c },
            angles: { A: angleA, B: angleB, C: angleRad },
            inradius, circumradius,
            vertices,
            formula, steps,
            method: "Side-Angle-Side (SAS)"
        };
    }

    // Solve ASA / AAS
    function solveASA_AAS() {
        const type = asaTypeSelect.value;
        const unit = document.querySelector('input[name="asa-angle-unit"]:checked').value;
        let a, b, c;
        let angleA, angleB, angleC;
        let displayA, displayB, displayC;
        let area, formula, steps = [];

        if (type === "asa") {
            const valA = parseFloat(document.getElementById("asa-angleA").value);
            const valC = parseFloat(document.getElementById("asa-sideC").value);
            const valB = parseFloat(document.getElementById("asa-angleB").value);

            if (isNaN(valA) || valA <= 0) throw new Error("Angle A must be positive.");
            if (isNaN(valB) || valB <= 0) throw new Error("Angle B must be positive.");
            if (isNaN(valC) || valC <= 0) throw new Error("Side c must be positive.");

            let rA = valA;
            let rB = valB;
            if (unit === "deg") {
                if (valA + valB >= 180) throw new Error("The sum of angles (A + B) must be strictly less than 180°.");
                rA = degToRad(valA);
                rB = degToRad(valB);
                displayA = `${formatNum(valA)}^\\circ`;
                displayB = `${formatNum(valB)}^\\circ`;
            } else {
                if (valA + valB >= Math.PI) throw new Error("The sum of angles (A + B) must be strictly less than π radians.");
                displayA = `${formatNum(valA)}\\text{ rad}`;
                displayB = `${formatNum(valB)}\\text{ rad}`;
            }

            angleA = rA;
            angleB = rB;
            angleC = Math.PI - rA - rB;
            c = valC;

            const degC = radToDeg(angleC);
            displayC = unit === "deg" ? `${formatNum(degC)}^\\circ` : `${formatNum(angleC)}\\text{ rad}`;

            // Law of Sines: a/sinA = b/sinB = c/sinC
            const sinA = Math.sin(angleA);
            const sinB = Math.sin(angleB);
            const sinC = Math.sin(angleC);

            a = (c * sinA) / sinC;
            b = (c * sinB) / sinC;
            area = 0.5 * a * b * sinC;

            formula = "\\text{Area} = \\frac{c^2 \\sin(A) \\sin(B)}{2 \\sin(C)}";
            steps = [
                { text: "Find the third Angle C", math: `C = 180^\\circ - A - B = 180^\\circ - ${displayA} - ${displayB} = ${displayC}` },
                { text: "Calculate sines of angles", math: `\\sin(A) = ${formatNum(sinA)}, \\; \\sin(B) = ${formatNum(sinB)}, \\; \\sin(C) = ${formatNum(sinC)}` },
                { text: "Substitute into ASA Area formula", math: `\\text{Area} = \\frac{${formatNum(c)}^2 \\times ${formatNum(sinA)} \\times ${formatNum(sinB)}}{2 \\times ${formatNum(sinC)}}` },
                { text: "Calculate results", math: `\\text{Area} = \\frac{${formatNum(c*c * sinA * sinB)}}{${formatNum(2 * sinC)}} = ${formatNum(area)}` }
            ];

        } else {
            // AAS Case: known Angle A, Angle B, Side a
            const valA = parseFloat(document.getElementById("aas-angleA").value);
            const valB = parseFloat(document.getElementById("aas-angleB").value);
            const valSideA = parseFloat(document.getElementById("aas-sideA").value);

            if (isNaN(valA) || valA <= 0) throw new Error("Angle A must be positive.");
            if (isNaN(valB) || valB <= 0) throw new Error("Angle B must be positive.");
            if (isNaN(valSideA) || valSideA <= 0) throw new Error("Side a must be positive.");

            let rA = valA;
            let rB = valB;
            if (unit === "deg") {
                if (valA + valB >= 180) throw new Error("The sum of angles (A + B) must be strictly less than 180°.");
                rA = degToRad(valA);
                rB = degToRad(valB);
                displayA = `${formatNum(valA)}^\\circ`;
                displayB = `${formatNum(valB)}^\\circ`;
            } else {
                if (valA + valB >= Math.PI) throw new Error("The sum of angles (A + B) must be strictly less than π radians.");
                displayA = `${formatNum(valA)}\\text{ rad}`;
                displayB = `${formatNum(valB)}\\text{ rad}`;
            }

            angleA = rA;
            angleB = rB;
            angleC = Math.PI - rA - rB;
            a = valSideA;

            const degC = radToDeg(angleC);
            displayC = unit === "deg" ? `${formatNum(degC)}^\\circ` : `${formatNum(angleC)}\\text{ rad}`;

            const sinA = Math.sin(angleA);
            const sinB = Math.sin(angleB);
            const sinC = Math.sin(angleC);

            // Law of Sines: b = a * sinB / sinA; c = a * sinC / sinA
            b = (a * sinB) / sinA;
            c = (a * sinC) / sinA;
            area = 0.5 * a * b * sinC;

            formula = "\\text{Area} = \\frac{a^2 \\sin(B) \\sin(C)}{2 \\sin(A)}";
            steps = [
                { text: "Find the third Angle C", math: `C = 180^\\circ - A - B = 180^\\circ - ${displayA} - ${displayB} = ${displayC}` },
                { text: "Calculate sines of angles", math: `\\sin(A) = ${formatNum(sinA)}, \\; \\sin(B) = ${formatNum(sinB)}, \\; \\sin(C) = ${formatNum(sinC)}` },
                { text: "Solve side lengths via Law of Sines", math: `b = a \\frac{\\sin(B)}{\\sin(A)} = ${formatNum(b)}, \\quad c = a \\frac{\\sin(C)}{\\sin(A)} = ${formatNum(c)}` },
                { text: "Calculate area using SAS configuration", math: `\\text{Area} = \\frac{1}{2} a b \\sin(C) = 0.5 \\times ${formatNum(a)} \\times ${formatNum(b)} \\times ${formatNum(sinC)} = ${formatNum(area)}` }
            ];
        }

        const perimeter = a + b + c;
        const s = perimeter / 2;
        const inradius = area / s;
        const circumradius = (a * b * c) / (4 * area);

        // Local coordinates using SSS calculations
        const cosA = Math.cos(angleA);
        const sinA = Math.sin(angleA);
        const x_c = b * cosA;
        const y_c = b * sinA;

        const vertices = [
            { x: 0, y: 0 },
            { x: c, y: 0 },
            { x: x_c, y: y_c }
        ];

        return {
            area, perimeter, s,
            sides: { a, b, c },
            angles: { A: angleA, B: angleB, C: angleC },
            inradius, circumradius,
            vertices,
            formula, steps,
            method: type === "asa" ? "Angle-Side-Angle (ASA)" : "Angle-Angle-Side (AAS)"
        };
    }

    // Solve coordinates
    function solveCoordinates() {
        const x1 = parseFloat(document.getElementById("coord-x1").value);
        const y1 = parseFloat(document.getElementById("coord-y1").value);
        const x2 = parseFloat(document.getElementById("coord-x2").value);
        const y2 = parseFloat(document.getElementById("coord-y2").value);
        const x3 = parseFloat(document.getElementById("coord-x3").value);
        const y3 = parseFloat(document.getElementById("coord-y3").value);

        if ([x1, y1, x2, y2, x3, y3].some(val => isNaN(val))) {
            throw new Error("All vertex coordinate inputs must be valid numbers.");
        }

        // Coordinate Area formula: 0.5 * |x1(y2-y3) + x2(y3-y1) + x3(y1-y2)|
        const rawArea = x1 * (y2 - y3) + x2 * (y3 - y1) + x3 * (y1 - y2);
        const area = 0.5 * Math.abs(rawArea);

        if (area < 1e-7) {
            throw new Error("Collinear coordinates. The three points lie on a straight line and do not form a triangle.");
        }

        // Distance formula for sides
        const c = Math.sqrt((x1 - x2) ** 2 + (y1 - y2) ** 2);
        const a = Math.sqrt((x2 - x3) ** 2 + (y2 - y3) ** 2);
        const b = Math.sqrt((x3 - x1) ** 2 + (y3 - y1) ** 2);

        const perimeter = a + b + c;
        const s = perimeter / 2;

        // Law of Cosines for angles
        const angleA = Math.acos((b*b + c*c - a*a) / (2 * b * c));
        const angleB = Math.acos((a*a + c*c - b*b) / (2 * a * c));
        const angleC = Math.PI - angleA - angleB;

        const inradius = area / s;
        const circumradius = (a * b * c) / (4 * area);

        // Coordinates can be drawn directly
        const vertices = [
            { x: x1, y: y1 },
            { x: x2, y: y2 },
            { x: x3, y: y3 }
        ];

        const formula = "\\text{Area} = \\frac{1}{2} |x_1(y_2 - y_3) + x_2(y_3 - y_1) + x_3(y_1 - y_2)|";
        
        const term1 = x1 * (y2 - y3);
        const term2 = x2 * (y3 - y1);
        const term3 = x3 * (y1 - y2);
        const sum = term1 + term2 + term3;

        const steps = [
            { text: "Given vertices", math: `A(${x1}, ${y1}), \\; B(${x2}, ${y2}), \\; C(${x3}, ${y3})` },
            { text: "Substitute coordinates", math: `\\text{Area} = \\frac{1}{2} |${x1}(${y2} - ${y3}) + ${x2}(${y3} - ${y1}) + ${x3}(${y1} - ${y2})|` },
            { text: "Multiply coordinates with differences", math: `\\text{Area} = \\frac{1}{2} |${formatNum(term1)} + (${formatNum(term2)}) + (${formatNum(term3)})|` },
            { text: "Sum terms inside absolute value", math: `\\text{Area} = \\frac{1}{2} |${formatNum(sum)}|` },
            { text: "Multiply by 0.5", math: `\\text{Area} = 0.5 \\times ${formatNum(Math.abs(sum))} = ${formatNum(area)}` }
        ];

        return {
            area, perimeter, s,
            sides: { a, b, c },
            angles: { A: angleA, B: angleB, C: angleC },
            inradius, circumradius,
            vertices,
            formula, steps,
            method: "Coordinate Geometry"
        };
    }

    // -------------------------------------------------------------
    // 4. Update UI & Results rendering
    // -------------------------------------------------------------
    
    function updateResultsUI(res) {
        // Output values
        resArea.textContent = formatNum(res.area);
        resPerimeter.textContent = formatNum(res.perimeter);
        resSemiperimeter.textContent = formatNum(res.s);
        
        // Angles display: Degrees / Radians
        resAngleA.textContent = `${formatNum(radToDeg(res.angles.A), 2)}° / ${formatNum(res.angles.A, 3)} rad`;
        resAngleB.textContent = `${formatNum(radToDeg(res.angles.B), 2)}° / ${formatNum(res.angles.B, 3)} rad`;
        resAngleC.textContent = `${formatNum(radToDeg(res.angles.C), 2)}° / ${formatNum(res.angles.C, 3)} rad`;
        
        // Side Lengths
        resSideA.textContent = formatNum(res.sides.a);
        resSideB.textContent = formatNum(res.sides.b);
        resSideC.textContent = formatNum(res.sides.c);

        // Special Radii
        resInradius.textContent = formatNum(res.inradius);
        resCircumradius.textContent = formatNum(res.circumradius);

        // Math formula rendering (KaTeX)
        if (typeof katex !== "undefined") {
            try {
                katex.render(res.formula, mathFormula, {
                    displayMode: true,
                    throwOnError: false
                });
            } catch (err) {
                mathFormula.textContent = res.formula;
            }
        } else {
            mathFormula.textContent = res.formula;
        }

        // Mathematical Breakdown list
        mathSteps.innerHTML = "";
        res.steps.forEach((step, index) => {
            const stepRow = document.createElement("div");
            stepRow.className = "step-row";
            
            const stepNum = document.createElement("span");
            stepNum.className = "step-num";
            stepNum.textContent = index + 1;
            
            const stepText = document.createElement("div");
            stepText.className = "step-text";
            
            const pText = document.createElement("p");
            pText.textContent = step.text;
            
            const pMath = document.createElement("div");
            pMath.className = "step-math-render";
            pMath.style.marginTop = "0.25rem";
            
            stepText.appendChild(pText);
            stepText.appendChild(pMath);
            stepRow.appendChild(stepNum);
            stepRow.appendChild(stepText);
            mathSteps.appendChild(stepRow);
            
            if (typeof katex !== "undefined") {
                try {
                    katex.render(step.math, pMath, {
                        displayMode: false,
                        throwOnError: false
                    });
                } catch (e) {
                    pMath.textContent = step.math;
                    pMath.className = "step-math";
                }
            } else {
                pMath.textContent = step.math;
                pMath.className = "step-math";
            }
        });
    }

    function clearResultsUI() {
        resArea.textContent = "-";
        resPerimeter.textContent = "-";
        resSemiperimeter.textContent = "-";
        resAngleA.textContent = "-";
        resAngleB.textContent = "-";
        resAngleC.textContent = "-";
        resSideA.textContent = "-";
        resSideB.textContent = "-";
        resSideC.textContent = "-";
        resInradius.textContent = "-";
        resCircumradius.textContent = "-";
        mathFormula.innerHTML = "";
        mathSteps.innerHTML = '<p style="color: var(--text-muted); text-align: center; width: 100%;">Adjust inputs to resolve calculations.</p>';
    }

    // -------------------------------------------------------------
    // 5. SVG Visualizer & Drawing Logic
    // -------------------------------------------------------------
    
    function drawTriangle(v, sides, angles) {
        const svgW = 400;
        const svgH = 300;
        const margin = 50;

        const pA = v[0];
        const pB = v[1];
        const pC = v[2];

        // 1. Find bounding box of local coordinates to scale them
        const minX = Math.min(pA.x, pB.x, pC.x);
        const maxX = Math.max(pA.x, pB.x, pC.x);
        const minY = Math.min(pA.y, pB.y, pC.y);
        const maxY = Math.max(pA.y, pB.y, pC.y);

        const dx = maxX - minX;
        const dy = maxY - minY;

        // Scale factor: fit within bounds
        const scaleX = (svgW - 2 * margin) / (dx || 1);
        const scaleY = (svgH - 2 * margin) / (dy || 1);
        const scale = Math.min(scaleX, scaleY);

        // Center offsets
        const drawW = dx * scale;
        const drawH = dy * scale;
        const offsetX = (svgW - drawW) / 2 - minX * scale;
        const offsetY = (svgH - drawH) / 2 - minY * scale;

        // Map local points to SVG screen space (Y is inverted in SVG)
        const ptA = { x: pA.x * scale + offsetX, y: svgH - (pA.y * scale + offsetY) };
        const ptB = { x: pB.x * scale + offsetX, y: svgH - (pB.y * scale + offsetY) };
        const ptC = { x: pC.x * scale + offsetX, y: svgH - (pC.y * scale + offsetY) };

        // 2. Set Polygon Points
        svgPolygon.setAttribute("points", `${ptA.x},${ptA.y} ${ptB.x},${ptB.y} ${ptC.x},${ptC.y}`);

        // 3. Compute Centroid for Outward-Label pushes
        const centroid = {
            x: (ptA.x + ptB.x + ptC.x) / 3,
            y: (ptA.y + ptB.y + ptC.y) / 3
        };

        // 4. Position Vertex Labels (A, B, C)
        const lblA = getLabelPush(ptA, centroid, 22);
        const lblB = getLabelPush(ptB, centroid, 22);
        const lblC = getLabelPush(ptC, centroid, 22);

        positionSvgText(labelA, lblA);
        positionSvgText(labelB, lblB);
        positionSvgText(labelC, lblC);

        // 5. Position Side Labels (a, b, c)
        // Note standard naming:
        // side a is opposite vertex A (so between B & C)
        // side b is opposite vertex B (so between A & C)
        // side c is opposite vertex C (so between A & B)
        const lblSideA = getSideLabelPush(ptB, ptC, centroid, 18);
        const lblSideB = getSideLabelPush(ptA, ptC, centroid, 18);
        const lblSideC = getSideLabelPush(ptA, ptB, centroid, 18);

        sideLabelA.textContent = `a = ${formatNum(sides.a, 2)}`;
        sideLabelB.textContent = `b = ${formatNum(sides.b, 2)}`;
        sideLabelC.textContent = `c = ${formatNum(sides.c, 2)}`;

        positionSvgText(sideLabelA, lblSideA);
        positionSvgText(sideLabelB, lblSideB);
        positionSvgText(sideLabelC, lblSideC);

        // 6. Draw Angle Arcs
        // Find screen-space side vectors to calculate sweep paths
        // We need the side lengths in screen space to bound the arc radius
        const sideLenA_px = Math.sqrt((ptC.x - ptB.x)**2 + (ptC.y - ptB.y)**2);
        const sideLenB_px = Math.sqrt((ptC.x - ptA.x)**2 + (ptC.y - ptA.y)**2);
        const sideLenC_px = Math.sqrt((ptB.x - ptA.x)**2 + (ptB.y - ptA.y)**2);

        // Prevent overlapping arcs by scaling arc radius based on sides
        const maxRadA = Math.min(22, sideLenB_px / 3, sideLenC_px / 3);
        const maxRadB = Math.min(22, sideLenA_px / 3, sideLenC_px / 3);
        const maxRadC = Math.min(22, sideLenA_px / 3, sideLenB_px / 3);

        updateArcPath(arcA, ptA, ptB, ptC, maxRadA);
        updateArcPath(arcB, ptB, ptC, ptA, maxRadB);
        updateArcPath(arcC, ptC, ptA, ptB, maxRadC);
    }

    // Push vertex labels away from center
    function getLabelPush(pt, centroid, dist) {
        let dx = pt.x - centroid.x;
        let dy = pt.y - centroid.y;
        const len = Math.sqrt(dx*dx + dy*dy) || 1;
        dx = dx / len;
        dy = dy / len;

        let anchor = "middle";
        if (dx < -0.3) anchor = "end";
        else if (dx > 0.3) anchor = "start";

        return {
            x: pt.x + dx * dist,
            y: pt.y + dy * dist + (dy > 0.4 ? 4 : -2),
            anchor
        };
    }

    // Push side labels perpendicular to segment and away from centroid
    function getSideLabelPush(pStart, pEnd, centroid, dist) {
        const midX = (pStart.x + pEnd.x) / 2;
        const midY = (pStart.y + pEnd.y) / 2;

        let dx = midX - centroid.x;
        let dy = midY - centroid.y;
        const len = Math.sqrt(dx*dx + dy*dy) || 1;
        dx = dx / len;
        dy = dy / len;

        return {
            x: midX + dx * dist,
            y: midY + dy * dist + 4, // slight vertical shift for aesthetic centering
            anchor: "middle"
        };
    }

    function positionSvgText(textElement, pos) {
        textElement.setAttribute("x", pos.x);
        textElement.setAttribute("y", pos.y);
        textElement.setAttribute("text-anchor", pos.anchor);
    }

    // Draw an arc path between two segments radiating from a common point
    function updateArcPath(pathElement, pt, pt1, pt2, radius) {
        if (radius < 5) {
            pathElement.setAttribute("d", "");
            return;
        }

        const v1 = { x: pt1.x - pt.x, y: pt1.y - pt.y };
        const v2 = { x: pt2.x - pt.x, y: pt2.y - pt.y };

        const a1 = Math.atan2(v1.y, v1.x);
        const a2 = Math.atan2(v2.y, v2.x);

        let diff = a2 - a1;
        while (diff < -Math.PI) diff += 2 * Math.PI;
        while (diff > Math.PI) diff -= 2 * Math.PI;

        const startAngle = a1;
        const endAngle = a1 + diff;

        const startX = pt.x + radius * Math.cos(startAngle);
        const startY = pt.y + radius * Math.sin(startAngle);
        const endX = pt.x + radius * Math.cos(endAngle);
        const endY = pt.y + radius * Math.sin(endAngle);

        const sweepFlag = diff > 0 ? 1 : 0;
        const pathData = `M ${startX} ${startY} A ${radius} ${radius} 0 0 ${sweepFlag} ${endX} ${endY}`;
        pathElement.setAttribute("d", pathData);
    }

    // -------------------------------------------------------------
    // 6. Share / Copy Results Clipboard Handler
    // -------------------------------------------------------------
    
    function copyResultsToClipboard() {
        // Read text content of stats
        const area = resArea.textContent;
        const perimeter = resPerimeter.textContent;
        const s = resSemiperimeter.textContent;
        const angleA = resAngleA.textContent;
        const angleB = resAngleB.textContent;
        const angleC = resAngleC.textContent;
        const sideA = resSideA.textContent;
        const sideB = resSideB.textContent;
        const sideC = resSideC.textContent;
        const inradius = resInradius.textContent;
        const circumradius = resCircumradius.textContent;

        if (area === "-") {
            alert("No results computed yet to copy!");
            return;
        }

        const summaryText = `--- Trigonometria Triangle Solver Results ---
Calculation Method: ${currentTab.toUpperCase().replace("-", " ")}
---------------------------------------------
Area: ${area} square units
Perimeter: ${perimeter} units
Semiperimeter (s): ${s} units

Side Lengths:
- Side a: ${sideA}
- Side b: ${sideB}
- Side c: ${sideC}

Interior Angles:
- Angle A: ${angleA}
- Angle B: ${angleB}
- Angle C: ${angleC}

Circle Radii:
- Inradius (r): ${inradius}
- Circumradius (R): ${circumradius}
---------------------------------------------
Solved using Trigonometria App.`;

        navigator.clipboard.writeText(summaryText)
            .then(() => {
                // Temporary button state change
                const originalText = btnCopy.querySelector("span").textContent;
                btnCopy.querySelector("span").textContent = "Results Copied!";
                btnCopy.style.borderColor = "var(--success-color)";
                btnCopy.style.color = "#a7f3d0";
                
                setTimeout(() => {
                    btnCopy.querySelector("span").textContent = originalText;
                    btnCopy.style.borderColor = "";
                    btnCopy.style.color = "";
                }, 2000);
            })
            .catch(err => {
                alert("Failed to copy results: " + err);
            });
    }

    // Trigger initial calculation
    calculateAndVisualize();
});
