// Android Casual Arcade: Tangkap Bintang & Jawapan (Basket Catch Drop)
class BasketCatchArcadeGame {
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

        // Basket Player
        this.basket = {
            x: 180,
            y: 0,
            w: 145,
            h: 40,
            targetX: 180
        };

        this.items = [];
        this.particles = [];
        this.floatingTexts = [];
        this.spawnTimer = 0;
        this.shakeTimer = 0;

        this.questionPool = [
            { q: 'Tangkap hasil: 4 x 4 = ?', correct: '16', wrong: ['12', '18', '20'] },
            { q: 'Tangkap jawapan: 9 + 6 = ?', correct: '15', wrong: ['14', '16', '13'] },
            { q: 'Cari perkataan KATA SIFAT:', correct: 'Cantik', wrong: ['Buku', 'Makan', 'Pintu'] },
            { q: 'Opposite of "BIG":', correct: 'Small', wrong: ['Huge', 'Tall', 'Fast'] },
            { q: 'Tangkap hasil: 2 x 8 = ?', correct: '16', wrong: ['14', '18', '12'] },
            { q: 'Benda ditarik MAGNET:', correct: 'Paku Besi', wrong: ['Kayu', 'Getah', 'Plastik'] },
            { q: 'Rukun Islam ke-2 ialah:', correct: 'Solat', wrong: ['Puasa', 'Zakat', 'Haji'] },
            { q: 'Tangkap hasil: 30 - 12 = ?', correct: '18', wrong: ['16', '20', '15'] },
            { q: 'Haiwan makan rumput (Herbivor):', correct: 'Lembu', wrong: ['Harimau', 'Singa', 'Serigala'] },
            { q: 'Warna bendera Malaysia:', correct: 'Biru', wrong: ['Hijau', 'Ungu', 'Coklat'] }
        ];

