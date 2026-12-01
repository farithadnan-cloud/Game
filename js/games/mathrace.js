// Arcade Turbo Racing Game (Lumba Kereta Lebuhraya Pintar Tahap 1)
class ArcadeMathRaceGame {
    constructor() {
        this.canvas = null;
        this.ctx = null;
        this.animId = null;
        this.isRunning = false;

        // Player State
        this.playerLane = 1; // 0: Left, 1: Middle, 2: Right
        this.playerX = 0;
        this.targetX = 0;
        this.playerY = 0;
        this.speed = 2.6;
        this.baseSpeed = 2.6;
        this.maxSpeed = 4.5;
        this.nitroTimer = 0;
        this.lives = 7;
        this.score = 0;
        this.coins = 0;
        this.distance = 0;
        this.targetDistance = 420; // Senang & cepat tamat untuk Darjah 3

        // Road & World
        this.roadOffset = 0;
        this.lanesX = [];
        this.shakeTimer = 0;

        // Game Objects
        this.coinsList = [];
        this.obstaclesList = [];
        this.questionGate = null; // { q: '...', options: ['...', '...', '...'], ans: 1, y: -200, cleared: false }
        this.particles = [];

        // Question pool
        this.questions = [
            { q: '3 + 4 = ?', options: ['7', '8', '6'], ans: 0 },
            { q: '9 - 5 = ?', options: ['3', '4', '5'], ans: 1 },
            { q: '6 x 2 = ?', options: ['12', '14', '10'], ans: 0 },
            { q: '5 x 4 = ?', options: ['18', '20', '24'], ans: 1 },
            { q: '15 - 7 = ?', options: ['9', '7', '8'], ans: 2 },
            { q: '3 x 3 = ?', options: ['6', '9', '12'], ans: 1 },
            { q: '10 + 25 = ?', options: ['35', '30', '40'], ans: 0 },
            { q: '4 x 4 = ?', options: ['12', '18', '16'], ans: 2 },
            { q: '50 - 20 = ?', options: ['25', '30', '35'], ans: 1 },
            { q: '18 ÷ 2 = ?', options: ['8', '9', '7'], ans: 1 },
            { q: 'Kata nama am:', options: ['Meja', 'Ali', 'Proton'], ans: 0 },
            { q: 'Opposite of COLD:', options: ['Warm', 'Hot', 'Big'], ans: 1 },
            { q: 'Haiwan bertelur:', options: ['Kucing', 'Ayam', 'Lembu'], ans: 1 },
            { q: 'Rukun Islam ada:', options: ['5', '6', '4'], ans: 0 },
            { q: 'Warna bendera Malaysia:', options: ['4', '3', '5'], ans: 0 }
        ];

        this.gateCooldown = 200; // Lebih banyak masa baca soalan
        this.currentQIndex = 0;

        // Key states
        this.keys = {};
        this.onKeyDown = this.handleKeyDown.bind(this);
        this.onKeyUp = this.handleKeyUp.bind(this);
    }

    start() {
        this.isRunning = true;
        this.lives = 7;
        this.score = 0;
        this.coins = 0;
        this.distance = 0;
        this.speed = this.baseSpeed;
        this.playerLane = 1;
        this.nitroTimer = 0;
        this.shakeTimer = 0;
        this.coinsList = [];
        this.obstaclesList = [];
        this.particles = [];
        this.questionGate = null;
        this.gateCooldown = 90;

        // Shuffle questions
        this.questions.sort(() => Math.random() - 0.5);
        this.currentQIndex = 0;

        this.renderShell();
        this.initCanvas();
        this.bindControls();

        if (this.animId) cancelAnimationFrame(this.animId);
        this.loop();
    }

