// EduPlay Game Engine
// Drives Quizzes, Puzzles, Drag & Drop, and Story Adventures

let currentSubject = '';
let currentGameType = '';
let selectedClass = '';
let currentQuestionIndex = 0;
let localQuestions = [];
let localScore = 0;

// Web Audio API Sound Effects
function playSound(frequency, duration) {
    try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.value = frequency;
        oscillator.type = 'sine';
        
        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + duration);
    } catch (e) {
        console.warn('Web Audio not supported or blocked:', e);
    }
}

function playCorrectSound() {
    playSound(523.25, 0.15); // C5
    setTimeout(() => playSound(659.25, 0.15), 80); // E5
    setTimeout(() => playSound(783.99, 0.25), 160); // G5
}

function playIncorrectSound() {
    playSound(180, 0.4); // Bass buzz
}

function playVictorySound() {
    playSound(523.25, 0.15);
    setTimeout(() => playSound(659.25, 0.15), 100);
    setTimeout(() => playSound(783.99, 0.15), 200);
    setTimeout(() => playSound(1046.50, 0.4), 300); // C6
}

// Communication channel to parent window
function sendScoreToParent(score) {
    const mainWin = window.opener || window;
    if (mainWin && mainWin.handleGameScore) {
        mainWin.handleGameScore({
            score: score,
            subject: currentSubject,
            gameType: currentGameType
        });
    } else {
        // Fallback for popups communicating via postMessage
        try {
            window.opener.postMessage({
                type: 'gameScore',
                score: score,
                subject: currentSubject,
                gameType: currentGameType
            }, '*');
        } catch (e) {
            console.error('Failed to communicate score to parent:', e);
        }
    }
}

// Entry Point
window.initializeGame = function(subject, gameType) {
    currentSubject = subject;
    currentGameType = gameType;
    
    const mainWin = window.opener || window;
    selectedClass = mainWin.selectedClass || 6;
    
    console.log(`Initializing game engine: subject=${subject}, type=${gameType}, class=${selectedClass}`);
    
    // Load question banks from parent
    const qBank = mainWin.questionBanks;
    if (qBank && qBank[subject]) {
        // Check if grade-level specific or flat array
        if (qBank[subject][selectedClass]) {
            localQuestions = [...qBank[subject][selectedClass]];
        } else if (Array.isArray(qBank[subject])) {
            localQuestions = [...qBank[subject]];
        }
    }
    
    // Safety fallback questions
    if (!localQuestions || localQuestions.length === 0) {
        localQuestions = [
            {
                question: "What is 1 + 1?",
                options: ["1", "2", "3", "4"],
                correct: 1,
                explanation: "1 + 1 = 2"
            }
        ];
    }
    
    // Run selected game engine
    switch (gameType) {
        case 'quiz':
            startQuizEngine();
            break;
        case 'puzzle':
            startPuzzleEngine();
            break;
        case 'dragdrop':
            startDragDropEngine();
            break;
        case 'story':
            startStoryEngine();
            break;
        default:
            console.error('Unknown game type:', gameType);
    }
};

// ----------------------------------------------------
// 1. QUIZ ENGINE
// ----------------------------------------------------
function startQuizEngine() {
    currentQuestionIndex = 0;
    localScore = 0;
    renderQuizQuestion();
}

function renderQuizQuestion() {
    const qContainer = document.getElementById('quiz-game');
    if (!qContainer) return;
    
    if (currentQuestionIndex >= localQuestions.length) {
        renderGameFinishedScreen(qContainer, localScore);
        return;
    }
    
    const q = localQuestions[currentQuestionIndex];
    
    // Update question text
    const qText = document.getElementById('question');
    if (qText) qText.textContent = q.question;
    
    // Render options
    const optionsGrid = document.getElementById('options');
    if (optionsGrid) {
        optionsGrid.innerHTML = '';
        q.options.forEach((opt, idx) => {
            const btn = document.createElement('button');
            btn.className = 'option-btn';
            btn.textContent = opt;
            btn.onclick = () => submitQuizAnswer(idx);
            optionsGrid.appendChild(btn);
        });
    }
    
    // Hide feedback
    const feedback = document.getElementById('feedback');
    if (feedback) {
        feedback.style.display = 'none';
        feedback.className = 'feedback';
    }
}

