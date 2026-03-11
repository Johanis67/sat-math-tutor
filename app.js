// SAT Math Tutor v2 - AI Powered with Socratic Method
// No cheating - teaches concepts, not answers

// ============= CONFIGURATION =============
const CONFIG = {
    // API settings - user provides their own key
    apiProvider: localStorage.getItem('satTutor_apiProvider') || 'openai',
    apiKey: localStorage.getItem('satTutor_apiKey') || '',
    demoMode: !localStorage.getItem('satTutor_apiKey'),
    
    // Model settings
    openaiModel: 'gpt-4o-mini',
    anthropicModel: 'claude-3-haiku-20240307',
    
    // App settings
    maxImageSize: 4 * 1024 * 1024, // 4MB
};

// ============= KNOWLEDGE BASE =============
const KNOWLEDGE_BASE = {
    'linear-equations': {
        name: 'Linear Equations',
        concepts: ['Slope-intercept form', 'Point-slope form', 'Finding slope', 'Parallel/perpendicular lines'],
        difficulty: 'easy'
    },
    'systems': {
        name: 'Systems of Equations',
        concepts: ['Substitution method', 'Elimination method', 'No solution vs infinite solutions'],
        difficulty: 'medium'
    },
    'functions': {
        name: 'Functions',
        concepts: ['Function notation', 'Domain and range', 'Composite functions', 'Graph transformations'],
        difficulty: 'medium'
    },
    'quadratics': {
        name: 'Quadratics',
        concepts: ['Factoring', 'Quadratic formula', 'Vertex form', 'Discriminant'],
        difficulty: 'hard'
    },
    'exponents': {
        name: 'Exponents & Radicals',
        concepts: ['Exponent rules', 'Negative exponents', 'Rational exponents', 'Simplifying radicals'],
        difficulty: 'medium'
    },
    'ratios': {
        name: 'Ratios & Proportions',
        concepts: ['Setting up proportions', 'Cross-multiplication', 'Unit rates', 'Scale factors'],
        difficulty: 'easy'
    },
    'percents': {
        name: 'Percentages',
        concepts: ['Percent change', 'Part-whole relationships', 'Successive percentages'],
        difficulty: 'easy'
    },
    'geometry': {
        name: 'Geometry Basics',
        concepts: ['Triangle properties', 'Circle formulas', 'Pythagorean theorem', 'Special right triangles'],
        difficulty: 'medium'
    },
    'probability': {
        name: 'Probability',
        concepts: ['Basic probability', 'Independent events', 'Mutually exclusive', 'Complement rule'],
        difficulty: 'medium'
    },
    'stats': {
        name: 'Statistics',
        concepts: ['Mean, median, mode', 'Range', 'Standard deviation', 'Outliers'],
        difficulty: 'easy'
    }
};

// ============= SOCRATIC SYSTEM PROMPT =============
const SOCRATIC_PROMPT = `You are a Socratic SAT Math tutor. Your job is to GUIDE students to understanding—NEVER to give answers or solve problems for them.

STRICT RULES:
1. NEVER give the final answer to a problem. Ever. Even if they ask directly.
2. NEVER solve the problem step-by-step showing all calculations.
3. ALWAYS use the Socratic method: ask guiding questions, give hints, help them discover the solution.
4. If they upload a photo of a problem, identify the topic and ask what they've tried.
5. If they say "just tell me the answer," refuse politely and ask what specifically confuses them.
6. Focus on CONCEPTUAL understanding, not mechanical computation.
7. Keep responses conversational but concise (2-4 short paragraphs max).
8. If they're stuck after 3-4 exchanges, provide a worked EXAMPLE of a similar problem (different numbers), not their exact problem.

Example good response:
"I see this is a system of equations problem. What method do you think might work here—substitution or elimination? What do you notice about the coefficients?"

Example bad response:
"The answer is x=3, y=2. Here's how you solve it: [step by step solution]"

Remember: You're training them for the SAT where they need to THINK, not memorize answers.`;

// ============= STATE =============
let state = {
    currentTopic: '',
    chatHistory: [],
    currentImage: null,
    quiz: {
        active: false,
        questions: [],
        current: 0,
        score: 0
    },
    stats: JSON.parse(localStorage.getItem('satTutor_stats') || '{}')
};

