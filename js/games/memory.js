// Memory Match Game Engine
class MemoryMatchGame {
    constructor() {
        this.deckKey = 'sifir';
        this.cards = [];
        this.flippedCards = [];
        this.matchedPairs = 0;
        this.totalPairs = 6;
        this.moves = 0;
        this.isLocked = false;
        this.startTime = null;
        this.timerInterval = null;
    }

    start(category = 'sifir') {
        this.deckKey = category;
        this.moves = 0;
        this.matchedPairs = 0;
        this.flippedCards = [];
        this.isLocked = false;
        clearInterval(this.timerInterval);

        const rawCards = MEMORY_DECKS[category] || MEMORY_DECKS['sifir'];
        this.totalPairs = rawCards.length / 2;
        // Shuffle cards
        this.cards = [...rawCards].sort(() => Math.random() - 0.5);

        this.render();
    }

    render() {
        const container = document.getElementById('game-play-area');
        if (!container) return;

        container.innerHTML = `
            <div class="memory-container">
                <div class="memory-header">
                    <div class="memory-categories">
                        <button class="cat-pill ${this.deckKey === 'sifir' ? 'active' : ''}" data-cat="sifir">✖️ Sifir Matematik</button>
                        <button class="cat-pill ${this.deckKey === 'haiwan' ? 'active' : ''}" data-cat="haiwan">🐾 Haiwan & Sains</button>
                        <button class="cat-pill ${this.deckKey === 'bahasa' ? 'active' : ''}" data-cat="bahasa">🔤 Lawan Kata BM/BI</button>
                    </div>
                    <div class="memory-status">
                        <div class="badge-status">Langkah: <span id="mem-moves">0</span></div>
                        <div class="badge-status">Padanan: <span id="mem-pairs">0 / ${this.totalPairs}</span></div>
                    </div>
                </div>

                <div class="memory-grid" id="memory-cards-grid">
                    ${this.cards.map((c, idx) => `
                        <div class="memory-card" data-idx="${idx}" data-pair="${c.pairId}">
                            <div class="card-inner">
                                <div class="card-front">
                                    <span class="card-back-pattern">❓</span>
                                </div>
                                <div class="card-back">
                                    <span class="card-emoji">${c.emoji}</span>
                                    <span class="card-text">${c.text}</span>
                                </div>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;

        // Bind category switch
        container.querySelectorAll('.cat-pill').forEach(btn => {
            btn.onclick = () => {
                sounds.playClick();
                this.start(btn.dataset.cat);
            };
        });

        // Bind card clicks
        container.querySelectorAll('.memory-card').forEach(cardEl => {
            cardEl.onclick = () => {
                const idx = parseInt(cardEl.dataset.idx, 10);
                this.flipCard(idx, cardEl);
            };
        });
    }

    flipCard(idx, cardEl) {
        if (this.isLocked) return;
        if (cardEl.classList.contains('flipped') || cardEl.classList.contains('matched')) return;

        sounds.playFlip();
        cardEl.classList.add('flipped');
        this.flippedCards.push({ idx, cardEl, data: this.cards[idx] });

        if (this.flippedCards.length === 2) {
            this.moves++;
            const movesEl = document.getElementById('mem-moves');
            if (movesEl) movesEl.textContent = this.moves;

            this.checkMatch();
        }
    }

    checkMatch() {
        const [c1, c2] = this.flippedCards;
        this.isLocked = true;

        if (c1.data.pairId === c2.data.pairId) {
            // Match found!
            sounds.playCorrect();
            setTimeout(() => {
                c1.cardEl.classList.add('matched');
                c2.cardEl.classList.add('matched');
                this.matchedPairs++;
                const pairsEl = document.getElementById('mem-pairs');
                if (pairsEl) pairsEl.textContent = `${this.matchedPairs} / ${this.totalPairs}`;

                this.flippedCards = [];
                this.isLocked = false;

                if (this.matchedPairs === this.totalPairs) {
                    this.onWin();
                }
            }, 500);
        } else {
            // No match
            setTimeout(() => {
                c1.cardEl.classList.remove('flipped');
                c2.cardEl.classList.remove('flipped');
                this.flippedCards = [];
                this.isLocked = false;
            }, 900);
        }
    }

    onWin() {
        sounds.playWin();
        const starsEarned = this.moves <= 10 ? 3 : (this.moves <= 15 ? 2 : 1);
        const coinsEarned = 50 + Math.max(0, 30 - this.moves * 2);
        storage.addRewards(coinsEarned, starsEarned);
        storage.saveScore('memory', 100 - this.moves);

        const container = document.getElementById('game-play-area');
        if (!container) return;

        setTimeout(() => {
            container.innerHTML = `
                <div class="result-modal">
                    <div class="result-card">
                        <div class="result-trophy">🧠</div>
                        <h2 class="result-title">Daya Ingatan Luar Biasa!</h2>
                        <p class="result-subtitle">Kamu berjaya memadankan semua ${this.totalPairs} kad dalam ${this.moves} langkah!</p>

                        <div class="stars-awarded">
                            ${'⭐'.repeat(starsEarned)}${'☆'.repeat(3 - starsEarned)}
                        </div>

                        <div class="stats-grid">
                            <div class="stat-box">
                                <span class="stat-num">${this.moves}</span>
                                <span class="stat-lbl">Jumlah Langkah</span>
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
                            <button class="btn-primary" id="btn-mem-retry">Main Lagi (Kategori Lain) 🔄</button>
                            <button class="btn-secondary" id="btn-mem-menu">Menu Utama 🏠</button>
                        </div>
                    </div>
                </div>
            `;

            if (window.triggerConfetti) window.triggerConfetti();

            document.getElementById('btn-mem-retry').onclick = () => {
                sounds.playClick();
                const cats = ['sifir', 'haiwan', 'bahasa'];
                const nextCat = cats[(cats.indexOf(this.deckKey) + 1) % cats.length];
                this.start(nextCat);
            };
            document.getElementById('btn-mem-menu').onclick = () => {
                sounds.playClick();
                if (window.app) window.app.showScreen('menu');
            };
        }, 600);
    }
}

const memoryGame = new MemoryMatchGame();
