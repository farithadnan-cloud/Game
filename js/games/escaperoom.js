// Escape Room Game Engine (Bilik Rahsia / Melepaskan Diri)
class EscapeRoomGame {
    constructor() {
        this.currentMissionIndex = 0;
        this.collectedCode = ['', '', '', '', ''];
        this.data = ESCAPE_ROOM_DATA;
    }

    start() {
        this.currentMissionIndex = 0;
        this.collectedCode = ['', '', '', '', ''];
        this.render();
    }

    render() {
        const container = document.getElementById('game-play-area');
        if (!container) return;

        const mission = this.data.missions[this.currentMissionIndex];

        container.innerHTML = `
            <div class="escaperoom-container">
                <div class="escape-header">
                    <span class="badge-status">🔐 ${this.data.theme}</span>
                    <span class="badge-status">Misi ${this.currentMissionIndex + 1} / 5</span>
                </div>

                <!-- Vault Lock Keypad Display -->
                <div class="vault-panel">
                    <div class="vault-door-graphic">🚪🔒</div>
                    <div class="code-slots-display">
                        <div class="code-slot ${this.collectedCode[0] ? 'active' : ''}">${this.collectedCode[0] || '_'}</div>
                        <div class="code-slot ${this.collectedCode[1] ? 'active' : ''}">${this.collectedCode[1] || '_'}</div>
                        <div class="code-slot ${this.collectedCode[2] ? 'active' : ''}">${this.collectedCode[2] || '_'}</div>
                        <div class="code-slot ${this.collectedCode[3] ? 'active' : ''}">${this.collectedCode[3] || '_'}</div>
                        <div class="code-slot ${this.collectedCode[4] ? 'active' : ''}">${this.collectedCode[4] || '_'}</div>
                    </div>
                    <div class="vault-status-text">Kumpul 5 digit nombor rahsia untuk membuka pintu!</div>
                </div>

                <!-- Mission Riddle Card -->
                <div class="mission-card">
                    <div class="mission-tag">MISI #${mission.num}</div>
                    <h3 class="mission-title">${mission.title}</h3>
                    <p class="mission-riddle">${mission.riddle}</p>
                    <button class="btn-sound-read" id="btn-read-escape">🔊 Dengar Teka-Teki</button>

                    <div class="escape-options-grid mt-3">
                        ${mission.options.map((opt, i) => `
                            <button class="escape-digit-btn" data-index="${i}">${opt}</button>
                        `).join('')}
                    </div>

                    <div class="hint-section mt-3">
                        <button class="btn-info btn-sm" id="btn-show-hint">💡 Lihat Pembayang</button>
                        <p id="hint-text" class="hint-text-box hidden">${mission.hint}</p>
                    </div>

                    <div id="escape-feedback" class="escape-feedback-box hidden"></div>
                </div>
            </div>
        `;

        document.getElementById('btn-read-escape').onclick = () => {
            sounds.speakText(mission.riddle);
        };

        document.getElementById('btn-show-hint').onclick = () => {
            sounds.playClick();
            document.getElementById('hint-text').classList.toggle('hidden');
        };

        container.querySelectorAll('.escape-digit-btn').forEach(btn => {
            btn.onclick = () => {
                const idx = parseInt(btn.dataset.index, 10);
                this.checkAnswer(idx, mission);
            };
        });
    }

    checkAnswer(idx, mission) {
        const feedback = document.getElementById('escape-feedback');
        const btns = document.querySelectorAll('.escape-digit-btn');
        btns.forEach(b => b.disabled = true);

        if (idx === mission.ans) {
            sounds.playCorrect();
            this.collectedCode[this.currentMissionIndex] = mission.codeDigit;
            feedback.classList.remove('hidden');
            feedback.innerHTML = `
                <div class="feedback-msg text-success">
                    ✅ <strong>KOD DITEMUI!</strong> Digit ke-${mission.num} ialah <strong>${mission.codeDigit}</strong>!
                </div>
                <button class="btn-primary mt-3" id="btn-next-mission">
                    ${this.currentMissionIndex < 4 ? 'Misi Seterusnya ➡️' : 'Buka Pintu Utama! 🔓'}
                </button>
            `;

            document.getElementById('btn-next-mission').onclick = () => {
                sounds.playClick();
                if (this.currentMissionIndex < 4) {
                    this.currentMissionIndex++;
                    this.render();
                } else {
                    this.unlockDoor();
                }
            };
        } else {
            sounds.playWrong();
            feedback.classList.remove('hidden');
            feedback.innerHTML = `
                <div class="feedback-msg text-danger">
                    ❌ Kod salah! Pintu masih berkunci rapat. Cuba lagi!
                </div>
                <button class="btn-warn mt-2" id="btn-retry-digit">Cuba Semula 🔄</button>
            `;

            document.getElementById('btn-retry-digit').onclick = () => {
                sounds.playClick();
                btns.forEach(b => b.disabled = false);
                feedback.classList.add('hidden');
            };
        }
    }

    unlockDoor() {
        sounds.playChestOpen();
        storage.addRewards(100, 5);
        storage.saveScore('escaperoom', 100);
        storage.addTrophy('Pakar Melepaskan Diri Escape Room');

        const container = document.getElementById('game-play-area');
        if (!container) return;

        const fullCode = this.collectedCode.join(' - ');

        container.innerHTML = `
            <div class="result-modal">
                <div class="result-card">
                    <div class="result-trophy">🚪✨</div>
                    <h2 class="result-title">PINTU MAKMAL TERBUKA!</h2>
                    <p class="result-subtitle">Kod Rahsia [ <strong>${fullCode}</strong> ] Sah! Kamu berjaya menyelesaikan 5 misi dan membebaskan diri!</p>

                    <div class="stars-awarded">⭐⭐⭐⭐⭐</div>

                    <div class="stats-grid">
                        <div class="stat-box">
                            <span class="stat-num">5 / 5</span>
                            <span class="stat-lbl">Misi Selesai</span>
                        </div>
                        <div class="stat-box">
                            <span class="stat-num">+100 🪙</span>
                            <span class="stat-lbl">Syiling Emas</span>
                        </div>
                        <div class="stat-box">
                            <span class="stat-num">+5 ⭐</span>
                            <span class="stat-lbl">Bintang</span>
                        </div>
                    </div>

                    <div class="result-actions">
                        <button class="btn-primary" id="btn-escape-retry">Misi Semula 🔄</button>
                        <button class="btn-secondary" id="btn-escape-menu">Menu Utama 🏠</button>
                    </div>
                </div>
            </div>
        `;

        if (window.triggerConfetti) window.triggerConfetti();

        document.getElementById('btn-escape-retry').onclick = () => {
            sounds.playClick();
            this.start();
        };
        document.getElementById('btn-escape-menu').onclick = () => {
            sounds.playClick();
            if (window.app) window.app.showScreen('menu');
        };
    }
}

const escapeRoomGame = new EscapeRoomGame();
