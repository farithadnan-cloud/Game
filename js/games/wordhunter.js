// Word Hunter Game Engine (Susun Huruf / Ejaan Pintar)
class WordHunterGame {
    constructor() {
        this.currentItems = [];
        this.currentIndex = 0;
        this.currentWord = '';
        this.scrambledLetters = [];
        this.selectedLetters = [];
        this.score = 0;
        this.totalRounds = 5;
    }

    start() {
        this.currentIndex = 0;
        this.score = 0;
        // Shuffle from WORD_HUNTER_ITEMS
        this.currentItems = [...WORD_HUNTER_ITEMS].sort(() => Math.random() - 0.5).slice(0, this.totalRounds);
        this.loadWord();
    }

    loadWord() {
        if (this.currentIndex >= this.currentItems.length) {
            this.onFinish();
            return;
        }

        const item = this.currentItems[this.currentIndex];
        this.currentWord = item.word.toUpperCase();
        this.selectedLetters = [];

        // Scramble letters
        const lettersArr = this.currentWord.split('').map((letter, id) => ({ id, letter }));
        // Ensure it's not identical to original
        let shuffled = [...lettersArr].sort(() => Math.random() - 0.5);
        if (shuffled.map(l => l.letter).join('') === this.currentWord && this.currentWord.length > 2) {
            shuffled.reverse();
        }
        this.scrambledLetters = shuffled;

        this.render();
    }

    render() {
        const item = this.currentItems[this.currentIndex];
        const container = document.getElementById('game-play-area');
        if (!container) return;

        container.innerHTML = `
            <div class="wordhunter-container">
                <div class="wordhunter-topbar">
                    <span class="badge-status">Pusingan ${this.currentIndex + 1} / ${this.totalRounds}</span>
                    <span class="badge-status">Subjek: ${item.subject}</span>
                    <span class="badge-status">Markah: ${this.score}</span>
                </div>

                <div class="wordhunter-card">
                    <div class="wordhunter-visual">
                        <span class="wordhunter-emoji">${item.emoji}</span>
                        <p class="wordhunter-clue">"${item.clue}"</p>
                        <button class="btn-sound-read" id="btn-read-clue">🔊 Baca Pembayang</button>
                    </div>

                    <!-- Target Slots -->
                    <div class="word-slots" id="word-target-slots">
                        ${this.currentWord.split('').map((_, idx) => `
                            <div class="letter-slot" data-slot="${idx}"></div>
                        `).join('')}
                    </div>

                    <!-- Available Scrambled Tiles -->
                    <div class="letter-tiles" id="available-tiles">
                        ${this.scrambledLetters.map((l) => `
                            <button class="letter-tile" data-letter-id="${l.id}">
                                ${l.letter}
                            </button>
                        `).join('')}
                    </div>

                    <!-- Actions -->
                    <div class="wordhunter-controls">
                        <button class="btn-action-sm btn-warn" id="btn-letter-back">Padam Satu ⌫</button>
                        <button class="btn-action-sm btn-info" id="btn-letter-reset">Set Semula ↺</button>
                    </div>

                    <div id="word-feedback" class="word-feedback-msg hidden"></div>
                </div>
            </div>
        `;

        document.getElementById('btn-read-clue').onclick = () => {
            sounds.speakText(item.clue);
        };

        // Bind tile clicks
        const tileBtns = container.querySelectorAll('.letter-tile');
        tileBtns.forEach(btn => {
            btn.onclick = () => {
                const id = parseInt(btn.dataset.letterId, 10);
                this.pickLetter(id, btn);
            };
        });

        // Bind control buttons
        document.getElementById('btn-letter-back').onclick = () => this.backspace();
        document.getElementById('btn-letter-reset').onclick = () => this.resetTiles();
    }

    pickLetter(id, btn) {
        if (this.selectedLetters.length >= this.currentWord.length) return;
        sounds.playClick();

        const item = this.scrambledLetters.find(l => l.id === id);
        this.selectedLetters.push(item);
        btn.classList.add('used');
        btn.disabled = true;

        this.updateSlots();

        if (this.selectedLetters.length === this.currentWord.length) {
            this.checkWord();
        }
    }

