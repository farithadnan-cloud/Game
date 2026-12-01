// Quiz Master Game Engine
class QuizGame {
    constructor() {
        this.currentQuestions = [];
        this.currentIndex = 0;
        this.score = 0;
        this.streak = 0;
        this.timer = null;
        this.timeLeft = 20;
        this.totalTime = 20;
        this.selectedWorld = 'semua';
        this.selectedYear = 'Semua';
    }

    start(world = 'semua', year = 'Semua') {
        this.selectedWorld = world;
        this.selectedYear = year;
        this.currentIndex = 0;
        this.score = 0;
        this.streak = 0;

        let pool = [...QUIZ_QUESTIONS];
        if (world !== 'semua') {
            pool = pool.filter(q => q.world === world);
        }
        if (year !== 'Semua') {
            pool = pool.filter(q => q.year === year || !q.year);
        }
        if (pool.length === 0) pool = [...QUIZ_QUESTIONS];

        // Shuffle questions
        this.currentQuestions = pool.sort(() => Math.random() - 0.5).slice(0, 10);
        this.renderQuestion();
    }

    renderQuestion() {
        if (this.currentIndex >= this.currentQuestions.length) {
            this.finishQuiz();
            return;
        }

        const q = this.currentQuestions[this.currentIndex];
        const container = document.getElementById('game-play-area');
        if (!container) return;

        this.timeLeft = 20;
        clearInterval(this.timer);

        const currentWorldObj = WORLDS.find(w => w.id === q.world) || { name: 'Dunia Pengetahuan', icon: '🌟' };

        container.innerHTML = `
            <div class="quiz-container">
                <div class="quiz-topbar">
                    <div class="badge-world" style="background: ${currentWorldObj.color || '#3b82f6'}">
                        <span>${currentWorldObj.icon}</span> ${currentWorldObj.name} • ${q.year || 'Tahap 1'}
                    </div>
                    <div class="quiz-progress-text">Soalan ${this.currentIndex + 1} / ${this.currentQuestions.length}</div>
                    <div class="quiz-score-pill">🏆 ${this.score} markah</div>
                </div>

                <div class="timer-bar-wrapper">
                    <div id="timer-bar" class="timer-bar-fill" style="width: 100%;"></div>
                </div>

                <div class="quiz-card">
                    <div class="quiz-question-header">
                        <div class="quiz-icon-display">${q.imageIcon || '❓'}</div>
                        <h2 class="quiz-question-text" id="quiz-question-text">${q.question}</h2>
                        <button class="btn-sound-read" id="btn-read-aloud" title="Dengar Soalan">
                            🔊 Dengar Soalan
                        </button>
                    </div>

                    <div class="quiz-options-grid" id="quiz-options">
                        ${q.options.map((opt, idx) => `
                            <button class="quiz-option-btn" data-index="${idx}">
                                <span class="option-label">${['A', 'B', 'C', 'D'][idx]}</span>
                                <span class="option-content">${opt}</span>
                            </button>
                        `).join('')}
                    </div>

                    <div id="quiz-feedback" class="quiz-feedback-box hidden">
                        <div id="feedback-message" class="feedback-msg"></div>
                        <div id="feedback-explanation" class="feedback-exp"></div>
                        <button id="btn-next-question" class="btn-primary mt-3">Soalan Seterusnya ➡️</button>
                    </div>
                </div>
            </div>
        `;

        // Event listener for Read Aloud
        document.getElementById('btn-read-aloud').addEventListener('click', () => {
            sounds.speakText(q.question);
        });

        // Event listeners for options
        const optButtons = container.querySelectorAll('.quiz-option-btn');
        optButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const idx = parseInt(btn.getAttribute('data-index'), 10);
                this.selectAnswer(idx, optButtons);
            });
        });

        // Start timer
        this.startTimer();
    }

    startTimer() {
        const bar = document.getElementById('timer-bar');
        this.timer = setInterval(() => {
            this.timeLeft--;
            if (bar) {
                const pct = (this.timeLeft / this.totalTime) * 100;
                bar.style.width = `${pct}%`;
                if (pct <= 30) {
                    bar.style.backgroundColor = '#ff4757';
                } else if (pct <= 60) {
                    bar.style.backgroundColor = '#ffa502';
                } else {
                    bar.style.backgroundColor = '#2ed573';
                }
            }

            if (this.timeLeft <= 0) {
                clearInterval(this.timer);
                this.timeOut();
            }
        }, 1000);
    }

    selectAnswer(selectedIdx, buttons) {
        clearInterval(this.timer);
        buttons.forEach(b => b.disabled = true);

        const q = this.currentQuestions[this.currentIndex];
        const isCorrect = selectedIdx === q.answer;

        const feedbackBox = document.getElementById('quiz-feedback');
        const feedbackMsg = document.getElementById('feedback-message');
        const feedbackExp = document.getElementById('feedback-explanation');
        const nextBtn = document.getElementById('btn-next-question');

        feedbackBox.classList.remove('hidden');

        if (isCorrect) {
            sounds.playCorrect();
            this.streak++;
            const pointsEarned = 10 + Math.floor(this.timeLeft * 0.5) + (this.streak > 1 ? 5 : 0);
            this.score += pointsEarned;

            buttons[selectedIdx].classList.add('correct');
            feedbackMsg.innerHTML = `🎉 <strong>TAHNIAH! JAWAPAN TEPAT!</strong> (+${pointsEarned} markah)`;
            feedbackMsg.className = 'feedback-msg text-success';
        } else {
            sounds.playWrong();
            this.streak = 0;
            if (selectedIdx !== -1) buttons[selectedIdx].classList.add('wrong');
            buttons[q.answer].classList.add('correct');
            feedbackMsg.innerHTML = `💡 <strong>HAMPIR TEPAT!</strong> Jawapan betul ialah ${['A', 'B', 'C', 'D'][q.answer]}: "${q.options[q.answer]}"`;
            feedbackMsg.className = 'feedback-msg text-warning';
        }

        feedbackExp.textContent = q.explanation || '';

        nextBtn.onclick = () => {
            sounds.playClick();
            this.currentIndex++;
            this.renderQuestion();
        };
    }

    timeOut() {
        const buttons = document.querySelectorAll('.quiz-option-btn');
        this.selectAnswer(-1, buttons);
    }

    finishQuiz() {
        clearInterval(this.timer);
        sounds.playWin();

        const starsEarned = this.score >= 120 ? 3 : (this.score >= 70 ? 2 : 1);
        const coinsEarned = Math.round(this.score / 2);
        storage.addRewards(coinsEarned, starsEarned);
        const isNewRecord = storage.saveScore('quiz', this.score);

        const container = document.getElementById('game-play-area');
        if (!container) return;

        container.innerHTML = `
            <div class="result-modal">
                <div class="result-card">
                    <div class="result-trophy">🏆</div>
                    <h2 class="result-title">Hebat, Murid Pintar!</h2>
                    <p class="result-subtitle">Kamu telah menamatkan Quiz Master!</p>

                    <div class="stars-awarded">
                        ${'⭐'.repeat(starsEarned)}${'☆'.repeat(3 - starsEarned)}
                    </div>

                    <div class="stats-grid">
                        <div class="stat-box">
                            <span class="stat-num">${this.score}</span>
                            <span class="stat-lbl">Markah Diperoleh</span>
                        </div>
                        <div class="stat-box">
                            <span class="stat-num">+${coinsEarned} 🪙</span>
                            <span class="stat-lbl">Syiling Emas</span>
                        </div>
                        <div class="stat-box">
                            <span class="stat-num">+${starsEarned} ⭐</span>
                            <span class="stat-lbl">Bintang</span>
                        </div>
                    </div>

                    ${isNewRecord ? `<div class="new-record-badge">🔥 Rekod Baharu Peribadi!</div>` : ''}

                    <div class="result-actions">
                        <button class="btn-primary" id="btn-quiz-retry">Main Sekali Lagi 🔄</button>
                        <button class="btn-secondary" id="btn-quiz-menu">Balik Ke Menu Utama 🏠</button>
                    </div>
                </div>
            </div>
        `;

        // Confetti explosion
        if (window.triggerConfetti) window.triggerConfetti();

        document.getElementById('btn-quiz-retry').onclick = () => {
            sounds.playClick();
            this.start(this.selectedWorld, this.selectedYear);
        };
        document.getElementById('btn-quiz-menu').onclick = () => {
            sounds.playClick();
            if (window.app) window.app.showScreen('menu');
        };
    }
}

const quizGame = new QuizGame();
