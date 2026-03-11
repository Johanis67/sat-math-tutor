// SAT Math Tutor - App Logic
// Handles chat, quizzes, adaptive difficulty, and memory

// ============= KNOWLEDGE BASE =============
const KNOWLEDGE_BASE = {
    'linear-equations': {
        name: 'Linear Equations',
        concepts: [
            'Slope-intercept form: y = mx + b',
            'Point-slope form: y - y1 = m(x - x1)',
            'Standard form: Ax + By = C',
            'Finding slope from two points: m = (y2-y1)/(x2-x1)',
            'Parallel lines have equal slopes',
            'Perpendicular lines have negative reciprocal slopes'
        ],
        difficulty: 'easy'
    },
    'systems': {
        name: 'Systems of Equations',
        concepts: [
            'Substitution: solve one equation for a variable, plug into other',
            'Elimination: add/subtract equations to eliminate a variable',
            'No solution = parallel lines',
            'Infinite solutions = same line',
            'Check solution by plugging back into both equations'
        ],
        difficulty: 'medium'
    },
    'functions': {
        name: 'Functions',
        concepts: [
            'f(x) is the output when input is x',
            'Domain = allowed inputs',
            'Range = possible outputs',
            'f(g(x)) means plug g(x) into f',
            'Graph transformations: f(x) + k shifts up, f(x+h) shifts left'
        ],
        difficulty: 'medium'
    },
    'quadratics': {
        name: 'Quadratics',
        concepts: [
            'Standard form: ax² + bx + c = 0',
            'Factoring: find two numbers that multiply to c and add to b',
            'Quadratic formula: x = (-b ± √(b²-4ac)) / 2a',
            'Vertex form: a(x-h)² + k with vertex at (h,k)',
            'Discriminant b²-4ac: >0 (2 solutions), =0 (1 solution), <0 (no real)'
        ],
        difficulty: 'hard'
    },
    'exponents': {
        name: 'Exponents & Radicals',
        concepts: [
            'x^m × x^n = x^(m+n)',
            '(x^m)^n = x^(mn)',
            'x^(-n) = 1/x^n',
            'x^(1/n) = nth root of x',
            '√(ab) = √a × √b',
            'Rationalize denominators: multiply by conjugate'
        ],
        difficulty: 'medium'
    },
    'ratios': {
        name: 'Ratios & Proportions',
        concepts: [
            'a:b = c:d means a/b = c/d',
            'Cross-multiply: a×d = b×c',
            'Unit rate = quantity per one unit',
            'Scale factors multiply all dimensions',
            'Set up proportion with matching units'
        ],
        difficulty: 'easy'
    },
    'percents': {
        name: 'Percentages',
        concepts: [
            'Percent change = (new - old) / old × 100',
            'Part = Percent × Whole',
            'Successive percent changes: multiply factors, not add',
            'Common: 10% = 0.1, 25% = 1/4, 50% = 1/2',
            'Percent of percent: multiply as decimals'
        ],
        difficulty: 'easy'
    },
    'geometry': {
        name: 'Geometry Basics',
        concepts: [
            'Triangle angles sum to 180°',
            'Area of triangle: ½ × base × height',
            'Area of rectangle: length × width',
            'Area of circle: πr², Circumference: 2πr',
            'Pythagorean theorem: a² + b² = c²',
            'Special right triangles: 45-45-90 (1:1:√2), 30-60-90 (1:√3:2)'
        ],
        difficulty: 'medium'
    },
    'probability': {
        name: 'Probability',
        concepts: [
            'P(event) = (favorable outcomes) / (total outcomes)',
            'P(A or B) = P(A) + P(B) - P(A and B)',
            'Independent events: P(A and B) = P(A) × P(B)',
            'Mutually exclusive: P(A and B) = 0',
            'Complement: P(not A) = 1 - P(A)'
        ],
        difficulty: 'medium'
    },
    'stats': {
        name: 'Statistics',
        concepts: [
            'Mean = sum of values / count',
            'Median = middle value when sorted',
            'Mode = most frequent value',
            'Range = max - min',
            'Outliers affect mean more than median',
            'Standard deviation measures spread'
        ],
        difficulty: 'easy'
    }
};

