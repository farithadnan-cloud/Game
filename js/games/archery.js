// ============================================================================
// Pemanah Pintar (Archery Target Arcade - 2D HD Cartoon)
// Bidik & panah papan sasaran jawapan yang betul di padang memanah!
// ============================================================================

class ArcheryArcadeGame {
    constructor() {
        this.canvas = null;
        this.ctx = null;
        this.animId = null;
        this.isRunning = false;
        this.logicalW = 460;
        this.logicalH = 560;

        this.score = 0;
        this.coins = 0;
        this.lives = 7;
        this.targetScore = 400;

        this.bow = { x: 230, y: 495, angle: 0, pull: 0 };
        this.smoothAngle = 0;
        this.arrows = [];
        this.targets = [];
        this.particles = [];
        this.popTexts = [];
        this.shakeTimer = 0;

        this.questionPool = [
            { q: 'Kira: 7 + 3 = ?', correct: '10', wrong: ['9', '11'] },
            { q: 'Haiwan yang makan daging:', correct: 'Singa', wrong: ['Lembu', 'Kambing'] },
            { q: 'Sifir: 4 x 2 = ?', correct: '8', wrong: ['6', '10'] },
            { q: 'Ibu negara Malaysia:', correct: 'Kuala Lumpur', wrong: ['Melaka', 'Ipoh'] },
            { q: 'Lawannya "TINGGI":', correct: 'Rendah', wrong: ['Besar', 'Jauh'] },
            { q: 'English: "BUKU" ialah:', correct: 'Book', wrong: ['Pen', 'Bag'] },
            { q: 'Kira baki: 15 - 5 = ?', correct: '10', wrong: ['8', '12'] },
            { q: 'Berapakah waktu solat sehari?', correct: '5 Waktu', wrong: ['3 Waktu', '4 Waktu'] },
            { q: 'Warna daun yang sihat:', correct: 'Hijau', wrong: ['Merah', 'Biru'] },
            { q: 'Kira: 9 + 4 = ?', correct: '13', wrong: ['12', '14'] }
        ];
        this.currentQ = null;
        this.qIndex = 0;
    }

    start() {
        this.isRunning = true;
        this.score = 0;
        this.coins = 0;
        this.lives = 7;
        this.arrows = [];
        this.targets = [];
        this.particles = [];
        this.popTexts = [];
        this.shakeTimer = 0;

        this.questionPool.sort(() => Math.random() - 0.5);
        this.qIndex = 0;

        this.renderShell();
        this.initCanvas();
        this.bindInput();
        this.nextQuestion();

        if (this.animId) cancelAnimationFrame(this.animId);
        this.lastTime = performance.now();
        this.loop(this.lastTime);
    }

    renderShell() {
        const area = document.getElementById('game-play-area');
        if (!area) return;

        area.innerHTML = `
            <div class="arcade-fps-wrapper">
                <div class="fps-hud" style="background: linear-gradient(135deg, #009432, #006266);">
                    <div class="hud-item hearts-box" id="arch-hearts">❤️❤️❤️❤️❤️</div>
                    <div class="hud-item score-box">🏹 Skor: <span id="arch-score">0</span> / 500</div>
                    <div class="hud-item coins-box">🪙 <span id="arch-coins">0</span></div>
                </div>

                <div class="fps-question-banner" style="background: linear-gradient(135deg, #f0932b, #eb4d4b); border-color: #ffeaa7;">
                    <span class="q-fps-icon">🎯</span>
                    <span class="q-fps-title" id="arch-q-text">Panah papan jawapan betul!</span>
                </div>

                <div class="canvas-viewport">
                    <canvas id="archeryCanvas" width="460" height="560" style="width:100%;max-width:460px;height:auto;cursor:crosshair;touch-action:none;"></canvas>
                </div>

                <div class="android-hint">
                    👆 <strong>Cara Main:</strong> Sentuh terus papan sasaran jawapan yang betul untuk melepaskan anak panah!
                </div>
            </div>
        `;
    }

    initCanvas() {
        this.canvas = document.getElementById('archeryCanvas');
        if (!this.canvas) return;
        this.ctx = typeof GFX !== 'undefined'
            ? GFX.setupHiDPI(this.canvas, this.logicalW, this.logicalH)
            : this.canvas.getContext('2d');
    }

    bindInput() {
        if (!this.canvas) return;

        const getPos = (clientX, clientY) => {
            const rect = this.canvas.getBoundingClientRect();
            return {
                x: (clientX - rect.left) * (this.logicalW / rect.width),
                y: (clientY - rect.top) * (this.logicalH / rect.height)
            };
        };

        this.canvas.onpointermove = (e) => {
            const pos = getPos(e.clientX, e.clientY);
            this.bow.angle = Math.atan2(pos.y - this.bow.y, pos.x - this.bow.x) + Math.PI / 2;
        };

        this.canvas.onpointerdown = (e) => {
            e.preventDefault();
            if (!this.isRunning) return;
            const pos = getPos(e.clientX, e.clientY);
            this.shootArrow(pos.x, pos.y);
        };
    }

