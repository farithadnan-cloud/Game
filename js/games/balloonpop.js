// Android Casual Arcade: Pecah Belon Pintar (Balloon Pop Mania)
class BalloonPopArcadeGame {
    constructor() {
        this.canvas = null;
        this.ctx = null;
        this.animId = null;
        this.isRunning = false;

        this.score = 0;
        this.combo = 1;
        this.coins = 0;
        this.lives = 7;
        this.targetScore = 400;

        this.balloons = [];
        this.particles = [];
        this.floatingTexts = [];
        this.spawnTimer = 0;
        this.goldenTimer = 200;
        this.shakeTimer = 0;

        // Question Bank for Rapid Arcade Tapping
        this.questionPool = [
            { q: 'Cari hasil: 3 x 4 = ?', correct: '12', wrong: ['9', '15', '16'] },
            { q: 'Pecahkan jawapan: 8 + 7 = ?', correct: '15', wrong: ['14', '16', '13'] },
            { q: 'Cari perkataan KATA KERJA:', correct: 'Berlari', wrong: ['Meja', 'Kereta', 'Baju'] },
            { q: 'Opposite of "HOT":', correct: 'Cold', wrong: ['Warm', 'Big', 'Fire'] },
            { q: 'Pecahkan hasil: 5 x 6 = ?', correct: '30', wrong: ['25', '35', '20'] },
            { q: 'Haiwan berkaki 4:', correct: 'Kucing', wrong: ['Ayam', 'Itik', 'Ikan'] },
            { q: 'Cari nombor GENAP:', correct: '8', wrong: ['7', '9', '3'] },
            { q: 'Organ untuk MENDENGAR:', correct: 'Telinga', wrong: ['Mata', 'Hidung', 'Lidah'] },
            { q: 'Warna ASAS (Primer):', correct: 'Merah', wrong: ['Hijau', 'Jingga', 'Ungu'] },
            { q: 'Rukun Iman ada berapa?', correct: '6', wrong: ['5', '4', '7'] },
            { q: 'Kira: 20 - 9 = ?', correct: '11', wrong: ['12', '10', '13'] },
            { q: 'Haiwan bertelur:', correct: 'Penyu', wrong: ['Kambing', 'Kucing', 'Kuda'] }
        ];

        this.currentQuestion = null;
        this.colors = ['#ff4757', '#2ed573', '#1e90ff', '#ffa502', '#9b59b6', '#ff6b81'];
    }

    start() {
        this.isRunning = true;
        this.score = 0;
        this.combo = 1;
        this.coins = 0;
        this.lives = 7;
        this.balloons = [];
        this.particles = [];
        this.floatingTexts = [];
        this.spawnTimer = 0;
        this.goldenTimer = 180;
        this.shakeTimer = 0;

        this.questionPool.sort(() => Math.random() - 0.5);
        this.qIndex = 0;

        this.renderShell();
        this.initCanvas();
        this.bindInput();
        this.nextQuestion();

        if (this.animId) cancelAnimationFrame(this.animId);
        this.loop();
    }

    nextQuestion() {
        this.currentQuestion = typeof ArcadeQuestionManager !== 'undefined'
            ? ArcadeQuestionManager.next(3)
            : this.questionPool[this.qIndex % this.questionPool.length];
        this.qIndex++;

        const qTextEl = document.getElementById('balloon-q-text');
        const bannerEl = document.getElementById('balloon-q-banner');
        if (qTextEl) qTextEl.textContent = this.currentQuestion.q;
        if (bannerEl) {
            bannerEl.classList.add('pulse');
            setTimeout(() => bannerEl.classList.remove('pulse'), 600);
        }
    }

    renderShell() {
        const container = document.getElementById('game-play-area');
        if (!container) return;

        container.innerHTML = `
            <div class="arcade-balloon-wrapper">
                <!-- Arcade HUD -->
                <div class="balloon-hud">
                    <div class="hud-item hearts-box" id="b-hearts">❤️❤️❤️❤️❤️</div>
                    <div class="hud-item score-box">🏆 Skor: <span id="b-score">0</span></div>
                    <div class="hud-item combo-box" id="b-combo">⚡ Combo: x1</div>
                    <div class="hud-item coins-box">🪙 <span id="b-coins">0</span></div>
                </div>

                <!-- Android-style Question Pill Banner -->
                <div class="balloon-question-banner" id="balloon-q-banner">
                    <span class="q-balloon-icon">🎈</span>
                    <span class="q-balloon-title" id="balloon-q-text">Sentuh & pecahkan belon dengan jawapan yang betul!</span>
                </div>

                <!-- Canvas Arcade Viewport -->
                <div class="canvas-viewport" id="balloon-canvas-viewport">
                    <canvas id="balloonCanvas" width="450" height="600"></canvas>
                </div>

                <div class="android-hint">
                    👆 <strong>Cara Main Sangat Mudah:</strong> Terus sentuh/tekan belon terapung di skrin telefon anda untuk meletupkannya!
                </div>
            </div>
        `;
    }

