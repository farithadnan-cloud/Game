// ============================================================================
// Pemecah Bata Pintar (Brick Breaker / Arkanoid Arcade - 2D HD)
// Gerakkan papan ke kiri & kanan untuk melantunkan bola dan pecahkan bata betul!
// ============================================================================

class BrickBreakerGame {
    constructor() {
        this.canvas = null;
        this.ctx = null;
        this.animId = null;
        this.isRunning = false;
        this.logicalW = 450;
        this.logicalH = 560;

        this.score = 0;
        this.coins = 0;
        this.lives = 7;
        this.targetScore = 400;

        this.paddle = { x: 138, y: 505, w: 175, h: 22, targetX: 138, scaleX: 1, scaleY: 1 };
        this.ball = { x: 225, y: 470, vx: 2.2, vy: -2.8, r: 13 };
        this.bricks = [];
        this.particles = [];
        this.popTexts = [];
        this.shakeTimer = 0;

        this.questionPool = [
            { q: 'Kira: 2 + 6 = ?', correct: '8', wrong: ['7', '9'] },
            { q: 'Haiwan berkepak:', correct: 'Burung', wrong: ['Kucing', 'Ikan'] },
            { q: 'Sifir: 2 x 5 = ?', correct: '10', wrong: ['8', '12'] },
            { q: 'Lawan bagi "PANJANG":', correct: 'Pendek', wrong: ['Tinggi', 'Besar'] },
            { q: 'English: "MERAH" ialah:', correct: 'Red', wrong: ['Blue', 'Green'] },
            { q: 'Kira: 9 - 3 = ?', correct: '6', wrong: ['5', '7'] },
            { q: 'Bilangan hari seminggu:', correct: '7 Hari', wrong: ['5 Hari', '6 Hari'] },
            { q: 'Organ untuk BAU:', correct: 'Hidung', wrong: ['Mata', 'Mulut'] }
        ];
        this.currentQ = null;
        this.qIndex = 0;
    }

    start() {
        this.isRunning = true;
        this.score = 0;
        this.coins = 0;
        this.lives = 7;
        this.particles = [];
        this.popTexts = [];
        this.shakeTimer = 0;

        this.questionPool.sort(() => Math.random() - 0.5);
        this.qIndex = 0;

        this.renderShell();
        this.initCanvas();
        this.bindInput();
        this.resetBall();
        this.nextQuestion();

        if (this.animId) cancelAnimationFrame(this.animId);
        this.lastTime = performance.now();
        this.loop(this.lastTime);
    }

    renderShell() {
        const area = document.getElementById('game-play-area');
        if (!area) return;

        area.innerHTML = `
            <div class="arcade-catch-wrapper">
                <div class="catch-hud" style="background: linear-gradient(135deg, #2c3e50, #4834d4);">
                    <div class="hud-item hearts-box" id="bb-hearts">❤️❤️❤️❤️❤️</div>
                    <div class="hud-item score-box">🧱 Skor: <span id="bb-score">0</span> / 500</div>
                    <div class="hud-item coins-box">🪙 <span id="bb-coins">0</span></div>
                </div>

                <div class="catch-question-banner" style="background: linear-gradient(135deg, #be2edd, #4834d4); border-color: #ffeaa7;">
                    <span class="q-catch-icon">🧱</span>
                    <span class="q-catch-title" id="bb-q-text">Pecahkan bata jawapan betul!</span>
                </div>

                <div class="canvas-viewport">
                    <canvas id="brickCanvas" width="450" height="560" style="width:100%;max-width:450px;height:auto;touch-action:none;"></canvas>
                </div>

                <div class="catch-touch-bar">
                    <button class="btn-touch-control btn-left" id="btn-bb-left">◀️ KIRI</button>
                    <button class="btn-touch-control btn-right" id="btn-bb-right">KANAN ▶️</button>
                </div>

                <div class="android-hint">
                    👆 <strong>Cara Main:</strong> Seret papan di skrin untuk melantunkan bola ke bata jawapan yang betul!
                </div>
            </div>
        `;
    }

    initCanvas() {
        this.canvas = document.getElementById('brickCanvas');
        if (!this.canvas) return;
        this.ctx = typeof GFX !== 'undefined'
            ? GFX.setupHiDPI(this.canvas, this.logicalW, this.logicalH)
            : this.canvas.getContext('2d');
        this.paddle.x = this.logicalW / 2 - this.paddle.w / 2;
        this.paddle.targetX = this.paddle.x;
    }

    resetBall() {
        this.ball.x = this.paddle.x + this.paddle.w / 2;
        this.ball.y = this.paddle.y - 22;
        this.ball.vx = (Math.random() > 0.5 ? 1 : -1) * 2.2;
        this.ball.vy = -2.9;
    }