function submitQuizAnswer(selectedIdx) {
    const q = localQuestions[currentQuestionIndex];
    const correctIdx = q.correct;
    const isCorrect = selectedIdx === correctIdx;
    
    const buttons = document.querySelectorAll('.options-grid .option-btn');
    buttons.forEach((btn, idx) => {
        btn.disabled = true;
        if (idx === correctIdx) {
            btn.classList.add('correct');
        } else if (idx === selectedIdx && !isCorrect) {
            btn.classList.add('incorrect');
        }
    });
    
    const feedback = document.getElementById('feedback');
    if (feedback) {
        feedback.style.display = 'block';
        if (isCorrect) {
            localScore += 10;
            feedback.className = 'feedback correct';
            feedback.innerHTML = `<i class="fas fa-check-circle"></i> Correct! ${q.explanation}`;
            playCorrectSound();
        } else {
            feedback.className = 'feedback incorrect';
            feedback.innerHTML = `<i class="fas fa-times-circle"></i> Incorrect. The correct answer is: ${q.options[correctIdx]}. <br>${q.explanation}`;
            playIncorrectSound();
        }
    }
    
    const scoreSpan = document.getElementById('score');
    if (scoreSpan) scoreSpan.textContent = localScore;
}

// Global exposure for HTML onclick handlers
window.nextQuestion = function() {
    currentQuestionIndex++;
    renderQuizQuestion();
};

// ----------------------------------------------------
// 2. PUZZLE ENGINE (Word Sliding Puzzle)
// ----------------------------------------------------
let puzzleTiles = [];
let movesCount = 0;
let puzzleSolved = false;

const puzzleWords = {
    math: ["E", "Q", "U", "A", "T", "I", "O", "N"],
    science: ["A", "T", "O", "M", "I", "C", "A", "L"],
    english: ["L", "A", "N", "G", "U", "A", "G", "E"],
    social: ["H", "I", "S", "T", "O", "R", "I", "E"]
};

function startPuzzleEngine() {
    movesCount = 0;
    puzzleSolved = false;
    
    // Set up puzzle container grid styles
    const container = document.getElementById('puzzle-container');
    if (container) {
        container.style.cssText = `
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            grid-gap: 10px;
            max-width: 300px;
            margin: 20px auto;
            background: #e9ecef;
            padding: 15px;
            border-radius: 12px;
            box-shadow: inset 0 2px 4px rgba(0,0,0,0.1);
        `;
    }
    
    resetPuzzleTiles();
    shufflePuzzle();
}

function resetPuzzleTiles() {
    const letters = puzzleWords[currentSubject] || ["P", "L", "A", "Y", "G", "A", "M", "E"];
    puzzleTiles = [...letters, ""]; // 8 letters + empty slot
}

function renderPuzzle() {
    const container = document.getElementById('puzzle-container');
    if (!container) return;
    
    container.innerHTML = '';
    
    puzzleTiles.forEach((tile, index) => {
        const tileEl = document.createElement('div');
        tileEl.textContent = tile;
        tileEl.className = 'puzzle-tile';
        
        if (tile === "") {
            tileEl.style.cssText = `
                background: #dee2e6;
                border: 2px dashed #ced4da;
                border-radius: 8px;
                height: 80px;
            `;
        } else {
            tileEl.style.cssText = `
                background: linear-gradient(135deg, #4e54c8 0%, #764ba2 100%);
                color: white;
                font-family: 'Fredoka One', cursive;
                font-size: 2rem;
                display: flex;
                align-items: center;
                justify-content: center;
                height: 80px;
                border-radius: 8px;
                cursor: pointer;
                user-select: none;
                box-shadow: 0 4px 6px rgba(0,0,0,0.1);
                transition: transform 0.1s ease;
            `;
            tileEl.onclick = () => movePuzzleTile(index);
        }
        
        container.appendChild(tileEl);
    });
    
    const movesSpan = document.getElementById('moves');
    if (movesSpan) movesSpan.textContent = movesCount;
}

function movePuzzleTile(index) {
    if (puzzleSolved) return;
    
    const emptyIndex = puzzleTiles.indexOf("");
    const validMoves = getAdjacentIndices(emptyIndex);
    
    if (validMoves.includes(index)) {
        // Swap
        puzzleTiles[emptyIndex] = puzzleTiles[index];
        puzzleTiles[index] = "";
        movesCount++;
        playSound(400, 0.05);
        renderPuzzle();
        checkPuzzleSolved();
    }
}

