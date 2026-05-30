// Global Variables
let currentGame = null;
let currentGameType = 'quiz';
let selectedClass = null;
let currentTab = 'games';

let gameData = {
    math: { 
        quiz: { score: 0, level: 1, questions: [] },
        puzzle: { score: 0, level: 1, questions: [] },
        dragdrop: { score: 0, level: 1, questions: [] },
        story: { score: 0, level: 1, questions: [] }
    },
    science: { 
        quiz: { score: 0, level: 1, questions: [] },
        puzzle: { score: 0, level: 1, questions: [] },
        dragdrop: { score: 0, level: 1, questions: [] },
        story: { score: 0, level: 1, questions: [] }
    },
    english: { 
        quiz: { score: 0, level: 1, questions: [] },
        puzzle: { score: 0, level: 1, questions: [] },
        dragdrop: { score: 0, level: 1, questions: [] },
        story: { score: 0, level: 1, questions: [] }
    },
    social: { 
        quiz: { score: 0, level: 1, questions: [] },
        puzzle: { score: 0, level: 1, questions: [] },
        dragdrop: { score: 0, level: 1, questions: [] },
        story: { score: 0, level: 1, questions: [] }
    }
};

let totalScore = 0;
let badgesEarned = 0;
let studyTime = 0;
let startTime = null;