    renderShell() {
        const container = document.getElementById('game-play-area');
        if (!container) return;

        container.innerHTML = `
            <div class="arcade-race-wrapper">
                <!-- Arcade HUD -->
                <div class="race-hud">
                    <div class="hud-item hearts-box" id="race-hearts">❤️❤️❤️</div>
                    <div class="hud-item score-box">🏆 Skor: <span id="race-score">0</span></div>
                    <div class="hud-item coins-box">🪙 <span id="race-coins">0</span></div>
                    <div class="hud-item speed-box">⚡ <span id="race-speed">100</span> KM/H</div>
                    <div class="hud-item dist-box">🏁 Baki: <span id="race-dist">1200</span>m</div>
                </div>

                <!-- Live Question Banner Over Road -->
                <div class="road-question-banner" id="road-q-banner">
                    <span class="q-icon">🎯</span>
                    <span class="q-text" id="road-q-text">Sedia untuk berlumba! Pandu ke lorong pintu jawapan yang betul!</span>
                </div>

                <!-- Canvas Game Area -->
                <div class="canvas-viewport" id="canvas-viewport">
                    <canvas id="raceCanvas" width="460" height="620"></canvas>
                </div>

                <!-- On-Screen Touch / Button Controls (Perfect for Mobile & PC) -->
                <div class="arcade-touch-bar">
                    <button class="btn-touch-control btn-left" id="btn-touch-left">
                        <span class="touch-icon">◀️</span>
                        <span class="touch-text">KIRI</span>
                    </button>
                    <button class="btn-touch-control btn-nitro" id="btn-touch-nitro">
                        <span class="touch-icon">⚡</span>
                        <span class="touch-text">NITRO BOOST!</span>
                    </button>
                    <button class="btn-touch-control btn-right" id="btn-touch-right">
                        <span class="touch-text">KANAN</span>
                        <span class="touch-icon">▶️</span>
                    </button>
                </div>
                <div class="keyboard-hint">
                    🎮 Kawalan Papan Kekunci: Tekan <strong>[ ⬅️ Kiri ]</strong> atau <strong>[ ➡️ Kanan ]</strong> untuk tukar lorong, <strong>[ Space / ⬆️ ]</strong> untuk Nitro!
                </div>
            </div>
        `;
    }

    initCanvas() {
        this.canvas = document.getElementById('raceCanvas');
        if (!this.canvas) return;
        this.logicalW = 440;
        this.logicalH = 560;
        this.ctx = typeof GFX !== 'undefined'
            ? GFX.setupHiDPI(this.canvas, this.logicalW, this.logicalH)
            : this.canvas.getContext('2d');

        // Responsive lane positions based on logical width
        const cw = this.logicalW;
        const laneW = (cw - 80) / 3;
        this.lanesX = [
            40 + laneW * 0.5,
            40 + laneW * 1.5,
            40 + laneW * 2.5
        ];

        this.playerX = this.lanesX[this.playerLane];
        this.targetX = this.playerX;
        this.playerY = this.logicalH - 110;
        this.carTilt = 0;
        this.lastTime = performance.now();
    }

    bindControls() {
        window.removeEventListener('keydown', this.onKeyDown);
        window.removeEventListener('keyup', this.onKeyUp);
        window.addEventListener('keydown', this.onKeyDown);
        window.addEventListener('keyup', this.onKeyUp);

        // Mobile touch buttons
        const leftBtn = document.getElementById('btn-touch-left');
        const rightBtn = document.getElementById('btn-touch-right');
        const nitroBtn = document.getElementById('btn-touch-nitro');

        if (leftBtn) {
            leftBtn.onpointerdown = (e) => {
                e.preventDefault();
                this.steerLeft();
            };
        }
        if (rightBtn) {
            rightBtn.onpointerdown = (e) => {
                e.preventDefault();
                this.steerRight();
            };
        }
        if (nitroBtn) {
            nitroBtn.onpointerdown = (e) => {
                e.preventDefault();
                this.activateNitro();
            };
        }

        // Touch swipe / tap on canvas directly
        if (this.canvas) {
            let startX = 0;
            this.canvas.addEventListener('touchstart', (e) => {
                startX = e.touches[0].clientX;
            }, { passive: true });

            this.canvas.addEventListener('touchend', (e) => {
                const diff = e.changedTouches[0].clientX - startX;
                if (diff < -30) this.steerLeft();
                else if (diff > 30) this.steerRight();
                else this.activateNitro();
            }, { passive: true });
        }
    }

    handleKeyDown(e) {
        if (!this.isRunning) return;
        if (e.code === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
            this.steerLeft();
        } else if (e.code === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
            this.steerRight();
        } else if (e.code === 'ArrowUp' || e.code === 'Space') {
            this.activateNitro();
        }
    }

    handleKeyUp(e) {
        // Reserved for key release handling
    }

    steerLeft() {
        if (this.playerLane > 0) {
            sounds.playClick();
            this.playerLane--;
            this.targetX = this.lanesX[this.playerLane];
        }
    }

    steerRight() {
        if (this.playerLane < 2) {
            sounds.playClick();
            this.playerLane++;
            this.targetX = this.lanesX[this.playerLane];
        }
    }

