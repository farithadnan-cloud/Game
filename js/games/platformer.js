// Super Jump Platformer Runner (Lompat Pintar Cilik Tahap 1)
class SuperJumpPlatformerGame {
    constructor() {
        this.canvas = null;
        this.ctx = null;
        this.animId = null;
        this.isRunning = false;

        // Player physics
        this.player = {
            x: 80,
            y: 0,
            w: 44,
            h: 52,
            vy: 0,
            jumpStrength: -13.5,
            gravity: 0.65,
            isGrounded: false,
            jumpCount: 0,
            maxJumps: 2, // Double jump!
            runFrame: 0,
            invincibleTimer: 0
        };

        // World & Camera
        this.groundY = 0;
        this.worldSpeed = 2.1;
        this.baseSpeed = 2.1;
        this.maxSpeed = 3.8;
        this.boostTimer = 0;
        this.distance = 0;
        this.targetDistance = 360;
        this.score = 0;
        this.coins = 0;
        this.lives = 7;
        this.shakeTimer = 0;

        // Environment
        this.bgOffset = 0;
        this.clouds = [];
        this.obstacles = [];
        this.coinsList = [];
        this.mysteryBlocks = [];
        this.particles = [];

        // Question system
        this.questions = [
            { q: 'Lawan bagi perkataan "BESAR" ialah:', options: ['Kecil', 'Tinggi', 'Panjang'], ans: 0 },
            { q: 'Berapakah hasil: 7 + 8 = ?', options: ['14', '15', '16'], ans: 1 },
            { q: 'Sifir: 3 x 4 = ?', options: ['12', '10', '15'], ans: 0 },
            { q: 'Organ untuk menghidu bau harum:', options: ['Telinga', 'Mata', 'Hidung'], ans: 2 },
            { q: 'Bilangan rukun Islam ada berapa?', options: ['5', '6', '4'], ans: 0 },
            { q: 'Opposite of "HAPPY":', options: ['Glad', 'Sad', 'Tall'], ans: 1 },
            { q: 'Bunga kebangsaan Malaysia:', options: ['Mawar', 'Bunga Raya', 'Melur'], ans: 1 },
            { q: 'Operasi: 20 - 8 = ?', options: ['11', '12', '13'], ans: 1 },
            { q: 'Haiwan yang memakan daging sahaja:', options: ['Karnivor', 'Herbivor', 'Omnivor'], ans: 0 },
            { q: 'Sifir: 5 x 5 = ?', options: ['20', '25', '30'], ans: 1 }
        ];
        this.currentQIndex = 0;
        this.questionCooldown = 80;

        // Key listeners
        this.onKeyDown = this.handleKeyDown.bind(this);
    }

    start() {
        this.isRunning = true;
        this.score = 0;
        this.coins = 0;
        this.lives = 5;
        this.distance = 0;
        this.worldSpeed = this.baseSpeed;
        this.boostTimer = 0;
        this.shakeTimer = 0;
        this.obstacles = [];
        this.coinsList = [];
        this.mysteryBlocks = [];
        this.particles = [];
        this.questionCooldown = 60;

        // Shuffle questions
        this.questions.sort(() => Math.random() - 0.5);
        this.currentQIndex = 0;

        this.renderShell();
        this.initCanvas();
        this.bindEvents();

        // Init clouds
        this.clouds = [
            { x: 50, y: 50, s: 1.2 },
            { x: 220, y: 80, s: 0.9 },
            { x: 380, y: 40, s: 1.1 },
            { x: 550, y: 70, s: 1.0 }
        ];

        if (this.animId) cancelAnimationFrame(this.animId);
        this.loop();
    }