// Class-based Question Banks
const questionBanks = {
    math: {
        6: [
            {
                question: "What is 5 + 3?",
                options: ["6", "7", "8", "9"],
                correct: 2,
                explanation: "5 + 3 = 8"
            },
            {
                question: "What is 12 - 4?",
                options: ["6", "7", "8", "9"],
                correct: 2,
                explanation: "12 - 4 = 8"
            },
            {
                question: "What is 3 × 4?",
                options: ["10", "11", "12", "13"],
                correct: 2,
                explanation: "3 × 4 = 12"
            }
        ],
        7: [
            {
                question: "What is 15 ÷ 3?",
                options: ["3", "4", "5", "6"],
                correct: 2,
                explanation: "15 ÷ 3 = 5"
            },
            {
                question: "What is 7 + 9?",
                options: ["15", "16", "17", "18"],
                correct: 1,
                explanation: "7 + 9 = 16"
            },
            {
                question: "What is 20 - 8?",
                options: ["10", "11", "12", "13"],
                correct: 2,
                explanation: "20 - 8 = 12"
            }
        ],
        8: [
            {
                question: "What is 6 × 2?",
                options: ["10", "11", "12", "13"],
                correct: 2,
                explanation: "6 × 2 = 12"
            },
            {
                question: "What is 18 ÷ 2?",
                options: ["7", "8", "9", "10"],
                correct: 2,
                explanation: "18 ÷ 2 = 9"
            },
            {
                question: "What is 25% of 80?",
                options: ["15", "20", "25", "30"],
                correct: 1,
                explanation: "25% of 80 = 0.25 × 80 = 20"
            }
        ],
        9: [
            {
                question: "What is the value of x in 2x + 5 = 13?",
                options: ["3", "4", "5", "6"],
                correct: 1,
                explanation: "2x + 5 = 13, so 2x = 8, therefore x = 4"
            },
            {
                question: "What is √64?",
                options: ["6", "7", "8", "9"],
                correct: 2,
                explanation: "√64 = 8 because 8 × 8 = 64"
            },
            {
                question: "What is the area of a circle with radius 7? (π ≈ 3.14)",
                options: ["147", "154", "161", "168"],
                correct: 1,
                explanation: "Area = πr² = 3.14 × 7² = 3.14 × 49 = 153.86 ≈ 154"
            }
        ],
        10: [
            {
                question: "What is the derivative of x²?",
                options: ["x", "2x", "x²", "2x²"],
                correct: 1,
                explanation: "The derivative of x² is 2x"
            },
            {
                question: "What is log₁₀(100)?",
                options: ["1", "2", "10", "100"],
                correct: 1,
                explanation: "log₁₀(100) = 2 because 10² = 100"
            },
            {
                question: "What is sin(90°)?",
                options: ["0", "0.5", "1", "√2/2"],
                correct: 2,
                explanation: "sin(90°) = 1"
            }
        ],
        "11-12": [
            {
                question: "What is the integral of 2x?",
                options: ["x²", "x² + C", "2x²", "2x² + C"],
                correct: 1,
                explanation: "∫2x dx = x² + C"
            },
            {
                question: "What is the limit of (x²-1)/(x-1) as x approaches 1?",
                options: ["0", "1", "2", "undefined"],
                correct: 2,
                explanation: "Using L'Hôpital's rule or factoring: lim(x→1) (x²-1)/(x-1) = lim(x→1) (x+1) = 2"
            },
            {
                question: "What is the determinant of [[2,3],[4,5]]?",
                options: ["-2", "-1", "1", "2"],
                correct: 0,
                explanation: "det = (2×5) - (3×4) = 10 - 12 = -2"
            }
        ]
    },
    science: {
        6: [
            {
                question: "Which planet is closest to the Sun?",
                options: ["Venus", "Mercury", "Earth", "Mars"],
                correct: 1,
                explanation: "Mercury is the closest planet to the Sun."
            },
            {
                question: "What do we call water in its solid state?",
                options: ["Steam", "Ice", "Vapor", "Liquid"],
                correct: 1,
                explanation: "Water in its solid state is called ice."
            },
            {
                question: "How many legs does a spider have?",
                options: ["6", "8", "10", "12"],
                correct: 1,
                explanation: "Spiders have 8 legs."
            }
        ],
        7: [
            {
                question: "What gas do plants absorb from the atmosphere?",
                options: ["Oxygen", "Carbon Dioxide", "Nitrogen", "Hydrogen"],
                correct: 1,
                explanation: "Plants absorb carbon dioxide during photosynthesis."
            },
            {
                question: "Which animal is known as the 'King of the Jungle'?",
                options: ["Tiger", "Lion", "Elephant", "Giraffe"],
                correct: 1,
                explanation: "The lion is known as the 'King of the Jungle'."
            },
            {
                question: "What is the largest organ in the human body?",
                options: ["Heart", "Liver", "Skin", "Brain"],
                correct: 2,
                explanation: "The skin is the largest organ in the human body."
            }
        ],
        8: [
            {
                question: "What is the hardest natural substance on Earth?",
                options: ["Gold", "Iron", "Diamond", "Silver"],
                correct: 2,
                explanation: "Diamond is the hardest natural substance on Earth."
            },
            {
                question: "Which gas is most abundant in Earth's atmosphere?",
                options: ["Oxygen", "Carbon Dioxide", "Nitrogen", "Hydrogen"],
                correct: 2,
                explanation: "Nitrogen makes up about 78% of Earth's atmosphere."
            },
            {
                question: "What is the unit of electric current?",
                options: ["Volt", "Ohm", "Ampere", "Watt"],
                correct: 2,
                explanation: "The Ampere (amp) is the SI unit of electric current."
            }
        ],
        9: [
            {
                question: "What is the chemical formula for water?",
                options: ["CO2", "H2O", "NaCl", "O2"],
                correct: 1,
                explanation: "Water is composed of two hydrogen atoms and one oxygen atom (H2O)."
            },
            {
                question: "Who proposed the three laws of motion?",
                options: ["Albert Einstein", "Isaac Newton", "Galileo Galilei", "Nikola Tesla"],
                correct: 1,
                explanation: "Sir Isaac Newton formulated the three laws of motion."
            },
            {
                question: "What is known as the powerhouse of the cell?",
                options: ["Nucleus", "Ribosome", "Mitochondria", "Golgi Apparatus"],
                correct: 2,
                explanation: "Mitochondria are known as the powerhouse of the cell because they generate ATP."
            }
        ],
        10: [
            {
                question: "What is the speed of light in a vacuum?",
                options: ["150,000 km/s", "300,000 km/s", "450,000 km/s", "600,000 km/s"],
                correct: 1,
                explanation: "Light travels at approximately 300,000 kilometers per second in a vacuum."
            },
            {
                question: "Which element has the atomic number 1?",
                options: ["Helium", "Hydrogen", "Oxygen", "Carbon"],
                correct: 1,
                explanation: "Hydrogen is the first element on the periodic table with atomic number 1."
            },
            {
                question: "What type of lens is used to correct hypermetropia (farsightedness)?",
                options: ["Concave lens", "Convex lens", "Bifocal lens", "Cylindrical lens"],
                correct: 1,
                explanation: "A convex lens is used to converge light rays to correct hypermetropia."
            }
        ],
        "11-12": [
            {
                question: "What is the SI unit of radioactivity?",
                options: ["Curie", "Becquerel", "Rutherford", "Roentgen"],
                correct: 1,
                explanation: "The Becquerel (Bq) is the SI unit of radioactivity, defined as one decay per second."
            },
            {
                question: "Which equation represents Einstein's mass-energy equivalence?",
                options: ["F=ma", "E=mc²", "PV=nRT", "y=mx+c"],
                correct: 1,
                explanation: "E=mc² describes how mass can be converted into energy and vice versa."
            },
            {
                question: "What is the primary function of DNA polymerase?",
                options: ["Transcribing RNA", "Synthesizing DNA", "Translating proteins", "Cleaving DNA"],
                correct: 1,
                explanation: "DNA polymerase is an enzyme that synthesizes new DNA molecules by copying a template strand."
            }
        ]
    },
    english: {
        6: [
            {
                question: "What is the opposite of 'happy'?",
                options: ["Joyful", "Sad", "Excited", "Cheerful"],
                correct: 1,
                explanation: "The opposite of 'happy' is 'sad'."
            },
            {
                question: "Which word is a noun?",
                options: ["Run", "Beautiful", "Dog", "Quickly"],
                correct: 2,
                explanation: "'Dog' is a noun because it names a animal/thing."
            },
            {
                question: "Which word rhymes with 'cat'?",
                options: ["Dog", "Bat", "Bird", "Fish"],
                correct: 1,
                explanation: "'Bat' rhymes with 'cat'."
            }
        ],
        7: [
            {
                question: "What is the plural of 'child'?",
                options: ["Childs", "Children", "Childes", "Child"],
                correct: 1,
                explanation: "The plural of 'child' is 'children'."
            },
            {
                question: "Which sentence is grammatically correct?",
                options: ["I am go to school", "I go to school", "I going to school", "I goes to school"],
                correct: 1,
                explanation: "'I go to school' is simple present tense and grammatically correct."
            },
            {
                question: "What is a synonym for 'big'?",
                options: ["Small", "Large", "Tiny", "Little"],
                correct: 1,
                explanation: "'Large' is a synonym for 'big' as it has a similar meaning."
            }
        ],
        8: [
            {
                question: "What is the past tense of 'run'?",
                options: ["Running", "Runs", "Ran", "Run"],
                correct: 2,
                explanation: "The past tense of 'run' is 'ran'."
            },
            {
                question: "Which is a proper noun?",
                options: ["city", "mountain", "London", "river"],
                correct: 2,
                explanation: "'London' is a proper noun because it refers to a specific named city."
            },
            {
                question: "Identify the adjective in: 'The blue sky was clear.'",
                options: ["sky", "clear", "blue", "was"],
                correct: 2,
                explanation: "'blue' is the adjective describing the noun 'sky'."
            }
        ],
        9: [
            {
                question: "Choose the correct spelling:",
                options: ["Neccesary", "Necessary", "Necesary", "Neccessary"],
                correct: 1,
                explanation: "The correct spelling is 'Necessary'."
            },
            {
                question: "What is the figure of speech in: 'The wind whispered through the trees'?",
                options: ["Simile", "Metaphor", "Personification", "Hyperbole"],
                correct: 2,
                explanation: "Giving human qualities like whispering to the wind is called personification."
            },
            {
                question: "What is a synonym for 'abundant'?",
                options: ["Scarce", "Plentiful", "Rare", "Empty"],
                correct: 1,
                explanation: "'Plentiful' means existing or available in large quantities, matching 'abundant'."
            }
        ],
        10: [
            {
                question: "Identify the conjunction: 'She wanted to go, but she was too tired.'",
                options: ["to", "but", "too", "she"],
                correct: 1,
                explanation: "'but' is a coordinating conjunction linking two independent clauses."
            },
            {
                question: "What is the antonym of 'benevolent'?",
                options: ["Kind", "Malevolent", "Generous", "Friendly"],
                correct: 1,
                explanation: "'Malevolent' means having or showing a wish to do evil to others, which is the antonym of 'benevolent'."
            },
            {
                question: "Choose the correct passive voice: 'The chef cooked the dinner.'",
                options: [
                    "The chef was cooked by the dinner",
                    "The dinner is cooked by the chef",
                    "The dinner was cooked by the chef",
                    "The dinner has been cooked by the chef"
                ],
                correct: 2,
                explanation: "In passive voice, the object 'dinner' becomes the subject: 'The dinner was cooked by the chef'."
            }
        ],
        "11-12": [
            {
                question: "Identify the type of clause: 'Although it was raining, we went for a walk.'",
                options: ["Noun clause", "Adjective clause", "Adverbial clause", "Independent clause"],
                correct: 2,
                explanation: "'Although it was raining' is an adverbial clause of concession, modifying the main clause."
            },
            {
                question: "What does the idiom 'bite the bullet' mean?",
                options: ["Eat something hard", "Face a difficult situation with courage", "Shoot a weapon", "Give up easily"],
                correct: 1,
                explanation: "'Bite the bullet' means to endure a painful or otherwise difficult situation that is unavoidable."
            },
            {
                question: "What is a synonym for 'ephemeral'?",
                options: ["Eternal", "Short-lived", "Beautiful", "Complex"],
                correct: 1,
                explanation: "'Ephemeral' means lasting for a very short time, which is 'short-lived'."
            }
        ]
    },
    social: {
        6: [
            {
                question: "What is the capital of France?",
                options: ["London", "Berlin", "Paris", "Madrid"],
                correct: 2,
                explanation: "Paris is the capital of France."
            },
            {
                question: "Which ocean is the largest?",
                options: ["Atlantic", "Indian", "Pacific", "Arctic"],
                correct: 2,
                explanation: "The Pacific Ocean is the largest ocean in the world."
            },
            {
                question: "What is the largest continent?",
                options: ["Africa", "Asia", "North America", "Europe"],
                correct: 1,
                explanation: "Asia is the largest continent by both land area and population."
            }
        ],
        7: [
            {
                question: "Which country is known as the 'Land of the Rising Sun'?",
                options: ["China", "Japan", "Korea", "Thailand"],
                correct: 1,
                explanation: "Japan is called the 'Land of the Rising Sun' because of its eastern geographic location."
            },
            {
                question: "What is the longest river in the world?",
                options: ["Amazon", "Nile", "Mississippi", "Ganges"],
                correct: 1,
                explanation: "The Nile River is the longest river, stretching over 6,650 kilometers."
            },
            {
                question: "Which mountain is the highest in the world?",
                options: ["K2", "Mount Everest", "Kilimanjaro", "Andes"],
                correct: 1,
                explanation: "Mount Everest is the highest mountain above sea level, located in the Himalayas."
            }
        ],
        8: [
            {
                question: "What is the currency of Japan?",
                options: ["Won", "Yuan", "Yen", "Baht"],
                correct: 2,
                explanation: "The currency of Japan is the Yen."
            },
            {
                question: "Which country has the largest population in the world?",
                options: ["India", "China", "United States", "Brazil"],
                correct: 0,
                explanation: "India is currently the most populous country in the world."
            },
            {
                question: "Who was the first President of the United States?",
                options: ["Thomas Jefferson", "Abraham Lincoln", "George Washington", "John Adams"],
                correct: 2,
                explanation: "George Washington served as the first US president from 1789 to 1797."
            }
        ],
        9: [
            {
                question: "In which year did World War I begin?",
                options: ["1912", "1914", "1918", "1939"],
                correct: 1,
                explanation: "World War I began in 1914 following the assassination of Archduke Franz Ferdinand."
            },
            {
                question: "Which imaginary line divides the Earth into Northern and Southern hemispheres?",
                options: ["Prime Meridian", "Equator", "Tropic of Cancer", "Tropic of Capricorn"],
                correct: 1,
                explanation: "The Equator is the line of latitude that divides the Earth into Northern and Southern hemispheres."
            },
            {
                question: "What is the system of government where power is held by the people through elections?",
                options: ["Monarchy", "Oligarchy", "Democracy", "Dictatorship"],
                correct: 2,
                explanation: "Democracy is a system where citizens exercise power by voting for representatives."
            }
        ],
        10: [
            {
                question: "Who wrote the Declaration of Independence?",
                options: ["George Washington", "Thomas Jefferson", "Benjamin Franklin", "John Adams"],
                correct: 1,
                explanation: "Thomas Jefferson was the principal author of the Declaration of Independence."
            },
            {
                question: "What is the main organ of the United Nations responsible for maintaining international peace and security?",
                options: ["General Assembly", "Security Council", "Secretariat", "International Court of Justice"],
                correct: 1,
                explanation: "The Security Council is charged with maintaining international peace and security."
            },
            {
                question: "Which country is both a continent and a country?",
                options: ["Greenland", "Canada", "Australia", "India"],
                correct: 2,
                explanation: "Australia is the only country that is also classified as a continent."
            }
        ],
        "11-12": [
            {
                question: "Who is known as the father of modern economics?",
                options: ["John Maynard Keynes", "Adam Smith", "Karl Marx", "David Ricardo"],
                correct: 1,
                explanation: "Adam Smith, author of 'The Wealth of Nations', is considered the father of modern economics."
            },
            {
                question: "What was the name of the treaty that ended World War I?",
                options: ["Treaty of Paris", "Treaty of Versailles", "Treaty of Utrecht", "Treaty of Ghent"],
                correct: 1,
                explanation: "The Treaty of Versailles, signed in 1919, officially ended World War I."
            },
            {
                question: "Which document is considered the supreme law of the land in the United States?",
                options: ["Declaration of Independence", "Constitution", "Articles of Confederation", "Bill of Rights"],
                correct: 1,
                explanation: "The United States Constitution is the supreme law of the land."
            }
        ]
    }
};

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    setupEventListeners();
    startStudyTimer();
    loadProgress();
    
    // Listen for messages from game windows
    window.addEventListener('message', function(event) {
        if (event.data.type === 'gameScore') {
            handleGameScore(event.data);
        }
    });
});

