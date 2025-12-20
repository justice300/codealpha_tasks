// Global variables to manage the state
let mainDisplay = document.getElementById("main-display");
let historyDisplay = document.getElementById("history-display");
let currentExpression = "";
let isResultShown = false; 
let angleMode = 'RAD';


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
-

function press(value) {
    if (isResultShown && (!isNaN(value) || value.startsWith('Math.') || ['/', '*', '-', '+', '**'].includes(value))) {
        if (['/', '*', '-', '+', '**'].includes(value)) {
            
            isResultShown = false;
        } else {
            
            clearAll();
        }
    }
    isResultShown = false;

    if (value === 'Math.PI') {
        mainDisplay.value += 'π';
    } else if (value === 'Math.E') {
        mainDisplay.value += 'e';
    } else if (value === '**') {
        mainDisplay.value += '^'; 
    } else {
        mainDisplay.value += value;
    }
    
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


function deleteLast() {
    if (isResultShown) return; 
    const constants = ['Math.PI', 'Math.E'];
    const functions = ['sin(', 'cos(', 'tan(', 'log(', 'ln(', 'sqrt(']; // Note the parenthesis

    let removed = false;

    for (const constant of constants) {
        if (currentExpression.endsWith(constant)) {
            currentExpression = currentExpression.slice(0, -constant.length);
            mainDisplay.value = mainDisplay.value.slice(0, -1);
            removed = true;
            break;
        }
    }
    
    if (!removed) {
        for (const func of functions) {
            if (currentExpression.endsWith(func)) {
                currentExpression = currentExpression.slice(0, -func.length);
                mainDisplay.value = mainDisplay.value.slice(0, -func.length + 1); 
                break;
            }
        }
    }

    if (!removed) {
        currentExpression = currentExpression.slice(0, -1);
        mainDisplay.value = mainDisplay.value.slice(0, -1);
    }
}

// ---SCIENTIFIC FUNCTION HANDLER ---
function handleFunction(func) {
    if (isResultShown) clearAll(); 
    isResultShown = false;
    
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
        currentExpression += 'Math.log('; 
        mainDisplay.value += 'ln(';
    } else {
        currentExpression += 'trigFunc("' + func + '",'; 
        mainDisplay.value += func + '(';
    }
}
// ---------------------------------------

function toRadians(degrees) {
    return degrees * (Math.PI / 180);
}

function trigFunc(func, value) {
    let angle = value;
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


function calculate() {
    if (currentExpression === "") return; // Don't calculate if empty

    try {
        let expressionToEvaluate = currentExpression;
        const openParentheses = (expressionToEvaluate.match(/\(/g) || []).length;
        const closedParentheses = (expressionToEvaluate.match(/\)/g) || []).length;
        const missingParentheses = openParentheses - closedParentheses;

        if (missingParentheses > 0) {
            expressionToEvaluate += ')'.repeat(missingParentheses);
        }

        const result = eval(expressionToEvaluate);

        let historyText = mainDisplay.value.replace(/\*\*/g, '^'); 
        historyDisplay.textContent = historyText + " =";
        
        const finalResult = parseFloat(result.toFixed(10)).toString();
        mainDisplay.value = finalResult;
        
        currentExpression = finalResult; 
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
        press('**');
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