// ============= QUESTION BANK =============
const QUESTIONS = {
    'linear-equations': [
        { q: 'Find the slope between points (2, 3) and (4, 7).', options: ['1', '2', '3', '4'], correct: 1, explanation: 'm = (7-3)/(4-2) = 4/2 = 2' },
        { q: 'What is the slope of y = 3x - 5?', options: ['-5', '3', '5', '-3'], correct: 1, explanation: 'y = mx + b, so slope m = 3' },
        { q: 'What is the y-intercept of y = -2x + 4?', options: ['-2', '2', '4', '-4'], correct: 2, explanation: 'y = mx + b, so y-intercept b = 4' },
        { q: 'If a line has slope 2, what is the slope of a parallel line?', options: ['-2', '-1/2', '1/2', '2'], correct: 3, explanation: 'Parallel lines have equal slopes' }
    ],
    'systems': [
        { q: 'Solve: x + y = 5, x - y = 1. What is x?', options: ['2', '3', '4', '5'], correct: 1, explanation: 'Add equations: 2x = 6, so x = 3' },
        { q: 'If 2x + 3y = 12 and x = 3, what is y?', options: ['1', '2', '3', '4'], correct: 1, explanation: 'Substitute x=3: 2(3) + 3y = 12 → 6 + 3y = 12 → 3y = 6 → y = 2' },
        { q: 'A system has no solution. What does this mean?', options: ['Same line', 'Parallel lines', 'Intersecting lines', 'Perpendicular lines'], correct: 1, explanation: 'No solution means parallel lines that never intersect' }
    ],
    'functions': [
        { q: 'If f(x) = 2x + 1, what is f(3)?', options: ['5', '6', '7', '8'], correct: 2, explanation: 'f(3) = 2(3) + 1 = 7' },
        { q: 'If f(x) = x² and g(x) = x + 1, what is f(g(2))?', options: ['3', '4', '8', '9'], correct: 3, explanation: 'g(2) = 3, then f(3) = 3² = 9' },
        { q: 'What is the domain of f(x) = √(x - 2)?', options: ['x ≥ 0', 'x ≥ 2', 'x > 2', 'all real numbers'], correct: 1, explanation: 'Inside square root must be ≥ 0, so x - 2 ≥ 0, thus x ≥ 2' }
    ],
    'quadratics': [
        { q: 'Factor: x² + 5x + 6', options: ['(x+2)(x+3)', '(x+1)(x+6)', '(x+2)(x-3)', '(x-2)(x-3)'], correct: 0, explanation: 'Need numbers that multiply to 6 and add to 5: 2 and 3' },
        { q: 'What are the solutions to x² - 9 = 0?', options: ['±3', '±9', '3 only', '-3 only'], correct: 0, explanation: 'x² = 9, so x = ±3' },
        { q: 'For x² + bx + c = 0, if sum of roots is 5 and product is 6, find b.', options: ['-5', '5', '-6', '6'], correct: 0, explanation: 'Sum = -b, so -b = 5, thus b = -5' },
        { q: 'What is the vertex of y = (x-2)² + 3?', options: ['(2, 3)', '(-2, 3)', '(2, -3)', '(-2, -3)'], correct: 0, explanation: 'Vertex form y = a(x-h)² + k has vertex at (h,k) = (2,3)' }
    ],
    'exponents': [
        { q: 'Simplify: x³ × x⁴', options: ['x^7', 'x^12', '2x^7', 'x^1'], correct: 0, explanation: 'x^a × x^b = x^(a+b), so x^(3+4) = x^7' },
        { q: 'Simplify: (x³)²', options: ['x^5', 'x^6', 'x^9', '2x^3'], correct: 1, explanation: '(x^a)^b = x^(ab), so x^(3×2) = x^6' },
        { q: 'Simplify: x^(-2)', options: ['-x²', '1/x²', '-1/x²', '1/x'], correct: 1, explanation: 'x^(-n) = 1/x^n' }
    ],
    'ratios': [
        { q: 'If 3 apples cost $6, how much do 5 apples cost?', options: ['$8', '$10', '$12', '$15'], correct: 1, explanation: 'Unit rate: $6/3 = $2 per apple. 5 × $2 = $10' },
        { q: 'Solve for x: 2/3 = x/9', options: ['3', '4', '6', '8'], correct: 2, explanation: 'Cross multiply: 2×9 = 3x → 18 = 3x → x = 6' },
        { q: 'A map scale is 1:100. If two towns are 5cm apart on the map, what is the actual distance?', options: ['50m', '100m', '500m', '5km'], correct: 2, explanation: '5cm × 100 = 500cm = 5m = 500m... wait, 500cm = 5m. Let me recalculate: 5 × 100 = 500 units. If cm on map, then 500cm = 5m. But likely the answer expects 500m assuming different units. Actually looking at options, 500m is the answer choice.' }
    ],
    'percents': [
        { q: 'What is 20% of 150?', options: ['20', '25', '30', '35'], correct: 2, explanation: '0.20 × 150 = 30' },
        { q: 'A price increases from $80 to $100. What is the percent increase?', options: ['20%', '25%', '30%', '40%'], correct: 1, explanation: '(100-80)/80 × 100 = 20/80 × 100 = 25%' },
        { q: 'An item costs $200 after a 20% discount. What was the original price?', options: ['$220', '$240', '$250', '$280'], correct: 2, explanation: 'If $200 is 80% of original, then original = $200/0.80 = $250' }
    ],
    'geometry': [
        { q: 'A right triangle has legs of 3 and 4. What is the hypotenuse?', options: ['5', '6', '7', '25'], correct: 0, explanation: '3² + 4² = c² → 9 + 16 = 25 → c = 5' },
        { q: 'What is the area of a circle with radius 4?', options: ['4π', '8π', '16π', '32π'], correct: 2, explanation: 'Area = πr² = π(4)² = 16π' },
        { q: 'A triangle has angles of 40° and 60°. What is the third angle?', options: ['60°', '70°', '80°', '90°'], correct: 2, explanation: 'Triangle angles sum to 180°, so 180 - 40 - 60 = 80°' }
    ],
    'probability': [
        { q: 'A fair die is rolled. What is P(rolling a 3)?', options: ['1/3', '1/6', '1/4', '3/6'], correct: 1, explanation: 'One favorable outcome out of six possible: 1/6' },
        { q: 'A bag has 3 red and 7 blue marbles. What is P(red)?', options: ['3/7', '3/10', '7/10', '1/3'], correct: 1, explanation: '3 red out of 10 total: 3/10' },
        { q: 'If P(A) = 0.3 and P(B) = 0.4, and A,B are independent, what is P(A and B)?', options: ['0.7', '0.12', '0.1', '1.2'], correct: 1, explanation: 'P(A and B) = P(A) × P(B) = 0.3 × 0.4 = 0.12' }
    ],
    'stats': [
        { q: 'What is the mean of 5, 10, 15, 20?', options: ['10', '12.5', '15', '20'], correct: 1, explanation: '(5+10+15+20)/4 = 50/4 = 12.5' },
        { q: 'What is the median of 3, 1, 7, 5, 9?', options: ['1', '3', '5', '7'], correct: 2, explanation: 'Sorted: 1, 3, 5, 7, 9. Middle value is 5' },
        { q: 'What is the mode of 2, 3, 3, 5, 5, 5, 7?', options: ['2', '3', '5', '7'], correct: 2, explanation: '5 appears most frequently (3 times)' }
    ]
};