function handleGameScore(data) {
    const { score, subject, gameType } = data;
    
    // Update the game data
    if (gameData[subject] && gameData[subject][gameType]) {
        gameData[subject][gameType].score += score;
        totalScore += score;
        
        // Check for level up
        const oldLevel = gameData[subject][gameType].level;
        const newLevel = Math.floor(gameData[subject][gameType].score / 50) + 1;
        if (newLevel > oldLevel) {
            gameData[subject][gameType].level = newLevel;
            addAchievement(`Level up in ${subject.charAt(0).toUpperCase() + subject.slice(1)} ${gameType}! 🚀`);
        }
        
        // Check for badges
        checkForBadges(subject);
        
        // Update displays
        updateProgressDisplay();
        updateScoresDisplay();
        
        // Save progress
        saveProgress();
        
        // Add achievement
        addAchievement(`Scored ${score} points in ${subject} ${gameType}! 🎯`);
    }
}

function initializeApp() {
    // Update progress display
    updateProgressDisplay();
    
    // Add some initial achievements
    addAchievement("Welcome to EduPlay! 🎉");
}

function initializeQuestionsForClass(classLevel) {
    // Initialize questions for the selected class level
    Object.keys(gameData).forEach(subject => {
        Object.keys(gameData[subject]).forEach(gameType => {
            if (questionBanks[subject] && questionBanks[subject][classLevel]) {
                gameData[subject][gameType].questions = [...questionBanks[subject][classLevel]];
            }
        });
    });
}

