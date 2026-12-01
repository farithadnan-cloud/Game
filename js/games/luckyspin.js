// Lucky Spin Game Engine (Roda Bertuah)
class LuckySpinGame {
    constructor() {
        this.sectors = SPIN_SECTORS;
        this.isSpinning = false;
        this.currentAngle = 0;
        this.spinsLeft = 3;
    }

    start() {
        this.isSpinning = false;
        this.spinsLeft = 3;
        this.render();
    }

    render() {
        const container = document.getElementById('game-play-area');
        if (!container) return;

        container.innerHTML = `
            <div class="luckyspin-container">
                <div class="spin-header">
                    <span class="badge-status">🎡 Roda Bertuah Cuti Sekolah</span>
                    <span class="badge-status">Baki Putaran: <strong id="spins-left-text">${this.spinsLeft}</strong></span>
                </div>

                <div class="wheel-outer-wrapper">
                    <div class="wheel-pointer">🔻</div>
                    <canvas id="wheel-canvas" width="380" height="380" class="wheel-canvas"></canvas>
                </div>

                <div class="spin-controls">
                    <button class="btn-spin" id="btn-spin-wheel">PUTAR SEKARANG! 🎯</button>
                </div>

                <div id="spin-result-box" class="spin-result-box hidden"></div>
            </div>
        `;

        this.drawWheel(0);

        document.getElementById('btn-spin-wheel').onclick = () => {
            this.spin();
        };
    }

    drawWheel(rotationAngle) {
        const canvas = document.getElementById('wheel-canvas');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const numSectors = this.sectors.length;
        const arc = (2 * Math.PI) / numSectors;
        const cx = canvas.width / 2;
        const cy = canvas.height / 2;
        const radius = cx - 15;

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Draw sectors
        this.sectors.forEach((sec, i) => {
            const angle = rotationAngle + i * arc;
            ctx.beginPath();
            ctx.fillStyle = sec.color;
            ctx.moveTo(cx, cy);
            ctx.arc(cx, cy, radius, angle, angle + arc);
            ctx.lineTo(cx, cy);
            ctx.fill();
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 3;
            ctx.stroke();

            // Text / Label
            ctx.save();
            ctx.translate(cx, cy);
            ctx.rotate(angle + arc / 2);
            ctx.textAlign = 'right';
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 15px "Segoe UI", sans-serif';
            ctx.shadowColor = 'rgba(0,0,0,0.4)';
            ctx.shadowBlur = 4;
            ctx.fillText(`${sec.icon} ${sec.label}`, radius - 20, 6);
            ctx.restore();
        });

        // Center Pin
        ctx.beginPath();
        ctx.arc(cx, cy, 28, 0, 2 * Math.PI);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
        ctx.strokeStyle = '#2d3436';
        ctx.lineWidth = 4;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(cx, cy, 14, 0, 2 * Math.PI);
        ctx.fillStyle = '#fdcb6e';
        ctx.fill();
    }

    spin() {
        if (this.isSpinning) return;
        if (this.spinsLeft <= 0) {
            alert('Semua putaran pusingan ini telah digunakan!');
            return;
        }

        this.isSpinning = true;
        this.spinsLeft--;
        document.getElementById('spins-left-text').textContent = this.spinsLeft;
        document.getElementById('btn-spin-wheel').disabled = true;
        document.getElementById('spin-result-box').classList.add('hidden');

        // Randomized spin revolutions
        const extraDegrees = Math.floor(Math.random() * 360);
        const totalRotation = 360 * 5 + extraDegrees; // 5 full turns + random
        const targetAngle = this.currentAngle + (totalRotation * Math.PI) / 180;
        const duration = 4000;
        const start = performance.now();
        const startAngle = this.currentAngle;

        let lastTickAngle = startAngle;

        const animate = (time) => {
            const elapsed = time - start;
            const progress = Math.min(elapsed / duration, 1);
            // Ease out cubic
            const easeOut = 1 - Math.pow(1 - progress, 3);
            this.currentAngle = startAngle + (targetAngle - startAngle) * easeOut;

            if (Math.abs(this.currentAngle - lastTickAngle) > 0.4) {
                sounds.playSpinTick();
                lastTickAngle = this.currentAngle;
            }

            this.drawWheel(this.currentAngle);

            if (progress < 1) {
                requestAnimationFrame(animate);
            } else {
                this.isSpinning = false;
                this.onSpinLanded();
            }
        };

        requestAnimationFrame(animate);
    }

