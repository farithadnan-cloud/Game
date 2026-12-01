// Arcade First-Person Shooter (FPS Laser Blaster Cilik - Mod Sangat Mesra Kanak-kanak)
class FPSLaserBlasterGame {
    constructor() {
        this.canvas = null;
        this.ctx = null;
        this.animId = null;
        this.isRunning = false;

        this.score = 0;
        this.combo = 1;
        this.coins = 0;
        this.lives = 7; // 7 Hearts for Darjah 3!
        this.targetScore = 400; // Easy goal to win fast

        // Gun & Crosshair
        this.crosshair = { x: 225, y: 250 };
        this.gun = {
            recoilY: 0,
            muzzleFlash: 0
        };

        this.targets = [];
        this.lasers = [];
        this.particles = [];
        this.floatingTexts = [];
        this.shakeTimer = 0;
        this.ufo = null;
        this.ufoTimer = 160;

        // Soalan Santai, Sangat Jelas & Senang untuk Tahap 1
        this.questionPool = [
            { q: 'Kira mudah: 2 + 3 = ?', correct: '5', wrong: ['4', '6'] },
            { q: 'Haiwan yang mengeow:', correct: 'Kucing', wrong: ['Ayam', 'Lembu'] },
            { q: 'Kira mudah: 5 + 5 = ?', correct: '10', wrong: ['9', '12'] },
            { q: 'Lawan bagi perkataan BESAR:', correct: 'Kecil', wrong: ['Tinggi', 'Panjang'] },
            { q: 'Kira baki: 10 - 4 = ?', correct: '6', wrong: ['5', '7'] },
            { q: 'Warna buah tembikai merah:', correct: 'Merah', wrong: ['Biru', 'Kuning'] },
            { q: 'Berapakah bilangan rukun Islam?', correct: '5', wrong: ['4', '6'] },
            { q: 'Opposite of "HOT":', correct: 'Cold', wrong: ['Warm', 'Big'] },
            { q: 'Sifir mudah: 2 x 3 = ?', correct: '6', wrong: ['5', '8'] },
            { q: 'Organ untuk melihat objek:', correct: 'Mata', wrong: ['Hidung', 'Telinga'] },
            { q: 'Kira: 4 + 4 = ?', correct: '8', wrong: ['7', '9'] },
            { q: 'Hari dalam satu minggu ada:', correct: '7', wrong: ['5', '6'] }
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
        this.targets = [];
        this.lasers = [];
        this.particles = [];
        this.floatingTexts = [];
        this.shakeTimer = 0;
        this.ufo = null;
        this.ufoTimer = 140;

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
            ? ArcadeQuestionManager.next(2)
            : this.questionPool[this.qIndex % this.questionPool.length];
        this.qIndex++;

        const qTextEl = document.getElementById('fps-q-text');
        const bannerEl = document.getElementById('fps-q-banner');
        if (qTextEl) qTextEl.textContent = this.currentQuestion.q;
        if (bannerEl) {
            bannerEl.classList.add('pulse');
            setTimeout(() => bannerEl.classList.remove('pulse'), 600);
        }

        // Spawn 3 Target Drones with BIG hitboxes & clean spacing
        this.targets = [];
        const opts = [this.currentQuestion.correct, this.currentQuestion.wrong[0], this.currentQuestion.wrong[1]];
        opts.sort(() => Math.random() - 0.5);

        const slotX = [85, 230, 375];
        opts.forEach((text, i) => {
            const isCorrect = text === this.currentQuestion.correct;
            this.targets.push({
                x: slotX[i],
                y: 175,
                baseY: 175,
                w: 110, // Larger size
                h: 110,
                text,
                isCorrect,
                wobble: i * 1.5,
                alive: true
            });
        });
    }

    renderShell() {
        const container = document.getElementById('game-play-area');
        if (!container) return;

        container.innerHTML = `
            <div class="arcade-fps-wrapper">
                <!-- Arcade HUD -->
                <div class="fps-hud">
                    <div class="hud-item hearts-box" id="fps-hearts">❤️❤️❤️❤️❤️</div>
                    <div class="hud-item score-box">🏆 Skor: <span id="fps-score">0</span> / 500</div>
                    <div class="hud-item ammo-box">⚡ Tenaga: Penuh (Tanpa Had)</div>
                    <div class="hud-item coins-box">🪙 <span id="fps-coins">0</span></div>
                </div>

                <!-- Mission Target Banner -->
                <div class="fps-question-banner" id="fps-q-banner">
                    <span class="q-fps-icon">🎯</span>
                    <span class="q-fps-title" id="fps-q-text">Membidik dron sasaran...</span>
                </div>

                <!-- Canvas FPS Viewport -->
                <div class="canvas-viewport" id="fps-canvas-viewport">
                    <canvas id="fpsCanvas" width="460" height="560"></canvas>
                </div>

                <div class="android-hint">
                    👆 <strong>Sangat Mudah:</strong> Terus sentuh/tekan kotak dron jawapan di skrin untuk tembak laser!
                </div>
            </div>
        `;
    }

    initCanvas() {
        this.canvas = document.getElementById('fpsCanvas');
        if (!this.canvas) return;
        this.logicalW = 460;
        this.logicalH = 560;
        this.ctx = typeof GFX !== 'undefined'
            ? GFX.setupHiDPI(this.canvas, this.logicalW, this.logicalH)
            : this.canvas.getContext('2d');
        this.crosshair.x = this.logicalW / 2;
        this.crosshair.y = this.logicalH / 2;
        this.smoothAimX = this.crosshair.x;
        this.smoothAimY = this.crosshair.y;
        this.lastTime = performance.now();
    }

    bindInput() {
        if (!this.canvas) return;

        const updateAimAndShoot = (clientX, clientY) => {
            if (!this.isRunning) return;
            const rect = this.canvas.getBoundingClientRect();
            const scaleX = (this.logicalW || 460) / rect.width;
            const scaleY = (this.logicalH || 560) / rect.height;
            const x = (clientX - rect.left) * scaleX;
            const y = (clientY - rect.top) * scaleY;
            this.crosshair.x = x;
            this.crosshair.y = y;

            this.shoot(x, y);
        };

        this.canvas.onpointermove = (e) => {
            const rect = this.canvas.getBoundingClientRect();
            const scaleX = (this.logicalW || 460) / rect.width;
            const scaleY = (this.logicalH || 560) / rect.height;
            this.crosshair.x = (e.clientX - rect.left) * scaleX;
            this.crosshair.y = (e.clientY - rect.top) * scaleY;
        };

        this.canvas.onpointerdown = (e) => {
            e.preventDefault();
            updateAimAndShoot(e.clientX, e.clientY);
        };

        window.onkeydown = (e) => {
            if (!this.isRunning) return;
            if (e.code === 'Space') {
                e.preventDefault();
                this.shoot(this.crosshair.x, this.crosshair.y);
            }
        };
    }

    shoot(targetX, targetY) {
        sounds.playLaser();

        // Gun recoil & flash
        this.gun.recoilY = 16;
        this.gun.muzzleFlash = 5;

        // Laser beam animation
        const gunMuzzleX = this.canvas.width / 2;
        const gunMuzzleY = this.canvas.height - 35;

        this.lasers.push({
            x1: gunMuzzleX,
            y1: gunMuzzleY,
            x2: targetX,
            y2: targetY,
            life: 7,
            color: '#00d2d3'
        });

        // Hit Detection on UFO bonus (very forgiving radius 55px)
        if (this.ufo && this.ufo.alive) {
            const distUfo = Math.hypot(targetX - this.ufo.x, targetY - this.ufo.y);
            if (distUfo <= 55) {
                this.ufo.alive = false;
                sounds.playCoin();
                this.coins += 50;
                this.score += 150;
                document.getElementById('fps-coins').textContent = this.coins;
                document.getElementById('fps-score').textContent = this.score;
                this.addFloatingText(this.ufo.x, this.ufo.y, '+50 KOIN EMAS! 🛸✨', '#f1c40f');
                this.createExplosion(this.ufo.x, this.ufo.y, '#f1c40f', 25);
                return;
            }
        }

        // Hit Detection on Target Drones (Generous 65px radius)
        let hitTarget = null;
        for (let i = 0; i < this.targets.length; i++) {
            const t = this.targets[i];
            if (!t.alive) continue;

            const dist = Math.hypot(targetX - t.x, targetY - t.y);
            if (dist <= 65) {
                hitTarget = t;
                break;
            }
        }

        if (hitTarget) {
            hitTarget.alive = false;
            this.createExplosion(hitTarget.x, hitTarget.y, hitTarget.isCorrect ? '#2ecc71' : '#e74c3c', 25);

            if (hitTarget.isCorrect) {
                sounds.playCorrect();
                const points = 50 * this.combo;
                this.score += points;
                this.combo++;
                this.coins += 3;

                document.getElementById('fps-score').textContent = this.score;
                document.getElementById('fps-coins').textContent = this.coins;

                this.addFloatingText(hitTarget.x, hitTarget.y, `TEPAT! +${points} 🎉`, '#2ecc71');

                setTimeout(() => {
                    if (this.isRunning) this.nextQuestion();
                }, 350);

                if (this.score >= this.targetScore) {
                    this.onVictory();
                }
            } else {
                // Wrong target
                sounds.playWrong();
                this.lives--;
                this.combo = 1;
                this.shakeTimer = 12;
                this.updateHeartsUI();

                this.addFloatingText(hitTarget.x, hitTarget.y, 'Cuba lagi! ❌', '#ff4757');

                if (this.lives <= 0) {
                    this.onGameOver();
                }
            }
        } else {
            // Friendly laser hit sparks
            this.createExplosion(targetX, targetY, '#74b9ff', 6);
        }
    }

    createExplosion(x, y, color, count = 18) {
        for (let i = 0; i < count; i++) {
            this.particles.push({
                x, y,
                vx: (Math.random() - 0.5) * 6,
                vy: (Math.random() - 0.5) * 6,
                color,
                r: Math.random() * 5 + 3,
                life: 18
            });
        }
    }

    addFloatingText(x, y, text, color) {
        this.floatingTexts.push({
            x, y, text, color,
            alpha: 1,
            vy: -2.0
        });
    }

    updateHeartsUI() {
        const hEl = document.getElementById('fps-hearts');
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
        if (this.shakeTimer > 0) this.shakeTimer = Math.max(0, this.shakeTimer - dt);

        // Smooth crosshair & blaster recoil recovery
        this.smoothAimX = typeof GFX !== 'undefined' ? GFX.lerp(this.smoothAimX, this.crosshair.x, 0.35 * dt) : this.crosshair.x;
        this.smoothAimY = typeof GFX !== 'undefined' ? GFX.lerp(this.smoothAimY, this.crosshair.y, 0.35 * dt) : this.crosshair.y;
        this.gun.recoilY *= Math.pow(0.75, dt);
        if (this.gun.muzzleFlash > 0) this.gun.muzzleFlash = Math.max(0, this.gun.muzzleFlash - dt);

        // Update Laser Beams
        for (let i = this.lasers.length - 1; i >= 0; i--) {
            this.lasers[i].life -= dt;
            if (this.lasers[i].life <= 0) this.lasers.splice(i, 1);
        }

        // Gentle, slow bobbing targets (easy to aim!) + pop-in scale
        this.targets.forEach(t => {
            t.wobble += 0.04 * dt;
            t.y = t.baseY + Math.sin(t.wobble) * 7;
            t.spawnAnim = Math.min(1, (t.spawnAnim || 0) + 0.08 * dt);
        });

        // Spawn bonus UFO
        this.ufoTimer -= dt;
        if (this.ufoTimer <= 0 && !this.ufo) {
            this.ufoTimer = 200 + Math.random() * 100;
            this.ufo = {
                x: -30,
                y: 80,
                vx: 2.2,
                alive: true
            };
        }

        if (this.ufo) {
            this.ufo.x += this.ufo.vx * dt;
            if (this.ufo.x > (this.logicalW || 460) + 50 || !this.ufo.alive) {
                this.ufo = null;
            }
        }

        // Particles
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.life -= dt;
            if (p.life <= 0) this.particles.splice(i, 1);
        }

        // Floating texts
        for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
            const ft = this.floatingTexts[i];
            ft.y += ft.vy * dt;
            ft.alpha -= 0.03 * dt;
            if (ft.alpha <= 0) this.floatingTexts.splice(i, 1);
        }
    }

    draw() {
        if (!this.ctx || !this.canvas) return;
        const ctx = this.ctx;
        const cw = this.logicalW || 460;
        const ch = this.logicalH || 560;

        ctx.save();

        if (this.shakeTimer > 0) {
            ctx.translate((Math.random() - 0.5) * 5, (Math.random() - 0.5) * 5);
        }

        // 1. Sci-Fi Cyber Arena Background
        const bgGrad = ctx.createLinearGradient(0, 0, 0, ch);
        bgGrad.addColorStop(0, '#0c2461');
        bgGrad.addColorStop(0.5, '#1e3799');
        bgGrad.addColorStop(1, '#4a69bd');
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, cw, ch);

        // Cyber Grid Lines (Perspective floor)
        ctx.strokeStyle = 'rgba(0, 210, 211, 0.25)';
        ctx.lineWidth = 1.5;
        const horizonY = 240;
        for (let x = 0; x <= cw; x += 45) {
            ctx.beginPath();
            ctx.moveTo(x, horizonY);
            ctx.lineTo((x - cw / 2) * 2.5 + cw / 2, ch);
            ctx.stroke();
        }
        for (let y = horizonY; y <= ch; y += 30) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(cw, y);
            ctx.stroke();
        }

        // 2. Draw Bonus UFO 🛸
        if (this.ufo && this.ufo.alive) {
            ctx.save();
            ctx.translate(this.ufo.x, this.ufo.y);

            // Dome
            ctx.fillStyle = '#81ecec';
            ctx.beginPath();
            ctx.arc(0, -6, 16, Math.PI, 0);
            ctx.fill();

            // Disc Body
            ctx.fillStyle = '#f1c40f';
            ctx.beginPath();
            ctx.ellipse(0, 0, 32, 11, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#d68910';
            ctx.lineWidth = 2;
            ctx.stroke();

            // Lights
            ctx.fillStyle = '#e74c3c';
            ctx.beginPath();
            ctx.arc(-18, 0, 3.5, 0, Math.PI * 2);
            ctx.arc(0, 2, 3.5, 0, Math.PI * 2);
            ctx.arc(18, 0, 3.5, 0, Math.PI * 2);
            ctx.fill();

            ctx.restore();
        }

        // 3. Draw Target Drones 🤖 (Glossy 2D HD Cartoon Style)
        this.targets.forEach(t => {
            if (!t.alive) return;
            ctx.save();
            ctx.translate(t.x, t.y);
            const popScale = typeof GFX !== 'undefined' ? GFX.easeOutBack(t.spawnAnim || 1) : 1;
            ctx.scale(popScale, popScale);

            // Soft Thruster Glow
            const flameLen = 48 + Math.sin(t.wobble * 4) * 6;
            ctx.fillStyle = '#ff9f43';
            ctx.beginPath();
            ctx.moveTo(-22, 36);
            ctx.lineTo(-14, flameLen);
            ctx.lineTo(-6, 36);
            ctx.fill();
            ctx.beginPath();
            ctx.moveTo(6, 36);
            ctx.lineTo(14, flameLen);
            ctx.lineTo(22, 36);
            ctx.fill();

            // Cute Drone Antenna
            ctx.strokeStyle = '#00d2d3';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(0, -t.h / 2);
            ctx.lineTo(0, -t.h / 2 - 12);
            ctx.stroke();
            ctx.fillStyle = '#ff6b6b';
            ctx.beginPath();
            ctx.arc(0, -t.h / 2 - 14, 5, 0, Math.PI * 2);
            ctx.fill();

            // Glossy Cartoon Drone Body
            if (typeof GFX !== 'undefined') {
                GFX.drawGlossyBox(ctx, -t.w / 2, -t.h / 2, t.w, t.h, 22, '#2d3436', '#00d2d3', 3.5);
                GFX.drawGlossyBox(ctx, -t.w / 2 + 8, -t.h / 2 + 8, t.w - 16, t.h - 16, 15, '#0984e3', 'rgba(255,255,255,0.4)', 2);
            } else {
                ctx.fillStyle = '#2d3436';
                ctx.fillRect(-t.w / 2, -t.h / 2, t.w, t.h);
            }

            // Target Text (Large, crisp bold font with outline)
            ctx.fillStyle = '#ffffff';
            ctx.font = '900 22px "Fredoka", "Segoe UI", sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.lineWidth = 4;
            ctx.strokeStyle = 'rgba(0, 0, 0, 0.55)';
            ctx.strokeText(t.text, 0, 2);
            ctx.fillText(t.text, 0, 2);

            ctx.restore();
        });

        // 4. Draw Lasers
        this.lasers.forEach(l => {
            ctx.save();
            ctx.strokeStyle = l.color;
            ctx.lineWidth = 5;
            ctx.shadowColor = l.color;
            ctx.shadowBlur = 12;
            ctx.beginPath();
            ctx.moveTo(l.x1, l.y1);
            ctx.lineTo(l.x2, l.y2);
            ctx.stroke();
            ctx.restore();
        });

        // 5. Draw Particles
        this.particles.forEach(p => {
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fill();
        });

        // 6. Draw 1st Person Blaster Gun (Tilts smoothly toward aim!)
        const aimAngle = ((this.smoothAimX || cw / 2) - cw / 2) * 0.0014;
        ctx.save();
        ctx.translate(cw / 2, ch - 10 + this.gun.recoilY);
        ctx.rotate(aimAngle);
        this.drawBlaster(ctx, 0, 0);
        ctx.restore();

        // 7. Draw Crosshair Aim Reticle
        this.drawCrosshair(ctx, this.smoothAimX || this.crosshair.x, this.smoothAimY || this.crosshair.y);

        // 8. Draw Floating Texts
        this.floatingTexts.forEach(ft => {
            ctx.save();
            ctx.globalAlpha = Math.max(0, ft.alpha);
            ctx.fillStyle = ft.color;
            ctx.font = 'bold 24px "Segoe UI", sans-serif';
            ctx.textAlign = 'center';
            ctx.shadowColor = 'rgba(0,0,0,0.6)';
            ctx.shadowBlur = 4;
            ctx.fillText(ft.text, ft.x, ft.y);
            ctx.restore();
        });

        ctx.restore();
    }

    drawBlaster(ctx, cx, cy) {
        ctx.save();
        ctx.translate(cx, cy);

        // Muzzle Flash
        if (this.gun.muzzleFlash > 0) {
            ctx.fillStyle = '#ffeaa7';
            ctx.beginPath();
            ctx.arc(0, -90, 26, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#00d2d3';
            ctx.beginPath();
            ctx.arc(0, -90, 15, 0, Math.PI * 2);
            ctx.fill();
        }

        // Gun Barrel
        ctx.fillStyle = '#2f3542';
        ctx.fillRect(-20, -85, 40, 60);

        // Energy Core Light
        ctx.fillStyle = '#00d2d3';
        ctx.fillRect(-9, -75, 18, 35);

        // Gun Body / Hands
        ctx.fillStyle = '#57606f';
        ctx.beginPath();
        ctx.moveTo(-38, -25);
        ctx.lineTo(38, -25);
        ctx.lineTo(60, 30);
        ctx.lineTo(-60, 30);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#2f3542';
        ctx.lineWidth = 4;
        ctx.stroke();

        ctx.restore();
    }

    drawCrosshair(ctx, x, y) {
        ctx.save();
        ctx.translate(x, y);

        ctx.strokeStyle = '#ff4757';
        ctx.lineWidth = 2.5;

        // Outer Ring
        ctx.beginPath();
        ctx.arc(0, 0, 22, 0, Math.PI * 2);
        ctx.stroke();

        // Crosshair Lines
        ctx.beginPath();
        ctx.moveTo(0, -28);
        ctx.lineTo(0, -10);
        ctx.moveTo(0, 10);
        ctx.lineTo(0, 28);
        ctx.moveTo(-28, 0);
        ctx.lineTo(-10, 0);
        ctx.moveTo(10, 0);
        ctx.lineTo(28, 0);
        ctx.stroke();

        // Center dot
        ctx.fillStyle = '#ff4757';
        ctx.beginPath();
        ctx.arc(0, 0, 3.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }

    onVictory() {
        this.isRunning = false;
        sounds.playWin();

        const totalEarned = this.coins + 70;
        storage.addRewards(totalEarned, 3);
        storage.saveScore('fpsshooter', this.score);
        storage.addTrophy('Penembak Laser Handal');

        const container = document.getElementById('game-play-area');
        if (!container) return;

        container.innerHTML = `
            <div class="result-modal">
                <div class="result-card">
                    <div class="result-trophy">🎯🏆</div>
                    <h2 class="result-title">HEBAT, PENEMBAK PINTAR!</h2>
                    <p class="result-subtitle">Tahniah! Anda berjaya menembak sasaran dengan tepat dan mudah!</p>

                    <div class="stars-awarded">⭐⭐⭐</div>

                    <div class="stats-grid">
                        <div class="stat-box">
                            <span class="stat-num">${this.score}</span>
                            <span class="stat-lbl">Skor Tembakan</span>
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
                        <button class="btn-primary" id="btn-fps-retry">Main Lagi 🎯</button>
                        <button class="btn-secondary" id="btn-fps-menu">Menu Utama 🏠</button>
                    </div>
                </div>
            </div>
        `;

        if (window.triggerConfetti) window.triggerConfetti();

        document.getElementById('btn-fps-retry').onclick = () => {
            sounds.playClick();
            this.start();
        };
        document.getElementById('btn-fps-menu').onclick = () => {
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
                    <div class="result-trophy">🎯💪</div>
                    <h2 class="result-title">CUBA SEKALI LAGI!</h2>
                    <p class="result-subtitle">Hampir berjaya! Sasarkan dron yang betul dan cuba lagi!</p>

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
                        <button class="btn-primary" id="btn-fps-retry">Cuba Lagi (Senang) 🔄</button>
                        <button class="btn-secondary" id="btn-fps-menu">Menu Utama 🏠</button>
                    </div>
                </div>
            </div>
        `;

        document.getElementById('btn-fps-retry').onclick = () => {
            sounds.playClick();
            this.start();
        };
        document.getElementById('btn-fps-menu').onclick = () => {
            sounds.playClick();
            if (window.app) window.app.showScreen('menu');
        };
    }
}

const fpsLaserGame = new FPSLaserBlasterGame();