function setupEventListeners() {
    // Navigation toggle for mobile
    const navToggle = document.querySelector('.nav-toggle');
    const navMenu = document.querySelector('.nav-menu');
    
    if (navToggle && navMenu) {
        navToggle.addEventListener('click', function() {
            navMenu.classList.toggle('active');
        });
    }
    
    // Smooth scrolling for navigation links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
    
    // Close mobile menu when clicking on a link
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', function() {
            navMenu.classList.remove('active');
        });
    });
}

function scrollToSection(sectionId) {
    const section = document.getElementById(sectionId);
    if (section) {
        section.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });
    }
}

// Class Selection Functions
function selectClass(classLevel) {
    selectedClass = classLevel;
    
    // Update UI
    document.querySelectorAll('.class-card').forEach(card => {
        card.classList.remove('selected');
    });
    
    document.querySelector(`[data-class="${classLevel}"]`).classList.add('selected');
    
    // Update current class display
    const classDisplay = document.getElementById('current-class-display');
    if (classDisplay) {
        classDisplay.textContent = `Class ${classLevel}`;
    }
    
    // Initialize questions based on class level
    initializeQuestionsForClass(classLevel);
    
    // Scroll to games section
    scrollToSection('games');
    
    addAchievement(`Selected Class ${classLevel}! 🎓`);
}

// Game Type Switching
function switchGameType(gameType) {
    currentGameType = gameType;
    
    // Update tab buttons
    document.querySelectorAll('.game-tab').forEach(tab => {
        tab.classList.remove('active');
    });
    
    document.querySelector(`[data-game-type="${gameType}"]`).classList.add('active');
    
    // Update game type panels
    document.querySelectorAll('.game-type-panel').forEach(panel => {
        panel.classList.remove('active');
    });
    
    document.getElementById(`${gameType}-games`).classList.add('active');
}

// Tab Management
function switchTab(tabName) {
    currentTab = tabName;
    
    // Update tab buttons
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');
    
    // Update tab panels
    document.querySelectorAll('.tab-panel').forEach(panel => {
        panel.classList.remove('active');
    });
    
    document.getElementById(`${tabName}-tab`).classList.add('active');
    
    // Update displays when switching to scores or progress
    if (tabName === 'scores') {
        updateScoresDisplay();
    } else if (tabName === 'progress') {
        updateProgressDisplay();
    }
}

function openGame(subject, gameType = 'quiz') {
    if (!selectedClass) {
        alert('Please select your class level first!');
        scrollToSection('class-selection');
        return;
    }
    
    currentGame = subject;
    currentGameType = gameType;
    
    console.log('Opening game:', subject, gameType);
    
    // Create a new game window/tab
    const gameWindow = window.open('', '_blank', 'width=1000,height=700,scrollbars=yes,resizable=yes');
    
    if (gameWindow) {
        try {
            // Generate game content based on type
            const gameContent = generateGameContent(subject, gameType);
            gameWindow.document.write(gameContent);
            gameWindow.document.close();
            
            // Set up communication
            gameWindow.currentSubject = subject;
            gameWindow.currentGameType = gameType;
            
            // Focus on the new window
            gameWindow.focus();
            
            console.log('Game window opened successfully');
        } catch (error) {
            console.error('Error opening game window:', error);
            // Fallback: show in current window
            showGameInCurrentWindow(subject, gameType);
        }
    } else {
        console.log('Popup blocked, using fallback');
        // Fallback: show in current window
        showGameInCurrentWindow(subject, gameType);
    }
}