    bindInput() {
        if (!this.canvas) return;

        const movePaddle = (clientX) => {
            const rect = this.canvas.getBoundingClientRect();
            const px = (clientX - rect.left) * (this.logicalW / rect.width);
            this.paddle.targetX = Math.max(8, Math.min(this.logicalW - this.paddle.w - 8, px - this.paddle.w / 2));
        };

        this.canvas.onpointermove = (e) => {
            if (e.buttons > 0 || e.pointerType === 'touch') movePaddle(e.clientX);
        };
        this.canvas.onpointerdown = (e) => movePaddle(e.clientX);

        const lBtn = document.getElementById('btn-bb-left');
        const rBtn = document.getElementById('btn-bb-right');
        if (lBtn) lBtn.onpointerdown = () => { this.paddle.targetX = Math.max(8, this.paddle.targetX - 70); };
        if (rBtn) rBtn.onpointerdown = () => { this.paddle.targetX = Math.min(this.logicalW - this.paddle.w - 8, this.paddle.targetX + 70); };

        window.onkeydown = (e) => {
            if (!this.isRunning) return;
            if (e.code === 'ArrowLeft' || e.key === 'a') this.paddle.targetX = Math.max(8, this.paddle.targetX - 60);
            if (e.code === 'ArrowRight' || e.key === 'd') this.paddle.targetX = Math.min(this.logicalW - this.paddle.w - 8, this.paddle.targetX + 60);
        };
    }

    nextQuestion() {
        this.currentQ = typeof ArcadeQuestionManager !== 'undefined'
            ? ArcadeQuestionManager.next(2)
            : this.questionPool[this.qIndex % this.questionPool.length];
        this.qIndex++;

        const qEl = document.getElementById('bb-q-text');
        if (qEl) qEl.textContent = this.currentQ.q;

        const opts = [this.currentQ.correct, ...this.currentQ.wrong].sort(() => Math.random() - 0.5);
        const colors = ['#ff6b6b', '#00d2d3', '#feca57'];
        const brickW = 122;
        const gap = 16;
        const startX = (this.logicalW - (brickW * 3 + gap * 2)) / 2;

        this.bricks = opts.map((text, idx) => ({
            x: startX + idx * (brickW + gap),
            y: 95 + (idx % 2) * 35,
            w: brickW,
            h: 58,
            text,
            isCorrect: text === this.currentQ.correct,
            color: colors[idx % colors.length],
            alive: true
        }));
    }

    loop(now) {
        if (!this.isRunning) return;
        const dt = typeof GFX !== 'undefined' ? GFX.calcDt(now, this.lastTime) : 1;
        this.lastTime = now;

        this.update(dt);
        this.draw();
        this.animId = requestAnimationFrame((t) => this.loop(t));
    }

    update(dt) {
        if (this.shakeTimer > 0) this.shakeTimer = Math.max(0, this.shakeTimer - dt);

        this.paddle.x += (this.paddle.targetX - this.paddle.x) * Math.min(1, 0.35 * dt);
        this.paddle.scaleX = typeof GFX !== 'undefined' ? GFX.lerp(this.paddle.scaleX, 1, 0.2 * dt) : 1;
        this.paddle.scaleY = typeof GFX !== 'undefined' ? GFX.lerp(this.paddle.scaleY, 1, 0.2 * dt) : 1;

        // Ball Movement
        this.ball.x += this.ball.vx * dt;
        this.ball.y += this.ball.vy * dt;

        // Wall Bounce
        if (this.ball.x - this.ball.r <= 0) {
            this.ball.x = this.ball.r;
            this.ball.vx = Math.abs(this.ball.vx);
            sounds.playClick();
        } else if (this.ball.x + this.ball.r >= this.logicalW) {
            this.ball.x = this.logicalW - this.ball.r;
            this.ball.vx = -Math.abs(this.ball.vx);
            sounds.playClick();
        }
        if (this.ball.y - this.ball.r <= 0) {
            this.ball.y = this.ball.r;
            this.ball.vy = Math.abs(this.ball.vy);
            sounds.playClick();
        }

        // Paddle Bounce
        if (
            this.ball.vy > 0 &&
            this.ball.y + this.ball.r >= this.paddle.y &&
            this.ball.y - this.ball.r <= this.paddle.y + this.paddle.h &&
            this.ball.x >= this.paddle.x - 6 &&
            this.ball.x <= this.paddle.x + this.paddle.w + 6
        ) {
            const hitRatio = (this.ball.x - (this.paddle.x + this.paddle.w / 2)) / (this.paddle.w / 2);
            this.ball.vx = hitRatio * 3.0;
            this.ball.vy = -Math.abs(this.ball.vy);
            this.ball.y = this.paddle.y - this.ball.r;
            this.paddle.scaleX = 1.15;
            this.paddle.scaleY = 0.82;
            sounds.playPop();
        }

        // Brick Collision
        for (let i = 0; i < this.bricks.length; i++) {
            const b = this.bricks[i];
            if (!b.alive) continue;
            if (
                this.ball.x + this.ball.r >= b.x &&
                this.ball.x - this.ball.r <= b.x + b.w &&
                this.ball.y + this.ball.r >= b.y &&
                this.ball.y - this.ball.r <= b.y + b.h
            ) {
                b.alive = false;
                this.ball.vy = -this.ball.vy;
                this.onBrickHit(b);
                break;
            }
        }

        // Ball fell below bottom
        if (this.ball.y - this.ball.r > this.logicalH) {
            sounds.playWrong();
            this.lives--;
            this.shakeTimer = 14;
            this.updateHearts();
            if (this.lives <= 0) {
                this.onGameOver();
                return;
            }
            this.resetBall();
        }

        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.life -= 0.035 * dt;
            if (p.life <= 0) this.particles.splice(i, 1);
        }