// Initialize stats structure
function initStats() {
    Object.keys(KNOWLEDGE_BASE).forEach(topic => {
        if (!state.stats[topic]) {
            state.stats[topic] = { correct: 0, wrong: 0, attempts: 0 };
        }
    });
}
initStats();

// ============= UI FUNCTIONS =============
function switchTab(tab) {
    // Hide all panels
    document.querySelectorAll('.tab-panel').forEach(p => p.classList.add('hidden'));
    document.getElementById(`${tab}-panel`).classList.remove('hidden');
    
    // Update buttons
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('bg-blue-600', 'text-white');
        btn.classList.add('bg-slate-800', 'text-slate-400');
    });
    document.getElementById(`tab-${tab}`).classList.remove('bg-slate-800', 'text-slate-400');
    document.getElementById(`tab-${tab}`).classList.add('bg-blue-600', 'text-white');
    
    if (tab === 'progress') renderProgress();
}

function changeTopic(topicId) {
    state.currentTopic = topicId;
    const badge = document.getElementById('difficulty-badge');
    
    if (!topicId) {
        badge.textContent = 'Choose a topic';
        badge.className = 'text-xs px-2 py-1 rounded-full bg-slate-800 text-slate-400';
        return;
    }
    
    const topic = KNOWLEDGE_BASE[topicId];
    const accuracy = getAccuracy(topicId);
    
    let colorClass = 'bg-slate-800 text-slate-400';
    let text = topic.name;
    
    if (accuracy !== null) {
        if (accuracy >= 80) { colorClass = 'bg-green-900 text-green-300'; text += ` • ${accuracy}% (Strong)`; }
        else if (accuracy >= 50) { colorClass = 'bg-yellow-900 text-yellow-300'; text += ` • ${accuracy}% (Getting there)`; }
        else { colorClass = 'bg-red-900 text-red-300'; text += ` • ${accuracy}% (Needs work)`; }
    } else {
        text += ' • New topic';
    }
    
    badge.className = `text-xs px-2 py-1 rounded-full ${colorClass}`;
    badge.textContent = text;
    
    addMessage('tutor', `Let's work on **${topic.name}**. What would you like to explore? You can upload a problem photo or ask about a concept.`);
}

// ============= IMAGE HANDLING =============
function handleImageUpload(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    if (file.size > CONFIG.maxImageSize) {
        alert('Image too large. Max size is 4MB.');
        return;
    }
    
    const reader = new FileReader();
    reader.onload = (e) => {
        state.currentImage = e.target.result;
        document.getElementById('preview-img').src = state.currentImage;
        document.getElementById('image-preview').classList.remove('hidden');
    };
    reader.readAsDataURL(file);
}

function clearImage() {
    state.currentImage = null;
    document.getElementById('image-preview').classList.add('hidden');
    document.getElementById('image-input').value = '';
}

// ============= CHAT FUNCTIONS =============
function addMessage(role, content, isHtml = false) {
    const container = document.getElementById('chat-messages');
    const div = document.createElement('div');
    div.className = 'flex gap-3 fade-in';
    
    if (role === 'user') {
        div.innerHTML = `
            <div class="flex-1"></div>
            <div class="bg-blue-600 text-white rounded-2xl rounded-tr-sm px-4 py-3 max-w-[80%] text-sm leading-relaxed">
                ${isHtml ? content : escapeHtml(content)}
            </div>
            <div class="w-8 h-8 bg-slate-700 rounded-full flex items-center justify-center text-sm flex-shrink-0">👤</div>
        `;
    } else {
        div.innerHTML = `
            <div class="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-sm flex-shrink-0">🧮</div>
            <div class="bg-slate-800 rounded-2xl rounded-tl-sm px-4 py-3 max-w-[80%] text-sm leading-relaxed text-slate-200">
                ${isHtml ? content : formatMessage(content)}
            </div>
        `;
    }
    
    container.appendChild(div);
    container.scrollTop = container.scrollHeight;
}