function showGameInCurrentWindow(subject, gameType) {
    // Create a modal overlay
    const modal = document.createElement('div');
    modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0,0,0,0.8);
        z-index: 10000;
        display: flex;
        align-items: center;
        justify-content: center;
    `;
    
    const gameContent = document.createElement('div');
    gameContent.style.cssText = `
        background: white;
        border-radius: 12px;
        padding: 20px;
        max-width: 90%;
        max-height: 90%;
        overflow: auto;
        position: relative;
    `;
    
    const closeBtn = document.createElement('button');
    closeBtn.innerHTML = '&times;';
    closeBtn.style.cssText = `
        position: absolute;
        top: 10px;
        right: 15px;
        background: none;
        border: none;
        font-size: 24px;
        cursor: pointer;
        color: #666;
    `;
    closeBtn.onclick = () => modal.remove();
    
    gameContent.appendChild(closeBtn);
    gameContent.innerHTML += generateGameInterface(subject, gameType);
    modal.appendChild(gameContent);
    document.body.appendChild(modal);
    
    // Initialize the game
    setTimeout(() => {
        // Create a script element to load the game engine
        const script = document.createElement('script');
        script.src = 'game-engine.js';
        script.onload = () => {
            if (window.initializeGame) {
                window.initializeGame(subject, gameType);
            }
        };
        document.head.appendChild(script);
    }, 100);
}

function generateGameContent(subject, gameType) {
    const gameTitle = getGameTitle(subject, gameType);
    const gameIcon = getGameIcon(subject, gameType);
    
    return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>${gameTitle} - EduPlay</title>
        <link href="https://fonts.googleapis.com/css2?family=Fredoka+One:wght@400&family=Open+Sans:wght@300;400;600;700&display=swap" rel="stylesheet">
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css">
        <style>
            body { 
                margin: 0; 
                padding: 20px; 
                background: #f8f9fa; 
                font-family: 'Open Sans', sans-serif;
            }
            .game-container { 
                max-width: 800px; 
                margin: 0 auto; 
            }
            .game-header { 
                background: white; 
                padding: 20px; 
                border-radius: 12px; 
                margin-bottom: 20px; 
                box-shadow: 0 2px 8px rgba(0,0,0,0.1); 
                text-align: center;
            }
            .game-content { 
                background: white; 
                padding: 30px; 
                border-radius: 12px; 
                box-shadow: 0 2px 8px rgba(0,0,0,0.1); 
            }
            .game-stats {
                display: flex;
                justify-content: space-around;
                margin: 20px 0;
                padding: 15px;
                background: #f8f9fa;
                border-radius: 8px;
            }
            .game-stats span {
                font-weight: bold;
                color: #2C3E50;
            }
            .btn {
                padding: 10px 20px;
                margin: 5px;
                border: none;
                border-radius: 5px;
                cursor: pointer;
                font-size: 16px;
                transition: all 0.3s ease;
            }
            .btn-primary {
                background: #3498DB;
                color: white;
            }
            .btn-primary:hover {
                background: #2980B9;
            }
            .btn-secondary {
                background: #95A5A6;
                color: white;
            }
            .btn-secondary:hover {
                background: #7F8C8D;
            }
            .btn-success {
                background: #27AE60;
                color: white;
            }
            .btn-success:hover {
                background: #229954;
            }
            .options-grid {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
                gap: 10px;
                margin: 20px 0;
            }
            .feedback {
                padding: 15px;
                border-radius: 8px;
                margin: 20px 0;
                font-weight: bold;
            }
            .feedback.correct {
                background: #D5F4E6;
                color: #27AE60;
                border: 2px solid #27AE60;
            }
            .feedback.incorrect {
                background: #FADBD8;
                color: #E74C3C;
                border: 2px solid #E74C3C;
            }
            .game-controls {
                text-align: center;
                margin-top: 30px;
            }
            .puzzle-header, .dragdrop-header, .story-header {
                text-align: center;
                margin-bottom: 20px;
            }
            .puzzle-stats, .dragdrop-stats, .story-stats {
                display: flex;
                justify-content: center;
                gap: 30px;
                margin: 15px 0;
            }
            .puzzle-controls, .dragdrop-controls, .story-controls {
                text-align: center;
                margin-top: 20px;
            }
            .story-content {
                min-height: 300px;
            }
            .story-text {
                background: #f8f9fa;
                padding: 20px;
                border-radius: 8px;
                margin-bottom: 20px;
            }
            .story-choices {
                margin-top: 20px;
            }
        </style>
    </head>
    <body>
        <div class="game-container">
            <div class="game-header">
                <h1><i class="${gameIcon}"></i> ${gameTitle}</h1>
                <p>Class Level: ${selectedClass} | Game Type: ${gameType.charAt(0).toUpperCase() + gameType.slice(1)}</p>
            </div>
            <div class="game-content">
                ${generateGameInterface(subject, gameType)}
            </div>
        </div>
        <script>
            window.currentSubject = '${subject}';
            window.currentGameType = '${gameType}';
        </script>
        <script src="game-engine.js"></script>
    </body>
    </html>
    `;
}

function getGameTitle(subject, gameType) {
    const titles = {
        math: {
            quiz: 'Math Quiz Challenge',
            puzzle: 'Mathematical Puzzles',
            dragdrop: 'Math Sorting Game',
            story: 'Math Adventure Quest'
        },
        science: {
            quiz: 'Science Explorer Quiz',
            puzzle: 'Science Mystery Puzzles',
            dragdrop: 'Science Classification',
            story: 'Science Discovery Journey'
        },
        english: {
            quiz: 'English Language Quiz',
            puzzle: 'Word Puzzles & Crosswords',
            dragdrop: 'Grammar Builder',
            story: 'Literary Adventure'
        },
        social: {
            quiz: 'Social Studies Quiz',
            puzzle: 'Geography & History Puzzles',
            dragdrop: 'World Builder',
            story: 'Time Travel Adventure'
        }
    };
    return titles[subject][gameType] || 'Learning Game';
}

function getGameIcon(subject, gameType) {
    const icons = {
        math: {
            quiz: 'fas fa-calculator',
            puzzle: 'fas fa-puzzle-piece',
            dragdrop: 'fas fa-hand-paper',
            story: 'fas fa-calculator'
        },
        science: {
            quiz: 'fas fa-flask',
            puzzle: 'fas fa-atom',
            dragdrop: 'fas fa-microscope',
            story: 'fas fa-rocket'
        },
        english: {
            quiz: 'fas fa-book-open',
            puzzle: 'fas fa-spell-check',
            dragdrop: 'fas fa-language',
            story: 'fas fa-book-reader'
        },
        social: {
            quiz: 'fas fa-globe-americas',
            puzzle: 'fas fa-map',
            dragdrop: 'fas fa-flag',
            story: 'fas fa-history'
        }
    };
    return icons[subject][gameType] || 'fas fa-gamepad';
}

