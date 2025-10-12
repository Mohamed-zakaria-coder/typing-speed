// --- Elements ---
const gameContainer = document.querySelector(".game-container");
const startScreen = document.querySelector(".start-screen");
const levelMsg = document.querySelector(".level-msg");
const wordDisplay = document.querySelector(".word");
const inputField = document.querySelector("input[type='text']");
const allWordsContainer = document.querySelector(".all-words");
const scoreCurrent = document.querySelector(".score-current");
const scoreTotal = document.querySelector(".score-total");
const timerValue = document.querySelector(".timer-value");
const resultMessage = document.querySelector(".game-result");
const tryAgainBtn = document.querySelector(".try-again-btn");
const levelButtons = document.querySelectorAll(".choose-level button");

// --- Game Variables ---
let seconds = 0;
let score = 0;
let arrOfWords = [
    "Hello", "Welcome", "Bootstrap", "Tailwind", "Python", "Html", "CSS", 
    "React", "Redux", "Node", "JavaScript", "Function", "Variable", "Async", 
    "Promise", "Debug", "Server", "Client", "Markup", "Styles", "Logic",
    "Algorithm", "Testing", "Deployment", "Refactor", "Modernize", "Enhance"
];
let wordsCopy = [...arrOfWords]; // A copy to modify during the game
let currentWordIndex = 0;
let countDownInterval;

// --- Initialization ---
function init() {
    scoreTotal.textContent = wordsCopy.length;
    inputField.setAttribute("disabled", true);
    inputField.value = "";
    inputField.onpaste = () => false; // Prevent pasting
    tryAgainBtn.addEventListener("click", () => location.reload());
    
    // Attach listeners to level buttons
    levelButtons.forEach(button => {
        button.addEventListener("click", handleLevelSelect);
    });
}

// --- Level Selection Handler ---
function handleLevelSelect(e) {
    const selectedButton = e.currentTarget;
    seconds = parseInt(selectedButton.dataset.seconds);
    const levelName = selectedButton.value.charAt(0).toUpperCase() + selectedButton.value.slice(1);
    
    // Set initial timer and message
    timerValue.textContent = seconds;
    levelMsg.textContent = `Level: ${levelName} | Time per word: ${seconds}s`;

    // Hide start screen and enable input
    startScreen.classList.add("hidden");
    inputField.removeAttribute("disabled");
    inputField.focus();

    // Start the game flow
    setupGameWords();
    displayNextWord();
    inputField.addEventListener("input", checkWord);
}

// --- Setup Words on Screen ---
function setupGameWords() {
    allWordsContainer.innerHTML = '';
    wordsCopy.forEach(word => {
        const span = document.createElement("span");
        span.textContent = word;
        allWordsContainer.appendChild(span);
    });
}

// --- Display Next Word ---
function displayNextWord() {
    if (wordsCopy.length > 0) {
        // Choose a random word from the remaining words
        currentWordIndex = Math.floor(Math.random() * wordsCopy.length);
        wordDisplay.textContent = wordsCopy[currentWordIndex];
        
        // Restart the timer
        clearInterval(countDownInterval);
        timerValue.textContent = seconds;
        countDownInterval = setInterval(countDown, 1000);
    } else {
        // Game is completed
        gameSuccess();
    }
}

// --- Countdown Function ---
function countDown() {
    timerValue.textContent--;
    
    if (timerValue.textContent === "0") {
        clearInterval(countDownInterval);
        
        // If timer runs out, it's a Game Over
        gameOver("Time's Up!");
    }
}

// --- Check Word on Input ---
function checkWord() {
    const typedValue = inputField.value.trim();
    const currentWord = wordDisplay.textContent.trim();

    if (typedValue === currentWord) {
        clearInterval(countDownInterval);
        score++;
        scoreCurrent.textContent = score;
        
        // Visually mark word as done in the 'all-words' section
        const wordSpans = allWordsContainer.querySelectorAll("span");
        wordSpans.forEach(span => {
            if (span.textContent === currentWord) {
                span.style.textDecoration = 'line-through';
                span.style.opacity = '0.5';
            }
        });

        // Remove the word from the active list
        wordsCopy.splice(currentWordIndex, 1);
        
        // Clear input and get next word
        inputField.value = "";
        displayNextWord();
    }
}

// --- Game Over State ---
function gameOver(reason) {
    inputField.setAttribute("disabled", true);
    wordDisplay.textContent = "";
    resultMessage.classList.add("game-over-msg");
    resultMessage.textContent = `Game Over! ${reason}. You scored ${score} out of ${arrOfWords.length}.`;
    tryAgainBtn.classList.remove("hidden");
}

// --- Game Success State ---
function gameSuccess() {
    inputField.setAttribute("disabled", true);
    wordDisplay.textContent = "";
    resultMessage.classList.add("success-msg");
    resultMessage.textContent = `Success! You finished all words in time! Your score is ${score} out of ${arrOfWords.length}.`;
    tryAgainBtn.classList.remove("hidden");
}


// --- Start the Application ---
document.addEventListener("DOMContentLoaded", init);