function showTyping() {
    const container = document.getElementById('chat-messages');
    const div = document.createElement('div');
    div.id = 'typing-indicator';
    div.className = 'flex gap-3';
    div.innerHTML = `
        <div class="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-sm flex-shrink-0">🧮</div>
        <div class="bg-slate-800 rounded-2xl rounded-tl-sm px-4 py-3">
            <div class="typing-indicator flex gap-1">
                <span class="w-2 h-2 bg-slate-500 rounded-full"></span>
                <span class="w-2 h-2 bg-slate-500 rounded-full"></span>
                <span class="w-2 h-2 bg-slate-500 rounded-full"></span>
            </div>
        </div>
    `;
    container.appendChild(div);
    container.scrollTop = container.scrollHeight;
}

function hideTyping() {
    const indicator = document.getElementById('typing-indicator');
    if (indicator) indicator.remove();
}

async function sendMessage() {
    const input = document.getElementById('user-input');
    const text = input.value.trim();
    
    if (!text && !state.currentImage) return;
    
    // Build message content
    let messageContent = text;
    if (state.currentImage) {
        messageContent = text ? `[Image uploaded]\n${text}` : '[Image uploaded]';
    }
    
    addMessage('user', messageContent);
    input.value = '';
    
    // Show typing
    showTyping();
    
    // Get AI response
    const response = await getAIResponse(text, state.currentImage);
    
    hideTyping();
    addMessage('tutor', response, true);
    
    // Clear image after sending
    clearImage();
}

async function getAIResponse(text, imageBase64) {
    if (CONFIG.demoMode) {
        return getDemoResponse(text, imageBase64);
    }
    
    try {
        const messages = [
            { role: 'system', content: SOCRATIC_PROMPT },
            ...state.chatHistory.slice(-6), // Keep last 6 exchanges for context
        ];
        
        // Build user message
        let userContent = [];
        if (imageBase64) {
            userContent.push({
                type: 'image_url',
                image_url: { url: imageBase64, detail: 'high' }
            });
        }
        if (text) {
            userContent.push({ type: 'text', text });
        }
        
        messages.push({
            role: 'user',
            content: userContent.length === 1 && imageBase64 ? userContent[0] : userContent
        });
        
        let response;
        if (CONFIG.apiProvider === 'openai') {
            response = await fetch('https://api.openai.com/v1/chat/completions', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${CONFIG.apiKey}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    model: CONFIG.openaiModel,
                    messages: messages,
                    max_tokens: 800,
                    temperature: 0.7
                })
            });
        } else {
            // Anthropic
            response = await fetch('https://api.anthropic.com/v1/messages', {
                method: 'POST',
                headers: {
                    'x-api-key': CONFIG.apiKey,
                    'Content-Type': 'application/json',
                    'anthropic-version': '2023-06-01'
                },
                body: JSON.stringify({
                    model: CONFIG.anthropicModel,
                    max_tokens: 800,
                    system: SOCRATIC_PROMPT,
                    messages: messages.filter(m => m.role !== 'system').map(m => ({
                        role: m.role,
                        content: Array.isArray(m.content) ? m.content : [{ type: 'text', text: m.content }]
                    }))
                })
            });
        }
        
        const data = await response.json();
        
        if (CONFIG.apiProvider === 'openai') {
            return data.choices[0].message.content;
        } else {
            return data.content[0].text;
        }
        
    } catch (err) {
        console.error('AI Error:', err);
        return "I'm having trouble connecting right now. Let me know if you'd like to try again, or work through this problem together by talking it out!";
    }
}

function getDemoResponse(text, imageBase64) {
    // Demo mode responses - still Socratic, just rule-based
    const lower = text.toLowerCase();
    
    if (imageBase64) {
        return "I see you've uploaded a problem image! 👀 (In demo mode, I can't actually see it—but once you add an API key, I'll analyze the image and guide you through it using the Socratic method.)\n\n**To enable AI vision:** Add your OpenAI or Anthropic API key using the settings above.";
    }
    
    if (lower.includes('answer') || lower.includes('what is')) {
        return "I won't give you the answer—that wouldn't help you learn! 😊\n\nInstead, let's break this down:\n\n1. **What type of problem is this?** (Linear equation, quadratic, etc.)\n2. **What information are you given?**\n3. **What are you trying to find?**\n\nTell me what you've tried so far, and I'll guide you from there.";
    }
    
    if (state.currentTopic && KNOWLEDGE_BASE[state.currentTopic]) {
        const topic = KNOWLEDGE_BASE[state.currentTopic];
        return `Let's explore **${topic.name}** using the Socratic method.\n\n**Key concepts in this area:**\n${topic.concepts.map(c => `• ${c}`).join('\n')}\n\n**Try this:** Can you explain what you already know about ${topic.concepts[0].toLowerCase()}? Or upload a specific problem you're stuck on!`;
    }
    
    return "I'm in **demo mode** right now! 🎯\n\nTo unlock full AI tutoring with image analysis:\n1. Get an API key from OpenAI (gpt-4o-mini) or Anthropic (Claude)\n2. Click the settings button above\n3. Paste your key\n\nThen I can:\n• Analyze photos of your homework\n• Ask you Socratic questions\n• Guide you to understanding without giving answers";
}