function generateGameInterface(subject, gameType) {
    switch (gameType) {
        case 'quiz':
            return generateQuizInterface(subject);
        case 'puzzle':
            return generatePuzzleInterface(subject);
        case 'dragdrop':
            return generateDragDropInterface(subject);
        case 'story':
            return generateStoryInterface(subject);
        default:
            return '<p>Game interface not available.</p>';
    }
}

function generateQuizInterface(subject) {
    return `
        <div id="quiz-game">
            <div class="game-stats">
                <span>Score: <span id="score">0</span></span>
                <span>Level: <span id="level">1</span></span>
                <span>Class: ${selectedClass}</span>
            </div>
            <div class="question-container">
                <h3 id="question">Loading question...</h3>
                <div id="options" class="options-grid"></div>
            </div>
            <div id="feedback" class="feedback"></div>
            <div class="game-controls">
                <button onclick="nextQuestion()" class="btn btn-primary">Next Question</button>
                <button onclick="closeGame()" class="btn btn-secondary">Close Game</button>
            </div>
        </div>
    `;
}

function generatePuzzleInterface(subject) {
    return `
        <div id="puzzle-game">
            <div class="puzzle-header">
                <h3>Puzzle Challenge</h3>
                <div class="puzzle-stats">
                    <span>Moves: <span id="moves">0</span></span>
                    <span>Time: <span id="time">00:00</span></span>
                </div>
            </div>
            <div class="puzzle-container" id="puzzle-container">
                <!-- Puzzle pieces will be generated here -->
            </div>
            <div class="puzzle-controls">
                <button onclick="shufflePuzzle()" class="btn btn-primary">Shuffle</button>
                <button onclick="solvePuzzle()" class="btn btn-success">Solve</button>
                <button onclick="closeGame()" class="btn btn-secondary">Close</button>
            </div>
        </div>
    `;
}

function generateDragDropInterface(subject) {
    return `
        <div id="dragdrop-game">
            <div class="dragdrop-header">
                <h3>Drag & Drop Challenge</h3>
                <div class="dragdrop-stats">
                    <span>Correct: <span id="correct">0</span></span>
                    <span>Attempts: <span id="attempts">0</span></span>
                </div>
            </div>
            <div class="dragdrop-container">
                <div class="drag-area" id="drag-area">
                    <!-- Draggable items will be here -->
                </div>
                <div class="drop-area" id="drop-area">
                    <!-- Drop zones will be here -->
                </div>
            </div>
            <div class="dragdrop-controls">
                <button onclick="resetDragDrop()" class="btn btn-primary">Reset</button>
                <button onclick="checkAnswers()" class="btn btn-success">Check</button>
                <button onclick="closeGame()" class="btn btn-secondary">Close</button>
            </div>
        </div>
    `;
}

function generateStoryInterface(subject) {
    return `
        <div id="story-game">
            <div class="story-header">
                <h3>Story Adventure</h3>
                <div class="story-stats">
                    <span>Chapter: <span id="chapter">1</span></span>
                    <span>Score: <span id="story-score">0</span></span>
                </div>
            </div>
            <div class="story-content">
                <div class="story-text" id="story-text">
                    <!-- Story content will be here -->
                </div>
                <div class="story-choices" id="story-choices">
                    <!-- Choice buttons will be here -->
                </div>
            </div>
            <div class="story-controls">
                <button onclick="previousChapter()" class="btn btn-secondary">Previous</button>
                <button onclick="nextChapter()" class="btn btn-primary">Next</button>
                <button onclick="closeGame()" class="btn btn-secondary">Close</button>
            </div>
        </div>
    `;
}

window.closeGame = function() {
    const modal = document.querySelector('div[style*="z-index: 10000"]');
    if (modal) {
        modal.remove();
    }
};

function generateGameScript(subject, gameType) {
    return `
        // Game-specific JavaScript will be generated here
        console.log('${subject} ${gameType} game loaded');
        
        // Initialize the game
        document.addEventListener('DOMContentLoaded', function() {
            initializeGame('${subject}', '${gameType}');
        });
        
        function initializeGame(subject, gameType) {
            console.log('Initializing', subject, gameType);
            // Game initialization logic
        }
    `;
}

function startGame(subject) {
    const gameInfo = gameData[subject];
    const questions = gameInfo.questions;
    
    if (questions.length === 0) {
        showGameComplete(subject);
        return;
    }
    
    // Select a random question
    const randomIndex = Math.floor(Math.random() * questions.length);
    const question = questions[randomIndex];
    
    // Remove the question from the array to avoid repetition
    questions.splice(randomIndex, 1);
    
    // Display the question
    displayQuestion(subject, question);
}

function displayQuestion(subject, question) {
    const questionElement = document.getElementById(`${subject}-question`);
    const optionsContainer = document.getElementById(`${subject}-options`);
    const feedbackElement = document.getElementById(`${subject}-feedback`);
    
    if (questionElement) {
        questionElement.textContent = question.question;
    }
    
    if (optionsContainer) {
        optionsContainer.innerHTML = '';
        question.options.forEach((option, index) => {
            const button = document.createElement('button');
            button.className = 'option-btn';
            button.textContent = option;
            button.onclick = () => selectAnswer(subject, question, index);
            optionsContainer.appendChild(button);
        });
    }
    
    if (feedbackElement) {
        feedbackElement.style.display = 'none';
        feedbackElement.className = 'game-feedback';
    }
}