    updateSlots() {
        const slots = document.querySelectorAll('.letter-slot');
        slots.forEach((slot, i) => {
            if (this.selectedLetters[i]) {
                slot.textContent = this.selectedLetters[i].letter;
                slot.classList.add('filled');
            } else {
                slot.textContent = '';
                slot.classList.remove('filled');
            }
        });
    }

    backspace() {
        if (this.selectedLetters.length === 0) return;
        sounds.playClick();
        const removed = this.selectedLetters.pop();
        const btn = document.querySelector(`.letter-tile[data-letter-id="${removed.id}"]`);
        if (btn) {
            btn.classList.remove('used');
            btn.disabled = false;
        }
        this.updateSlots();
    }

    resetTiles() {
        sounds.playClick();
        this.selectedLetters = [];
        document.querySelectorAll('.letter-tile').forEach(btn => {
            btn.classList.remove('used');
            btn.disabled = false;
        });
        this.updateSlots();
    }

    checkWord() {
        const formedWord = this.selectedLetters.map(l => l.letter).join('');
        const feedbackEl = document.getElementById('word-feedback');

        if (formedWord === this.currentWord) {
            sounds.playCorrect();
            this.score += 20;
            if (feedbackEl) {
                feedbackEl.innerHTML = `🎉 <strong>TEPAT!</strong> Ejaan yang betul ialah <strong>${this.currentWord}</strong>! (+20 markah)`;
                feedbackEl.className = 'word-feedback-msg text-success';
                feedbackEl.classList.remove('hidden');
            }

            setTimeout(() => {
                this.currentIndex++;
                this.loadWord();
            }, 1400);
        } else {
            sounds.playWrong();
            if (feedbackEl) {
                feedbackEl.innerHTML = `❌ <strong>Ejaan belum tepat.</strong> Cuba susun semula!`;
                feedbackEl.className = 'word-feedback-msg text-danger';
                feedbackEl.classList.remove('hidden');
            }

            setTimeout(() => {
                this.resetTiles();
                if (feedbackEl) feedbackEl.classList.add('hidden');
            }, 1200);
        }
    }

    onFinish() {
        sounds.playWin();
        const starsEarned = this.score >= 80 ? 3 : (this.score >= 40 ? 2 : 1);
        const coinsEarned = this.score;
        storage.addRewards(coinsEarned, starsEarned);
        storage.saveScore('wordhunter', this.score);

        const container = document.getElementById('game-play-area');
        if (!container) return;

        container.innerHTML = `
            <div class="result-modal">
                <div class="result-card">
                    <div class="result-trophy">🔤</div>
                    <h2 class="result-title">Pakar Ejaan Hebat!</h2>
                    <p class="result-subtitle">Kamu berjaya mengeja dan menyusun perkataan dengan cemerlang!</p>

                    <div class="stars-awarded">
                        ${'⭐'.repeat(starsEarned)}${'☆'.repeat(3 - starsEarned)}
                    </div>

                    <div class="stats-grid">
                        <div class="stat-box">
                            <span class="stat-num">${this.score} / 100</span>
                            <span class="stat-lbl">Markah Ejaan</span>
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

                    <div class="result-actions">
                        <button class="btn-primary" id="btn-wh-retry">Pusingan Baharu 🔄</button>
                        <button class="btn-secondary" id="btn-wh-menu">Menu Utama 🏠</button>
                    </div>
                </div>
            </div>
        `;

        if (window.triggerConfetti) window.triggerConfetti();

        document.getElementById('btn-wh-retry').onclick = () => {
            sounds.playClick();
            this.start();
        };
        document.getElementById('btn-wh-menu').onclick = () => {
            sounds.playClick();
            if (window.app) window.app.showScreen('menu');
        };
    }
}

const wordHunterGame = new WordHunterGame();
