// Treasure Hunt Game Engine (Peta Harta Karun)
class TreasureHuntGame {
    constructor() {
        this.currentStage = 0; // 0 to 4
        this.stages = TREASURE_ISLANDS;
        this.gemsCollected = 0;
    }

    start() {
        this.currentStage = 0;
        this.gemsCollected = 0;
        this.renderMap();
    }

    renderMap() {
        const container = document.getElementById('game-play-area');
        if (!container) return;

        container.innerHTML = `
            <div class="treasure-container">
                <div class="treasure-header">
                    <span class="badge-status">🗺️ Ekspedisi Pulau Harta Karun</span>
                    <span class="badge-status">Permata Terkumpul: 💎 ${this.gemsCollected} / 5</span>
                </div>

                <div class="treasure-map">
                    <div class="map-path-line"></div>
                    <div class="islands-track">
                        ${this.stages.map((stg, i) => {
                            let statusClass = 'locked';
                            if (i < this.currentStage) statusClass = 'cleared';
                            else if (i === this.currentStage) statusClass = 'active';

                            return `
                                <div class="island-node ${statusClass}" data-index="${i}">
                                    <div class="island-icon-bubble">
                                        ${statusClass === 'cleared' ? '✅' : (statusClass === 'active' ? '🔓' : '🔒')}
                                    </div>
                                    <div class="island-avatar">${stg.icon}</div>
                                    <div class="island-info">
                                        <div class="island-name">${stg.title}</div>
                                        <div class="island-status-lbl">
                                            ${statusClass === 'cleared' ? 'Peti Dibuka' : (statusClass === 'active' ? 'Sedia Disiasat' : 'Terkunci')}
                                        </div>
                                    </div>
                                </div>
                            `;
                        }).join('')}
                    </div>
                </div>

                <!-- Chest Inspection Modal / Area -->
                <div id="chest-modal" class="chest-modal-overlay hidden">
                    <div class="chest-box-card" id="chest-box-content"></div>
                </div>
            </div>
        `;

        // Bind clicks
        container.querySelectorAll('.island-node').forEach(node => {
            node.onclick = () => {
                const idx = parseInt(node.dataset.index, 10);
                if (idx === this.currentStage) {
                    sounds.playClick();
                    this.openStageQuestion(idx);
                } else if (idx < this.currentStage) {
                    sounds.playClick();
                    alert('Peti pulau ini telah berjaya dibuka! Mara ke peti seterusnya.');
                } else {
                    sounds.playWrong();
                    alert('Pulau ini masih terkunci! Selesaikan pulau sebelum ini dahulu.');
                }
            };
        });

        // Automatically prompt current stage
        this.openStageQuestion(this.currentStage);
    }

    openStageQuestion(idx) {
        const stage = this.stages[idx];
        const modal = document.getElementById('chest-modal');
        const content = document.getElementById('chest-box-content');
        if (!modal || !content) return;

        modal.classList.remove('hidden');

        content.innerHTML = `
            <div class="chest-graphic">📦</div>
            <h3 class="chest-title">${stage.title}</h3>
            <p class="chest-desc">${stage.desc}</p>

            <div class="chest-quiz-box">
                <p class="chest-question"><strong>Soalan:</strong> ${stage.question}</p>
                <button class="btn-sound-read" id="btn-read-treasure-q">🔊 Dengar</button>
                <div class="chest-options-grid mt-3">
                    ${stage.options.map((opt, i) => `
                        <button class="chest-opt-btn" data-index="${i}">${opt}</button>
                    `).join('')}
                </div>
            </div>

            <div id="chest-feedback" class="chest-feedback hidden"></div>
        `;

        document.getElementById('btn-read-treasure-q').onclick = () => {
            sounds.speakText(stage.question);
        };

        content.querySelectorAll('.chest-opt-btn').forEach(btn => {
            btn.onclick = () => {
                const chosen = parseInt(btn.dataset.index, 10);
                this.solveChest(chosen, stage, content);
            };
        });
    }

    solveChest(chosen, stage, content) {
        const feedback = content.querySelector('#chest-feedback');
        const optBtns = content.querySelectorAll('.chest-opt-btn');
        optBtns.forEach(b => b.disabled = true);

        if (chosen === stage.ans) {
            sounds.playChestOpen();
            this.gemsCollected++;
            storage.addRewards(40, 2);

            feedback.classList.remove('hidden');
            feedback.innerHTML = `
                <div class="feedback-msg text-success">💎 <strong>PETI TERBUKA!</strong> ${stage.rewardText}</div>
                <button class="btn-primary mt-3" id="btn-chest-continue">Mara Ke Pulau Seterusnya ➡️</button>
            `;

            document.getElementById('btn-chest-continue').onclick = () => {
                sounds.playClick();
                this.currentStage++;
                if (this.currentStage >= this.stages.length) {
                    this.onGrandVictory();
                } else {
                    this.renderMap();
                }
            };
        } else {
            sounds.playWrong();
            feedback.classList.remove('hidden');
            feedback.innerHTML = `
                <div class="feedback-msg text-danger">❌ Kunci peti belum sepadan! Cuba jawab sekali lagi.</div>
                <button class="btn-warn mt-2" id="btn-chest-retry">Cuba Lagi 🔄</button>
            `;

            document.getElementById('btn-chest-retry').onclick = () => {
                sounds.playClick();
                optBtns.forEach(b => b.disabled = false);
                feedback.classList.add('hidden');
            };
        }
    }

    onGrandVictory() {
        sounds.playWin();
        storage.addRewards(100, 5);
        storage.saveScore('treasurehunt', 100);
        storage.addTrophy('Penjelajah Peta Harta Karun');

        const container = document.getElementById('game-play-area');
        if (!container) return;

        container.innerHTML = `
            <div class="result-modal">
                <div class="result-card">
                    <div class="result-trophy">👑</div>
                    <h2 class="result-title">HARTA KARUN AGUNG DITEMUI!</h2>
                    <p class="result-subtitle">Tahniah! Semua 5 peti harta karun di seluruh pulau berjaya dibuka dengan kebijaksanaan pelbagai subjek anda!</p>

                    <div class="stars-awarded">⭐⭐⭐⭐⭐</div>

                    <div class="stats-grid">
                        <div class="stat-box">
                            <span class="stat-num">5 / 5 💎</span>
                            <span class="stat-lbl">Permata Dikumpul</span>
                        </div>
                        <div class="stat-box">
                            <span class="stat-num">+260 🪙</span>
                            <span class="stat-lbl">Jumlah Syiling</span>
                        </div>
                        <div class="stat-box">
                            <span class="stat-num">+13 ⭐</span>
                            <span class="stat-lbl">Jumlah Bintang</span>
                        </div>
                    </div>

                    <div class="result-actions">
                        <button class="btn-primary" id="btn-th-retry">Jelajah Semula 🔄</button>
                        <button class="btn-secondary" id="btn-th-menu">Menu Utama 🏠</button>
                    </div>
                </div>
            </div>
        `;

        if (window.triggerConfetti) window.triggerConfetti();

        document.getElementById('btn-th-retry').onclick = () => {
            sounds.playClick();
            this.start();
        };
        document.getElementById('btn-th-menu').onclick = () => {
            sounds.playClick();
            if (window.app) window.app.showScreen('menu');
        };
    }
}

const treasureHuntGame = new TreasureHuntGame();