function selectAnswer(subject, question, selectedIndex) {
    const options = document.querySelectorAll(`#${subject}-options .option-btn`);
    const feedbackElement = document.getElementById(`${subject}-feedback`);
    const isCorrect = selectedIndex === question.correct;
    
    // Disable all options
    options.forEach(btn => {
        btn.disabled = true;
        btn.style.pointerEvents = 'none';
    });
    
    // Highlight correct and incorrect answers
    options.forEach((btn, index) => {
        if (index === question.correct) {
            btn.classList.add('correct');
        } else if (index === selectedIndex && !isCorrect) {
            btn.classList.add('incorrect');
        }
    });
    
    // Show feedback
    if (feedbackElement) {
        feedbackElement.textContent = isCorrect ? 
            `Correct! 🎉 ${question.explanation}` : 
            `Incorrect! 😔 The correct answer is: ${question.options[question.correct]}. ${question.explanation}`;
        feedbackElement.className = `game-feedback ${isCorrect ? 'correct' : 'incorrect'}`;
        feedbackElement.style.display = 'block';
    }
    
    // Update score and level
    if (isCorrect) {
        gameData[subject].score += 10;
        totalScore += 10;
        
        // Check for level up
        if (gameData[subject].score % 50 === 0) {
            gameData[subject].level++;
            addAchievement(`Level up in ${subject.charAt(0).toUpperCase() + subject.slice(1)}! 🚀`);
        }
        
        // Check for badges
        checkForBadges(subject);
    }
    
    // Update display
    updateGameDisplay(subject);
    updateProgressDisplay();
    
    // Continue to next question after delay
    setTimeout(() => {
        startGame(subject);
    }, 3000);
}

function updateGameDisplay(subject) {
    const scoreElement = document.getElementById(`${subject}-score`);
    const levelElement = document.getElementById(`${subject}-level`);
    
    if (scoreElement) {
        scoreElement.textContent = gameData[subject].score;
    }
    
    if (levelElement) {
        levelElement.textContent = gameData[subject].level;
    }
}

function showGameComplete(subject) {
    const questionElement = document.getElementById(`${subject}-question`);
    const optionsContainer = document.getElementById(`${subject}-options`);
    const feedbackElement = document.getElementById(`${subject}-feedback`);
    
    if (questionElement) {
        questionElement.textContent = `🎉 Congratulations! You've completed all ${subject} questions!`;
    }
    
    if (optionsContainer) {
        optionsContainer.innerHTML = `
            <button class="btn btn-primary" onclick="restartGame('${subject}')">
                <i class="fas fa-redo"></i> Play Again
            </button>
            <button class="btn btn-secondary" onclick="scrollToSection('subjects')">
                <i class="fas fa-home"></i> Choose Another Subject
            </button>
        `;
    }
    
    if (feedbackElement) {
        feedbackElement.style.display = 'none';
    }
    
    addAchievement(`Completed ${subject.charAt(0).toUpperCase() + subject.slice(1)} game! 🏆`);
}

function restartGame(subject) {
    // Reset questions
    gameData[subject].questions = [...questionBanks[subject]];
    
    // Start the game again
    startGame(subject);
}

function checkForBadges(subject) {
    if (!gameData[subject]) return;
    
    let subjectScore = 0;
    Object.keys(gameData[subject]).forEach(gameType => {
        if (gameData[subject][gameType] && gameData[subject][gameType].score) {
            subjectScore += gameData[subject][gameType].score;
        }
    });
    
    if (subjectScore >= 50 && !gameData[subject].badge50) {
        gameData[subject].badge50 = true;
        badgesEarned++;
        addAchievement(`First ${subject.charAt(0).toUpperCase() + subject.slice(1)} Badge! 🥇`);
    }
    
    if (subjectScore >= 100 && !gameData[subject].badge100) {
        gameData[subject].badge100 = true;
        badgesEarned++;
        addAchievement(`${subject.charAt(0).toUpperCase() + subject.slice(1)} Master! 🏅`);
    }
    
    if (totalScore >= 200 && !gameData.totalBadge200) {
        gameData.totalBadge200 = true;
        badgesEarned++;
        addAchievement("Learning Champion! 🏆");
    }
}

function addAchievement(text) {
    const achievementList = document.getElementById('achievement-list');
    if (achievementList) {
        const achievement = document.createElement('div');
        achievement.className = 'achievement-item';
        achievement.innerHTML = `<i class="fas fa-star"></i><span>${text}</span>`;
        
        // Add animation
        achievement.style.opacity = '0';
        achievement.style.transform = 'translateX(-20px)';
        achievementList.insertBefore(achievement, achievementList.firstChild);
        
        // Animate in
        setTimeout(() => {
            achievement.style.transition = 'all 0.5s ease';
            achievement.style.opacity = '1';
            achievement.style.transform = 'translateX(0)';
        }, 100);
        
        // Keep only the last 5 achievements visible
        const achievements = achievementList.querySelectorAll('.achievement-item');
        if (achievements.length > 5) {
            achievements[achievements.length - 1].remove();
        }
    }
}

function updateProgressDisplay() {
    const totalScoreElement = document.getElementById('total-score-display');
    const badgesElement = document.getElementById('badges-earned-display');
    const studyTimeElement = document.getElementById('study-time-display');
    
    if (totalScoreElement) {
        totalScoreElement.textContent = totalScore;
    }
    
    if (badgesElement) {
        badgesElement.textContent = badgesEarned;
    }
    
    if (studyTimeElement) {
        studyTimeElement.textContent = `${studyTime} min`;
    }
}

function updateScoresDisplay() {
    // Update total scores for each subject
    Object.keys(gameData).forEach(subject => {
        const totalScoreElement = document.getElementById(`${subject}-total-score`);
        if (totalScoreElement) {
            let subjectTotal = 0;
            Object.keys(gameData[subject]).forEach(gameType => {
                subjectTotal += gameData[subject][gameType].score;
            });
            totalScoreElement.textContent = subjectTotal;
        }
        
        // Update breakdown scores
        Object.keys(gameData[subject]).forEach(gameType => {
            const scoreElement = document.getElementById(`${subject}-${gameType}-score`);
            if (scoreElement) {
                scoreElement.textContent = gameData[subject][gameType].score;
            }
        });
    });
}

function startStudyTimer() {
    startTime = Date.now();
    
    setInterval(() => {
        if (startTime) {
            const elapsed = Math.floor((Date.now() - startTime) / 60000); // Convert to minutes
            studyTime = elapsed;
            updateProgressDisplay();
        }
    }, 60000); // Update every minute
}