function getAdjacentIndices(idx) {
    const adj = [];
    const row = Math.floor(idx / 3);
    const col = idx % 3;
    
    if (row > 0) adj.push(idx - 3); // Up
    if (row < 2) adj.push(idx + 3); // Down
    if (col > 0) adj.push(idx - 1); // Left
    if (col < 2) adj.push(idx + 1); // Right
    return adj;
}

window.shufflePuzzle = function() {
    if (puzzleSolved) return;
    
    // Simulate random moves starting from solved state to keep it solvable
    resetPuzzleTiles();
    let emptyIndex = 8;
    
    for (let i = 0; i < 40; i++) {
        const adj = getAdjacentIndices(emptyIndex);
        const randomMove = adj[Math.floor(Math.random() * adj.length)];
        
        // Swap
        puzzleTiles[emptyIndex] = puzzleTiles[randomMove];
        puzzleTiles[randomMove] = "";
        emptyIndex = randomMove;
    }
    
    movesCount = 0;
    renderPuzzle();
};

window.solvePuzzle = function() {
    if (puzzleSolved) return;
    
    resetPuzzleTiles();
    puzzleSolved = true;
    renderPuzzle();
    showPuzzleCompleteScreen();
};

function checkPuzzleSolved() {
    const letters = puzzleWords[currentSubject] || ["P", "L", "A", "Y", "G", "A", "M", "E"];
    const isSolved = letters.every((let, idx) => puzzleTiles[idx] === let) && puzzleTiles[8] === "";
    
    if (isSolved) {
        puzzleSolved = true;
        showPuzzleCompleteScreen();
    }
}

function showPuzzleCompleteScreen() {
    playVictorySound();
    sendScoreToParent(30);
    
    const pGame = document.getElementById('puzzle-game');
    if (pGame) {
        pGame.innerHTML = `
            <div class="text-center" style="padding: 20px;">
                <h2 style="color: #27AE60; font-family: 'Fredoka One', cursive;"><i class="fas fa-trophy"></i> Puzzle Solved!</h2>
                <p style="font-size: 1.2rem; margin: 15px 0;">Outstanding job! You successfully spelled out the word: <strong>${puzzleWords[currentSubject].join("")}</strong>.</p>
                <div class="message success">Awarded 30 Points! 🎯</div>
                <div style="margin-top: 20px;">
                    <button onclick="closeGame()" class="btn btn-primary">Back to Platform</button>
                </div>
            </div>
        `;
    }
}

// ----------------------------------------------------
// 3. DRAG & DROP ENGINE (Classification Game)
// ----------------------------------------------------
let dragItems = [];
let dragZones = [];
let userAnswers = {}; // itemId -> zoneId
let selectedItemEl = null; // mobile click support

const dragConfigs = {
    math: {
        zones: [
            { id: "even", title: "Even Numbers" },
            { id: "odd", title: "Odd Numbers" }
        ],
        items: [
            { id: "12", text: "12", zone: "even" },
            { id: "7", text: "7", zone: "odd" },
            { id: "23", text: "23", zone: "odd" },
            { id: "44", text: "44", zone: "even" },
            { id: "98", text: "98", zone: "even" },
            { id: "15", text: "15", zone: "odd" }
        ]
    },
    science: {
        zones: [
            { id: "living", title: "Living Things" },
            { id: "nonliving", title: "Non-living Things" }
        ],
        items: [
            { id: "tree", text: "Tree", zone: "living" },
            { id: "stone", text: "Stone", zone: "nonliving" },
            { id: "cat", text: "Cat", zone: "living" },
            { id: "water", text: "Water", zone: "nonliving" },
            { id: "bird", text: "Bird", zone: "living" },
            { id: "pencil", text: "Pencil", zone: "nonliving" }
        ]
    },
    english: {
        zones: [
            { id: "nouns", title: "Nouns (Naming)" },
            { id: "verbs", title: "Verbs (Action)" }
        ],
        items: [
            { id: "dog", text: "Dog", zone: "nouns" },
            { id: "run", text: "Run", zone: "verbs" },
            { id: "book", text: "Book", zone: "nouns" },
            { id: "jump", text: "Jump", zone: "verbs" },
            { id: "london", text: "London", zone: "nouns" },
            { id: "read", text: "Read", zone: "verbs" }
        ]
    },
    social: {
        zones: [
            { id: "continents", title: "Continents" },
            { id: "oceans", title: "Oceans" }
        ],
        items: [
            { id: "asia", text: "Asia", zone: "continents" },
            { id: "pacific", text: "Pacific", zone: "oceans" },
            { id: "africa", text: "Africa", zone: "continents" },
            { id: "atlantic", text: "Atlantic", zone: "oceans" },
            { id: "europe", text: "Europe", zone: "continents" },
            { id: "indian", text: "Indian", zone: "oceans" }
        ]
    }
};