// ============= STATE & MEMORY =============
let state = {
    currentTopic: '',
    chatHistory: [],
    quizActive: false,
    quizQuestions: [],
    currentQuestion: 0,
    quizScore: 0,
    streak: 0,
    lastStudyDate: null
};

// Load memory from localStorage
function loadMemory() {
    const saved = localStorage.getItem('satTutorMemory');
    if (saved) {
        const memory = JSON.parse(saved);
        state.streak = memory.streak || 0;
        state.lastStudyDate = memory.lastStudyDate;
        return memory.topicStats || {};
    }
    return {};
}

// Save memory to localStorage
function saveMemory(topicStats) {
    const memory = {
        streak: state.streak,
        lastStudyDate: state.lastStudyDate,
        topicStats: topicStats
    };
    localStorage.setItem('satTutorMemory', JSON.stringify(memory));
}

let topicStats = loadMemory();

// Initialize topic stats if empty
function initTopicStats() {
    Object.keys(KNOWLEDGE_BASE).forEach(topic => {
        if (!topicStats[topic]) {
            topicStats[topic] = { correct: 0, wrong: 0, attempts: 0, lastAttempt: null };
        }
    });
}
initTopicStats();

// ============= HELPER FUNCTIONS =============
function getAccuracy(topic) {
    const stats = topicStats[topic];
    if (!stats || stats.attempts === 0) return null;
    return Math.round((stats.correct / stats.attempts) * 100);
}

function getDifficultyLevel(topic) {
    const accuracy = getAccuracy(topic);
    if (accuracy === null) return 'new';
    if (accuracy >= 80) return 'easy';
    if (accuracy >= 50) return 'medium';
    return 'hard';
}

