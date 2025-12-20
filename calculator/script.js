// Global variables to manage the state
let mainDisplay = document.getElementById("main-display");
let historyDisplay = document.getElementById("history-display");
let currentExpression = "";
let isResultShown = false; // Flag to clear the display after an '=' press
let angleMode = 'RAD'; // Default angle mode is Radians

// --- NEW ANGLE MODE TOGGLE FUNCTION ---
function toggleAngleMode() {
    const toggleButton = document.getElementById('angle-mode-toggle');
    
    // Switch the mode
    if (angleMode === 'RAD') {
        angleMode = 'DEG';
        toggleButton.textContent = 'DEG';
    } else {
        angleMode = 'RAD';
        toggleButton.textContent = 'RAD';
    }
}
// ------------------------------------

// --- DARK MODE TOGGLE FUNCTION ---
function toggleDarkMode() {
    const body = document.body;
    const toggleButton = document.getElementById('mode-toggle');
    
    // Toggles the 'dark-mode' class on the body
    body.classList.toggle('dark-mode'); 

    // Update button text based on the current mode
    if (body.classList.contains('dark-mode')) {
        toggleButton.textContent = '🌙 Dark Mode';
    } else {
        toggleButton.textContent = '☀️ Light Mode';
    }
}
// ------------------------------------

function press(value) {
    // 1. If a result was just calculated, hitting a number or a new operator/function clears the screen.
    if (isResultShown && (!isNaN(value) || value.startsWith('Math.') || ['/', '*', '-', '+', '**'].includes(value))) {
        // If it's an operator, we want to continue the calculation using the previous result.
        if (['/', '*', '-', '+', '**'].includes(value)) {
            // Do NOT clear history, only reset flag and continue expression
            isResultShown = false;
        } else {
            // New number or function: clear everything
            clearAll();
        }
    }
    isResultShown = false;

    // 2. Append the new value to the display and expression.
    // For Math.PI/E, display the symbol but use the JS constant in the expression.
    if (value === 'Math.PI') {
        mainDisplay.value += 'π';
    } else if (value === 'Math.E') {
        mainDisplay.value += 'e';
    } else if (value === '**') {
        // Display exponent symbol
        mainDisplay.value += '^'; 
    } else {
        mainDisplay.value += value;
    }
    
    // Always append the JS-compatible value to the expression
    currentExpression += value; 
}

function clearAll() {
    // Helper function to clear everything
    mainDisplay.value = "";
    historyDisplay.textContent = "";
    currentExpression = "";
    isResultShown = false;
}

function clearDisplay() {
    // 'C' button clears the current input/expression
    clearAll();
}

// ---  DELETE FUNCTION ---
function deleteLast() {
    if (isResultShown) return; // Don't delete result
    
    // 1. Check for multi-character constants/functions in the end of the expression
    const constants = ['Math.PI', 'Math.E'];
    const functions = ['sin(', 'cos(', 'tan(', 'log(', 'ln(', 'sqrt(']; // Note the parenthesis

    let removed = false;

    // Check if the last part is a constant (like 'Math.PI')
    for (const constant of constants) {
        if (currentExpression.endsWith(constant)) {
            currentExpression = currentExpression.slice(0, -constant.length);
            mainDisplay.value = mainDisplay.value.slice(0, -1); // Remove symbol (π or e)
            removed = true;
            break;
        }
    }
    
    // Check if the last part is a function (like 'sin(')
    if (!removed) {
        for (const func of functions) {
            if (currentExpression.endsWith(func)) {
                currentExpression = currentExpression.slice(0, -func.length);
                mainDisplay.value = mainDisplay.value.slice(0, -func.length + 1); // Remove the function name only (not the value inside)
                removed = true;
                break;
            }
        }
    }

    // 2. If no multi-char special element found, remove the last single character
    if (!removed) {
        currentExpression = currentExpression.slice(0, -1);
        mainDisplay.value = mainDisplay.value.slice(0, -1);
    }
}
// ---------------------------