    renderShell() {
        const container = document.getElementById('game-play-area');
        if (!container) return;

        container.innerHTML = `
            <div class="arcade-platformer-wrapper">
                <!-- Top Game HUD -->
                <div class="platformer-hud">
                    <div class="hud-item hearts-box" id="plat-hearts">❤️❤️❤️</div>
                    <div class="hud-item score-box">🏆 Skor: <span id="plat-score">0</span></div>
                    <div class="hud-item coins-box">🪙 <span id="plat-coins">0</span></div>
                    <div class="hud-item dist-box">⛺ Destinasi: <span id="plat-dist">1000</span>m</div>
                </div>

                <!-- Active Question Alert -->
                <div class="jump-question-banner" id="jump-q-banner">
                    <span class="jump-q-icon">❓</span>
                    <span class="jump-q-text" id="jump-q-text">Lari dan lompat untuk memecahkan kotak jawapan yang betul di udara!</span>
                </div>

                <!-- Main Canvas Viewport -->
                <div class="canvas-viewport" id="plat-canvas-viewport">
                    <canvas id="platCanvas" width="600" height="380"></canvas>
                </div>

                <!-- Giant Touch Jump Controls for Mobile & Tablets -->
                <div class="platformer-touch-bar">
                    <button class="btn-touch-jump" id="btn-touch-jump">
                        <span class="touch-jump-icon">🦘</span>
                        <span class="touch-jump-text">TEKAN UNTUK LOMPAT!</span>
                    </button>
                </div>
                <div class="keyboard-hint">
                    🎮 Kawalan PC: Tekan <strong>[ Spacebar ]</strong> atau <strong>[ Anak Panah Atas ⬆️ ]</strong> (Boleh tekan 2 kali untuk <em>Double Jump</em>!)
                </div>
            </div>
        `;
    }

    initCanvas() {
        this.canvas = document.getElementById('platCanvas');
        if (!this.canvas) return;
        this.logicalW = 600;
        this.logicalH = 380;
        this.ctx = typeof GFX !== 'undefined'
            ? GFX.setupHiDPI(this.canvas, this.logicalW, this.logicalH)
            : this.canvas.getContext('2d');

        this.groundY = this.logicalH - 60;
        this.player.y = this.groundY - this.player.h;
        this.player.vy = 0;
        this.player.isGrounded = true;
        this.player.scaleX = 1;
        this.player.scaleY = 1;
        this.lastTime = performance.now();
    }

    bindEvents() {
        window.removeEventListener('keydown', this.onKeyDown);
        window.addEventListener('keydown', this.onKeyDown);

        const jumpBtn = document.getElementById('btn-touch-jump');
        if (jumpBtn) {
            jumpBtn.onpointerdown = (e) => {
                e.preventDefault();
                this.jump();
            };
        }

        // Tap directly on canvas to jump
        if (this.canvas) {
            this.canvas.onpointerdown = (e) => {
                e.preventDefault();
                this.jump();
            };
        }
    }

    handleKeyDown(e) {
        if (!this.isRunning) return;
        if (e.code === 'Space' || e.code === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
            e.preventDefault();
            this.jump();
        }
    }