function startDragDropEngine() {
    userAnswers = {};
    selectedItemEl = null;
    
    const config = dragConfigs[currentSubject];
    if (!config) return;
    
    dragItems = [...config.items];
    dragZones = [...config.zones];
    
    // Style layout container
    const container = document.querySelector('.dragdrop-container');
    if (container) {
        container.style.cssText = `
            display: flex;
            flex-direction: column;
            gap: 20px;
            margin: 20px 0;
        `;
    }
    
    renderDragDrop();
}

function renderDragDrop() {
    const dragArea = document.getElementById('drag-area');
    const dropArea = document.getElementById('drop-area');
    if (!dragArea || !dropArea) return;
    
    dragArea.innerHTML = '';
    dragArea.style.cssText = `
        background: #f1f3f5;
        border-radius: 8px;
        padding: 15px;
        min-height: 80px;
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: 10px;
    `;
    
    // Render unassigned items
    dragItems.forEach(item => {
        if (!userAnswers[item.id]) {
            const itemEl = createDragItemElement(item);
            dragArea.appendChild(itemEl);
        }
    });
    
    // Render Drop Zones
    dropArea.innerHTML = '';
    dropArea.style.cssText = `
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
        gap: 20px;
    `;
    
    dragZones.forEach(zone => {
        const zoneEl = document.createElement('div');
        zoneEl.className = 'drop-zone';
        zoneEl.style.cssText = `
            background: #fff;
            border: 2px dashed #adb5bd;
            border-radius: 12px;
            padding: 15px;
            min-height: 150px;
            display: flex;
            flex-direction: column;
            gap: 10px;
            transition: all 0.3s ease;
        `;
        
        const zoneHeader = document.createElement('h4');
        zoneHeader.textContent = zone.title;
        zoneHeader.style.cssText = `
            margin: 0;
            text-align: center;
            font-family: 'Fredoka One', cursive;
            color: #495057;
            border-bottom: 2px solid #e9ecef;
            padding-bottom: 8px;
        `;
        zoneEl.appendChild(zoneHeader);
        
        const zoneContent = document.createElement('div');
        zoneContent.style.cssText = `
            flex: 1;
            display: flex;
            flex-wrap: wrap;
            align-content: flex-start;
            gap: 8px;
            min-height: 100px;
        `;
        
        // HTML5 Drag Event Handlers
        zoneEl.ondragover = (e) => e.preventDefault();
        zoneEl.ondrop = (e) => {
            e.preventDefault();
            const itemId = e.dataTransfer.getData("text/plain");
            assignItemToZone(itemId, zone.id);
        };
        
        // Mobile / Tap support
        zoneEl.onclick = () => {
            if (selectedItemEl) {
                const itemId = selectedItemEl.getAttribute('data-item-id');
                assignItemToZone(itemId, zone.id);
                selectedItemEl.classList.remove('selected');
                selectedItemEl = null;
            }
        };
        
        // Populate items assigned to this zone
        Object.keys(userAnswers).forEach(itemId => {
            if (userAnswers[itemId] === zone.id) {
                const item = dragItems.find(i => i.id === itemId);
                if (item) {
                    const assignedEl = createDragItemElement(item);
                    zoneContent.appendChild(assignedEl);
                }
            }
        });
        
        zoneEl.appendChild(zoneContent);
        dropArea.appendChild(zoneEl);
    });
}