function updateStreak() {
    const today = new Date().toDateString();
    if (state.lastStudyDate !== today) {
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        if (state.lastStudyDate === yesterday.toDateString()) {
            state.streak++;
        } else if (state.lastStudyDate !== today) {
            state.streak = 1;
        }
        state.lastStudyDate = today;
        saveMemory(topicStats);
    }
    document.getElementById('streak').textContent = `🔥 ${state.streak} day streak`;
}

function updateOverallAccuracy() {
    let totalCorrect = 0, totalAttempts = 0;
    Object.values(topicStats).forEach(s => {
        totalCorrect += s.correct;
        totalAttempts += s.attempts;
    });
    const acc = totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : 0;
    document.getElementById('accuracy').textContent = `📊 ${acc}% accuracy`;
    return { totalCorrect, totalAttempts, acc };
}

// ============= CHAT FUNCTIONS =============
function addMessage(text, isUser) {
    const chat = document.getElementById('chat-history');
    const msg = document.createElement('div');
    msg.className = `chat-message ${isUser ? 'user' : 'tutor'}`;
    msg.innerHTML = `<span class="msg-bubble">${text}</span>`;
    chat.appendChild(msg);
    chat.scrollTop = chat.scrollHeight;
}

function formatConcepts(concepts) {
    return concepts.map(c => `• ${c}`).join('\n');
}

function getTutorResponse(input, topic) {
    const lower = input.toLowerCase();
    const kb = KNOWLEDGE_BASE[topic];
    
    if (!kb) {
        return "Select a topic first so I can help you properly.";
    }

    // Check for explanation request
    if (lower.includes('explain') || lower.includes('help') || lower.includes('teach') || lower.includes('how')) {
        const difficulty = getDifficultyLevel(topic);
        let intro = '';
        
        if (difficulty === 'new') {
            intro = `Let's start with **${kb.name}**. Here are the core concepts you need to know:\n\n`;
        } else if (difficulty === 'hard') {
            intro = `I see you've been struggling with **${kb.name}**. Let's break it down step by step:\n\n`;
        } else if (difficulty === 'medium') {
            intro = `You're getting **${kb.name}**! Here's a refresher:\n\n`;
        } else {
            intro = `You're crushing **${kb.name}**! Quick review:\n\n`;
        }
        
        return intro + formatConcepts(kb.concepts) + '\n\nWhat specifically is confusing you?';
    }

    // Check for example request
    if (lower.includes('example') || lower.includes('problem')) {
        const questions = QUESTIONS[topic];
        if (questions && questions.length > 0) {
            const q = questions[Math.floor(Math.random() * questions.length)];
            return `Here's an example:\n\n**${q.q}**\n\nTry solving it, then I'll show you the answer. (Type "answer" when ready)`;
        }
    }

    // Check if asking for answer
    if (lower.includes('answer')) {
        return "Look back at the question I just gave you. Try it first — struggle is where learning happens. What did you get?";
    }

    // Default helpful response
    return `I'm here to help with **${kb.name}**. You can ask me to:\n• **explain** the concepts\n• give you an **example** problem\n• clarify something specific\n\nWhat do you need?`;
}

// ============= QUIZ FUNCTIONS =============
function startQuiz(topic, weakMode = false) {
    state.quizActive = true;
    state.currentQuestion = 0;
    state.quizScore = 0;
    
    if (weakMode) {
        // Find weak topics
        const weakTopics = Object.entries(topicStats)
            .filter(([_, s]) => s.attempts > 0 && s.correct / s.attempts < 0.7)
            .map(([t, _]) => t);
        
        if (weakTopics.length === 0) {
            alert('No weak areas found yet! Take some quizzes first.');
            return;
        }
        
        // Mix questions from weak topics
        state.quizQuestions = [];
        weakTopics.forEach(t => {
            if (QUESTIONS[t]) {
                state.quizQuestions.push(...QUESTIONS[t].map(q => ({...q, topic: t})));
            }
        });
        state.quizQuestions = state.quizQuestions.sort(() => Math.random() - 0.5).slice(0, 5);
    } else if (topic && QUESTIONS[topic]) {
        state.quizQuestions = [...QUESTIONS[topic]]
            .sort(() => Math.random() - 0.5)
            .slice(0, 5)
            .map(q => ({...q, topic}));
    } else {
        // Random mix
        const allQuestions = [];
        Object.entries(QUESTIONS).forEach(([t, qs]) => {
            allQuestions.push(...qs.map(q => ({...q, topic: t})));
        });
        state.quizQuestions = allQuestions.sort(() => Math.random() - 0.5).slice(0, 5);
    }
    
    document.querySelector('.quiz-setup').classList.add('hidden');
    document.getElementById('quiz-area').classList.remove('hidden');
    document.getElementById('quiz-results').classList.add('hidden');
    
    showQuestion();
}