    jump() {
        if (!this.isRunning) return;

        if (this.player.isGrounded || this.player.jumpCount < this.player.maxJumps) {
            sounds.playJump();
            this.player.vy = this.player.jumpStrength;
            this.player.isGrounded = false;
            this.player.jumpCount++;
            this.player.scaleX = 0.82;
            this.player.scaleY = 1.22;

            // Jump poof dust particles
            for (let i = 0; i < 8; i++) {
                this.particles.push({
                    x: this.player.x + this.player.w / 2,
                    y: this.player.y + this.player.h,
                    vx: (Math.random() - 0.5) * 4,
                    vy: Math.random() * -2,
                    color: '#bdc3c7',
                    size: Math.random() * 5 + 3,
                    life: 15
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
        // Boost timer
        if (this.boostTimer > 0) {
            this.boostTimer = Math.max(0, this.boostTimer - dt);
            this.worldSpeed = this.maxSpeed;
        } else {
            this.worldSpeed = this.baseSpeed;
        }

        // Distance progress
        this.distance += this.worldSpeed * 0.25 * dt;
        const rem = Math.max(0, Math.round(this.targetDistance - this.distance));
        const distEl = document.getElementById('plat-dist');
        if (distEl) distEl.textContent = rem;

        if (this.distance >= this.targetDistance) {
            this.onVictory();
            return;
        }

        // Screen shake decay
        if (this.shakeTimer > 0) this.shakeTimer = Math.max(0, this.shakeTimer - dt);

        // Player physics + Squash & Stretch recovery
        this.player.vy += this.player.gravity * dt;
        this.player.y += this.player.vy * dt;
        this.player.scaleX = typeof GFX !== 'undefined' ? GFX.lerp(this.player.scaleX || 1, 1, 0.2 * dt) : 1;
        this.player.scaleY = typeof GFX !== 'undefined' ? GFX.lerp(this.player.scaleY || 1, 1, 0.2 * dt) : 1;

        // Ground collision
        if (this.player.y + this.player.h >= this.groundY) {
            if (!this.player.isGrounded) {
                this.player.scaleX = 1.24;
                this.player.scaleY = 0.78;
            }
            this.player.y = this.groundY - this.player.h;
            this.player.vy = 0;
            this.player.isGrounded = true;
            this.player.jumpCount = 0;
        }

        // Running animation frame
        if (this.player.isGrounded) {
            this.player.runFrame = (this.player.runFrame + 0.25 * dt) % 4;
        }

        // Invincibility flicker timer
        if (this.player.invincibleTimer > 0) {
            this.player.invincibleTimer = Math.max(0, this.player.invincibleTimer - dt);
        }

        // Background scrolling
        this.bgOffset = (this.bgOffset + this.worldSpeed * dt) % 600;

        // Move clouds
        this.clouds.forEach(c => {
            c.x -= this.worldSpeed * 0.3 * c.s * dt;
            if (c.x < -100) c.x = (this.logicalW || 600) + Math.random() * 60;
        });

        // 1. Spawning Question Mystery Blocks
        this.questionCooldown--;
        if (this.questionCooldown <= 0 && this.mysteryBlocks.length === 0) {
            const qData = typeof ArcadeQuestionManager !== 'undefined'
                ? ArcadeQuestionManager.next(2)
                : this.questions[this.currentQIndex % this.questions.length];
            this.currentQIndex++;

            const banner = document.getElementById('jump-q-banner');
            const qText = document.getElementById('jump-q-text');
            if (qText) qText.textContent = `LOMPAT KOTAK JAWAPAN: ${qData.q}`;
            if (banner) {
                banner.classList.add('pulse');
                setTimeout(() => banner.classList.remove('pulse'), 700);
            }

            // Spawn 3 floating blocks at staggered spacing ahead
            const startX = this.canvas.width + 50;
            const blockSpacing = 160;

            qData.options.forEach((optText, i) => {
                this.mysteryBlocks.push({
                    x: startX + i * blockSpacing,
                    y: this.groundY - 100 - (i % 2 === 0 ? 0 : 25), // varied jump heights
                    w: 80,
                    h: 44,
                    text: optText,
                    isCorrect: i === qData.ans,
                    hit: false
                });
            });
        }

        // Move and collide Mystery Blocks
        for (let i = this.mysteryBlocks.length - 1; i >= 0; i--) {
            const b = this.mysteryBlocks[i];
            b.x -= this.worldSpeed;

            // Check collision with player
            if (!b.hit && this.checkCollision(this.player, b)) {
                b.hit = true;

                if (b.isCorrect) {
                    sounds.playCorrect();
                    this.score += 100;
                    this.boostTimer = 100; // Super launch!
                    this.player.vy = -14; // Bouncy spring bounce
                    document.getElementById('plat-score').textContent = this.score;

                    const qText = document.getElementById('jump-q-text');
                    if (qText) qText.textContent = `🌟 TAHNIAH! Jawapan [ ${b.text} ] TEPAT! (+100 Skor & Kelajuan Turbo!)`;

                    // Golden celebration particles
                    for (let p = 0; p < 30; p++) {
                        this.particles.push({
                            x: b.x + b.w / 2,
                            y: b.y + b.h / 2,
                            vx: (Math.random() - 0.5) * 8,
                            vy: (Math.random() - 0.5) * 8,
                            color: '#f1c40f',
                            size: 5,
                            life: 25
                        });
                    }
                } else {
                    sounds.playCrash();
                    this.lives--;
                    this.shakeTimer = 16;
                    this.player.invincibleTimer = 45;
                    this.updateHeartsUI();

                    const qText = document.getElementById('jump-q-text');
                    if (qText) qText.textContent = `⚠️ KOTAK SALAH! Jawapan bukan [ ${b.text} ]!`;

                    // Red dust particles
                    for (let p = 0; p < 15; p++) {
                        this.particles.push({
                            x: b.x + b.w / 2,
                            y: b.y + b.h / 2,
                            vx: (Math.random() - 0.5) * 5,
                            vy: (Math.random() - 0.5) * 5,
                            color: '#e74c3c',
                            size: 4,
                            life: 20
                        });
                    }

                    if (this.lives <= 0) {
                        this.onGameOver();
                        return;
                    }
                }
            }

            if (b.x < -100) {
                this.mysteryBlocks.splice(i, 1);
                if (this.mysteryBlocks.length === 0) {
                    this.questionCooldown = 120;
                }
            }
        }

        // 2. Spawn Ground Obstacles (Batu 🪨 & Kayu 🪵)
        if (Math.random() < 0.015 && this.mysteryBlocks.length === 0) {
            this.obstacles.push({
                x: this.canvas.width + 40,
                y: this.groundY - 32,
                w: 36,
                h: 32,
                type: Math.random() > 0.5 ? 'rock' : 'wood'
            });
        }

        // Move Obstacles
        for (let i = this.obstacles.length - 1; i >= 0; i--) {
            const obs = this.obstacles[i];
            obs.x -= this.worldSpeed;

            // Hit player
            if (this.player.invincibleTimer <= 0 && this.checkCollision(this.player, obs)) {
                sounds.playCrash();
                this.lives--;
                this.shakeTimer = 18;
                this.player.invincibleTimer = 50;
                this.updateHeartsUI();

                if (this.lives <= 0) {
                    this.onGameOver();
                    return;
                }
            }

            if (obs.x < -60) {
                this.obstacles.splice(i, 1);
            }
        }

        // 3. Spawn Floating Coins
        if (Math.random() < 0.03) {
            this.coinsList.push({
                x: this.canvas.width + 30,
                y: this.groundY - 45 - Math.random() * 70,
                r: 10
            });
        }

        // Move Coins
        for (let i = this.coinsList.length - 1; i >= 0; i--) {
            const c = this.coinsList[i];
            c.x -= this.worldSpeed;

            // Collect coin
            const dist = Math.hypot((this.player.x + this.player.w / 2) - c.x, (this.player.y + this.player.h / 2) - c.y);
            if (dist < 32) {
                sounds.playCoin();
                this.coins++;
                this.score += 10;
                document.getElementById('plat-coins').textContent = this.coins;
                document.getElementById('plat-score').textContent = this.score;

                // Coin sparkle
                for (let p = 0; p < 6; p++) {
                    this.particles.push({
                        x: c.x, y: c.y,
                        vx: (Math.random() - 0.5) * 4,
                        vy: (Math.random() - 0.5) * 4,
                        color: '#f1c40f',
                        size: 4,
                        life: 18
                    });
                }
                this.coinsList.splice(i, 1);
                continue;
            }

            if (c.x < -30) {
                this.coinsList.splice(i, 1);
            }
        }

        // Update Particles
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.x += p.vx;
            p.y += p.vy;
            p.life--;
            if (p.life <= 0) this.particles.splice(i, 1);
        }
    }

    checkCollision(rect1, rect2) {
        return (
            rect1.x < rect2.x + rect2.w &&
            rect1.x + rect1.w > rect2.x &&
            rect1.y < rect2.y + rect2.h &&
            rect1.y + rect1.h > rect2.y
        );
    }

    updateHeartsUI() {
        const hEl = document.getElementById('plat-hearts');
        if (hEl) {
            hEl.textContent = '❤️'.repeat(Math.max(0, this.lives)) + '🖤'.repeat(Math.max(0, 5 - this.lives));
        }
    }

    draw() {
        if (!this.ctx || !this.canvas) return;
        const ctx = this.ctx;
        const cw = this.logicalW || 600;
        const ch = this.logicalH || 380;

        ctx.save();

        // Screen Shake
        if (this.shakeTimer > 0) {
            ctx.translate((Math.random() - 0.5) * 6, (Math.random() - 0.5) * 6);
        }

        // 1. Sky Gradient
        const skyGrad = ctx.createLinearGradient(0, 0, 0, this.groundY);
        skyGrad.addColorStop(0, '#74b9ff');
        skyGrad.addColorStop(1, '#dfe6e9');
        ctx.fillStyle = skyGrad;
        ctx.fillRect(0, 0, cw, this.groundY);

        // 2. Sun
        ctx.fillStyle = '#f39c12';
        ctx.beginPath();
        ctx.arc(cw - 80, 50, 32, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f1c40f';
        ctx.beginPath();
        ctx.arc(cw - 80, 50, 26, 0, Math.PI * 2);
        ctx.fill();

        // 3. Clouds
        this.clouds.forEach(c => {
            ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
            ctx.beginPath();
            ctx.arc(c.x, c.y, 22 * c.s, 0, Math.PI * 2);
            ctx.arc(c.x + 18 * c.s, c.y - 8 * c.s, 18 * c.s, 0, Math.PI * 2);
            ctx.arc(c.x + 36 * c.s, c.y, 20 * c.s, 0, Math.PI * 2);
            ctx.fill();
        });

        // 4. Distant Mountains/Hills
        ctx.fillStyle = '#a8e6cf';
        for (let i = -1; i < 4; i++) {
            ctx.beginPath();
            const hx = i * 240 - (this.bgOffset * 0.4) % 240;
            ctx.arc(hx + 120, this.groundY + 40, 140, Math.PI, 0);
            ctx.fill();
        }

        // 5. Ground (Grass & Earth)
        ctx.fillStyle = '#2ecc71';
        ctx.fillRect(0, this.groundY, cw, 16);
        ctx.fillStyle = '#27ae60';
        ctx.fillRect(0, this.groundY + 16, cw, 6);
        ctx.fillStyle = '#795548';
        ctx.fillRect(0, this.groundY + 22, cw, ch - (this.groundY + 22));

        // Grass tufts
        ctx.fillStyle = '#27ae60';
        for (let x = -20 - (this.bgOffset % 40); x < cw; x += 40) {
            ctx.fillRect(x, this.groundY - 4, 8, 4);
        }

        // 6. Draw Mystery Blocks (Glossy 2D HD Cartoon Style)
        this.mysteryBlocks.forEach(b => {
            ctx.save();
            ctx.translate(b.x, b.y);

            if (typeof GFX !== 'undefined') {
                GFX.drawGlossyBox(ctx, 0, 0, b.w, b.h, 12, '#f39c12', '#ffffff', 3);
            } else {
                ctx.fillStyle = '#f39c12';
                ctx.fillRect(0, 0, b.w, b.h);
            }

            // Answer text inside block
            ctx.fillStyle = '#ffffff';
            ctx.font = '900 15px "Fredoka", "Segoe UI", sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.lineWidth = 3;
            ctx.strokeStyle = 'rgba(0,0,0,0.45)';
            ctx.strokeText(b.text, b.w / 2, b.h / 2);
            ctx.fillText(b.text, b.w / 2, b.h / 2);

            ctx.restore();
        });

        // 7. Draw Obstacles (Rocks / Stumps)
        this.obstacles.forEach(obs => {
            if (obs.type === 'rock') {
                ctx.fillStyle = '#7f8c8d';
                ctx.beginPath();
                ctx.moveTo(obs.x, obs.y + obs.h);
                ctx.lineTo(obs.x + 8, obs.y + 4);
                ctx.lineTo(obs.x + obs.w - 6, obs.y);
                ctx.lineTo(obs.x + obs.w, obs.y + obs.h);
                ctx.closePath();
                ctx.fill();
                ctx.fillStyle = '#95a5a6';
                ctx.fillRect(obs.x + 8, obs.y + 10, 10, 8);
            } else {
                // Wooden log
                ctx.fillStyle = '#8d6e63';
                ctx.beginPath();
                ctx.roundRect(obs.x, obs.y + 6, obs.w, obs.h - 6, 6);
                ctx.fill();
                ctx.strokeStyle = '#5d4037';
                ctx.lineWidth = 2;
                ctx.stroke();
            }
        });

        // 8. Draw Coins
        this.coinsList.forEach(c => {
            ctx.beginPath();
            ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
            ctx.fillStyle = '#f1c40f';
            ctx.fill();
            ctx.strokeStyle = '#d68910';
            ctx.lineWidth = 2;
            ctx.stroke();
            ctx.fillStyle = '#b7950b';
            ctx.font = 'bold 10px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('★', c.x, c.y);
        });

        // 9. Draw Runner Hero Character
        this.drawHero(ctx);

        // 10. Particles
        this.particles.forEach(p => {
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
        });

        ctx.restore();
    }

    drawHero(ctx) {
        const p = this.player;

        // Invincible flicker
        if (p.invincibleTimer > 0 && Math.floor(p.invincibleTimer / 4) % 2 === 0) {
            return;
        }

        ctx.save();
        ctx.translate(p.x + p.w / 2, p.y + p.h);
        ctx.scale(p.scaleX || 1, p.scaleY || 1);
        ctx.translate(-p.w / 2, -p.h);

        // Speed trail when boosted
        if (this.boostTimer > 0) {
            ctx.fillStyle = 'rgba(241, 196, 15, 0.4)';
            ctx.beginPath();
            ctx.roundRect(-15, 4, p.w, p.h, 12);
            ctx.fill();
        }

        // Hero Cape (Flowing)
        ctx.fillStyle = '#e74c3c';
        ctx.beginPath();
        const capeWiggle = p.isGrounded ? Math.sin(p.runFrame * 2) * 5 : 8;
        ctx.moveTo(8, 16);
        ctx.lineTo(-14, 28 + capeWiggle);
        ctx.lineTo(8, 38);
        ctx.fill();

        // Hero Body (Blue Suit)
        ctx.fillStyle = '#2980b9';
        ctx.beginPath();
        ctx.roundRect(6, 14, 28, 26, 8);
        ctx.fill();

        // Golden Belt
        ctx.fillStyle = '#f1c40f';
        ctx.fillRect(8, 28, 24, 4);

        // Running Legs / Jump Pose
        ctx.fillStyle = '#1a5276';
        if (p.isGrounded) {
            const legShift = Math.sin(p.runFrame * Math.PI) * 7;
            // Left leg
            ctx.fillRect(10, 40, 8, 12 + legShift);
            // Right leg
            ctx.fillRect(22, 40, 8, 12 - legShift);
            // Red Shoes
            ctx.fillStyle = '#c0392b';
            ctx.fillRect(8, 48 + legShift, 12, 5);
            ctx.fillRect(20, 48 - legShift, 12, 5);
        } else {
            // Jump pose (tucked legs)
            ctx.fillRect(10, 38, 8, 8);
            ctx.fillRect(22, 38, 8, 8);
            ctx.fillStyle = '#c0392b';
            ctx.fillRect(8, 44, 11, 5);
            ctx.fillRect(21, 44, 11, 5);
        }

        // Hero Head (Cute Avatar)
        ctx.fillStyle = '#ffeaa7';
        ctx.beginPath();
        ctx.arc(20, 10, 13, 0, Math.PI * 2);
        ctx.fill();

        // Hero Mask / Headband
        ctx.fillStyle = '#e74c3c';
        ctx.fillRect(8, 6, 24, 6);

        // Eyes
        ctx.fillStyle = '#2d3436';
        ctx.beginPath();
        ctx.arc(22, 10, 2.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }

    onVictory() {
        this.isRunning = false;
        sounds.playWin();

        const totalCoins = this.coins + 70;
        storage.addRewards(totalCoins, 3);
        storage.saveScore('platformer', this.score);
        storage.addTrophy('Bintang Pelari Cilik');

        const container = document.getElementById('game-play-area');
        if (!container) return;

        container.innerHTML = `
            <div class="result-modal">
                <div class="result-card">
                    <div class="result-trophy">🦘🏕️</div>
                    <h2 class="result-title">DESTINASI CUTI DICAPAI!</h2>
                    <p class="result-subtitle">Tahniah! Anda berjaya melompat melepasi semua halangan dan memecahkan semua kotak jawapan pintar!</p>

                    <div class="stars-awarded">⭐⭐⭐</div>

                    <div class="stats-grid">
                        <div class="stat-box">
                            <span class="stat-num">${this.score}</span>
                            <span class="stat-lbl">Skor Pelari</span>
                        </div>
                        <div class="stat-box">
                            <span class="stat-num">+${totalCoins} 🪙</span>
                            <span class="stat-lbl">Syiling Emas</span>
                        </div>
                        <div class="stat-box">
                            <span class="stat-num">+3 ⭐</span>
                            <span class="stat-lbl">Bintang</span>
                        </div>
                    </div>

                    <div class="result-actions">
                        <button class="btn-primary" id="btn-plat-retry">Lompat Lagi 🦘</button>
                        <button class="btn-secondary" id="btn-plat-menu">Menu Utama 🏠</button>
                    </div>
                </div>
            </div>
        `;

        if (window.triggerConfetti) window.triggerConfetti();

        document.getElementById('btn-plat-retry').onclick = () => {
            sounds.playClick();
            this.start();
        };
        document.getElementById('btn-plat-menu').onclick = () => {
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
                    <div class="result-trophy">😵‍💫🍃</div>
                    <h2 class="result-title">TERJATUH / TERSADUNG!</h2>
                    <p class="result-subtitle">Jangan risau! Latih kemahiran lompatan anda dan sasarkan kotak jawapan yang betul!</p>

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
                        <button class="btn-primary" id="btn-plat-retry">Cuba Lompat Lagi 🔄</button>
                        <button class="btn-secondary" id="btn-plat-menu">Menu Utama 🏠</button>
                    </div>
                </div>
            </div>
        `;

        document.getElementById('btn-plat-retry').onclick = () => {
            sounds.playClick();
            this.start();
        };
        document.getElementById('btn-plat-menu').onclick = () => {
            sounds.playClick();
            if (window.app) window.app.showScreen('menu');
        };
    }
}

const superJumpGame = new SuperJumpPlatformerGame();