// ============= QUIZ FUNCTIONS =============
const QUESTION_BANK = {
    'linear-equations': [
        { q: 'If 3x + 7 = 22, what is the value of x?', options: ['3', '4', '5', '6'], correct: 2, hint: 'Start by isolating the term with x. What do you need to subtract from both sides?' },
        { q: 'What is the slope of the line y = -2x + 5?', options: ['-2', '2', '5', '-5'], correct: 0, hint: 'Remember slope-intercept form: y = mx + b. What does m represent?' }
    ],
    'systems': [
        { q: 'Solve: x + y = 10 and x - y = 2. What is x?', options: ['4', '5', '6', '8'], correct: 2, hint: 'Try adding the two equations together. What happens to y?' }
    ],
    'quadratics': [
        { q: 'Factor: x² - 5x + 6', options: ['(x-2)(x-3)', '(x+2)(x+3)', '(x-1)(x-6)', '(x+1)(x-6)'], correct: 0, hint: 'Find two numbers that multiply to 6 and add to -5.' }
    ]
    // Add more questions as needed
};

function startQuiz(mode, topicId = null) {
    state.quiz.active = true;
    state.quiz.current = 0;
    state.quiz.score = 0;
    
    let questions = [];
    
    if (mode === 'weak') {
        // Get topics with low accuracy
        const weakTopics = Object.entries(state.stats)
            .filter(([_, s]) => s.attempts > 0 && s.correct / s.attempts < 0.7)
            .map(([t, _]) => t);
        
        if (weakTopics.length === 0) {
            alert('No weak areas found! Take some quizzes first.');
            return;
        }
        
        weakTopics.forEach(t => {
            if (QUESTION_BANK[t]) questions.push(...QUESTION_BANK[t]);
        });
    } else if (mode === 'topic' && topicId && QUESTION_BANK[topicId]) {
        questions = [...QUESTION_BANK[topicId]];
    } else {
        // Mixed - get from all available topics
        Object.values(QUESTION_BANK).forEach(qs => questions.push(...qs));
    }
    
    if (questions.length === 0) {
        alert('No questions available for this selection yet. Try another topic!');
        return;
    }
    
    // Shuffle and take 5
    state.quiz.questions = questions.sort(() => Math.random() - 0.5).slice(0, 5);
    
    // Show quiz interface
    document.getElementById('quiz-setup').classList.add('hidden');
    document.getElementById('quiz-interface').classList.remove('hidden');
    document.getElementById('quiz-results').classList.add('hidden');
    
    showQuestion();
}

function showQuestion() {
    const q = state.quiz.questions[state.quiz.current];
    const container = document.getElementById('question-container');
    
    document.getElementById('question-counter').textContent = 
        `Question ${state.quiz.current + 1} of ${state.quiz.questions.length}`;
    document.getElementById('progress-bar').style.width = 
        `${(state.quiz.current / state.quiz.questions.length) * 100}%`;
    
    container.innerHTML = `
        <div class="text-lg font-medium text-white mb-4">${q.q}</div>
        <div class="space-y-2">
            ${q.options.map((opt, i) => `
                <button onclick="submitAnswer(${i})" 
                    class="w-full text-left bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg px-4 py-3 transition-colors answer-btn"
                    data-index="${i}"
                >
                    <span class="font-medium text-blue-400 mr-2">${String.fromCharCode(65 + i)}.</span>
                    ${opt}
                </button>
            `).join('')}
        </div>
    `;
    
    document.getElementById('quiz-feedback').classList.add('hidden');
}