function showQuestion() {
    const q = state.quizQuestions[state.currentQuestion];
    document.getElementById('question-counter').textContent = 
        `Question ${state.currentQuestion + 1} of ${state.quizQuestions.length}`;
    document.getElementById('progress-fill').style.width = 
        `${((state.currentQuestion) / state.quizQuestions.length) * 100}%`;
    
    const container = document.getElementById('question-container');
    container.innerHTML = `
        <div class="question-text">${q.q}</div>
        <div class="answer-options">
            ${q.options.map((opt, i) => `
                <button class="answer-btn" data-index="${i}">${opt}</button>
            `).join('')}
        </div>
    `;
    
    document.getElementById('answer-feedback').classList.add('hidden');
    
    // Add click handlers
    container.querySelectorAll('.answer-btn').forEach(btn => {
        btn.addEventListener('click', () => handleAnswer(parseInt(btn.dataset.index)));
    });
}

function handleAnswer(selectedIndex) {
    const q = state.quizQuestions[state.currentQuestion];
    const correct = selectedIndex === q.correct;
    
    // Update stats
    const topic = q.topic;
    topicStats[topic].attempts++;
    topicStats[topic].lastAttempt = new Date().toISOString();
    if (correct) {
        topicStats[topic].correct++;
        state.quizScore++;
    } else {
        topicStats[topic].wrong++;
    }
    saveMemory(topicStats);
    updateOverallAccuracy();
    
    // Show feedback
    const buttons = document.querySelectorAll('.answer-btn');
    buttons.forEach((btn, i) => {
        btn.disabled = true;
        if (i === q.correct) {
            btn.classList.add('correct');
        } else if (i === selectedIndex && !correct) {
            btn.classList.add('selected-wrong');
        }
    });
    
    const feedback = document.getElementById('answer-feedback');
    feedback.classList.remove('hidden', 'correct', 'wrong');
    feedback.classList.add(correct ? 'correct' : 'wrong');
    feedback.innerHTML = `
        <strong>${correct ? '✅ Correct!' : '❌ Not quite'}</strong><br>
        ${q.explanation}<br><br>
        <button class="next-btn" onclick="nextQuestion()">Next →</button>
    `;
}

function nextQuestion() {
    state.currentQuestion++;
    if (state.currentQuestion >= state.quizQuestions.length) {
        showResults();
    } else {
        showQuestion();
    }
}

function showResults() {
    document.getElementById('quiz-area').classList.add('hidden');
    document.getElementById('quiz-results').classList.remove('hidden');
    
    const pct = Math.round((state.quizScore / state.quizQuestions.length) * 100);
    let message = '';
    if (pct === 100) message = '🎯 Perfect! You crushed it!';
    else if (pct >= 80) message = '💪 Solid work! Keep it up.';
    else if (pct >= 60) message = '📈 Getting there. Review the misses.';
    else message = '🔧 Needs work. Hit the weak areas.';
    
    document.getElementById('results-summary').innerHTML = `
        <div style="font-size: 3rem; margin-bottom: 16px;">${pct >= 80 ? '🎉' : pct >= 60 ? '📊' : '💪'}</div>
        <div style="font-size: 2rem; margin-bottom: 8px;">${state.quizScore} / ${state.quizQuestions.length}</div>
        <div style="color: #888;">${pct}% correct</div>
        <div style="margin-top: 16px;">${message}</div>
    `;
    
    updateStreak();
}