    initCanvas() {
        this.canvas = document.getElementById('balloonCanvas');
        if (!this.canvas) return;
        this.logicalW = 450;
        this.logicalH = 600;
        this.ctx = typeof GFX !== 'undefined'
            ? GFX.setupHiDPI(this.canvas, this.logicalW, this.logicalH)
            : this.canvas.getContext('2d');
        this.lastTime = performance.now();
    }

    bindInput() {
        if (!this.canvas) return;

        const handlePointer = (clientX, clientY) => {
            if (!this.isRunning) return;
            const rect = this.canvas.getBoundingClientRect();
            const scaleX = (this.logicalW || 450) / rect.width;
            const scaleY = (this.logicalH || 600) / rect.height;
            const tapX = (clientX - rect.left) * scaleX;
            const tapY = (clientY - rect.top) * scaleY;
            this.handleTap(tapX, tapY);
        };

        this.canvas.onpointerdown = (e) => {
            e.preventDefault();
            handlePointer(e.clientX, e.clientY);
        };
    }

    handleTap(x, y) {
        let hit = false;

        // Check from top to bottom
        for (let i = this.balloons.length - 1; i >= 0; i--) {
            const b = this.balloons[i];
            const dist = Math.hypot(x - b.x, y - b.y);

            if (dist <= b.radius + 6) {
                hit = true;
                sounds.playPop();
                this.popBalloon(b, i);
                break;
            }
        }
    }

    popBalloon(b, index) {
        this.balloons.splice(index, 1);

        // Spawn rubber pieces & star confetti
        for (let i = 0; i < 18; i++) {
            this.particles.push({
                x: b.x,
                y: b.y,
                vx: (Math.random() - 0.5) * 10,
                vy: (Math.random() - 0.5) * 10,
                color: b.color,
                r: Math.random() * 6 + 3,
                life: 25
            });
        }

        // Golden balloon bonus
        if (b.isGolden) {
            sounds.playCoin();
            this.coins += 50;
            this.score += 150;
            document.getElementById('b-coins').textContent = this.coins;
            document.getElementById('b-score').textContent = this.score;
            this.addFloatingText(b.x, b.y, '+50 KOIN EMAS! ✨', '#f1c40f');
            return;
        }

        // Correct answer balloon
        if (b.isCorrect) {
            sounds.playCorrect();
            const points = 50 * this.combo;
            this.score += points;
            this.combo++;
            this.coins += 2;

            document.getElementById('b-score').textContent = this.score;
            document.getElementById('b-coins').textContent = this.coins;
            const comboEl = document.getElementById('b-combo');
            if (comboEl) {
                comboEl.textContent = `⚡ Combo: x${this.combo}`;
                comboEl.classList.add('pulse');
                setTimeout(() => comboEl.classList.remove('pulse'), 300);
            }

            this.addFloatingText(b.x, b.y, `+${points} 🎉`, '#2ed573');

            // Move to next question after correct pop!
            this.nextQuestion();

            // Clear remaining wrong balloons to give a fresh set
            setTimeout(() => {
                this.balloons = this.balloons.filter(bl => bl.isGolden);
            }, 300);

            if (this.score >= this.targetScore) {
                this.onVictory();
            }
        } else {
            // Wrong answer balloon
            sounds.playWrong();
            this.combo = 1;
            this.lives--;
            this.shakeTimer = 16;
            this.updateHeartsUI();

            const comboEl = document.getElementById('b-combo');
            if (comboEl) comboEl.textContent = '⚡ Combo: x1';

            this.addFloatingText(b.x, b.y, 'SALAH! ❌', '#ff4757');

            if (this.lives <= 0) {
                this.onGameOver();
            }
        }
    }

    addFloatingText(x, y, text, color) {
        this.floatingTexts.push({
            x, y, text, color,
            alpha: 1,
            vy: -2.5
        });
    }