function createDragItemElement(item) {
    const itemEl = document.createElement('div');
    itemEl.className = 'drag-chip';
    itemEl.textContent = item.text;
    itemEl.setAttribute('data-item-id', item.id);
    itemEl.setAttribute('draggable', 'true');
    
    itemEl.style.cssText = `
        padding: 8px 16px;
        background: #3498DB;
        color: white;
        border-radius: 20px;
        cursor: grab;
        font-weight: bold;
        box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        user-select: none;
        transition: all 0.2s ease;
    `;
    
    // HTML5 events
    itemEl.ondragstart = (e) => {
        e.dataTransfer.setData("text/plain", item.id);
        itemEl.style.opacity = '0.5';
    };
    itemEl.ondragend = () => {
        itemEl.style.opacity = '1';
    };
    
    // Mobile tap event
    itemEl.onclick = (e) => {
        e.stopPropagation(); // prevent triggering parent clicks
        
        if (selectedItemEl) {
            selectedItemEl.style.background = '#3498DB';
            selectedItemEl.classList.remove('selected');
        }
        
        if (selectedItemEl === itemEl) {
            selectedItemEl = null;
        } else {
            selectedItemEl = itemEl;
            itemEl.style.background = '#e67e22'; // orange highlight
            itemEl.classList.add('selected');
            playSound(300, 0.05);
        }
    };
    
    return itemEl;
}

function assignItemToZone(itemId, zoneId) {
    userAnswers[itemId] = zoneId;
    playSound(450, 0.08);
    renderDragDrop();
}

window.resetDragDrop = function() {
    userAnswers = {};
    selectedItemEl = null;
    renderDragDrop();
};

window.checkAnswers = function() {
    const itemsCount = dragItems.length;
    const answeredCount = Object.keys(userAnswers).length;
    
    if (answeredCount < itemsCount) {
        alert("Please classify all items before checking!");
        return;
    }
    
    let correctCount = 0;
    dragItems.forEach(item => {
        if (userAnswers[item.id] === item.zone) {
            correctCount++;
        }
    });
    
    const attemptsSpan = document.getElementById('attempts');
    if (attemptsSpan) {
        let attempts = parseInt(attemptsSpan.textContent) || 0;
        attemptsSpan.textContent = attempts + 1;
    }
    
    const correctSpan = document.getElementById('correct');
    if (correctSpan) correctSpan.textContent = correctCount;
    
    if (correctCount === itemsCount) {
        playVictorySound();
        sendScoreToParent(30);
        
        const dgGame = document.getElementById('dragdrop-game');
        if (dgGame) {
            dgGame.innerHTML = `
                <div class="text-center" style="padding: 20px;">
                    <h2 style="color: #27AE60; font-family: 'Fredoka One', cursive;"><i class="fas fa-trophy"></i> Perfect Classification!</h2>
                    <p style="font-size: 1.2rem; margin: 15px 0;">Excellent! You sorted all items correctly into their categories.</p>
                    <div class="message success">Awarded 30 Points! 🎯</div>
                    <div style="margin-top: 20px;">
                        <button onclick="closeGame()" class="btn btn-primary">Back to Platform</button>
                    </div>
                </div>
            `;
        }
    } else {
        playIncorrectSound();
        alert(`You got ${correctCount} out of ${itemsCount} correct. Try again to correct your mistakes!`);
    }
};

// ----------------------------------------------------
// 4. STORY ADVENTURE ENGINE
// ----------------------------------------------------
let storyChapter = 1;
let storyScore = 0;