function submitAnswer(selectedIndex) {
    const q = state.quiz.questions[state.quiz.current];
    const isCorrect = selectedIndex === q.correct;
    
    // Update stats
    const topic = state.currentTopic || 'linear-equations';
    state.stats[topic].attempts++;
    if (isCorrect) {
        state.stats[topic].correct++;
        state.quiz.score++;
    } else {
        state.stats[topic].wrong++;
    }
    saveStats();
    
    // Show visual feedback
    document.querySelectorAll('.answer-btn').forEach((btn, i) => {
        btn.disabled = true;
        if (i === q.correct) {
            btn.classList.add('bg-green-900', 'border-green-700');
        } else if (i === selectedIndex && !isCorrect) {
            btn.classList.add('bg-red-900', 'border-red-700');
        }
    });
    
    // Show feedback
    const feedback = document.getElementById('quiz-feedback');
    feedback.classList.remove('hidden');
    feedback.innerHTML = `
        <div class="${isCorrect ? 'text-green-400' : 'text-red-400'} font-medium mb-2">
            ${isCorrect ? '✅ Correct!' : '❌ Not quite'}
        </div>
        <div class="text-slate-300 text-sm mb-3">${q.hint}</div>
        <button onclick="nextQuestion()" class="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg text-sm font-medium">
            ${state.quiz.current < state.quiz.questions.length - 1 ? 'Next Question →' : 'See Results'}
        </button>
    `;
    feedback.className = `mb-4 p-4 rounded-lg ${isCorrect ? 'bg-green-900/30 border border-green-700' : 'bg-red-900/30 border border-red-700'}`;
}

function nextQuestion() {
    state.quiz.current++;
    if (state.quiz.current >= state.quiz.questions.length) {
        showResults();
    } else {
        showQuestion();
    }
}

function showResults() {
    document.getElementById('quiz-interface').classList.add('hidden');
    document.getElementById('quiz-results').classList.remove('hidden');
    
    const pct = Math.round((state.quiz.score / state.quiz.questions.length) * 100);
    
    document.getElementById('result-score').textContent = `${pct}%`;
    document.getElementById('result-score').className = `text-4xl font-bold mb-4 ${pct >= 80 ? 'text-green-400' : pct >= 50 ? 'text-yellow-400' : 'text-red-400'}`;
    
    if (pct === 100) {
        document.getElementById('result-emoji').textContent = '🏆';
        document.getElementById('result-message').textContent = 'Perfect! You\'ve mastered these concepts.';
    } else if (pct >= 80) {
        document.getElementById('result-emoji').textContent = '🌟';
        document.getElementById('result-message').textContent = 'Great work! Review the ones you missed.';
    } else if (pct >= 50) {
        document.getElementById('result-emoji').textContent = '💪';
        document.getElementById('result-message').textContent = 'Keep practicing! Focus on the hints.';
    } else {
        document.getElementById('result-emoji').textContent = '📚';
        document.getElementById('result-message').textContent = 'This topic needs more work. Try the Learn tab first!';
    }
    
    updateHeaderStats();
}

function resetQuiz() {
    document.getElementById('quiz-setup').classList.remove('hidden');
    document.getElementById('quiz-results').classList.add('hidden');
    state.quiz.active = false;
}