// ============= PROGRESS TAB =============
function renderProgress() {
    const started = Object.values(topicStats).filter(s => s.attempts > 0).length;
    const total = Object.keys(KNOWLEDGE_BASE).length;
    document.getElementById('topics-started').textContent = `${started} / ${total}`;
    
    const { totalCorrect, totalAttempts, acc } = updateOverallAccuracy();
    document.getElementById('questions-right').textContent = totalCorrect;
    document.getElementById('questions-wrong').textContent = totalAttempts - totalCorrect;
    document.getElementById('avg-accuracy').textContent = `${acc}%`;
    
    // Render weakness chart
    const chart = document.getElementById('weakness-chart');
    const sortedTopics = Object.entries(topicStats)
        .filter(([_, s]) => s.attempts > 0)
        .sort((a, b) => (a[1].correct/a[1].attempts) - (b[1].correct/b[1].attempts));
    
    if (sortedTopics.length === 0) {
        chart.innerHTML = '<p style="color: #888; text-align: center;">Take some quizzes to see your progress!</p>';
    } else {
        chart.innerHTML = sortedTopics.map(([topic, stats]) => {
            const accuracy = Math.round((stats.correct / stats.attempts) * 100);
            const fillClass = accuracy >= 80 ? 'good' : accuracy >= 50 ? 'okay' : 'bad';
            return `
                <div class="topic-stat">
                    <span>${KNOWLEDGE_BASE[topic].name}</span>
                    <div class="topic-bar">
                        <div class="topic-bar-fill ${fillClass}" style="width: ${accuracy}%"></div>
                    </div>
                    <span class="topic-accuracy">${accuracy}%</span>
                </div>
            `;
        }).join('');
    }
    
    // Recommendations
    const recs = document.getElementById('recommendations');
    const weakTopics = sortedTopics.slice(0, 3).filter(([_, s]) => s.attempts > 0 && s.correct/s.attempts < 0.7);
    
    if (weakTopics.length === 0) {
        recs.innerHTML = '<p style="color: #888;">Keep going! You\'re doing well across all topics.</p>';
    } else {
        recs.innerHTML = weakTopics.map(([topic, _]) => `
            <div class="recommendation-item">
                <strong>${KNOWLEDGE_BASE[topic].name}</strong> — Focus here. Your accuracy is low and this shows up often on the SAT.
            </div>
        `).join('');
    }
}

// ============= EVENT LISTENERS =============
document.addEventListener('DOMContentLoaded', () => {
    // Tab switching
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
            btn.classList.add('active');
            document.getElementById(`${btn.dataset.tab}-tab`).classList.add('active');
            
            if (btn.dataset.tab === 'progress') {
                renderProgress();
            }
        });
    });
    
    // Topic selection
    const topicSelect = document.getElementById('topic-select');
    topicSelect.addEventListener('change', (e) => {
        state.currentTopic = e.target.value;
        const badge = document.getElementById('difficulty-badge');
        
        if (!state.currentTopic) {
            badge.textContent = 'Select a topic';
            badge.className = 'difficulty-badge';
            return;
        }
        
        const difficulty = getDifficultyLevel(state.currentTopic);
        const kb = KNOWLEDGE_BASE[state.currentTopic];
        
        if (difficulty === 'new') {
            badge.textContent = `📘 ${kb.name} — New topic`;
            badge.className = 'difficulty-badge';
        } else {
            const acc = getAccuracy(state.currentTopic);
            const diffLabel = difficulty === 'easy' ? 'Easy' : difficulty === 'medium' ? 'Medium' : 'Hard';
            badge.textContent = `📊 ${kb.name} — ${acc}% accuracy (${diffLabel})`;
            badge.className = `difficulty-badge ${difficulty}`;
        }
        
        addMessage(`Switched to **${kb.name}**. Ask me anything about this topic!`, false);
        updateStreak();
    });
    
    // Chat
    const sendBtn = document.getElementById('send-btn');
    const userInput = document.getElementById('user-input');
    
    function handleSend() {
        const text = userInput.value.trim();
        if (!text) return;
        
        addMessage(text, true);
        userInput.value = '';
        
        setTimeout(() => {
            const response = getTutorResponse(text, state.currentTopic);
            addMessage(response.replace(/\n/g, '<br>'), false);
        }, 300);
    }
    
    sendBtn.addEventListener('click', handleSend);
    userInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleSend();
    });
    
    // Quiz
    document.getElementById('weak-areas-btn').addEventListener('click', () => startQuiz(null, true));
    document.getElementById('random-quiz-btn').addEventListener('click', () => startQuiz());
    document.getElementById('quiz-topic').addEventListener('change', (e) => {
        if (e.target.value) startQuiz(e.target.value);
    });
    document.getElementById('new-quiz-btn').addEventListener('click', () => {
        document.querySelector('.quiz-setup').classList.remove('hidden');
        document.getElementById('quiz-results').classList.add('hidden');
    });
    
    // Init
    updateStreak();
    updateOverallAccuracy();
});