    updateHeartsUI() {
        const hEl = document.getElementById('b-hearts');
        if (hEl) {
            hEl.textContent = '❤️'.repeat(Math.max(0, this.lives)) + '🖤'.repeat(Math.max(0, 5 - this.lives));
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
        // Screen shake decay
        if (this.shakeTimer > 0) this.shakeTimer = Math.max(0, this.shakeTimer - dt);

        // Spawn Balloons
        this.spawnTimer -= dt;
        if (this.spawnTimer <= 0) {
            this.spawnBalloonBatch();
            this.spawnTimer = 140;
        }

        // Spawn Golden Balloon
        this.goldenTimer -= dt;
        if (this.goldenTimer <= 0) {
            this.goldenTimer = 240 + Math.random() * 120;
            this.balloons.push({
                x: -30,
                y: Math.random() * 250 + 150,
                radius: 28,
                vx: 3.5,
                vy: Math.sin(Math.random()) * 0.8,
                wobble: 0,
                color: '#f1c40f',
                text: '🪙 BONUS',
                isCorrect: false,
                isGolden: true
            });
        }

        // Move Balloons
        for (let i = this.balloons.length - 1; i >= 0; i--) {
            const b = this.balloons[i];

            if (b.isGolden) {
                b.x += b.vx * dt;
                b.y += b.vy * dt;
                if (b.x > (this.logicalW || 450) + 40) {
                    this.balloons.splice(i, 1);
                }
                continue;
            }

            b.y -= b.vy * dt;
            b.wobble += 0.05 * dt;
            b.x += Math.sin(b.wobble) * 0.9 * dt;

            // Escaped top
            if (b.y < -50) {
                this.balloons.splice(i, 1);
            }
        }

        // Update Particles
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.vy += 0.25 * dt; // gravity
            p.life -= dt;
            if (p.life <= 0) this.particles.splice(i, 1);
        }

        // Update Floating Texts
        for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
            const ft = this.floatingTexts[i];
            ft.y += ft.vy * dt;
            ft.alpha -= 0.025 * dt;
            if (ft.alpha <= 0) this.floatingTexts.splice(i, 1);
        }
    }

    spawnBalloonBatch() {
        if (!this.currentQuestion) return;

        // Ensure at least 1 correct balloon exists
        const hasCorrect = this.balloons.some(b => b.isCorrect);

        const options = [...this.currentQuestion.wrong];
        if (!hasCorrect) {
            options.push(this.currentQuestion.correct);
        } else {
            options.push(this.currentQuestion.wrong[0]);
        }
        // Shuffle
        options.sort(() => Math.random() - 0.5);

        const numToSpawn = 2 + Math.floor(Math.random() * 2);
        for (let k = 0; k < numToSpawn; k++) {
            const textChoice = options[k % options.length];
            const isCorrect = textChoice === this.currentQuestion.correct;
            const x = 60 + Math.random() * ((this.logicalW || 450) - 120);

            this.balloons.push({
                x,
                y: (this.logicalH || 600) + 40 + k * 45,
                radius: 52,
                vy: 0.55 + Math.random() * 0.3,
                wobble: Math.random() * Math.PI * 2,
                color: isCorrect ? '#2ed573' : this.colors[Math.floor(Math.random() * this.colors.length)],
                text: textChoice,
                isCorrect,
                isGolden: false
            });
        }
    }

    draw() {
        if (!this.ctx || !this.canvas) return;
        const ctx = this.ctx;
        const cw = this.logicalW || 450;
        const ch = this.logicalH || 600;

        ctx.save();

        if (this.shakeTimer > 0) {
            ctx.translate((Math.random() - 0.5) * 6, (Math.random() - 0.5) * 6);
        }

        // Sky & Cloud Backdrop
        const bgGrad = ctx.createLinearGradient(0, 0, 0, ch);
        bgGrad.addColorStop(0, '#70a1ff');
        bgGrad.addColorStop(1, '#dfe4ea');
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, cw, ch);

        // Sun
        ctx.fillStyle = '#ffa502';
        ctx.beginPath();
        ctx.arc(cw - 50, 60, 30, 0, Math.PI * 2);
        ctx.fill();

        // 1. Draw Balloons (Smooth sway tilt & soft shadow)
        this.balloons.forEach(b => {
            ctx.save();
            ctx.translate(b.x, b.y);
            ctx.rotate(Math.sin(b.wobble) * 0.08);

            // Balloon string
            ctx.strokeStyle = 'rgba(0, 0, 0, 0.3)';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(0, b.radius);
            ctx.bezierCurveTo(-6, b.radius + 15, 6, b.radius + 25, 0, b.radius + 40);
            ctx.stroke();

            // Balloon Body
            ctx.beginPath();
            ctx.ellipse(0, 0, b.radius * 0.9, b.radius * 1.1, 0, 0, Math.PI * 2);
            ctx.fillStyle = b.color;
            ctx.fill();

            // Balloon knot
            ctx.beginPath();
            ctx.moveTo(-5, b.radius * 1.1);
            ctx.lineTo(5, b.radius * 1.1);
            ctx.lineTo(0, b.radius * 1.1 + 6);
            ctx.closePath();
            ctx.fillStyle = b.color;
            ctx.fill();

            // Specular shine highlight
            ctx.beginPath();
            ctx.ellipse(-b.radius * 0.35, -b.radius * 0.45, b.radius * 0.22, b.radius * 0.4, -Math.PI / 6, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
            ctx.fill();

            // Balloon Text
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 16px "Segoe UI", sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.shadowColor = 'rgba(0,0,0,0.6)';
            ctx.shadowBlur = 4;
            ctx.fillText(b.text, 0, 0);

            ctx.restore();
        });

        // 2. Draw Particles
        this.particles.forEach(p => {
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fill();
        });

        // 3. Draw Floating Score Texts
        this.floatingTexts.forEach(ft => {
            ctx.save();
            ctx.globalAlpha = Math.max(0, ft.alpha);
            ctx.fillStyle = ft.color;
            ctx.font = 'bold 22px "Segoe UI", sans-serif';
            ctx.textAlign = 'center';
            ctx.shadowColor = 'rgba(0,0,0,0.5)';
            ctx.shadowBlur = 4;
            ctx.fillText(ft.text, ft.x, ft.y);
            ctx.restore();
        });

        ctx.restore();
    }

    onVictory() {
        this.isRunning = false;
        sounds.playWin();

        const totalEarned = this.coins + 60;
        storage.addRewards(totalEarned, 3);
        storage.saveScore('balloonpop', this.score);
        storage.addTrophy('Raja Pecah Belon');

        const container = document.getElementById('game-play-area');
        if (!container) return;

        container.innerHTML = `
            <div class="result-modal">
                <div class="result-card">
                    <div class="result-trophy">🎈👑</div>
                    <h2 class="result-title">JUARA PECAH BELON!</h2>
                    <p class="result-subtitle">Tahniah! Anda sangat pantas dan tepat memecahkan belon jawapan!</p>

                    <div class="stars-awarded">⭐⭐⭐</div>

                    <div class="stats-grid">
                        <div class="stat-box">
                            <span class="stat-num">${this.score}</span>
                            <span class="stat-lbl">Skor Pop</span>
                        </div>
                        <div class="stat-box">
                            <span class="stat-num">+${totalEarned} 🪙</span>
                            <span class="stat-lbl">Syiling Emas</span>
                        </div>
                        <div class="stat-box">
                            <span class="stat-num">+3 ⭐</span>
                            <span class="stat-lbl">Bintang</span>
                        </div>
                    </div>

                    <div class="result-actions">
                        <button class="btn-primary" id="btn-pop-retry">Main Lagi 🎈</button>
                        <button class="btn-secondary" id="btn-pop-menu">Menu Utama 🏠</button>
                    </div>
                </div>
            </div>
        `;

        if (window.triggerConfetti) window.triggerConfetti();

        document.getElementById('btn-pop-retry').onclick = () => {
            sounds.playClick();
            this.start();
        };
        document.getElementById('btn-pop-menu').onclick = () => {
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
                    <div class="result-trophy">💥🎈</div>
                    <h2 class="result-title">SEMUA BELON MELETUP!</h2>
                    <p class="result-subtitle">Peka dengan soalan dan sasarkan belon yang betul. Cuba sekali lagi!</p>

                    <div class="stats-grid">
                        <div class="stat-box">
                            <span class="stat-num">${this.score}</span>
                            <span class="stat-lbl">Skor</span>
                        </div>
                        <div class="stat-box">
                            <span class="stat-num">+${this.coins} 🪙</span>
                            <span class="stat-lbl">Syiling</span>
                        </div>
                    </div>

                    <div class="result-actions">
                        <button class="btn-primary" id="btn-pop-retry">Cuba Lagi 🔄</button>
                        <button class="btn-secondary" id="btn-pop-menu">Menu Utama 🏠</button>
                    </div>
                </div>
            </div>
        `;

        document.getElementById('btn-pop-retry').onclick = () => {
            sounds.playClick();
            this.start();
        };
        document.getElementById('btn-pop-menu').onclick = () => {
            sounds.playClick();
            if (window.app) window.app.showScreen('menu');
        };
    }
}

const balloonPopGame = new BalloonPopArcadeGame();