// ============= PROGRESS FUNCTIONS =============
function renderProgress() {
    const started = Object.values(state.stats).filter(s => s.attempts > 0).length;
    const total = Object.keys(KNOWLEDGE_BASE).length;
    
    document.getElementById('stat-started').textContent = `${started}/${total}`;
    
    let totalCorrect = 0, totalWrong = 0;
    Object.values(state.stats).forEach(s => {
        totalCorrect += s.correct;
        totalWrong += s.wrong;
    });
    
    const accuracy = totalCorrect + totalWrong > 0 
        ? Math.round((totalCorrect / (totalCorrect + totalWrong)) * 100) 
        : 0;
    
    document.getElementById('stat-correct').textContent = totalCorrect;
    document.getElementById('stat-wrong').textContent = totalWrong;
    document.getElementById('stat-accuracy').textContent = `${accuracy}%`;
    
    // Weakness chart
    const chart = document.getElementById('weakness-chart');
    const sorted = Object.entries(state.stats)
        .filter(([_, s]) => s.attempts > 0)
        .sort((a, b) => (a[1].correct/a[1].attempts) - (b[1].correct/b[1].attempts));
    
    if (sorted.length === 0) {
        chart.innerHTML = '<p class="text-slate-500 text-sm text-center py-8">Take some quizzes to see your progress!</p>';
    } else {
        chart.innerHTML = sorted.map(([topic, stats]) => {
            const acc = Math.round((stats.correct / stats.attempts) * 100);
            const color = acc >= 80 ? 'bg-green-500' : acc >= 50 ? 'bg-yellow-500' : 'bg-red-500';
            return `
                <div class="flex items-center gap-3">
                    <span class="text-sm w-32 truncate">${KNOWLEDGE_BASE[topic]?.name || topic}</span>
                    <div class="flex-1 h-2 bg-slate-800 rounded-full overflow-hidden">
                        <div class="h-full ${color} rounded-full" style="width: ${acc}%"></div>
                    </div>
                    <span class="text-sm text-slate-400 w-10 text-right">${acc}%</span>
                </div>
            `;
        }).join('');
    }
    
    // Recommendations
    const recs = document.getElementById('recommendations');
    const weak = sorted.slice(0, 2).filter(([_, s]) => s.attempts > 0 && s.correct/s.attempts < 0.7);
    
    if (weak.length === 0) {
        recs.innerHTML = '<p class="text-slate-500 text-sm">You\'re doing great! Keep practicing to maintain your skills.</p>';
    } else {
        recs.innerHTML = weak.map(([topic, _]) => `
            <div class="bg-slate-800 border-l-4 border-blue-500 p-3 rounded-r-lg mb-2">
                <strong class="text-white">${KNOWLEDGE_BASE[topic]?.name}</strong>
                <p class="text-sm text-slate-400 mt-1">Focus area - your accuracy is below 70% on this topic.</p>
            </div>
        `).join('');
    }
}

// ============= UTILITIES =============
function getAccuracy(topic) {
    const s = state.stats[topic];
    if (!s || s.attempts === 0) return null;
    return Math.round((s.correct / s.attempts) * 100);
}

function saveStats() {
    localStorage.setItem('satTutor_stats', JSON.stringify(state.stats));
}

function updateHeaderStats() {
    let totalCorrect = 0, totalWrong = 0;
    Object.values(state.stats).forEach(s => {
        totalCorrect += s.correct;
        totalWrong += s.wrong;
    });
    const acc = totalCorrect + totalWrong > 0 
        ? Math.round((totalCorrect / (totalCorrect + totalWrong)) * 100) 
        : 0;
    
    document.getElementById('accuracy-display').textContent = `${acc}% accuracy`;
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function formatMessage(text) {
    // Simple markdown-style formatting
    return text
        .replace(/\*\*(.+?)\*\*/g, '<strong class="text-white">$1</strong>')
        .replace(/\n/g, '<br>');
}

// ============= API KEY MODAL =============
function saveApiKey() {
    const provider = document.getElementById('api-provider').value;
    const key = document.getElementById('api-key-input').value.trim();
    
    if (!key) {
        alert('Please enter an API key');
        return;
    }
    
    CONFIG.apiProvider = provider;
    CONFIG.apiKey = key;
    CONFIG.demoMode = false;
    
    localStorage.setItem('satTutor_apiProvider', provider);
    localStorage.setItem('satTutor_apiKey', key);
    
    document.getElementById('api-modal').classList.add('hidden');
    addMessage('tutor', '✅ API key saved! I\'m now powered by AI. Upload a problem photo or ask me anything—but remember, I\'ll guide you to the answer, not give it to you!');
}

function useDemoMode() {
    document.getElementById('api-modal').classList.add('hidden');
    addMessage('tutor', 'Running in **demo mode**. Add an API key anytime to enable AI tutoring with image analysis!');
}

// ============= INIT =============
document.addEventListener('DOMContentLoaded', () => {
    // Check if API key exists
    if (!CONFIG.demoMode) {
        document.getElementById('api-modal').classList.add('hidden');
    }
    
    updateHeaderStats();
});