// --- NEW SCIENTIFIC FUNCTION HANDLER ---
function handleFunction(func) {
    if (isResultShown) clearAll(); // New function starts a new expression
    isResultShown = false;
    
    // The main expression stores the JS call, the display shows the name only
    if (func === 'pow2') {
        currentExpression += '**2';
        mainDisplay.value += '²';
    } else if (func === 'sqrt') {
        currentExpression += 'Math.sqrt(';
        mainDisplay.value += '√(';
    } else if (func === 'log') {
        currentExpression += 'Math.log10(';
        mainDisplay.value += 'log(';
    } else if (func === 'ln') {
        currentExpression += 'Math.log('; // Natural log (base e)
        mainDisplay.value += 'ln(';
    } else {
        // Trigonometric functions (sin, cos, tan)
        currentExpression += 'trigFunc("' + func + '",'; // Custom placeholder function
        mainDisplay.value += func + '(';
    }
}
// ---------------------------------------

function toRadians(degrees) {
    return degrees * (Math.PI / 180);
}

// --- NEW CUSTOM TRIGONOMETRIC HANDLER FOR RAD/DEG ---
function trigFunc(func, value) {
    let angle = value;
    // Convert to radians if the mode is DEG
    if (angleMode === 'DEG') {
        angle = toRadians(value);
    }
    
    switch (func) {
        case 'sin':
            return Math.sin(angle);
        case 'cos':
            return Math.cos(angle);
        case 'tan':
            return Math.tan(angle);
        default:
            return 0;
    }
}
// ----------------------------------------------------


function calculate() {
    if (currentExpression === "") return; // Don't calculate if empty

    try {
        // Ensure all open parentheses from functions are closed before eval
        let expressionToEvaluate = currentExpression;
        const openParentheses = (expressionToEvaluate.match(/\(/g) || []).length;
        const closedParentheses = (expressionToEvaluate.match(/\)/g) || []).length;
        const missingParentheses = openParentheses - closedParentheses;

        if (missingParentheses > 0) {
            expressionToEvaluate += ')'.repeat(missingParentheses);
        }

        // 1. Calculate the result safely using the custom handler
        const result = eval(expressionToEvaluate);
        
        // 2. Move the full calculation to the history display
        // Replace JS operators/calls with display symbols/names for readability
        let historyText = mainDisplay.value.replace(/\*\*/g, '^'); // Use the user's input display value
        historyDisplay.textContent = historyText + " =";
        
        // 3. Display the result in the main display (fixed to 10 decimal places for large numbers)
        const finalResult = parseFloat(result.toFixed(10)).toString();
        mainDisplay.value = finalResult;
        
        // 4. Set the stage for the next calculation
        currentExpression = finalResult; // Set the result as the start of the next expression
        isResultShown = true;

    } catch (e) {
        historyDisplay.textContent = "";
        mainDisplay.value = "Error";
        currentExpression = "";
        isResultShown = true;
    }
}

// =========================================================
// --- KEYBOARD SUPPORT LOGIC ---
// =========================================================

document.addEventListener('keydown', handleKeyPress);

function handleKeyPress(e) {
    // Prevent the default browser actions for certain keys (like Enter or Backspace)
    e.preventDefault(); 
    
    const key = e.key;

    // 1. Numbers (0-9) and Decimal (.)
    if (key >= '0' && key <= '9' || key === '.') {
        press(key);
    } 
    // 2. Operators (+, -, *, /, ^)
    else if (key === '+' || key === '-') {
        press(key);
    } 
    else if (key === '*') {
        press('*'); 
    } 
    else if (key === '/') {
        press('/'); 
    }
    else if (key === '^') {
        press('**'); // Map caret to JS exponent operator
    }
    // 3. Equals (Enter key or =)
    else if (key === 'Enter' || key === '=') {
        calculate();
    }
    // 4. Clear/Erase (Backspace)
    else if (key === 'Backspace') {
        deleteLast();
    }
    // 5. Clear All (Escape key)
    else if (key === 'Escape') {
        clearDisplay();
    }
    // 6. Parentheses
    else if (key === '(' || key === ')') {
        press(key);
    }
}