    activateNitro() {
        if (this.nitroTimer <= 0) {
            sounds.playCarBoost();
            this.nitroTimer = 80; // ~1.5s
            // Spawn fire particles
            for (let i = 0; i < 20; i++) {
                this.particles.push({
                    x: this.playerX + (Math.random() * 20 - 10),
                    y: this.playerY + 40,
                    vx: (Math.random() - 0.5) * 3,
                    vy: Math.random() * 5 + 4,
                    color: Math.random() > 0.5 ? '#f39c12' : '#e74c3c',
                    life: 25
                });
            }
        }
    }

    loop(now) {
        if (!this.isRunning) return;
        const dt = typeof GFX !== 'undefined' ? GFX.calcDt(now || performance.now(), this.lastTime) : 1;
        this.lastTime = now || performance.now();

        this.update(dt);
        this.draw();
        this.animId = requestAnimationFrame((t) => this.loop(t));
    }

    update(dt = 1) {
        // Speed logic
        if (this.nitroTimer > 0) {
            this.nitroTimer = Math.max(0, this.nitroTimer - dt);
            this.speed = this.maxSpeed;
        } else {
            this.speed = this.baseSpeed;
        }

        // Distance progress
        this.distance += this.speed * 0.2 * dt;
        const remaining = Math.max(0, Math.round(this.targetDistance - this.distance));
        const distEl = document.getElementById('race-dist');
        if (distEl) distEl.textContent = remaining;

        const speedEl = document.getElementById('race-speed');
        if (speedEl) speedEl.textContent = Math.round(this.speed * 12.5);

        // Check Victory
        if (this.distance >= this.targetDistance) {
            this.onVictory();
            return;
        }

        // Smooth X steering & car tilt banking
        const diffX = this.targetX - this.playerX;
        this.playerX += diffX * Math.min(1, 0.25 * dt);
        const targetTilt = Math.max(-0.22, Math.min(0.22, diffX * 0.004));
        this.carTilt = typeof GFX !== 'undefined' ? GFX.lerp(this.carTilt || 0, targetTilt, 0.25 * dt) : targetTilt;

        // Road scroll offset
        this.roadOffset = (this.roadOffset + this.speed * dt) % 80;

        // Shake timer
        if (this.shakeTimer > 0) this.shakeTimer = Math.max(0, this.shakeTimer - dt);

        // Spawn Coins randomly
        if (Math.random() < 0.04 && !this.questionGate) {
            const lane = Math.floor(Math.random() * 3);
            this.coinsList.push({
                x: this.lanesX[lane],
                y: -30,
                radius: 12
            });
        }

        // Move and collect Coins
        for (let i = this.coinsList.length - 1; i >= 0; i--) {
            const c = this.coinsList[i];
            c.y += this.speed;

            // Collision with car
            const dist = Math.hypot(c.x - this.playerX, c.y - this.playerY);
            if (dist < 36) {
                sounds.playCoin();
                this.coins++;
                this.score += 10;
                document.getElementById('race-coins').textContent = this.coins;
                document.getElementById('race-score').textContent = this.score;

                // Sparkle particles
                for (let p = 0; p < 8; p++) {
                    this.particles.push({
                        x: c.x, y: c.y,
                        vx: (Math.random() - 0.5) * 4,
                        vy: (Math.random() - 0.5) * 4,
                        color: '#f1c40f',
                        life: 20
                    });
                }
                this.coinsList.splice(i, 1);
                continue;
            }

            if (c.y > this.canvas.height + 30) {
                this.coinsList.splice(i, 1);
            }
        }

        // Question Gate Spawner
        this.gateCooldown--;
        if (this.gateCooldown <= 0 && !this.questionGate) {
            const qData = typeof ArcadeQuestionManager !== 'undefined'
                ? ArcadeQuestionManager.next(2)
                : this.questions[this.currentQIndex % this.questions.length];
            this.currentQIndex++;
            this.questionGate = {
                question: qData.q,
                options: qData.options,
                ans: qData.ans,
                y: -120,
                height: 50,
                cleared: false
            };

            const banner = document.getElementById('road-q-banner');
            const qText = document.getElementById('road-q-text');
            if (qText) qText.textContent = `PINTU JAWAPAN: ${qData.q}`;
            if (banner) {
                banner.classList.add('pulse');
                setTimeout(() => banner.classList.remove('pulse'), 800);
            }
        }

        // Move Question Gate
        if (this.questionGate) {
            this.questionGate.y += this.speed * 0.95;

            // Check Collision with Gates
            if (!this.questionGate.cleared && this.questionGate.y + this.questionGate.height >= this.playerY - 20) {
                this.questionGate.cleared = true;
                const isCorrect = this.playerLane === this.questionGate.ans;

                if (isCorrect) {
                    sounds.playCorrect();
                    this.score += 100;
                    this.activateNitro();
                    document.getElementById('race-score').textContent = this.score;

                    const banner = document.getElementById('road-q-banner');
                    const qText = document.getElementById('road-q-text');
                    if (qText) qText.textContent = `🎉 TEPAT SEKALI! +100 MARKAH & TURBO BOOST!`;

                    // Green celebratory explosion particles
                    for (let p = 0; p < 35; p++) {
                        this.particles.push({
                            x: this.playerX,
                            y: this.playerY,
                            vx: (Math.random() - 0.5) * 8,
                            vy: (Math.random() - 0.5) * 8,
                            color: '#2ecc71',
                            life: 30
                        });
                    }
                } else {
                    sounds.playCrash();
                    this.lives--;
                    this.shakeTimer = 18;
                    this.updateHeartsUI();

                    const banner = document.getElementById('road-q-banner');
                    const qText = document.getElementById('road-q-text');
                    const correctOpt = this.questionGate.options[this.questionGate.ans];
                    if (qText) qText.textContent = `⚠️ ADUH! Jawapan betul: [ ${correctOpt} ] di lorong ${['Kiri', 'Tengah', 'Kanan'][this.questionGate.ans]}`;

                    // Red smoke particles
                    for (let p = 0; p < 20; p++) {
                        this.particles.push({
                            x: this.playerX,
                            y: this.playerY,
                            vx: (Math.random() - 0.5) * 6,
                            vy: (Math.random() - 0.5) * 6,
                            color: '#e74c3c',
                            life: 25
                        });
                    }

                    if (this.lives <= 0) {
                        this.onGameOver();
                        return;
                    }
                }
            }

            if (this.questionGate.y > this.canvas.height + 80) {
                this.questionGate = null;
                this.gateCooldown = 130;
            }
        }

        // Update Particles
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.x += p.vx;
            p.y += p.vy;
            p.life--;
            if (p.life <= 0) {
                this.particles.splice(i, 1);
            }
        }
    }

    updateHeartsUI() {
        const heartsEl = document.getElementById('race-hearts');
        if (heartsEl) {
            heartsEl.textContent = '❤️'.repeat(Math.max(0, this.lives)) + '🖤'.repeat(Math.max(0, 5 - this.lives));
        }
    }

    draw() {
        if (!this.ctx || !this.canvas) return;
        const ctx = this.ctx;
        const cw = this.logicalW || 440;
        const ch = this.logicalH || 560;

        ctx.save();

        // Screen Shake effect
        if (this.shakeTimer > 0) {
            const dx = (Math.random() - 0.5) * 8;
            const dy = (Math.random() - 0.5) * 8;
            ctx.translate(dx, dy);
        }

        // 1. Draw Grass / Roadside
        ctx.fillStyle = '#27ae60';
        ctx.fillRect(0, 0, cw, ch);

        // Grass stripes for speed feeling
        ctx.fillStyle = '#2ecc71';
        for (let y = -80 + this.roadOffset; y < ch; y += 80) {
            ctx.fillRect(0, y, 40, 40);
            ctx.fillRect(cw - 40, y, 40, 40);
        }

        // 2. Draw Asphalt Road
        const roadX = 35;
        const roadW = cw - 70;
        ctx.fillStyle = '#2c3e50';
        ctx.fillRect(roadX, 0, roadW, ch);

        // Road curbs (Red and white curbs)
        const curbW = 8;
        for (let y = -40 + (this.roadOffset % 40); y < ch; y += 40) {
            ctx.fillStyle = (Math.floor((y - this.roadOffset) / 40) % 2 === 0) ? '#e74c3c' : '#ecf0f1';
            ctx.fillRect(roadX - curbW, y, curbW, 40);
            ctx.fillRect(roadX + roadW, y, curbW, 40);
        }

        // 3. Draw Lane Dividers
        const laneW = roadW / 3;
        ctx.strokeStyle = '#f1c40f';
        ctx.lineWidth = 4;
        ctx.setLineDash([30, 25]);
        ctx.lineDashOffset = -this.roadOffset * 1.5;

        // Line between lane 0 and 1
        ctx.beginPath();
        ctx.moveTo(roadX + laneW, 0);
        ctx.lineTo(roadX + laneW, ch);
        ctx.stroke();

        // Line between lane 1 and 2
        ctx.beginPath();
        ctx.moveTo(roadX + laneW * 2, 0);
        ctx.lineTo(roadX + laneW * 2, ch);
        ctx.stroke();

        ctx.setLineDash([]); // Reset line dash

        // 4. Draw Question Gates
        if (this.questionGate) {
            const qg = this.questionGate;
            const gy = qg.y;
            const gh = qg.height;

            for (let i = 0; i < 3; i++) {
                const gx = roadX + i * laneW + 4;
                const gw = laneW - 8;

                // Glossy 2D HD Gate Portal
                if (typeof GFX !== 'undefined') {
                    GFX.drawGlossyBox(ctx, gx, gy, gw, gh, 12, '#0984e3', '#ffffff', 3);
                } else {
                    ctx.fillStyle = '#2980b9';
                    ctx.fillRect(gx, gy, gw, gh);
                }

                // Option Text
                ctx.fillStyle = '#ffffff';
                ctx.font = '900 18px "Fredoka", "Segoe UI", sans-serif';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.lineWidth = 3;
                ctx.strokeStyle = 'rgba(0,0,0,0.45)';
                const text = qg.options[i];
                ctx.strokeText(text, gx + gw / 2, gy + gh / 2);
                ctx.fillText(text, gx + gw / 2, gy + gh / 2);
            }
        }

        // 5. Draw Coins
        this.coinsList.forEach(c => {
            ctx.save();
            ctx.translate(c.x, c.y);

            // Gold Outer
            ctx.beginPath();
            ctx.arc(0, 0, c.radius, 0, Math.PI * 2);
            ctx.fillStyle = '#f1c40f';
            ctx.fill();
            ctx.strokeStyle = '#d68910';
            ctx.lineWidth = 3;
            ctx.stroke();

            // Inner Ring
            ctx.beginPath();
            ctx.arc(0, 0, c.radius * 0.6, 0, Math.PI * 2);
            ctx.strokeStyle = '#f9e79f';
            ctx.lineWidth = 2;
            ctx.stroke();

            // Star or C
            ctx.fillStyle = '#7d6608';
            ctx.font = 'bold 11px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('★', 0, 1);

            ctx.restore();
        });

        // 6. Draw Player Race Car
        this.drawCar(ctx, this.playerX, this.playerY);

        // 7. Draw Particles
        this.particles.forEach(p => {
            ctx.beginPath();
            ctx.arc(p.x, p.y, Math.max(1, p.life * 0.2), 0, Math.PI * 2);
            ctx.fillStyle = p.color;
            ctx.fill();
        });

        ctx.restore();
    }

    drawCar(ctx, x, y) {
        ctx.save();
        ctx.translate(x, y);
        if (this.carTilt) ctx.rotate(this.carTilt);

        // Nitro Flame if active
        if (this.nitroTimer > 0) {
            const flameLen = 25 + Math.random() * 15;
            ctx.beginPath();
            ctx.moveTo(-12, 38);
            ctx.lineTo(0, 38 + flameLen);
            ctx.lineTo(12, 38);
            ctx.fillStyle = Math.random() > 0.4 ? '#e74c3c' : '#f39c12';
            ctx.fill();

            ctx.beginPath();
            ctx.moveTo(-6, 38);
            ctx.lineTo(0, 38 + flameLen * 0.6);
            ctx.lineTo(6, 38);
            ctx.fillStyle = '#f1c40f';
            ctx.fill();
        }

        // Car Shadow
        ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
        ctx.beginPath();
        ctx.ellipse(0, 5, 26, 42, 0, 0, Math.PI * 2);
        ctx.fill();

        // 4 Wheels
        ctx.fillStyle = '#111111';
        // Front wheels
        ctx.fillRect(-26, -28, 7, 18);
        ctx.fillRect(19, -28, 7, 18);
        // Rear wheels
        ctx.fillRect(-26, 14, 8, 20);
        ctx.fillRect(18, 14, 8, 20);

        // Car Body (Formula Sports Red)
        const bodyGrad = ctx.createLinearGradient(-20, 0, 20, 0);
        bodyGrad.addColorStop(0, '#c0392b');
        bodyGrad.addColorStop(0.5, '#e74c3c');
        bodyGrad.addColorStop(1, '#c0392b');
        ctx.fillStyle = bodyGrad;

        ctx.beginPath();
        ctx.roundRect(-20, -36, 40, 72, 14);
        ctx.fill();

        // Racing Stripes (White / Yellow)
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(-5, -34, 10, 68);

        // Windshield (Cockpit Glass)
        ctx.fillStyle = '#34495e';
        ctx.beginPath();
        ctx.roundRect(-13, -16, 26, 22, 6);
        ctx.fill();
        ctx.fillStyle = '#74b9ff';
        ctx.fillRect(-9, -12, 18, 6);

        // Front Headlights
        ctx.fillStyle = '#ffeaa7';
        ctx.fillRect(-16, -34, 7, 4);
        ctx.fillRect(9, -34, 7, 4);

        // Rear Spoiler
        ctx.fillStyle = '#962d22';
        ctx.fillRect(-22, 30, 44, 7);

        // Player Avatar / Number
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 12px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('1', 0, 20);

        ctx.restore();
    }

    onVictory() {
        this.isRunning = false;
        sounds.playWin();

        const totalEarned = this.coins + 60;
        storage.addRewards(totalEarned, 3);
        storage.saveScore('mathrace', this.score);
        storage.addTrophy('Juara Lumba Matematik');

        const container = document.getElementById('game-play-area');
        if (!container) return;

        container.innerHTML = `
            <div class="result-modal">
                <div class="result-card">
                    <div class="result-trophy">🏎️🏁</div>
                    <h2 class="result-title">GARISAN PENAMAT DILINTASI!</h2>
                    <p class="result-subtitle">Hebat! Anda memandu dengan pantas dan menjawab semua pintu soalan dengan tepat!</p>

                    <div class="stars-awarded">⭐⭐⭐</div>

                    <div class="stats-grid">
                        <div class="stat-box">
                            <span class="stat-num">${this.score}</span>
                            <span class="stat-lbl">Skor Perlumbaan</span>
                        </div>
                        <div class="stat-box">
                            <span class="stat-num">+${totalEarned} 🪙</span>
                            <span class="stat-lbl">Syiling Diperoleh</span>
                        </div>
                        <div class="stat-box">
                            <span class="stat-num">+3 ⭐</span>
                            <span class="stat-lbl">Bintang Kejayaan</span>
                        </div>
                    </div>

                    <div class="result-actions">
                        <button class="btn-primary" id="btn-race-again">Lumba Semula 🏎️</button>
                        <button class="btn-secondary" id="btn-race-menu">Menu Utama 🏠</button>
                    </div>
                </div>
            </div>
        `;

        if (window.triggerConfetti) window.triggerConfetti();

        document.getElementById('btn-race-again').onclick = () => {
            sounds.playClick();
            this.start();
        };
        document.getElementById('btn-race-menu').onclick = () => {
            sounds.playClick();
            if (window.app) window.app.showScreen('menu');
        };
    }

    onGameOver() {
        this.isRunning = false;
        sounds.playWrong();

        const container = document.getElementById('game-play-area');
        if (!container) return;

        container.innerHTML = `
            <div class="result-modal">
                <div class="result-card">
                    <div class="result-trophy">💥🚗</div>
                    <h2 class="result-title">KERETA TERBABAS!</h2>
                    <p class="result-subtitle">Hati-hati dengan pintu jawapan! Jangan putus asa, kuasai soalan dan cuba lumba sekali lagi!</p>

                    <div class="stats-grid">
                        <div class="stat-box">
                            <span class="stat-num">${this.score}</span>
                            <span class="stat-lbl">Skor Terkumpul</span>
                        </div>
                        <div class="stat-box">
                            <span class="stat-num">+${this.coins} 🪙</span>
                            <span class="stat-lbl">Syiling</span>
                        </div>
                    </div>

                    <div class="result-actions">
                        <button class="btn-primary" id="btn-race-again">Cuba Lumba Lagi 🔄</button>
                        <button class="btn-secondary" id="btn-race-menu">Menu Utama 🏠</button>
                    </div>
                </div>
            </div>
        `;

        document.getElementById('btn-race-again').onclick = () => {
            sounds.playClick();
            this.start();
        };
        document.getElementById('btn-race-menu').onclick = () => {
            sounds.playClick();
            if (window.app) window.app.showScreen('menu');
        };
    }
}

const mathRaceGame = new ArcadeMathRaceGame();