    nextQuestion() {
        this.currentQ = typeof ArcadeQuestionManager !== 'undefined'
            ? ArcadeQuestionManager.next(2)
            : this.questionPool[this.qIndex % this.questionPool.length];
        this.qIndex++;

        const qEl = document.getElementById('arch-q-text');
        if (qEl) qEl.textContent = this.currentQ.q;

        const opts = [this.currentQ.correct, ...this.currentQ.wrong].sort(() => Math.random() - 0.5);
        const slotsX = [85, 230, 375];

        this.targets = opts.map((text, idx) => ({
            x: slotsX[idx],
            y: 165,
            baseY: 165 + (idx === 1 ? -25 : 15),
            r: 50,
            text,
            isCorrect: text === this.currentQ.correct,
            phase: idx * 1.7,
            spawnAnim: 0,
            alive: true
        }));
    }

    shootArrow(tx, ty) {
        const angle = Math.atan2(ty - this.bow.y, tx - this.bow.x);
        this.bow.angle = angle + Math.PI / 2;
        this.bow.pull = 1;
        sounds.playJump();

        const speed = 26;
        this.arrows.push({
            x: this.bow.x,
            y: this.bow.y - 10,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            angle: angle + Math.PI / 2,
            active: true
        });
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
        this.smoothAngle = typeof GFX !== 'undefined' ? GFX.lerp(this.smoothAngle, this.bow.angle, 0.3 * dt) : this.bow.angle;
        this.bow.pull *= Math.pow(0.78, dt);
        if (this.shakeTimer > 0) this.shakeTimer = Math.max(0, this.shakeTimer - dt);

        this.targets.forEach(t => {
            if (!t.alive) return;
            t.phase += 0.02 * dt;
            t.y = t.baseY + Math.sin(t.phase) * 8;
            t.spawnAnim = Math.min(1, t.spawnAnim + 0.09 * dt);
        });

        for (let i = this.arrows.length - 1; i >= 0; i--) {
            const a = this.arrows[i];
            a.x += a.vx * dt;
            a.y += a.vy * dt;

            if (a.active) {
                for (let j = 0; j < this.targets.length; j++) {
                    const t = this.targets[j];
                    if (!t.alive) continue;
                    if (Math.hypot(a.x - t.x, a.y - t.y) <= t.r + 8) {
                        a.active = false;
                        t.alive = false;
                        this.arrows.splice(i, 1);
                        this.onTargetHit(t);
                        break;
                    }
                }
            }

            if (a && (a.x < -30 || a.x > this.logicalW + 30 || a.y < -30 || a.y > this.logicalH + 30)) {
                this.arrows.splice(i, 1);
            }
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

    onTargetHit(t) {
        const color = t.isCorrect ? '#2ed573' : '#ff4757';
        for (let i = 0; i < 18; i++) {
            const a = Math.random() * Math.PI * 2;
            const s = 2 + Math.random() * 5;
            this.particles.push({
                x: t.x, y: t.y,
                vx: Math.cos(a) * s, vy: Math.sin(a) * s,
                size: 5, color: i % 2 === 0 ? color : '#ffeaa7', life: 1
            });
        }

        if (t.isCorrect) {
            sounds.playCorrect();
            this.score += 100;
            this.coins += 5;
            const sEl = document.getElementById('arch-score');
            const cEl = document.getElementById('arch-coins');
            if (sEl) sEl.textContent = this.score;
            if (cEl) cEl.textContent = this.coins;
            this.popTexts.push({ x: t.x, y: t.y, text: '+100 TEPAT! 🎯', color: '#2ed573', life: 1 });

            if (this.score >= this.targetScore) {
                setTimeout(() => this.onVictory(), 500);
            } else {
                setTimeout(() => { if (this.isRunning) this.nextQuestion(); }, 550);
            }
        } else {
            sounds.playWrong();
            this.lives--;
            this.shakeTimer = 14;
            const hEl = document.getElementById('arch-hearts');
            if (hEl) hEl.textContent = '❤️'.repeat(Math.max(0, this.lives)) + '🖤'.repeat(Math.max(0, 5 - this.lives));
            this.popTexts.push({ x: t.x, y: t.y, text: 'SALAH! ❌', color: '#ff4757', life: 1 });
            if (this.lives <= 0) setTimeout(() => this.onGameOver(), 500);
        }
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

        // Sunny Cartoon Archery Field
        const sky = ctx.createLinearGradient(0, 0, 0, ch);
        sky.addColorStop(0, '#74b9ff');
        sky.addColorStop(0.55, '#dff9fb');
        sky.addColorStop(0.55, '#55efc4');
        sky.addColorStop(1, '#00b894');
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, cw, ch);

        if (typeof GFX !== 'undefined') {
            GFX.drawFluffyCloud(ctx, 70, 55, 0.9, 0.85);
            GFX.drawFluffyCloud(ctx, 320, 45, 0.75, 0.8);
        }

        // Target Bullseye Boards
        this.targets.forEach(t => {
            if (!t.alive) return;
            ctx.save();
            ctx.translate(t.x, t.y);
            const sc = typeof GFX !== 'undefined' ? GFX.easeOutBack(t.spawnAnim) : 1;
            ctx.scale(sc, sc);

            // Wooden Stand Pole
            ctx.fillStyle = '#8d6e63';
            ctx.fillRect(-5, t.r - 4, 10, 65);

            // Bullseye Rings
            const rings = [
                { r: t.r, c: '#ffffff' },
                { r: t.r * 0.82, c: '#ff4757' },
                { r: t.r * 0.62, c: '#ffffff' },
                { r: t.r * 0.44, c: '#1e90ff' }
            ];
            rings.forEach(ring => {
                ctx.fillStyle = ring.c;
                ctx.beginPath();
                ctx.arc(0, 0, ring.r, 0, Math.PI * 2);
                ctx.fill();
            });
            ctx.strokeStyle = '#2d3436';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(0, 0, t.r, 0, Math.PI * 2);
            ctx.stroke();

            // Answer Banner Pill over target
            if (typeof GFX !== 'undefined') {
                GFX.drawGlossyBox(ctx, -56, -20, 112, 40, 12, '#2d3436', '#ffeaa7', 2.5);
            } else {
                ctx.fillStyle = '#2d3436';
                ctx.fillRect(-56, -20, 112, 40);
            }
            ctx.fillStyle = '#ffffff';
            ctx.font = '900 17px "Fredoka", sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(t.text, 0, 1);

            ctx.restore();
        });

        // Flying Arrows
        this.arrows.forEach(a => {
            ctx.save();
            ctx.translate(a.x, a.y);
            ctx.rotate(a.angle);
            ctx.fillStyle = '#d35400';
            ctx.fillRect(-2.5, -18, 5, 36);
            ctx.fillStyle = '#bdc3c7';
            ctx.beginPath();
            ctx.moveTo(0, -26);
            ctx.lineTo(-7, -14);
            ctx.lineTo(7, -14);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
        });

        // Bow at Bottom
        ctx.save();
        ctx.translate(this.bow.x, this.bow.y);
        ctx.rotate(this.smoothAngle);
        ctx.strokeStyle = '#8d6e63';
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.arc(0, 10, 48, Math.PI * 1.15, Math.PI * 1.85);
        ctx.stroke();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-42, -10);
        ctx.lineTo(0, -10 + this.bow.pull * 18);
        ctx.lineTo(42, -10);
        ctx.stroke();
        ctx.restore();

        // Particles & Pop Texts
        this.particles.forEach(p => {
            ctx.save();
            ctx.globalAlpha = Math.max(0, p.life);
            if (typeof GFX !== 'undefined') GFX.drawStar(ctx, p.x, p.y, 5, p.size, p.size * 0.45, p.color);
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
        storage.saveScore('archery', this.score);
        storage.addTrophy('Pemanah Pintar');

        const area = document.getElementById('game-play-area');
        if (!area) return;
        area.innerHTML = `
            <div class="result-modal">
                <div class="result-card">
                    <div class="result-trophy">🏹🏆</div>
                    <h2 class="result-title">PEMANAH PINTAR!</h2>
                    <p class="result-subtitle">Panahan anda tepat mengenai semua sasaran!</p>
                    <div class="stats-grid">
                        <div class="stat-box"><span class="stat-num">${this.score}</span><span class="stat-lbl">Skor</span></div>
                        <div class="stat-box"><span class="stat-num">+${this.coins + 60} 🪙</span><span class="stat-lbl">Syiling</span></div>
                        <div class="stat-box"><span class="stat-num">+4 ⭐</span><span class="stat-lbl">Bintang</span></div>
                    </div>
                    <div class="result-actions">
                        <button class="btn-primary" id="btn-arch-retry">Main Lagi 🏹</button>
                        <button class="btn-secondary" id="btn-arch-menu">Menu Utama 🏠</button>
                    </div>
                </div>
            </div>
        `;
        document.getElementById('btn-arch-retry').onclick = () => { sounds.playClick(); this.start(); };
        document.getElementById('btn-arch-menu').onclick = () => { sounds.playClick(); if (window.app) window.app.showScreen('menu'); };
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
                    <div class="result-trophy">🎯💥</div>
                    <h2 class="result-title">CUBA LAGI!</h2>
                    <p class="result-subtitle">Fokus pada soalan dan panah papan yang betul!</p>
                    <div class="stats-grid">
                        <div class="stat-box"><span class="stat-num">${this.score}</span><span class="stat-lbl">Skor</span></div>
                        <div class="stat-box"><span class="stat-num">+${this.coins} 🪙</span><span class="stat-lbl">Syiling</span></div>
                    </div>
                    <div class="result-actions">
                        <button class="btn-primary" id="btn-arch-retry2">Cuba Lagi 🔄</button>
                        <button class="btn-secondary" id="btn-arch-menu2">Menu Utama 🏠</button>
                    </div>
                </div>
            </div>
        `;
        document.getElementById('btn-arch-retry2').onclick = () => { sounds.playClick(); this.start(); };
        document.getElementById('btn-arch-menu2').onclick = () => { sounds.playClick(); if (window.app) window.app.showScreen('menu'); };
    }
}

const archeryArcadeGame = new ArcheryArcadeGame();