function loadProgress() {
    // Load saved progress from localStorage
    const savedData = localStorage.getItem('eduplay-progress');
    if (savedData) {
        const data = JSON.parse(savedData);
        gameData = { ...gameData, ...data.gameData };
        totalScore = data.totalScore || 0;
        badgesEarned = data.badgesEarned || 0;
        studyTime = data.studyTime || 0;
        
        // Update all displays
        Object.keys(gameData).forEach(subject => {
            if (typeof gameData[subject] === 'object' && gameData[subject].score !== undefined) {
                updateGameDisplay(subject);
            }
        });
        updateProgressDisplay();
    }
}

function saveProgress() {
    // Save progress to localStorage
    const data = {
        gameData,
        totalScore,
        badgesEarned,
        studyTime
    };
    localStorage.setItem('eduplay-progress', JSON.stringify(data));
}

// Save progress periodically
setInterval(saveProgress, 30000); // Save every 30 seconds

// Add some fun interactive elements
function createFloatingParticles() {
    const hero = document.querySelector('.hero');
    if (!hero) return;
    
    for (let i = 0; i < 20; i++) {
        const particle = document.createElement('div');
        particle.className = 'floating-particle';
        particle.style.cssText = `
            position: absolute;
            width: 4px;
            height: 4px;
            background: rgba(255, 255, 255, 0.6);
            border-radius: 50%;
            pointer-events: none;
            animation: float ${3 + Math.random() * 4}s ease-in-out infinite;
            left: ${Math.random() * 100}%;
            top: ${Math.random() * 100}%;
            animation-delay: ${Math.random() * 2}s;
        `;
        hero.appendChild(particle);
    }
}

// Add click effects to buttons
document.addEventListener('click', function(e) {
    if (e.target.classList.contains('btn') || e.target.classList.contains('card-btn') || e.target.classList.contains('option-btn')) {
        createClickEffect(e);
    }
});

function createClickEffect(e) {
    const button = e.target;
    const rect = button.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    const effect = document.createElement('div');
    effect.style.cssText = `
        position: absolute;
        left: ${x}px;
        top: ${y}px;
        width: 20px;
        height: 20px;
        background: rgba(255, 255, 255, 0.8);
        border-radius: 50%;
        pointer-events: none;
        animation: ripple 0.6s ease-out;
        transform: translate(-50%, -50%);
    `;
    
    button.style.position = 'relative';
    button.style.overflow = 'hidden';
    button.appendChild(effect);
    
    setTimeout(() => {
        effect.remove();
    }, 600);
}

// Add ripple animation
const style = document.createElement('style');
style.textContent = `
    @keyframes ripple {
        0% {
            transform: translate(-50%, -50%) scale(0);
            opacity: 1;
        }
        100% {
            transform: translate(-50%, -50%) scale(4);
            opacity: 0;
        }
    }
    
    .floating-particle {
        animation: float 3s ease-in-out infinite;
    }
`;
document.head.appendChild(style);

// Initialize floating particles when page loads
window.addEventListener('load', createFloatingParticles);

// Add keyboard navigation
document.addEventListener('keydown', function(e) {
    if (currentGame && e.key >= '1' && e.key <= '4') {
        const optionIndex = parseInt(e.key) - 1;
        const options = document.querySelectorAll(`#${currentGame}-options .option-btn`);
        if (options[optionIndex] && !options[optionIndex].disabled) {
            options[optionIndex].click();
        }
    }
});

// Add sound effects (using Web Audio API)
function playSound(frequency, duration) {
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
}

// Play sounds for correct/incorrect answers
function playCorrectSound() {
    playSound(523.25, 0.2); // C5
    setTimeout(() => playSound(659.25, 0.2), 100); // E5
    setTimeout(() => playSound(783.99, 0.3), 200); // G5
}

function playIncorrectSound() {
    playSound(200, 0.5); // Low frequency
}

// Modify the selectAnswer function to include sounds
const originalSelectAnswer = selectAnswer;
selectAnswer = function(subject, question, selectedIndex) {
    const isCorrect = selectedIndex === question.correct;
    
    if (isCorrect) {
        playCorrectSound();
    } else {
        playIncorrectSound();
    }
    
    originalSelectAnswer(subject, question, selectedIndex);
};

// Add progress bar animation
function animateProgressBar(element, targetValue, duration = 1000) {
    const startValue = 0;
    const startTime = performance.now();
    
    function updateProgress(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const currentValue = startValue + (targetValue - startValue) * progress;
        
        element.textContent = Math.floor(currentValue);
        
        if (progress < 1) {
            requestAnimationFrame(updateProgress);
        }
    }
    
    requestAnimationFrame(updateProgress);
}

// Add confetti effect for achievements
function createConfetti() {
    const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7'];
    const confettiContainer = document.createElement('div');
    confettiContainer.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        pointer-events: none;
        z-index: 9999;
    `;
    
    document.body.appendChild(confettiContainer);
    
    for (let i = 0; i < 50; i++) {
        const confetti = document.createElement('div');
        confetti.style.cssText = `
            position: absolute;
            width: 10px;
            height: 10px;
            background: ${colors[Math.floor(Math.random() * colors.length)]};
            left: ${Math.random() * 100}%;
            animation: confetti-fall 3s linear forwards;
        `;
        confettiContainer.appendChild(confetti);
    }
    
    setTimeout(() => {
        confettiContainer.remove();
    }, 3000);
}

// Add confetti animation
const confettiStyle = document.createElement('style');
confettiStyle.textContent = `
    @keyframes confetti-fall {
        0% {
            transform: translateY(-100vh) rotate(0deg);
            opacity: 1;
        }
        100% {
            transform: translateY(100vh) rotate(720deg);
            opacity: 0;
        }
    }
`;
document.head.appendChild(confettiStyle);

// Modify addAchievement to include confetti for special achievements
const originalAddAchievement = addAchievement;
addAchievement = function(text) {
    if (text.includes('🏆') || text.includes('Champion')) {
        createConfetti();
    }
    originalAddAchievement(text);
};

console.log('🎮 EduPlay - Gamified Learning Platform Loaded Successfully!');
console.log('📚 Ready to make learning fun for rural students!');