        for (let i = this.popTexts.length - 1; i >= 0; i--) {
            const pt = this.popTexts[i];
            pt.y -= 1.1 * dt;
            pt.life -= 0.025 * dt;
            if (pt.life <= 0) this.popTexts.splice(i, 1);
        }
    }

    onBrickHit(b) {
        const cx = b.x + b.w / 2;
        const cy = b.y + b.h / 2;
        for (let i = 0; i < 18; i++) {
            const a = Math.random() * Math.PI * 2;
            const s = 2 + Math.random() * 5;
            this.particles.push({
                x: cx, y: cy,
                vx: Math.cos(a) * s, vy: Math.sin(a) * s,
                size: 5, color: b.isCorrect ? '#2ed573' : '#ff4757', life: 1
            });
        }

        if (b.isCorrect) {
            sounds.playCorrect();
            this.score += 100;
            this.coins += 5;
            const sEl = document.getElementById('bb-score');
            const cEl = document.getElementById('bb-coins');
            if (sEl) sEl.textContent = this.score;
            if (cEl) cEl.textContent = this.coins;
            this.popTexts.push({ x: cx, y: cy, text: '+100 PECAH! 🧱', color: '#2ed573', life: 1 });

            if (this.score >= this.targetScore) {
                setTimeout(() => this.onVictory(), 500);
            } else {
                setTimeout(() => { if (this.isRunning) this.nextQuestion(); }, 500);
            }
        } else {
            sounds.playWrong();
            this.lives--;
            this.shakeTimer = 12;
            this.updateHearts();
            this.popTexts.push({ x: cx, y: cy, text: 'SALAH! ❌', color: '#ff4757', life: 1 });
            if (this.lives <= 0) setTimeout(() => this.onGameOver(), 450);
        }
    }

    updateHearts() {
        const h = document.getElementById('bb-hearts');
        if (h) h.textContent = '❤️'.repeat(Math.max(0, this.lives)) + '🖤'.repeat(Math.max(0, 5 - this.lives));
    }

    draw() {
        const ctx = this.ctx;
        if (!ctx) return;
        const cw = this.logicalW;
        const ch = this.logicalH;

        ctx.save();
        if (this.shakeTimer > 0) {
            ctx.translate((Math.random() - 0.5) * 6, (Math.random() - 0.5) * 6);
        }

        // Neon Arcade Backdrop
        const bg = ctx.createLinearGradient(0, 0, 0, ch);
        bg.addColorStop(0, '#192a56');
        bg.addColorStop(1, '#273c75');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, cw, ch);

        // Answer Bricks
        this.bricks.forEach(b => {
            if (!b.alive) return;
            if (typeof GFX !== 'undefined') {
                GFX.drawGlossyBox(ctx, b.x, b.y, b.w, b.h, 14, b.color, '#ffffff', 3);
            } else {
                ctx.fillStyle = b.color;
                ctx.fillRect(b.x, b.y, b.w, b.h);
            }
            ctx.fillStyle = '#ffffff';
            ctx.font = '900 18px "Fredoka", sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.lineWidth = 3.5;
            ctx.strokeStyle = 'rgba(0,0,0,0.5)';
            ctx.strokeText(b.text, b.x + b.w / 2, b.y + b.h / 2 + 1);
            ctx.fillText(b.text, b.x + b.w / 2, b.y + b.h / 2 + 1);
        });

        // Glossy Paddle
        const p = this.paddle;
        ctx.save();
        ctx.translate(p.x + p.w / 2, p.y + p.h / 2);
        ctx.scale(p.scaleX, p.scaleY);
        if (typeof GFX !== 'undefined') {
            GFX.drawGlossyBox(ctx, -p.w / 2, -p.h / 2, p.w, p.h, 10, '#00d2d3', '#ffffff', 3);
        } else {
            ctx.fillStyle = '#00d2d3';
            ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        }
        ctx.restore();

        // Glowing Energy Ball
        ctx.save();
        ctx.shadowColor = '#ffeaa7';
        ctx.shadowBlur = 14;
        ctx.fillStyle = '#ffd32a';
        ctx.beginPath();
        ctx.arc(this.ball.x, this.ball.y, this.ball.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(this.ball.x - 3, this.ball.y - 3, this.ball.r * 0.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Particles & Pop Texts
        this.particles.forEach(pt => {
            ctx.save();
            ctx.globalAlpha = Math.max(0, pt.life);
            if (typeof GFX !== 'undefined') GFX.drawStar(ctx, pt.x, pt.y, 5, pt.size, pt.size * 0.45, pt.color);
            ctx.restore();
        });
        this.popTexts.forEach(pt => {
            if (typeof GFX !== 'undefined') GFX.drawPopText(ctx, pt.text, pt.x, pt.y, pt.color, pt.life, 22);
        });

        ctx.restore();
    }

    onVictory() {
        this.isRunning = false;
        if (this.animId) cancelAnimationFrame(this.animId);
        sounds.playWin();
        if (window.triggerConfetti) window.triggerConfetti();

        storage.addRewards(this.coins + 60, 4);
        storage.saveScore('brickbreaker', this.score);
        storage.addTrophy('Pemecah Bata Pintar');

        const area = document.getElementById('game-play-area');
        if (!area) return;
        area.innerHTML = `
            <div class="result-modal">
                <div class="result-card">
                    <div class="result-trophy">🧱🏆</div>
                    <h2 class="result-title">PEMECAH BATA HEBAT!</h2>
                    <p class="result-subtitle">Semua bata jawapan berjaya dipecahkan!</p>
                    <div class="stats-grid">
                        <div class="stat-box"><span class="stat-num">${this.score}</span><span class="stat-lbl">Skor</span></div>
                        <div class="stat-box"><span class="stat-num">+${this.coins + 60} 🪙</span><span class="stat-lbl">Syiling</span></div>
                        <div class="stat-box"><span class="stat-num">+4 ⭐</span><span class="stat-lbl">Bintang</span></div>
                    </div>
                    <div class="result-actions">
                        <button class="btn-primary" id="btn-bb-retry">Main Lagi 🧱</button>
                        <button class="btn-secondary" id="btn-bb-menu">Menu Utama 🏠</button>
                    </div>
                </div>
            </div>
        `;
        document.getElementById('btn-bb-retry').onclick = () => { sounds.playClick(); this.start(); };
        document.getElementById('btn-bb-menu').onclick = () => { sounds.playClick(); if (window.app) window.app.showScreen('menu'); };
    }

    onGameOver() {
        this.isRunning = false;
        if (this.animId) cancelAnimationFrame(this.animId);
        sounds.playCrash();

        const area = document.getElementById('game-play-area');
        if (!area) return;
        area.innerHTML = `
            <div class="result-modal">
                <div class="result-card">
                    <div class="result-trophy">🧱💥</div>
                    <h2 class="result-title">CUBA LAGI!</h2>
                    <p class="result-subtitle">Lantunkan bola ke bata jawapan yang tepat. Jom cuba lagi!</p>
                    <div class="stats-grid">
                        <div class="stat-box"><span class="stat-num">${this.score}</span><span class="stat-lbl">Skor</span></div>
                        <div class="stat-box"><span class="stat-num">+${this.coins} 🪙</span><span class="stat-lbl">Syiling</span></div>
                    </div>
                    <div class="result-actions">
                        <button class="btn-primary" id="btn-bb-retry2">Cuba Lagi 🔄</button>
                        <button class="btn-secondary" id="btn-bb-menu2">Menu Utama 🏠</button>
                    </div>
                </div>
            </div>
        `;
        document.getElementById('btn-bb-retry2').onclick = () => { sounds.playClick(); this.start(); };
        document.getElementById('btn-bb-menu2').onclick = () => { sounds.playClick(); if (window.app) window.app.showScreen('menu'); };
    }
}

const brickBreakerGame = new BrickBreakerGame();
