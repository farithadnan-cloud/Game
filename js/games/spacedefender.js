// ============================================================================
// Space Defender 1st-Person Cockpit Shooter (Tembak Meteor Jawapan)
// Pandangan kokpit kapal angkasa 1st-person dengan meriam laser berkembar!
// ============================================================================

class SpaceDefenderGame {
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
        this.combo = 1;

        this.aim = { x: 230, y: 240 };
        this.smoothAim = { x: 230, y: 240 };
        this.cannonRecoil = 0;
        this.muzzleFlash = 0;
        this.shakeTimer = 0;

        this.stars = [];
        this.meteors = [];
        this.lasers = [];
        this.particles = [];
        this.popTexts = [];

        this.questionPool = [
            { q: 'Kira pantas: 4 + 5 = ?', correct: '9', wrong: ['8', '10'] },
            { q: 'Planet kita bernama:', correct: 'Bumi', wrong: ['Marikh', 'Utarid'] },
            { q: 'Sifir: 3 x 3 = ?', correct: '9', wrong: ['6', '12'] },
            { q: 'Haiwan yang tinggal di air:', correct: 'Ikan', wrong: ['Kucing', 'Burung'] },
            { q: 'Lawan bagi SEJUK:', correct: 'Panas', wrong: ['Basah', 'Kering'] },
            { q: 'Kira: 12 - 5 = ?', correct: '7', wrong: ['6', '8'] },
            { q: 'Bentuk bulan purnama:', correct: 'Bulat', wrong: ['Segi tiga', 'Bujur'] },
            { q: 'English for "MATAHARI":', correct: 'Sun', wrong: ['Moon', 'Star'] },
            { q: 'Rukun Islam yang ke-2:', correct: 'Solat', wrong: ['Puasa', 'Zakat'] },
            { q: 'Kira: 6 + 6 = ?', correct: '12', wrong: ['10', '14'] }
        ];
        this.currentQ = null;
        this.qIndex = 0;
    }

    start() {
        this.isRunning = true;
        this.score = 0;
        this.coins = 0;
        this.lives = 7;
        this.combo = 1;
        this.meteors = [];
        this.lasers = [];
        this.particles = [];
        this.popTexts = [];
        this.cannonRecoil = 0;
        this.muzzleFlash = 0;
        this.shakeTimer = 0;

        this.questionPool.sort(() => Math.random() - 0.5);
        this.qIndex = 0;

        this.renderShell();
        this.initCanvas();
        this.initStars();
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
                <div class="fps-hud" style="background: linear-gradient(135deg, #1b1464, #0652dd);">
                    <div class="hud-item hearts-box" id="sd-hearts">❤️❤️❤️❤️❤️</div>
                    <div class="hud-item score-box">🚀 Skor: <span id="sd-score">0</span> / 500</div>
                    <div class="hud-item coins-box">🪙 <span id="sd-coins">0</span></div>
                </div>

                <div class="fps-question-banner" id="sd-q-banner" style="background: linear-gradient(135deg, #6c5ce7, #00cec9); border-color: #ffeaa7;">
                    <span class="q-fps-icon">🛸</span>
                    <span class="q-fps-title" id="sd-q-text">Tembak meteor jawapan betul!</span>
                </div>

                <div class="canvas-viewport">
                    <canvas id="spaceDefenderCanvas" width="460" height="560" style="width:100%;max-width:460px;height:auto;cursor:crosshair;touch-action:none;"></canvas>
                </div>

                <div class="android-hint">
                    👆 <strong>Cara Main:</strong> Terus sentuh meteor jawapan yang betul di skrin untuk tembak laser berkembar!
                </div>
            </div>
        `;
    }

    initCanvas() {
        this.canvas = document.getElementById('spaceDefenderCanvas');
        if (!this.canvas) return;
        this.ctx = typeof GFX !== 'undefined'
            ? GFX.setupHiDPI(this.canvas, this.logicalW, this.logicalH)
            : this.canvas.getContext('2d');
        this.aim = { x: this.logicalW / 2, y: this.logicalH / 2 };
        this.smoothAim = { ...this.aim };
    }

    initStars() {
        this.stars = [];
        for (let i = 0; i < 65; i++) {
            this.stars.push({
                x: (Math.random() - 0.5) * 460,
                y: (Math.random() - 0.5) * 560,
                z: Math.random() * 400 + 50
            });
        }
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
            this.aim.x = pos.x;
            this.aim.y = pos.y;
        };

        this.canvas.onpointerdown = (e) => {
            e.preventDefault();
            if (!this.isRunning) return;
            const pos = getPos(e.clientX, e.clientY);
            this.aim.x = pos.x;
            this.aim.y = pos.y;
            this.fireLasers(pos.x, pos.y);
        };
    }

    nextQuestion() {
        this.currentQ = typeof ArcadeQuestionManager !== 'undefined'
            ? ArcadeQuestionManager.next(2)
            : this.questionPool[this.qIndex % this.questionPool.length];
        this.qIndex++;

        const qEl = document.getElementById('sd-q-text');
        if (qEl) qEl.textContent = this.currentQ.q;

        const opts = [this.currentQ.correct, ...this.currentQ.wrong].sort(() => Math.random() - 0.5);
        const slots = [90, 230, 370];
        const colors = ['#ff6b6b', '#1dd1a1', '#feca57'];

        this.meteors = opts.map((text, idx) => ({
            x: slots[idx],
            y: 170 + (idx % 2) * 35,
            baseY: 170 + (idx % 2) * 35,
            r: 52,
            text,
            isCorrect: text === this.currentQ.correct,
            color: colors[idx % colors.length],
            phase: idx * 2.1,
            spawnAnim: 0,
            alive: true
        }));
    }

    fireLasers(tx, ty) {
        sounds.playLaser();
        this.cannonRecoil = 14;
        this.muzzleFlash = 6;

        // Twin cockpit laser beams
        this.lasers.push({ x1: 65, y1: this.logicalH - 55, x2: tx, y2: ty, life: 9 });
        this.lasers.push({ x1: this.logicalW - 65, y1: this.logicalH - 55, x2: tx, y2: ty, life: 9 });

        for (let i = 0; i < this.meteors.length; i++) {
            const m = this.meteors[i];
            if (!m.alive) continue;
            if (Math.hypot(tx - m.x, ty - m.y) <= m.r + 14) {
                m.alive = false;
                this.spawnBurst(m.x, m.y, m.isCorrect ? '#2ed573' : '#ff4757');

                if (m.isCorrect) {
                    sounds.playCorrect();
                    const pts = 100;
                    this.score += pts;
                    this.coins += 5;
                    this.updateHUD();
                    this.popTexts.push({ x: m.x, y: m.y, text: `+${pts} 🚀`, color: '#2ed573', life: 1 });

                    if (this.score >= this.targetScore) {
                        setTimeout(() => this.onVictory(), 500);
                    } else {
                        setTimeout(() => { if (this.isRunning) this.nextQuestion(); }, 550);
                    }
                } else {
                    sounds.playWrong();
                    this.lives--;
                    this.shakeTimer = 14;
                    this.updateHearts();
                    this.popTexts.push({ x: m.x, y: m.y, text: 'SALAH! ❌', color: '#ff4757', life: 1 });
                    if (this.lives <= 0) {
                        setTimeout(() => this.onGameOver(), 500);
                    }
                }
                break;
            }
        }
    }

    spawnBurst(x, y, color) {
        for (let i = 0; i < 20; i++) {
            const a = Math.random() * Math.PI * 2;
            const s = 2 + Math.random() * 6;
            this.particles.push({
                x, y,
                vx: Math.cos(a) * s,
                vy: Math.sin(a) * s,
                size: 4 + Math.random() * 4,
                color: i % 2 === 0 ? color : '#ffeaa7',
                life: 1
            });
        }
    }

    updateHUD() {
        const s = document.getElementById('sd-score');
        const c = document.getElementById('sd-coins');
        if (s) s.textContent = this.score;
        if (c) c.textContent = this.coins;
    }

    updateHearts() {
        const h = document.getElementById('sd-hearts');
        if (h) h.textContent = '❤️'.repeat(Math.max(0, this.lives)) + '🖤'.repeat(Math.max(0, 5 - this.lives));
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
        this.smoothAim.x = typeof GFX !== 'undefined' ? GFX.lerp(this.smoothAim.x, this.aim.x, 0.35 * dt) : this.aim.x;
        this.smoothAim.y = typeof GFX !== 'undefined' ? GFX.lerp(this.smoothAim.y, this.aim.y, 0.35 * dt) : this.aim.y;
        this.cannonRecoil *= Math.pow(0.75, dt);
        if (this.muzzleFlash > 0) this.muzzleFlash = Math.max(0, this.muzzleFlash - dt);
        if (this.shakeTimer > 0) this.shakeTimer = Math.max(0, this.shakeTimer - dt);

        this.stars.forEach(s => {
            s.z -= 4.5 * dt;
            if (s.z <= 10) {
                s.x = (Math.random() - 0.5) * 460;
                s.y = (Math.random() - 0.5) * 560;
                s.z = 420;
            }
        });

        this.meteors.forEach(m => {
            if (!m.alive) return;
            m.phase += 0.04 * dt;
            m.y = m.baseY + Math.sin(m.phase) * 10;
            m.spawnAnim = Math.min(1, m.spawnAnim + 0.08 * dt);
        });

        for (let i = this.lasers.length - 1; i >= 0; i--) {
            this.lasers[i].life -= dt;
            if (this.lasers[i].life <= 0) this.lasers.splice(i, 1);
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
            pt.y -= 1.2 * dt;
            pt.life -= 0.025 * dt;
            if (pt.life <= 0) this.popTexts.splice(i, 1);
        }
    }

    draw() {
        const ctx = this.ctx;
        if (!ctx) return;
        const cw = this.logicalW;
        const ch = this.logicalH;

        ctx.save();
        if (this.shakeTimer > 0) {
            ctx.translate((Math.random() - 0.5) * 7, (Math.random() - 0.5) * 7);
        }

        // Deep Space Gradient
        const bg = ctx.createLinearGradient(0, 0, 0, ch);
        bg.addColorStop(0, '#090d24');
        bg.addColorStop(0.6, '#130f40');
        bg.addColorStop(1, '#30336b');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, cw, ch);

        // Warp Stars
        this.stars.forEach(s => {
            const sx = cw / 2 + (s.x / s.z) * 240;
            const sy = ch / 2 - 40 + (s.y / s.z) * 240;
            const size = Math.max(1, (1 - s.z / 420) * 3.5);
            ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
            ctx.beginPath();
            ctx.arc(sx, sy, size, 0, Math.PI * 2);
            ctx.fill();
        });

        // Cartoon Answer Meteors
        this.meteors.forEach(m => {
            if (!m.alive) return;
            ctx.save();
            ctx.translate(m.x, m.y);
            const sc = typeof GFX !== 'undefined' ? GFX.easeOutBack(m.spawnAnim) : 1;
            ctx.scale(sc, sc);

            // Outer glowing ring
            ctx.fillStyle = m.color;
            ctx.beginPath();
            ctx.arc(0, 0, m.r, 0, Math.PI * 2);
            ctx.fill();

            // Glossy top arc
            ctx.fillStyle = 'rgba(255,255,255,0.35)';
            ctx.beginPath();
            ctx.ellipse(-10, -m.r * 0.42, m.r * 0.55, m.r * 0.25, -0.3, 0, Math.PI * 2);
            ctx.fill();

            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.arc(0, 0, m.r, 0, Math.PI * 2);
            ctx.stroke();

            // Text
            ctx.fillStyle = '#ffffff';
            ctx.font = '900 20px "Fredoka", sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.lineWidth = 4;
            ctx.strokeStyle = 'rgba(0,0,0,0.6)';
            ctx.strokeText(m.text, 0, 2);
            ctx.fillText(m.text, 0, 2);

            ctx.restore();
        });

        // Twin Plasma Lasers
        this.lasers.forEach(l => {
            ctx.save();
            ctx.strokeStyle = '#00d2d3';
            ctx.lineWidth = 6;
            ctx.shadowColor = '#00d2d3';
            ctx.shadowBlur = 14;
            ctx.beginPath();
            ctx.moveTo(l.x1, l.y1);
            ctx.lineTo(l.x2, l.y2);
            ctx.stroke();
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 2;
            ctx.stroke();
            ctx.restore();
        });

        // Particles
        this.particles.forEach(p => {
            ctx.save();
            ctx.globalAlpha = Math.max(0, p.life);
            if (typeof GFX !== 'undefined') {
                GFX.drawStar(ctx, p.x, p.y, 5, p.size, p.size * 0.45, p.color);
            } else {
                ctx.fillStyle = p.color;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.restore();
        });

        // 1st-Person Cockpit Frame & Twin Cannons
        this.drawCockpit(ctx, cw, ch);

        // Aim Reticle
        ctx.save();
        ctx.translate(this.smoothAim.x, this.smoothAim.y);
        ctx.strokeStyle = '#00d2d3';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, 18, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = '#ff4757';
        ctx.beginPath();
        ctx.arc(0, 0, 3.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Pop Texts
        this.popTexts.forEach(pt => {
            if (typeof GFX !== 'undefined') {
                GFX.drawPopText(ctx, pt.text, pt.x, pt.y, pt.color, pt.life, 22);
            }
        });

        ctx.restore();
    }

    drawCockpit(ctx, cw, ch) {
        const rec = this.cannonRecoil;

        // Left & Right Cannons
        [65, cw - 65].forEach((cx, i) => {
            ctx.save();
            ctx.translate(cx, ch - 35 + rec);
            const tilt = (this.smoothAim.x - cw / 2) * 0.0012;
            ctx.rotate(tilt);

            if (this.muzzleFlash > 0) {
                ctx.fillStyle = '#ffeaa7';
                ctx.beginPath();
                ctx.arc(0, -48, 16, 0, Math.PI * 2);
                ctx.fill();
            }

            if (typeof GFX !== 'undefined') {
                GFX.drawGlossyBox(ctx, -16, -42, 32, 65, 10, '#2d3436', '#00d2d3', 3);
            } else {
                ctx.fillStyle = '#2d3436';
                ctx.fillRect(-16, -42, 32, 65);
            }
            ctx.restore();
        });

        // Bottom Cockpit Dashboard
        ctx.fillStyle = '#1e272e';
        ctx.beginPath();
        ctx.moveTo(0, ch);
        ctx.lineTo(0, ch - 45);
        ctx.lineTo(130, ch - 25);
        ctx.lineTo(cw - 130, ch - 25);
        ctx.lineTo(cw, ch - 45);
        ctx.lineTo(cw, ch);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#00d2d3';
        ctx.lineWidth = 3;
        ctx.stroke();
    }

    onVictory() {
        this.isRunning = false;
        if (this.animId) cancelAnimationFrame(this.animId);
        sounds.playWin();
        if (window.triggerConfetti) window.triggerConfetti();

        storage.addRewards(this.coins + 60, 4);
        storage.saveScore('spacedefender', this.score);
        storage.addTrophy('Kapten Angkasa Cilik');

        const area = document.getElementById('game-play-area');
        if (!area) return;
        area.innerHTML = `
            <div class="result-modal">
                <div class="result-card">
                    <div class="result-trophy">🚀🏆</div>
                    <h2 class="result-title">KAPTEN ANGKASA HEBAT!</h2>
                    <p class="result-subtitle">Semua meteor jawapan berjaya dimusnahkan!</p>
                    <div class="stats-grid">
                        <div class="stat-box"><span class="stat-num">${this.score}</span><span class="stat-lbl">Skor</span></div>
                        <div class="stat-box"><span class="stat-num">+${this.coins + 60} 🪙</span><span class="stat-lbl">Syiling</span></div>
                        <div class="stat-box"><span class="stat-num">+4 ⭐</span><span class="stat-lbl">Bintang</span></div>
                    </div>
                    <div class="result-actions">
                        <button class="btn-primary" id="btn-sd-retry">Main Lagi 🚀</button>
                        <button class="btn-secondary" id="btn-sd-menu">Menu Utama 🏠</button>
                    </div>
                </div>
            </div>
        `;
        document.getElementById('btn-sd-retry').onclick = () => { sounds.playClick(); this.start(); };
        document.getElementById('btn-sd-menu').onclick = () => { sounds.playClick(); if (window.app) window.app.showScreen('menu'); };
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
                    <div class="result-trophy">🛸💥</div>
                    <h2 class="result-title">PERISAI KAPAL ROSAK!</h2>
                    <p class="result-subtitle">Jangan risau, cuba tembak meteor dengan lebih tepat lagi!</p>
                    <div class="stats-grid">
                        <div class="stat-box"><span class="stat-num">${this.score}</span><span class="stat-lbl">Skor</span></div>
                        <div class="stat-box"><span class="stat-num">+${this.coins} 🪙</span><span class="stat-lbl">Syiling</span></div>
                    </div>
                    <div class="result-actions">
                        <button class="btn-primary" id="btn-sd-retry2">Cuba Lagi 🔄</button>
                        <button class="btn-secondary" id="btn-sd-menu2">Menu Utama 🏠</button>
                    </div>
                </div>
            </div>
        `;
        document.getElementById('btn-sd-retry2').onclick = () => { sounds.playClick(); this.start(); };
        document.getElementById('btn-sd-menu2').onclick = () => { sounds.playClick(); if (window.app) window.app.showScreen('menu'); };
    }
}

const spaceDefenderGame = new SpaceDefenderGame();