const storyQuests = {
    math: [
        {
            text: "You are a brave explorer seeking the legendary golden calculator in the Jungle of Numbers. Suddenly, you encounter a giant ancient stone door blocker. To open it, you must enter the next number in the pattern sequence printed on the stone: <br><strong>2, 4, 8, 16, [ ? ]</strong>",
            options: ["20", "24", "32", "64"],
            correct: 2,
            explanation: "The pattern multiplies by 2 each step. 16 × 2 = 32!"
        },
        {
            text: "The giant door swings open! Inside, you meet the Riddle Guardian of the Temple. He looks at you and booms: 'Hear my riddle! If 3 bags of gold weigh 15 kilograms, how much do 6 bags of gold weigh?'",
            options: ["20 kg", "30 kg", "45 kg", "60 kg"],
            correct: 1,
            explanation: "Each bag weighs 5kg (15 ÷ 3). So 6 bags weigh 30kg (6 × 5)!"
        },
        {
            text: "Superb! The guardian steps aside. You reach the golden altar. The calculator is inside a puzzle cage. The lock requires solving the order of operations code: <br><strong>20 - 4 × 3</strong>",
            options: ["48", "8", "16", "0"],
            correct: 1,
            explanation: "Perform multiplication first: 4 × 3 = 12. Then subtract: 20 - 12 = 8!"
        }
    ],
    science: [
        {
            text: "You are an astronaut stepping onto a newly discovered alien planet, 'Xenon'. Before taking off your space helmet, you check your scanner to see if the atmosphere has the essential gas needed for humans to breathe. Which gas is it?",
            options: ["Nitrogen", "Carbon Dioxide", "Oxygen", "Helium"],
            correct: 2,
            explanation: "Humans require oxygen gas to breathe and support respiration."
        },
        {
            text: "Safe! You breathe the air. Next, you encounter a frozen lake of blue fluid. You dip a temperature probe in to see if it behaves like water ice. At what temperature does liquid water freeze solid?",
            options: ["0°C", "100°C", "32°C", "-10°C"],
            correct: 0,
            explanation: "Water freezes at 0 degrees Celsius (32 degrees Fahrenheit)."
        },
        {
            text: "Correct! The lake is indeed water ice. In the distance, you find a cave with glowing crystals. You scrape a sample and find it is the hardest natural mineral known. What is this mineral?",
            options: ["Quartz", "Gold", "Diamond", "Coal"],
            correct: 2,
            explanation: "Diamond is the hardest naturally occurring substance on Earth."
        }
    ],
    english: [
        {
            text: "You are a famous detective hired to solve the mystery of the Lost Library. You enter the dusty study and spot a hidden note. It reads: 'The code is hidden <u>under</u> the desk'. What part of speech is the underlined word?",
            options: ["Noun", "Verb", "Preposition", "Adjective"],
            correct: 2,
            explanation: "'under' is a preposition showing the spatial relationship of the key."
        },
        {
            text: "You find the secret key! But to open the cabinet, you must correct a sentence in the detective log: <br>'Neither of the suspects [ ? ] confessing.'",
            options: ["is", "are", "was", "were"],
            correct: 0,
            explanation: "'Neither' is a singular pronoun, which takes the singular verb 'is'."
        },
        {
            text: "The cabinet clicks open, revealing a safe. The combination lock requires selecting the correct synonym for 'courageous'.",
            options: ["Timid", "Fearless", "Smart", "Fast"],
            correct: 1,
            explanation: "'Fearless' is a synonym for 'courageous', meaning brave."
        }
    ],
    social: [
        {
            text: "You step into a magical time machine. Whoosh! You land in ancient Egypt, surrounded by pyramids. You notice the civilization flourishes because of a great river that overflows to irrigate crops. Which river is it?",
            options: ["Amazon", "Nile", "Ganges", "Mississippi"],
            correct: 1,
            explanation: "The Nile River Valley allowed the ancient Egyptian civilization to develop."
        },
        {
            text: "Fascinating! You jump forward to the Edo Period in East Asia. The locals tell you their beautiful country is known globally as the 'Land of the Rising Sun'. Which nation are you visiting?",
            options: ["China", "Japan", "Korea", "Thailand"],
            correct: 1,
            explanation: "Japan is known as the Land of the Rising Sun due to its eastern location relative to Asia."
        },
        {
            text: "Excellent. For your final trip, you travel to Europe in 1919. People are celebrating the end of a massive global war. You check a map to locate the capital of France, where the peace treaties are being signed. What is the city?",
            options: ["London", "Berlin", "Rome", "Paris"],
            correct: 3,
            explanation: "Paris is the capital city of France, where the Treaty of Versailles was negotiated."
        }
    ]
};

function startStoryEngine() {
    storyChapter = 1;
    storyScore = 0;
    renderStoryChapter();
}