    onSpinLanded() {
        sounds.playChestOpen();
        const numSectors = this.sectors.length;
        const arc = (2 * Math.PI) / numSectors;
        // Pointer is at TOP (3 * PI / 2 or -PI / 2)
        const normalizedAngle = (this.currentAngle % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI);
        // Compute which sector is under top pointer (270 deg)
        let pointerAngle = (3 * Math.PI / 2 - normalizedAngle + 2 * Math.PI) % (2 * Math.PI);
        const sectorIndex = Math.floor(pointerAngle / arc) % numSectors;
        const landedSector = this.sectors[sectorIndex];

        const resultBox = document.getElementById('spin-result-box');
        resultBox.classList.remove('hidden');

        if (landedSector.rewardType === 'coins') {
            storage.addRewards(landedSector.amount, 0);
            resultBox.innerHTML = `
                <div class="spin-reward-card">
                    <div class="reward-icon">${landedSector.icon}</div>
                    <h3>TAHNIAH! Anda mendapat ${landedSector.label}!</h3>
                    <p>Syiling emas telah dimasukkan ke dalam akaun anda!</p>
                    <button class="btn-primary mt-2" id="btn-spin-continue">Teruskan ➡️</button>
                </div>
            `;
        } else if (landedSector.rewardType === 'stars') {
            storage.addRewards(0, landedSector.amount);
            resultBox.innerHTML = `
                <div class="spin-reward-card">
                    <div class="reward-icon">${landedSector.icon}</div>
                    <h3>BONUS BINTANG! Anda mendapat ${landedSector.label}!</h3>
                    <p>Bintang kejayaan anda meningkat!</p>
                    <button class="btn-primary mt-2" id="btn-spin-continue">Teruskan ➡️</button>
                </div>
            `;
        } else {
            // It's a quick question challenge!
            resultBox.innerHTML = `
                <div class="spin-reward-card">
                    <div class="reward-icon">${landedSector.icon}</div>
                    <h3>CABARAN KHAS: ${landedSector.label}!</h3>
                    <p>Jawab cabaran pantas untuk mendapat <strong>+50 Syiling Emas & 2 Bintang</strong>!</p>
                    <button class="btn-primary mt-2" id="btn-spin-play-challenge">Sahut Cabaran! 🚀</button>
                </div>
            `;
            document.getElementById('btn-spin-play-challenge').onclick = () => {
                let targetWorld = 'sains';
                if (landedSector.rewardType.includes('bm')) targetWorld = 'bahasa';
                if (landedSector.rewardType.includes('math')) targetWorld = 'matematik';
                if (landedSector.rewardType.includes('genius')) targetWorld = 'genius';
                quizGame.start(targetWorld, 'Semua');
            };
            return;
        }

        document.getElementById('btn-spin-continue').onclick = () => {
            sounds.playClick();
            if (this.spinsLeft > 0) {
                document.getElementById('btn-spin-wheel').disabled = false;
                resultBox.classList.add('hidden');
            } else {
                this.finishSpins();
            }
        };
    }

    finishSpins() {
        const container = document.getElementById('game-play-area');
        if (!container) return;

        container.innerHTML = `
            <div class="result-modal">
                <div class="result-card">
                    <div class="result-trophy">🎡</div>
                    <h2 class="result-title">Putaran Tamat!</h2>
                    <p class="result-subtitle">Kamu telah mengutip pelbagai ganjaran syiling dan bintang dari Roda Bertuah!</p>
                    <div class="result-actions">
                        <button class="btn-primary" id="btn-spin-reset">Putar Semula 🔄</button>
                        <button class="btn-secondary" id="btn-spin-menu">Menu Utama 🏠</button>
                    </div>
                </div>
            </div>
        `;

        document.getElementById('btn-spin-reset').onclick = () => {
            sounds.playClick();
            this.start();
        };
        document.getElementById('btn-spin-menu').onclick = () => {
            sounds.playClick();
            if (window.app) window.app.showScreen('menu');
        };
    }
}

const luckySpinGame = new LuckySpinGame();
