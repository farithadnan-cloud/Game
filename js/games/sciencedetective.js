// Science Detective Game Engine (Detektif Sains)
class ScienceDetectiveGame {
    constructor() {
        this.caseIndex = 0;
        this.cases = [];
        this.revealedClueCount = 1;
        this.score = 0;
    }

    start() {
        this.caseIndex = 0;
        this.score = 0;
        this.cases = [...SCIENCE_CASES].sort(() => Math.random() - 0.5);
        this.loadCase();
    }

    loadCase() {
        if (this.caseIndex >= this.cases.length) {
            this.finishInvestigation();
            return;
        }

        this.revealedClueCount = 1;
        this.renderCase();
    }

    renderCase() {
        const currentCase = this.cases[this.caseIndex];
        const container = document.getElementById('game-play-area');
        if (!container) return;

        container.innerHTML = `
            <div class="detective-container">
                <div class="detective-header">
                    <span class="badge-status">🔍 Kes ${this.caseIndex + 1} / ${this.cases.length}</span>
                    <span class="badge-status">Markah Siasatan: ${this.score}</span>
                </div>

                <div class="detective-folder">
                    <div class="case-file-stamp">FAIL MISTERI SAINS</div>
                    <h2 class="case-title">${currentCase.caseTitle}</h2>

                    <div class="clues-box" id="clues-list">
                        ${currentCase.clues.map((clue, idx) => `
                            <div class="clue-item ${idx < this.revealedClueCount ? 'revealed' : 'locked'}">
                                <span class="clue-badge">${idx < this.revealedClueCount ? '🔎 Ditemui' : '🔒 Terkunci'}</span>
                                <span class="clue-text">${idx < this.revealedClueCount ? clue : 'Petunjuk ini belum didedahkan...'}</span>
                                ${idx < this.revealedClueCount ? `<button class="btn-sound-mini" data-clue="${clue}">🔊</button>` : ''}
                            </div>
                        `).join('')}
                    </div>

                    ${this.revealedClueCount < currentCase.clues.length ? `
                        <button class="btn-info mt-2" id="btn-unlock-clue">Buka Petunjuk Tambahan (+1 Petunjuk) 🔍</button>
                    ` : ''}

                    <div class="suspects-section">
                        <h3>Pilih Jawapan Yang Memadankan Misteri:</h3>
                        <div class="suspect-grid">
                            ${currentCase.options.map((opt, i) => `
                                <button class="suspect-card-btn" data-index="${i}">
                                    <span class="suspect-name">${opt}</span>
                                </button>
                            `).join('')}
                        </div>
                    </div>

                    <div id="detective-feedback" class="detective-feedback-box hidden"></div>
                </div>
            </div>
        `;

        // Bind clue speech
        container.querySelectorAll('.btn-sound-mini').forEach(btn => {
            btn.onclick = () => sounds.speakText(btn.dataset.clue);
        });

        // Bind unlock clue
        const unlockBtn = document.getElementById('btn-unlock-clue');
        if (unlockBtn) {
            unlockBtn.onclick = () => {
                sounds.playClick();
                if (this.revealedClueCount < currentCase.clues.length) {
                    this.revealedClueCount++;
                    this.renderCase();
                }
            };
        }

        // Bind suspects
        container.querySelectorAll('.suspect-card-btn').forEach(btn => {
            btn.onclick = () => {
                const idx = parseInt(btn.dataset.index, 10);
                this.solveCase(idx, btn, currentCase);
            };
        });
    }

    solveCase(idx, btn, currentCase) {
        const feedbackEl = document.getElementById('detective-feedback');
        const allBtns = document.querySelectorAll('.suspect-card-btn');
        allBtns.forEach(b => b.disabled = true);

        if (idx === currentCase.answer) {
            sounds.playCorrect();
            btn.classList.add('correct');
            // Less clues used = more points
            const casePoints = 30 - (this.revealedClueCount - 1) * 5;
            this.score += casePoints;

            feedbackEl.classList.remove('hidden');
            feedbackEl.innerHTML = `
                <div class="feedback-msg text-success">🎉 <strong>KES BERJAYA DISELESAIKAN!</strong> (+${casePoints} markah)</div>
                <div class="feedback-exp">${currentCase.revealInfo}</div>
                <button class="btn-primary mt-3" id="btn-next-case">Kes Seterusnya ➡️</button>
            `;

            document.getElementById('btn-next-case').onclick = () => {
                sounds.playClick();
                this.caseIndex++;
                this.loadCase();
            };
        } else {
            sounds.playWrong();
            btn.classList.add('wrong');
            allBtns[currentCase.answer].classList.add('correct');

            feedbackEl.classList.remove('hidden');
            feedbackEl.innerHTML = `
                <div class="feedback-msg text-warning">💡 <strong>MISTERI TERBONGKAR!</strong></div>
                <div class="feedback-exp">${currentCase.revealInfo}</div>
                <button class="btn-primary mt-3" id="btn-next-case">Kes Seterusnya ➡️</button>
            `;

            document.getElementById('btn-next-case').onclick = () => {
                sounds.playClick();
                this.caseIndex++;
                this.loadCase();
            };
        }
    }

    finishInvestigation() {
        sounds.playWin();
        const starsEarned = this.score >= 80 ? 3 : (this.score >= 50 ? 2 : 1);
        const coinsEarned = this.score;
        storage.addRewards(coinsEarned, starsEarned);
        storage.saveScore('sciencedetective', this.score);
        storage.addTrophy('Lencana Detektif Sains');

        const container = document.getElementById('game-play-area');
        if (!container) return;

        container.innerHTML = `
            <div class="result-modal">
                <div class="result-card">
                    <div class="result-trophy">🕵️‍♂️</div>
                    <h2 class="result-title">Detektif Sains Terhebat!</h2>
                    <p class="result-subtitle">Semua fail misteri sains berjaya diselesaikan dengan kuasa pemerhatian dan logik sains!</p>

                    <div class="stars-awarded">
                        ${'⭐'.repeat(starsEarned)}${'☆'.repeat(3 - starsEarned)}
                    </div>

                    <div class="stats-grid">
                        <div class="stat-box">
                            <span class="stat-num">${this.score}</span>
                            <span class="stat-lbl">Markah Penyiasatan</span>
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
                        <button class="btn-primary" id="btn-sci-retry">Siasat Semula 🔄</button>
                        <button class="btn-secondary" id="btn-sci-menu">Menu Utama 🏠</button>
                    </div>
                </div>
            </div>
        `;

        if (window.triggerConfetti) window.triggerConfetti();

        document.getElementById('btn-sci-retry').onclick = () => {
            sounds.playClick();
            this.start();
        };
        document.getElementById('btn-sci-menu').onclick = () => {
            sounds.playClick();
            if (window.app) window.app.showScreen('menu');
        };
    }
}

const scienceDetectiveGame = new ScienceDetectiveGame();