function renderStoryChapter() {
    const sGame = document.getElementById('story-game');
    if (!sGame) return;
    
    const quests = storyQuests[currentSubject];
    if (!quests) return;
    
    const currentQuestIndex = storyChapter - 1;
    
    if (currentQuestIndex >= quests.length) {
        renderStoryVictoryScreen();
        return;
    }
    
    const quest = quests[currentQuestIndex];
    
    // Update header
    const chapterSpan = document.getElementById('chapter');
    if (chapterSpan) chapterSpan.textContent = storyChapter;
    
    // Update story text
    const textDiv = document.getElementById('story-text');
    if (textDiv) {
        textDiv.innerHTML = quest.text;
    }
    
    // Render options as choices
    const choicesDiv = document.getElementById('story-choices');
    if (choicesDiv) {
        choicesDiv.innerHTML = '';
        quest.options.forEach((opt, idx) => {
            const btn = document.createElement('button');
            btn.className = 'btn btn-primary';
            btn.style.cssText = `
                display: block;
                width: 100%;
                text-align: left;
                margin: 10px 0;
                padding: 12px;
                font-size: 1rem;
            `;
            btn.textContent = `${idx + 1}. ${opt}`;
            btn.onclick = () => submitStoryAnswer(idx);
            choicesDiv.appendChild(btn);
        });
    }
}

function submitStoryAnswer(selectedIdx) {
    const quests = storyQuests[currentSubject];
    const quest = quests[storyChapter - 1];
    const correctIdx = quest.correct;
    const isCorrect = selectedIdx === correctIdx;
    
    const buttons = document.querySelectorAll('#story-choices .btn');
    buttons.forEach((btn, idx) => {
        btn.disabled = true;
        if (idx === correctIdx) {
            btn.style.background = '#27AE60';
        } else if (idx === selectedIdx && !isCorrect) {
            btn.style.background = '#E74C3C';
        }
    });
    
    const textDiv = document.getElementById('story-text');
    if (isCorrect) {
        storyScore += 10;
        playCorrectSound();
        textDiv.innerHTML += `
            <div class="feedback correct" style="margin-top: 15px;">
                <i class="fas fa-check-circle"></i> Correct! ${quest.explanation}
            </div>
        `;
    } else {
        playIncorrectSound();
        textDiv.innerHTML += `
            <div class="feedback incorrect" style="margin-top: 15px;">
                <i class="fas fa-times-circle"></i> Incorrect. The correct path was: ${quest.options[correctIdx]}. <br>${quest.explanation}
            </div>
        `;
    }
    
    const scoreSpan = document.getElementById('story-score');
    if (scoreSpan) scoreSpan.textContent = storyScore;
}

window.nextChapter = function() {
    storyChapter++;
    renderStoryChapter();
};

window.previousChapter = function() {
    if (storyChapter > 1) {
        storyChapter--;
        renderStoryChapter();
    }
};

function renderStoryVictoryScreen() {
    playVictorySound();
    sendScoreToParent(storyScore);
    
    const sGame = document.getElementById('story-game');
    if (sGame) {
        sGame.innerHTML = `
            <div class="text-center" style="padding: 20px;">
                <h2 style="color: #27AE60; font-family: 'Fredoka One', cursive;"><i class="fas fa-crown"></i> Adventure Completed!</h2>
                <p style="font-size: 1.2rem; margin: 15px 0;">Awesome questing! You successfully navigated all story trials and completed the adventure.</p>
                <div class="message success">Total Score Sent to Platform: ${storyScore} Points! 🎯</div>
                <div style="margin-top: 20px;">
                    <button onclick="closeGame()" class="btn btn-primary">Back to Platform</button>
                </div>
            </div>
        `;
    }
}

// ----------------------------------------------------
// SHARED UTILITIES
// ----------------------------------------------------
function renderGameFinishedScreen(container, finalScore) {
    playVictorySound();
    sendScoreToParent(finalScore);
    
    container.innerHTML = `
        <div class="text-center" style="padding: 20px;">
            <h2 style="color: #27AE60; font-family: 'Fredoka One', cursive;"><i class="fas fa-trophy"></i> Quiz Complete!</h2>
            <p style="font-size: 1.2rem; margin: 15px 0;">Great job! You have answered all the questions in this challenge.</p>
            <div class="message success">Total Score Sent to Platform: ${finalScore} Points! 🎯</div>
            <div style="margin-top: 20px;">
                <button onclick="closeGame()" class="btn btn-primary">Back to Platform</button>
            </div>
        </div>
    `;
}

// Auto-run if running inside a popup that loaded this script directly
document.addEventListener('DOMContentLoaded', () => {
    if (window.currentSubject && window.currentGameType) {
        window.initializeGame(window.currentSubject, window.currentGameType);
    }
});

window.closeGame = function() {
    if (window.opener) {
        window.close();
    } else {
        const modal = document.querySelector('div[style*="z-index: 10000"]');
        if (modal) {
            modal.remove();
        }
    }
};