        this.currentQuestion = null;
        this.qIndex = 0;
    }

    start() {
        this.isRunning = true;
        this.score = 0;
        this.combo = 1;
        this.coins = 0;
        this.lives = 7;
        this.items = [];
        this.particles = [];
        this.floatingTexts = [];
        this.spawnTimer = 0;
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

        const qTextEl = document.getElementById('catch-q-text');
        const bannerEl = document.getElementById('catch-q-banner');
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
            <div class="arcade-catch-wrapper">
                <!-- Arcade HUD -->
                <div class="catch-hud">
                    <div class="hud-item hearts-box" id="c-hearts">❤️❤️❤️</div>
                    <div class="hud-item score-box">🏆 Skor: <span id="c-score">0</span></div>
                    <div class="hud-item combo-box" id="c-combo">⚡ Combo: x1</div>
                    <div class="hud-item coins-box">🪙 <span id="c-coins">0</span></div>
                </div>

                <!-- Android-style Question Banner -->
                <div class="catch-question-banner" id="catch-q-banner">
                    <span class="q-catch-icon">🧺</span>
                    <span class="q-catch-title" id="catch-q-text">Gerakkan bakul ke kiri dan kanan untuk menyambut jawapan!</span>
                </div>

                <!-- Canvas Viewport -->
                <div class="canvas-viewport" id="catch-canvas-viewport">
                    <canvas id="catchCanvas" width="450" height="580"></canvas>
                </div>

                <!-- On-Screen Left / Right buttons for Mobile accessibility -->
                <div class="catch-touch-bar">
                    <button class="btn-touch-control btn-left" id="btn-catch-left">◀️ KIRI</button>
                    <button class="btn-touch-control btn-right" id="btn-catch-right">KANAN ▶️</button>
                </div>

                <div class="android-hint">
                    👆 <strong>Kawalan Mudah:</strong> Seret jari anda ke kiri dan kanan di skrin untuk menggerakkan bakul!
                </div>
            </div>
        `;
    }

    initCanvas() {
        this.canvas = document.getElementById('catchCanvas');
        if (!this.canvas) return;
        this.logicalW = 450;
        this.logicalH = 580;
        this.ctx = typeof GFX !== 'undefined'
            ? GFX.setupHiDPI(this.canvas, this.logicalW, this.logicalH)
            : this.canvas.getContext('2d');

        this.basket.y = this.logicalH - 65;
        this.basket.x = this.logicalW / 2 - this.basket.w / 2;
        this.basket.targetX = this.basket.x;
        this.basket.scaleX = 1;
        this.basket.scaleY = 1;
        this.basket.tilt = 0;
        this.lastTime = performance.now();
    }

    bindInput() {
        if (!this.canvas) return;

        // Pointer drag & touch move
        const updateX = (clientX) => {
            const rect = this.canvas.getBoundingClientRect();
            const scaleX = (this.logicalW || 450) / rect.width;
            const mouseX = (clientX - rect.left) * scaleX;
            this.basket.targetX = Math.max(10, Math.min((this.logicalW || 450) - this.basket.w - 10, mouseX - this.basket.w / 2));
        };

        this.canvas.onpointermove = (e) => {
            if (e.buttons > 0 || e.pointerType === 'touch') {
                updateX(e.clientX);
            }
        };

        this.canvas.onpointerdown = (e) => {
            updateX(e.clientX);
        };

        // Touch buttons
        const leftBtn = document.getElementById('btn-catch-left');
        const rightBtn = document.getElementById('btn-catch-right');

        if (leftBtn) {
            leftBtn.onpointerdown = () => {
                this.basket.targetX = Math.max(10, this.basket.targetX - 70);
            };
        }
        if (rightBtn) {
            rightBtn.onpointerdown = () => {
                this.basket.targetX = Math.min((this.logicalW || 450) - this.basket.w - 10, this.basket.targetX + 70);
            };
        }

        // Keyboard arrow keys
        window.onkeydown = (e) => {
            if (!this.isRunning) return;
            if (e.code === 'ArrowLeft' || e.key === 'a') {
                this.basket.targetX = Math.max(10, this.basket.targetX - 60);
            } else if (e.code === 'ArrowRight' || e.key === 'd') {
                this.basket.targetX = Math.min((this.logicalW || 450) - this.basket.w - 10, this.basket.targetX + 60);
            }
        };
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
        if (this.shakeTimer > 0) this.shakeTimer = Math.max(0, this.shakeTimer - dt);

        // Smooth basket interpolation + tilt + squash/stretch recovery
        const diffX = this.basket.targetX - this.basket.x;
        this.basket.x += diffX * Math.min(1, 0.35 * dt);
        const targetTilt = Math.max(-0.14, Math.min(0.14, diffX * 0.0025));
        this.basket.tilt = typeof GFX !== 'undefined' ? GFX.lerp(this.basket.tilt || 0, targetTilt, 0.25 * dt) : targetTilt;
        this.basket.scaleX = typeof GFX !== 'undefined' ? GFX.lerp(this.basket.scaleX || 1, 1, 0.2 * dt) : 1;
        this.basket.scaleY = typeof GFX !== 'undefined' ? GFX.lerp(this.basket.scaleY || 1, 1, 0.2 * dt) : 1;

        // Spawn falling items (lebih perlahan & mudah)
        this.spawnTimer -= dt;
        if (this.spawnTimer <= 0) {
            this.spawnFallingItem();
            this.spawnTimer = 95;
        }

        // Move and catch items
        for (let i = this.items.length - 1; i >= 0; i--) {
            const it = this.items[i];
            it.y += it.vy * dt;
            it.rot += 0.03 * dt;

            // Catch test
            if (
                it.y + it.radius >= this.basket.y &&
                it.y - it.radius <= this.basket.y + this.basket.h &&
                it.x >= this.basket.x - 10 &&
                it.x <= this.basket.x + this.basket.w + 10
            ) {
                this.basket.scaleX = 1.18;
                this.basket.scaleY = 0.84;
                this.onItemCaught(it, i);
                continue;
            }

            // Missed bottom
            if (it.y > (this.logicalH || 580) + 40) {
                // If it was the correct answer and missed, don't penalize harshly, just drop combo
                if (it.isCorrect) {
                    this.combo = 1;
                    const comboEl = document.getElementById('c-combo');
                    if (comboEl) comboEl.textContent = '⚡ Combo: x1';
                }
                this.items.splice(i, 1);
            }
        }

        // Particles
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.2;
            p.life--;
            if (p.life <= 0) this.particles.splice(i, 1);
        }

        // Floating texts
        for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
            const ft = this.floatingTexts[i];
            ft.y += ft.vy;
            ft.alpha -= 0.025;
            if (ft.alpha <= 0) this.floatingTexts.splice(i, 1);
        }
    }

    spawnFallingItem() {
        if (!this.currentQuestion) return;

        // 10% chance of golden coin
        if (Math.random() < 0.12) {
            this.items.push({
                x: 40 + Math.random() * ((this.logicalW || 450) - 80),
                y: -30,
                radius: 20,
                vy: 2.0,
                rot: 0,
                type: 'coin',
                text: '🪙'
            });
            return;
        }

        // 5% chance of bomb
        if (Math.random() < 0.05) {
            this.items.push({
                x: 40 + Math.random() * ((this.logicalW || 450) - 80),
                y: -30,
                radius: 20,
                vy: 1.8,
                rot: 0,
                type: 'bomb',
                text: '💣'
            });
            return;
        }

        // Answer item (Gentle descent)
        const hasCorrect = this.items.some(it => it.isCorrect);
        const isCorrect = !hasCorrect || Math.random() > 0.6;
        const text = isCorrect ? this.currentQuestion.correct : this.currentQuestion.wrong[Math.floor(Math.random() * this.currentQuestion.wrong.length)];

        this.items.push({
            x: 40 + Math.random() * ((this.logicalW || 450) - 80),
            y: -30,
            radius: 28,
            vy: 1.1 + Math.random() * 0.45,
            rot: 0,
            type: 'answer',
            text,
            isCorrect,
            color: isCorrect ? '#2ecc71' : '#e67e22'
        });
    }

    onItemCaught(item, index) {
        this.items.splice(index, 1);

        if (item.type === 'coin') {
            sounds.playCoin();
            this.coins += 5;
            this.score += 25;
            document.getElementById('c-coins').textContent = this.coins;
            document.getElementById('c-score').textContent = this.score;
            this.addFloatingText(this.basket.x + 30, this.basket.y, '+5 🪙', '#f1c40f');
            return;
        }

        if (item.type === 'bomb') {
            sounds.playCrash();
            this.lives--;
            this.combo = 1;
            this.shakeTimer = 20;
            this.updateHeartsUI();
            this.addFloatingText(this.basket.x + 30, this.basket.y, 'BOM! 💥', '#ff4757');

            if (this.lives <= 0) this.onGameOver();
            return;
        }

        // Answer item
        if (item.isCorrect) {
            sounds.playCorrect();
            const points = 50 * this.combo;
            this.score += points;
            this.combo++;
            this.coins += 2;

            document.getElementById('c-score').textContent = this.score;
            document.getElementById('c-coins').textContent = this.coins;
            const comboEl = document.getElementById('c-combo');
            if (comboEl) {
                comboEl.textContent = `⚡ Combo: x${this.combo}`;
                comboEl.classList.add('pulse');
                setTimeout(() => comboEl.classList.remove('pulse'), 300);
            }

            this.addFloatingText(this.basket.x + 30, this.basket.y, `+${points} 🎉`, '#2ed573');

            // Celebration sparks
            for (let i = 0; i < 20; i++) {
                this.particles.push({
                    x: this.basket.x + this.basket.w / 2,
                    y: this.basket.y,
                    vx: (Math.random() - 0.5) * 8,
                    vy: (Math.random() - 0.5) * 8 - 3,
                    color: '#2ecc71',
                    r: 4,
                    life: 25
                });
            }

            this.nextQuestion();

            if (this.score >= this.targetScore) {
                this.onVictory();
            }
        } else {
            // Caught wrong answer!
            sounds.playWrong();
            this.lives--;
            this.combo = 1;
            this.shakeTimer = 16;
            this.updateHeartsUI();

            const comboEl = document.getElementById('c-combo');
            if (comboEl) comboEl.textContent = '⚡ Combo: x1';

            this.addFloatingText(this.basket.x + 30, this.basket.y, 'SALAH! ❌', '#ff4757');

            if (this.lives <= 0) this.onGameOver();
        }
    }

    addFloatingText(x, y, text, color) {
        this.floatingTexts.push({
            x, y, text, color,
            alpha: 1,
            vy: -2.2
        });
    }

    updateHeartsUI() {
        const hEl = document.getElementById('c-hearts');
        if (hEl) {
            hEl.textContent = '❤️'.repeat(Math.max(0, this.lives)) + '🖤'.repeat(Math.max(0, 5 - this.lives));
        }
    }

    draw() {
        if (!this.ctx || !this.canvas) return;
        const ctx = this.ctx;
        const cw = this.logicalW || 450;
        const ch = this.logicalH || 580;

        ctx.save();

        if (this.shakeTimer > 0) {
            ctx.translate((Math.random() - 0.5) * 6, (Math.random() - 0.5) * 6);
        }

        // Sky & Tree Canopy Backdrop
        const bgGrad = ctx.createLinearGradient(0, 0, 0, ch);
        bgGrad.addColorStop(0, '#74b9ff');
        bgGrad.addColorStop(0.7, '#81ecec');
        bgGrad.addColorStop(1, '#55efc4');
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, cw, ch);

        // Ground grass strip
        ctx.fillStyle = '#2ecc71';
        ctx.fillRect(0, ch - 25, cw, 25);
        ctx.fillStyle = '#27ae60';
        ctx.fillRect(0, ch - 8, cw, 8);

        // 1. Draw Falling Items
        this.items.forEach(it => {
            ctx.save();
            ctx.translate(it.x, it.y);
            ctx.rotate(it.rot);

            if (it.type === 'coin') {
                ctx.beginPath();
                ctx.arc(0, 0, it.radius, 0, Math.PI * 2);
                ctx.fillStyle = '#f1c40f';
                ctx.fill();
                ctx.strokeStyle = '#d68910';
                ctx.lineWidth = 3;
                ctx.stroke();
                ctx.fillStyle = '#7d6608';
                ctx.font = 'bold 15px sans-serif';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText('🪙', 0, 0);
            } else if (it.type === 'bomb') {
                ctx.beginPath();
                ctx.arc(0, 0, it.radius, 0, Math.PI * 2);
                ctx.fillStyle = '#2d3436';
                ctx.fill();
                ctx.strokeStyle = '#d63031';
                ctx.lineWidth = 3;
                ctx.stroke();
                ctx.font = '16px sans-serif';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText('💣', 0, 0);
            } else {
                // Answer Fruit / Capsule
                const capGrad = ctx.createLinearGradient(-it.radius, 0, it.radius, 0);
                capGrad.addColorStop(0, it.color);
                capGrad.addColorStop(1, '#ffffff');

                ctx.beginPath();
                ctx.roundRect(-it.radius * 1.5, -it.radius, it.radius * 3, it.radius * 2, 14);
                ctx.fillStyle = it.color;
                ctx.fill();
                ctx.strokeStyle = '#ffffff';
                ctx.lineWidth = 3;
                ctx.stroke();

                ctx.fillStyle = '#ffffff';
                ctx.font = 'bold 15px "Segoe UI", sans-serif';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.shadowColor = 'rgba(0,0,0,0.6)';
                ctx.shadowBlur = 4;
                ctx.fillText(it.text, 0, 0);
            }

            ctx.restore();
        });

        // 2. Draw Basket Player (with smooth squash/stretch & tilt)
        const bk = this.basket;
        ctx.save();
        ctx.translate(bk.x + bk.w / 2, bk.y + bk.h / 2);
        if (bk.tilt) ctx.rotate(bk.tilt);
        ctx.scale(bk.scaleX || 1, bk.scaleY || 1);
        ctx.translate(-bk.w / 2, -bk.h / 2);

        // Basket body (Wicker Basket style)
        const bGrad = ctx.createLinearGradient(0, 0, 0, bk.h);
        bGrad.addColorStop(0, '#e67e22');
        bGrad.addColorStop(1, '#d35400');
        ctx.fillStyle = bGrad;

        ctx.beginPath();
        ctx.moveTo(0, 8);
        ctx.lineTo(8, bk.h);
        ctx.lineTo(bk.w - 8, bk.h);
        ctx.lineTo(bk.w, 8);
        ctx.closePath();
        ctx.fill();

        // Basket rim
        ctx.fillStyle = '#f39c12';
        ctx.beginPath();
        ctx.roundRect(-4, 0, bk.w + 8, 10, 5);
        ctx.fill();

        // Weave lines
        ctx.strokeStyle = '#ba4a00';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(bk.w * 0.3, 10);
        ctx.lineTo(bk.w * 0.35, bk.h);
        ctx.moveTo(bk.w * 0.7, 10);
        ctx.lineTo(bk.w * 0.65, bk.h);
        ctx.stroke();

        ctx.restore();

        // 3. Draw Particles
        this.particles.forEach(p => {
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fill();
        });

        // 4. Draw Floating Texts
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
        storage.saveScore('catchdrop', this.score);
        storage.addTrophy('Pakar Sambut Bintang');

        const container = document.getElementById('game-play-area');
        if (!container) return;

        container.innerHTML = `
            <div class="result-modal">
                <div class="result-card">
                    <div class="result-trophy">🧺🌟</div>
                    <h2 class="result-title">BAKUL PENUH KEJAYAAN!</h2>
                    <p class="result-subtitle">Tahniah! Anda berjaya menyambut semua jawapan dengan cekap dan pantas!</p>

                    <div class="stars-awarded">⭐⭐⭐</div>

                    <div class="stats-grid">
                        <div class="stat-box">
                            <span class="stat-num">${this.score}</span>
                            <span class="stat-lbl">Skor Sambutan</span>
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
                        <button class="btn-primary" id="btn-catch-retry">Main Lagi 🧺</button>
                        <button class="btn-secondary" id="btn-catch-menu">Menu Utama 🏠</button>
                    </div>
                </div>
            </div>
        `;

        if (window.triggerConfetti) window.triggerConfetti();

        document.getElementById('btn-catch-retry').onclick = () => {
            sounds.playClick();
            this.start();
        };
        document.getElementById('btn-catch-menu').onclick = () => {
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
                    <div class="result-trophy">💥🧺</div>
                    <h2 class="result-title">TERKENA BOM / SALAH SAMBUT!</h2>
                    <p class="result-subtitle">Hati-hati dengan bom dan sambut jawapan yang betul sahaja! Cuba lagi!</p>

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
                        <button class="btn-primary" id="btn-catch-retry">Cuba Lagi 🔄</button>
                        <button class="btn-secondary" id="btn-catch-menu">Menu Utama 🏠</button>
                    </div>
                </div>
            </div>
        `;

        document.getElementById('btn-catch-retry').onclick = () => {
            sounds.playClick();
            this.start();
        };
        document.getElementById('btn-catch-menu').onclick = () => {
            sounds.playClick();
            if (window.app) window.app.showScreen('menu');
        };
    }
}

const basketCatchGame = new BasketCatchArcadeGame();
