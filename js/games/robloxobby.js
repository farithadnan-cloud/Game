// ============================================================================
// Permainan Roblox Obby 1st Person Cuti Sekolah (First-Person Perspective 3D)
// Murid melihat dunia melalui mata watak (1st Person) dengan tangan Roblox Noob
// Khas untuk Murid Tahap 1 (Tahun 1, 2, 3) - Sangat Mudah, Ceria & Interaktif
// ============================================================================

class RobloxObbyGame {
    constructor() {
        this.canvas = null;
        this.ctx = null;
        this.animId = null;
        this.isRunning = false;

        // Player Stats
        this.score = 0;
        this.coins = 0;
        this.lives = 5;
        this.currentStage = 1;
        this.totalStages = 5;

        // Soalan Santai, Sangat Jelas & Senang untuk Tahap 1
        this.questionPool = [
            {
                q: 'Kira mudah: 3 + 2 = ?',
                sub: 'Matematik Tahun 1',
                doors: [
                    { label: 'A', text: '5', correct: true, color: '#2ecc71' },
                    { label: 'B', text: '7', correct: false, color: '#e74c3c' }
                ]
            },
            {
                q: 'Haiwan yang berkokok di pagi hari:',
                sub: 'Sains & Bahasa',
                doors: [
                    { label: 'A', text: 'Kucing 🐱', correct: false, color: '#e74c3c' },
                    { label: 'B', text: 'Ayam 🐔', correct: true, color: '#3498db' }
                ]
            },
            {
                q: 'Kira mudah: 5 + 5 = ?',
                sub: 'Matematik Tahun 1 & 2',
                doors: [
                    { label: 'A', text: '10', correct: true, color: '#f1c40f' },
                    { label: 'B', text: '8', correct: false, color: '#e74c3c' }
                ]
            },
            {
                q: 'Lawan bagi perkataan BESAR:',
                sub: 'Bahasa Melayu',
                doors: [
                    { label: 'A', text: 'Tinggi', correct: false, color: '#9b59b6' },
                    { label: 'B', text: 'Kecil', correct: true, color: '#2ecc71' }
                ]
            },
            {
                q: 'Bahagian pokok di dalam tanah:',
                sub: 'Sains Tahap 1',
                doors: [
                    { label: 'A', text: 'Akar 🌱', correct: true, color: '#3498db' },
                    { label: 'B', text: 'Daun 🍃', correct: false, color: '#e74c3c' }
                ]
            },
            {
                q: 'Opposite of the word "HOT":',
                sub: 'English Year 1 & 2',
                doors: [
                    { label: 'A', text: 'Warm', correct: false, color: '#e74c3c' },
                    { label: 'B', text: 'Cold ❄️', correct: true, color: '#00cec9' }
                ]
            },
            {
                q: 'Kira baki: 10 - 4 = ?',
                sub: 'Matematik Operasi Tolak',
                doors: [
                    { label: 'A', text: '6', correct: true, color: '#2ecc71' },
                    { label: 'B', text: '5', correct: false, color: '#e74c3c' }
                ]
            },
            {
                q: 'Bilangan rakaat bagi solat Subuh:',
                sub: 'Pendidikan Islam',
                doors: [
                    { label: 'A', text: '4 Rakaat', correct: false, color: '#e74c3c' },
                    { label: 'B', text: '2 Rakaat 🕌', correct: true, color: '#10ac84' }
                ]
            }
        ];

        this.currentQ = null;
        this.qList = [];

        // 1st Person Camera & Player State
        this.isTransitioning = false;
        this.player = {
            x: 0,          // Sideways position (-90 to +90)
            z: 500,        // Distance from doors (500 starts at checkpoint, 100 is at door threshold)
            jumpY: 0,      // Jump height (0 is grounded)
            jumpVy: 0,     // Jump velocity
            isGrounded: true,
            walkCycle: 0,  // Hand and camera bobbing angle
            speedZ: 0,
            speedX: 0,
            autoTargetDoor: null,
            isDead: false,
            deadTimer: 0,
            deathTilt: 0,
            winTransition: false
        };

        // 3D Corridor Objects
        this.doors = [];
        this.coinsList = [];
        this.floatingTexts = [];
        this.particles = [];
        this.clouds = [];

        // Keys state
        this.keys = { left: false, right: false, forward: false, jump: false };
    }

    start() {
        this.isRunning = true;
        this.score = 0;
        this.coins = 0;
        this.lives = 5;
        this.currentStage = 1;
        this.qList = [...this.questionPool].sort(() => Math.random() - 0.5);

        this.renderShell();
        this.initCanvas();
        this.initClouds();
        this.setupStage(this.currentStage);
        this.bindEvents();

        if (this.animId) cancelAnimationFrame(this.animId);
        this.loop = this.loop.bind(this);
        this.animId = requestAnimationFrame(this.loop);
    }

    renderShell() {
        const area = document.getElementById('game-play-area');
        if (!area) return;

        area.innerHTML = `
            <div class="arcade-roblox-wrapper" style="max-width: 540px; margin: 0 auto; user-select: none;">
                <!-- 1ST PERSON ROBLOX HEADER -->
                <div style="background: #191b1d; border-radius: 16px 16px 0 0; padding: 12px 18px; display: flex; justify-content: space-between; align-items: center; border-bottom: 4px solid #00a2ff; box-shadow: 0 4px 12px rgba(0,0,0,0.4);">
                    <div style="display: flex; align-items: center; gap: 10px;">
                        <span style="font-size: 1.8rem;">👀</span>
                        <div>
                            <div style="font-size: 1.15rem; font-weight: 900; color: #ffffff; letter-spacing: 0.5px; text-transform: uppercase;">
                                ROBLOX 1ST-PERSON OBBY
                            </div>
                            <div style="font-size: 0.8rem; color: #00d2d3; font-weight: 700;">
                                Pandangan Mata Pertama (1st Person View)
                            </div>
                        </div>
                    </div>
                    <div style="display: flex; align-items: center; gap: 10px;">
                        <div id="rbx-lives" style="background: rgba(255,255,255,0.12); padding: 5px 12px; border-radius: 20px; font-weight: 800; color: #ff4757; font-size: 1.05rem;">
                            ❤️❤️❤️❤️❤️
                        </div>
                    </div>
                </div>

                <!-- STAGE & STATS BANNER -->
                <div style="background: #23272a; padding: 10px 16px; display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #3a3f44; color: #ffffff;">
                    <div style="display: flex; gap: 8px; align-items: center;">
                        <span id="rbx-stage-badge" style="background: #00a2ff; color: #fff; font-weight: 900; padding: 3px 10px; border-radius: 8px; font-size: 0.85rem;">STAGE 1 / 5</span>
                        <span id="rbx-sub-badge" style="font-size: 0.85rem; color: #a4b0be; font-weight: 600;">Matematik</span>
                    </div>
                    <div style="display: flex; gap: 14px; font-weight: 800; font-size: 0.95rem;">
                        <span style="color: #ffd32a;">🪙 <span id="rbx-coins">0</span></span>
                        <span style="color: #2ed573;">🏆 Skor: <span id="rbx-score">0</span></span>
                    </div>
                </div>

                <!-- QUESTION BANNER (Roblox Billboard HUD) -->
                <div style="background: linear-gradient(135deg, #0984e3, #6c5ce7); padding: 12px 16px; text-align: center; border-bottom: 3px solid #ffdd59; box-shadow: 0 4px 10px rgba(0,0,0,0.15);">
                    <div style="font-size: 0.85rem; font-weight: 800; color: #fed330; letter-spacing: 0.5px; text-transform: uppercase;">
                        SOALAN OBBY (PILIH & JALAN MASUK PINTU BETUL):
                    </div>
                    <div id="rbx-question-text" style="font-size: 1.35rem; font-weight: 900; color: #ffffff; text-shadow: 0 2px 4px rgba(0,0,0,0.4); margin-top: 4px;">
                        3 + 2 = ?
                    </div>
                    <div style="font-size: 0.8rem; color: #dff9fb; margin-top: 3px;">
                        💡 <strong>SENTUH PINTU A ATAU B DI SKRIN</strong> untuk jalan terus ke pintu tersebut!
                    </div>
                </div>

                <!-- 1ST PERSON CANVAS WRAPPER -->
                <div class="canvas-viewport roblox-viewport" style="position: relative; width: 100%; background: #000; border-left: 3px solid #23272a; border-right: 3px solid #23272a; margin-bottom: 0; border-radius: 0;">
                    <canvas id="roblox-canvas" style="display: block; width: 100%; height: auto; aspect-ratio: 480 / 540; cursor: pointer;"></canvas>

                    <!-- Crosshair in center screen -->
                    <div style="position: absolute; top: 48%; left: 50%; transform: translate(-50%, -50%); width: 14px; height: 14px; border: 2px solid rgba(255,255,255,0.7); border-radius: 50%; pointer-events: none;"></div>

                    <!-- Red Death / "OOF!" Vignette Overlay -->
                    <div id="rbx-oof-overlay" style="position: absolute; inset: 0; background: radial-gradient(circle, transparent 40%, rgba(231, 76, 60, 0.75) 100%); pointer-events: none; opacity: 0; transition: opacity 0.2s ease;"></div>

                    <!-- OOF / Toast Banner -->
                    <div id="rbx-toast" style="position: absolute; top: 40%; left: 50%; transform: translate(-50%, -50%) scale(0.8); background: rgba(231, 76, 60, 0.95); color: #fff; padding: 14px 28px; border-radius: 16px; font-size: 1.4rem; font-weight: 900; box-shadow: 0 10px 25px rgba(0,0,0,0.5); pointer-events: none; opacity: 0; transition: all 0.25s cubic-bezier(0.175, 0.885, 0.32, 1.275); text-align: center; border: 3px solid #fff;">
                        💥 OOF! 💥<br><span style="font-size: 0.95rem; font-weight: 700;">Pintu salah! Respawn di Checkpoint...</span>
                    </div>

                    <!-- Direct Quick Door Tap Buttons Overlaid on Screen (Super Easy for Kids!) -->
                    <div style="position: absolute; bottom: 85px; left: 16px; right: 16px; display: flex; justify-content: space-between; gap: 12px; pointer-events: none;">
                        <button id="rbx-tap-door-a" style="pointer-events: auto; flex: 1; padding: 10px 8px; background: rgba(46, 204, 113, 0.9); color: white; border: 2px solid white; border-radius: 12px; font-weight: 900; font-size: 1rem; box-shadow: 0 4px 10px rgba(0,0,0,0.3); text-shadow: 0 1px 2px rgba(0,0,0,0.5);">
                            🚪 MASUK PINTU A
                        </button>
                        <button id="rbx-tap-door-b" style="pointer-events: auto; flex: 1; padding: 10px 8px; background: rgba(231, 76, 60, 0.9); color: white; border: 2px solid white; border-radius: 12px; font-weight: 900; font-size: 1rem; box-shadow: 0 4px 10px rgba(0,0,0,0.3); text-shadow: 0 1px 2px rgba(0,0,0,0.5);">
                            🚪 MASUK PINTU B
                        </button>
                    </div>
                </div>

                <!-- 1ST PERSON MOBILE CONTROLS -->
                <div class="roblox-touch-bar" style="background: #1e272e; padding: 12px 14px; border-radius: 0 0 16px 16px; border-top: 3px solid #485460; display: flex; justify-content: space-between; align-items: center; gap: 8px;">
                    <!-- Left / Right Steer -->
                    <div style="display: flex; gap: 8px;">
                        <button id="rbx-btn-left" class="rbx-ctrl-btn" style="width: 64px; height: 56px; font-size: 1.4rem; background: #2f3542; color: #fff; border: 3px solid #57606f; border-radius: 12px; font-weight: 900; box-shadow: 0 4px 0 #1e272e;">◀️</button>
                        <button id="rbx-btn-right" class="rbx-ctrl-btn" style="width: 64px; height: 56px; font-size: 1.4rem; background: #2f3542; color: #fff; border: 3px solid #57606f; border-radius: 12px; font-weight: 900; box-shadow: 0 4px 0 #1e272e;">▶️</button>
                    </div>

                    <!-- Forward Button -->
                    <button id="rbx-btn-fwd" class="rbx-ctrl-btn" style="flex: 1; height: 56px; font-size: 1.15rem; background: linear-gradient(180deg, #2ed573, #218c74); color: #fff; border: 3px solid #7bed9f; border-radius: 12px; font-weight: 900; box-shadow: 0 4px 0 #1e7552; text-transform: uppercase;">
                        ⬆️ MAJU
                    </button>

                    <!-- Jump Button -->
                    <button id="rbx-btn-jump" class="rbx-ctrl-btn" style="width: 76px; height: 56px; font-size: 1.15rem; background: linear-gradient(180deg, #00d2d3, #01a3a4); color: #fff; border: 3px solid #48dbfb; border-radius: 12px; font-weight: 900; box-shadow: 0 4px 0 #006266;">
                        🦘 LOMPAT
                    </button>
                </div>
            </div>
        `;
    }

    initCanvas() {
        this.canvas = document.getElementById('roblox-canvas');
        if (!this.canvas) return;
        this.logicalW = 480;
        this.logicalH = 540;
        this.ctx = typeof GFX !== 'undefined'
            ? GFX.setupHiDPI(this.canvas, this.logicalW, this.logicalH)
            : this.canvas.getContext('2d');
        this.lastTime = performance.now();
        this.smoothX = 0;
        this.smoothTilt = 0;
    }

    initClouds() {
        this.clouds = [];
        for (let i = 0; i < 7; i++) {
            this.clouds.push({
                x: Math.random() * 480,
                y: 20 + Math.random() * 90,
                w: 70 + Math.random() * 60,
                h: 22 + Math.random() * 10,
                speed: 0.15 + Math.random() * 0.25
            });
        }
    }

    setupStage(stageNum) {
        if (!this.isRunning) return;
        if (stageNum > this.totalStages) {
            this.renderVictory();
            return;
        }

        this.isTransitioning = false;
        this.currentStage = stageNum;
        this.currentQ = typeof ArcadeQuestionManager !== 'undefined'
            ? ArcadeQuestionManager.nextDoors()
            : this.qList[(stageNum - 1) % this.qList.length];

        // Update UI
        const badge = document.getElementById('rbx-stage-badge');
        const subBadge = document.getElementById('rbx-sub-badge');
        const qText = document.getElementById('rbx-question-text');
        if (badge) badge.innerText = `STAGE ${stageNum} / ${this.totalStages}`;
        if (subBadge) subBadge.innerText = this.currentQ.sub;
        if (qText) qText.innerText = this.currentQ.q;

        // Update Direct Tap Button labels
        const btnA = document.getElementById('rbx-tap-door-a');
        const btnB = document.getElementById('rbx-tap-door-b');
        if (btnA && this.currentQ.doors[0]) {
            btnA.innerHTML = `🚪 PINTU A: <strong>${this.currentQ.doors[0].text}</strong>`;
            btnA.style.background = this.currentQ.doors[0].color || '#2ecc71';
        }
        if (btnB && this.currentQ.doors[1]) {
            btnB.innerHTML = `🚪 PINTU B: <strong>${this.currentQ.doors[1].text}</strong>`;
            btnB.style.background = this.currentQ.doors[1].color || '#e74c3c';
        }

        // Reset Player position at start of corridor
        this.player.x = 0;
        this.player.z = 520;
        this.player.jumpY = 0;
        this.player.jumpVy = 0;
        this.player.isGrounded = true;
        this.player.walkCycle = 0;
        this.player.speedZ = 0;
        this.player.speedX = 0;
        this.player.autoTargetDoor = null;
        this.player.isDead = false;
        this.player.deathTilt = 0;
        this.player.winTransition = false;

        // Setup 3D Doors at the end of corridor (z: 110)
        // Door A on left (worldX: -85), Door B on right (worldX: +85)
        this.doors = [
            {
                id: 0,
                worldX: -85,
                worldZ: 110,
                label: this.currentQ.doors[0].label,
                text: this.currentQ.doors[0].text,
                correct: this.currentQ.doors[0].correct,
                color: this.currentQ.doors[0].color || '#2ecc71',
                openAngle: 0
            },
            {
                id: 1,
                worldX: 85,
                worldZ: 110,
                label: this.currentQ.doors[1].label,
                text: this.currentQ.doors[1].text,
                correct: this.currentQ.doors[1].correct,
                color: this.currentQ.doors[1].color || '#e74c3c',
                openAngle: 0
            }
        ];

        // 3D Floating Coins along the corridor
        this.coinsList = [
            { worldX: 0, worldZ: 410, collected: false, rot: 0 },
            { worldX: -40, worldZ: 290, collected: false, rot: 0 },
            { worldX: 40, worldZ: 290, collected: false, rot: 0 },
            { worldX: 0, worldZ: 190, collected: false, rot: 0 }
        ];

        sounds.playCheckpoint();
    }

    bindEvents() {
        const btnLeft = document.getElementById('rbx-btn-left');
        const btnRight = document.getElementById('rbx-btn-right');
        const btnFwd = document.getElementById('rbx-btn-fwd');
        const btnJump = document.getElementById('rbx-btn-jump');

        const btnTapA = document.getElementById('rbx-tap-door-a');
        const btnTapB = document.getElementById('rbx-tap-door-b');

        const setKey = (k, v) => {
            this.keys[k] = v;
            if (k === 'jump' && v) this.triggerJump();
        };

        if (btnLeft) {
            btnLeft.onmousedown = (e) => { e.preventDefault(); setKey('left', true); };
            btnLeft.onmouseup = (e) => { e.preventDefault(); setKey('left', false); };
            btnLeft.ontouchstart = (e) => { e.preventDefault(); setKey('left', true); };
            btnLeft.ontouchend = (e) => { e.preventDefault(); setKey('left', false); };
        }

        if (btnRight) {
            btnRight.onmousedown = (e) => { e.preventDefault(); setKey('right', true); };
            btnRight.onmouseup = (e) => { e.preventDefault(); setKey('right', false); };
            btnRight.ontouchstart = (e) => { e.preventDefault(); setKey('right', true); };
            btnRight.ontouchend = (e) => { e.preventDefault(); setKey('right', false); };
        }

        if (btnFwd) {
            btnFwd.onmousedown = (e) => { e.preventDefault(); setKey('forward', true); };
            btnFwd.onmouseup = (e) => { e.preventDefault(); setKey('forward', false); };
            btnFwd.ontouchstart = (e) => { e.preventDefault(); setKey('forward', true); };
            btnFwd.ontouchend = (e) => { e.preventDefault(); setKey('forward', false); };
        }

        if (btnJump) {
            btnJump.onmousedown = (e) => { e.preventDefault(); setKey('jump', true); };
            btnJump.onmouseup = (e) => { e.preventDefault(); setKey('jump', false); };
            btnJump.ontouchstart = (e) => { e.preventDefault(); setKey('jump', true); };
            btnJump.ontouchend = (e) => { e.preventDefault(); setKey('jump', false); };
        }

        // Direct Door Buttons
        if (btnTapA) {
            btnTapA.onclick = () => this.targetDoor(this.doors[0]);
        }
        if (btnTapB) {
            btnTapB.onclick = () => this.targetDoor(this.doors[1]);
        }

        // Tap directly on 3D Door in canvas
        if (this.canvas) {
            const handleCanvasTap = (clientX, clientY) => {
                if (this.player.isDead || this.isTransitioning) return;
                const rect = this.canvas.getBoundingClientRect();
                const scaleX = (this.logicalW || 480) / rect.width;
                const tapX = (clientX - rect.left) * scaleX;

                // Tapped left side of screen -> Walk to Door A
                if (tapX < 240) {
                    this.targetDoor(this.doors[0]);
                } else {
                    // Tapped right side of screen -> Walk to Door B
                    this.targetDoor(this.doors[1]);
                }
            };

            this.canvas.onmousedown = (e) => {
                e.preventDefault();
                handleCanvasTap(e.clientX, e.clientY);
            };

            this.canvas.ontouchstart = (e) => {
                if (e.touches.length > 0) {
                    e.preventDefault();
                    handleCanvasTap(e.touches[0].clientX, e.touches[0].clientY);
                }
            };
        }

        // Keyboard Controls (WASD / Arrows / Space)
        window.onkeydown = (e) => {
            if (!this.isRunning) return;
            if (e.code === 'ArrowLeft' || e.code === 'KeyA') this.keys.left = true;
            if (e.code === 'ArrowRight' || e.code === 'KeyD') this.keys.right = true;
            if (e.code === 'ArrowUp' || e.code === 'KeyW') this.keys.forward = true;
            if (e.code === 'Space') {
                this.keys.jump = true;
                this.triggerJump();
            }
        };

        window.onkeyup = (e) => {
            if (e.code === 'ArrowLeft' || e.code === 'KeyA') this.keys.left = false;
            if (e.code === 'ArrowRight' || e.code === 'KeyD') this.keys.right = false;
            if (e.code === 'ArrowUp' || e.code === 'KeyW') this.keys.forward = false;
            if (e.code === 'Space') this.keys.jump = false;
        };
    }

    targetDoor(door) {
        if (!door || this.player.isDead) return;
        this.player.autoTargetDoor = door;
        sounds.playClick();
    }

    triggerJump() {
        if (this.player.isGrounded && !this.player.isDead) {
            this.player.jumpVy = 9.5;
            this.player.isGrounded = false;
            sounds.playJump();
        }
    }

    triggerOofDeath() {
        if (this.player.isDead || this.isTransitioning) return;

        this.player.isDead = true;
        this.isTransitioning = true;
        this.player.autoTargetDoor = null;
        this.player.deadTimer = 65; // ~1 sec respawn
        this.lives--;
        this.updateLivesUI();

        // Sound: Classic Roblox "OOF!"
        sounds.playOof();

        // Show Red Vignette & Toast
        const overlay = document.getElementById('rbx-oof-overlay');
        const toast = document.getElementById('rbx-toast');
        if (overlay) overlay.style.opacity = '1';
        if (toast) {
            toast.style.opacity = '1';
            toast.style.transform = 'translate(-50%, -50%) scale(1)';
        }

        setTimeout(() => {
            if (overlay) overlay.style.opacity = '0';
            if (toast) {
                toast.style.opacity = '0';
                toast.style.transform = 'translate(-50%, -50%) scale(0.8)';
            }
        }, 1200);

        if (this.lives <= 0) {
            setTimeout(() => {
                if (this.isRunning) this.renderGameOver();
            }, 1000);
        }
    }

    respawnAtCheckpoint() {
        this.player.x = 0;
        this.player.z = 520;
        this.player.jumpY = 0;
        this.player.jumpVy = 0;
        this.player.isGrounded = true;
        this.player.walkCycle = 0;
        this.player.autoTargetDoor = null;
        this.player.isDead = false;
        this.player.deathTilt = 0;
        this.isTransitioning = false;

        sounds.playCheckpoint();
    }

    passStage(door) {
        if (this.isTransitioning) return;
        this.isTransitioning = true;
        this.player.autoTargetDoor = null;
        this.player.z = 100; // Lock position inside doorway

        door.openAngle = 1.2; // Swing open
        sounds.playCorrect();
        this.score += 100;
        this.coins += 10;
        this.updateStatsUI();

        // Floating Congrats Text
        this.floatingTexts.push({
            x: 240,
            y: 200,
            text: 'BETUL! +100 SKOR ⭐',
            color: '#2ed573',
            life: 1.0
        });

        // Speed line particles through doorway
        for (let i = 0; i < 35; i++) {
            const angle = Math.random() * Math.PI * 2;
            const dist = Math.random() * 200;
            this.particles.push({
                x: 240 + Math.cos(angle) * dist,
                y: 260 + Math.sin(angle) * dist,
                vx: Math.cos(angle) * 7,
                vy: Math.sin(angle) * 7,
                size: Math.random() * 5 + 3,
                color: '#2ecc71',
                life: 1.0,
                decay: 0.03
            });
        }

        setTimeout(() => {
            if (!this.isRunning) return;
            if (this.currentStage < this.totalStages) {
                this.setupStage(this.currentStage + 1);
            } else {
                this.renderVictory();
            }
        }, 1000);
    }

    updateStatsUI() {
        const scoreEl = document.getElementById('rbx-score');
        const coinsEl = document.getElementById('rbx-coins');
        if (scoreEl) scoreEl.innerText = this.score;
        if (coinsEl) coinsEl.innerText = this.coins;
    }

    updateLivesUI() {
        const livesEl = document.getElementById('rbx-lives');
        if (livesEl) {
            let hearts = '';
            for (let i = 0; i < 5; i++) {
                hearts += i < this.lives ? '❤️' : '🤍';
            }
            livesEl.innerText = hearts;
        }
    }

    loop(now) {
        if (!this.isRunning) return;
        const dt = typeof GFX !== 'undefined' ? GFX.calcDt(now || performance.now(), this.lastTime) : 1;
        this.lastTime = now || performance.now();

        this.update(dt);
        this.draw();

        this.animId = requestAnimationFrame(this.loop);
    }

    update(dt = 1) {
        // Update Clouds
        this.clouds.forEach(c => {
            c.x += c.speed * dt;
            if (c.x > 520) c.x = -90;
        });

        // Smooth door opening animation
        this.doors.forEach(d => {
            if (d.openAngle > 0 && d.openAngle < 1) {
                d.openAngle = Math.min(1, d.openAngle + 0.08 * dt);
            }
        });

        // Floating Texts
        for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
            const ft = this.floatingTexts[i];
            ft.y -= 1.0 * dt;
            ft.life -= 0.02 * dt;
            if (ft.life <= 0) this.floatingTexts.splice(i, 1);
        }

        // Particle System
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.life -= p.decay * dt;
            if (p.life <= 0) this.particles.splice(i, 1);
        }

        // Dead or Transitioning State Handling
        if (this.isTransitioning || this.player.isDead) {
            if (this.player.isDead) {
                this.player.deathTilt = Math.min(80, this.player.deathTilt + 4 * dt);
                this.player.deadTimer -= dt;
                if (this.player.deadTimer <= 0 && this.lives > 0) {
                    this.respawnAtCheckpoint();
                }
            }
            return;
        }

        // Movement & Controls
        const moveSpeed = 3.2 * dt;
        let isMoving = false;
        let targetTilt = 0;

        if (this.player.autoTargetDoor) {
            isMoving = true;
            this.player.z -= moveSpeed * 1.15;

            const dx = this.player.autoTargetDoor.worldX - this.player.x;
            if (Math.abs(dx) > 2) {
                const stepX = Math.sign(dx) * Math.min(Math.abs(dx), 3.4 * dt);
                this.player.x += stepX;
                targetTilt = Math.sign(dx) * 0.04;
            }
        } else {
            if (this.keys.forward) {
                this.player.z -= moveSpeed;
                isMoving = true;
            }
            if (this.keys.left) {
                this.player.x = Math.max(-100, this.player.x - 4.0 * dt);
                isMoving = true;
                targetTilt = -0.045;
            }
            if (this.keys.right) {
                this.player.x = Math.min(100, this.player.x + 4.0 * dt);
                isMoving = true;
                targetTilt = 0.045;
            }
        }

        // Smooth camera banking & lateral smoothing
        this.smoothX = typeof GFX !== 'undefined' ? GFX.lerp(this.smoothX, this.player.x, 0.22 * dt) : this.player.x;
        this.smoothTilt = typeof GFX !== 'undefined' ? GFX.lerp(this.smoothTilt, targetTilt, 0.16 * dt) : targetTilt;

        // Walking Camera/Hands Bobbing
        if (isMoving && this.player.isGrounded) {
            this.player.walkCycle += 0.20 * dt;
        } else {
            this.player.walkCycle += 0.03 * dt; // subtle breathing idle
        }

        // Jump Physics
        if (!this.player.isGrounded) {
            this.player.jumpY += this.player.jumpVy * dt;
            this.player.jumpVy -= 0.65 * dt;
            if (this.player.jumpY <= 0) {
                this.player.jumpY = 0;
                this.player.jumpVy = 0;
                this.player.isGrounded = true;
            }
        }

        // Check Coin Collisions
        this.coinsList.forEach(c => {
            if (!c.collected) {
                c.rot += 0.07 * dt;
                if (Math.abs(this.player.z - c.worldZ) < 32 && Math.abs(this.player.x - c.worldX) < 48) {
                    c.collected = true;
                    this.coins += 2;
                    this.score += 20;
                    sounds.playCoin();
                    this.updateStatsUI();
                }
            }
        });

        // Reaching the Doors Threshold (worldZ ~ 125)
        if (this.player.z <= 130) {
            this.player.autoTargetDoor = null;
            const chosenDoor = this.player.x < 0 ? this.doors[0] : this.doors[1];

            if (chosenDoor.correct) {
                this.passStage(chosenDoor);
            } else {
                this.triggerOofDeath();
            }
        }
    }

    draw() {
        const ctx = this.ctx;
        if (!ctx) return;

        ctx.save();

        // Camera Shake / Tilt on OOF Death + smooth banking
        if (this.player.isDead) {
            ctx.translate(0, this.player.deathTilt);
        } else if (this.smoothTilt) {
            ctx.translate(240, 270);
            ctx.rotate(this.smoothTilt);
            ctx.translate(-240, -270);
        }

        // Vanishing Point Horizon (with subtle head-bob)
        const headBobY = Math.sin(this.player.walkCycle * 2) * 3;
        const cx = 240;
        const cy = 250 - this.player.jumpY * 0.45 + headBobY;
        const fov = 320;

        // 1. Classic Roblox Sky Gradient
        const skyGrad = ctx.createLinearGradient(0, 0, 0, cy);
        skyGrad.addColorStop(0, '#0984e3');
        skyGrad.addColorStop(0.7, '#74b9ff');
        skyGrad.addColorStop(1, '#dfe6e9');
        ctx.fillStyle = skyGrad;
        ctx.fillRect(0, 0, 480, cy);

        // Draw Roblox Voxel Clouds in 3D Sky
        this.drawClouds(ctx);

        // 2. Void Below Horizon with Suspended 3D Obby Platform Floor
        ctx.fillStyle = '#1e272e';
        ctx.fillRect(0, cy, 480, 540 - cy);

        // Draw 3D Checkered / Studded Obby Floor Track (Extending into Distance)
        this.draw3DCorridor(ctx, cx, cy, fov);

        // 3. Draw 3D Floating Gold Coins
        this.draw3DCoins(ctx, cx, cy, fov);

        // 4. Draw 3D Answer Doors Ahead
        this.draw3DDoors(ctx, cx, cy, fov);

        // 5. Draw Particles
        this.drawParticles(ctx);

        // 6. Draw Floating Texts
        this.drawFloatingTexts(ctx);

        // 7. TRUE 1ST-PERSON ROBLOX NOOB ARMS & HANDS!
        this.drawFirstPersonArms(ctx);

        ctx.restore();
    }

    drawClouds(ctx) {
        this.clouds.forEach((c, idx) => {
            if (typeof GFX !== 'undefined') {
                GFX.drawFluffyCloud(ctx, c.x, c.y, 0.75 + (idx % 3) * 0.2, 0.85);
            } else {
                ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
                ctx.fillRect(c.x, c.y, c.w, c.h);
            }
        });
    }

    draw3DCorridor(ctx, cx, cy, fov) {
        // Perspective corridor lines converging to horizon (cx, cy)
        const trackHalfW = 120; // Width of bridge in world coords

        // Floor bridge polygon
        const zNear = 50;
        const zFar = 550;

        const scaleNear = fov / zNear;
        const scaleFar = fov / zFar;

        const camX = this.smoothX !== undefined ? this.smoothX : this.player.x;
        const xNearL = cx + (-trackHalfW - camX) * scaleNear;
        const xNearR = cx + (trackHalfW - camX) * scaleNear;
        const yNear = cy + 130 * scaleNear;

        const xFarL = cx + (-trackHalfW - camX) * scaleFar;
        const xFarR = cx + (trackHalfW - camX) * scaleFar;
        const yFar = cy + 130 * scaleFar;

        // Bridge Surface (Classic Roblox gray stud baseplate)
        ctx.fillStyle = '#636e72';
        ctx.beginPath();
        ctx.moveTo(xFarL, yFar);
        ctx.lineTo(xFarR, yFar);
        ctx.lineTo(xNearR, yNear);
        ctx.lineTo(xNearL, yNear);
        ctx.closePath();
        ctx.fill();

        // Neon Rainbow Edge Curbs (Left = Red, Right = Cyan)
        ctx.lineWidth = 4;
        ctx.strokeStyle = '#e74c3c';
        ctx.beginPath();
        ctx.moveTo(xFarL, yFar);
        ctx.lineTo(xNearL, yNear);
        ctx.stroke();

        ctx.strokeStyle = '#00d2d3';
        ctx.beginPath();
        ctx.moveTo(xFarR, yFar);
        ctx.lineTo(xNearR, yNear);
        ctx.stroke();

        // Perspective Horizontal Floor Stud Lines
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
        ctx.lineWidth = 2;
        for (let z = 100; z < 550; z += 50) {
            const relZ = z - (this.player.z % 50);
            if (relZ > 60 && relZ < 540) {
                const s = fov / relZ;
                const xl = cx + (-trackHalfW - this.player.x) * s;
                const xr = cx + (trackHalfW - this.player.x) * s;
                const y = cy + 130 * s;
                ctx.beginPath();
                ctx.moveTo(xl, y);
                ctx.lineTo(xr, y);
                ctx.stroke();
            }
        }
    }

    draw3DCoins(ctx, cx, cy, fov) {
        this.coinsList.forEach(c => {
            if (c.collected) return;
            const relZ = c.worldZ - this.player.z + 520; // Relative to player
            if (relZ <= 40 || relZ > 520) return;

            const scale = fov / relZ;
            const sx = cx + (c.worldX - this.player.x) * scale;
            const sy = cy + 90 * scale;
            const r = 18 * scale;

            ctx.save();
            ctx.translate(sx, sy);
            ctx.scale(Math.cos(c.rot), 1);

            ctx.fillStyle = '#f1c40f';
            ctx.beginPath();
            ctx.arc(0, 0, Math.max(3, r), 0, Math.PI * 2);
            ctx.fill();

            ctx.strokeStyle = '#d35400';
            ctx.lineWidth = Math.max(1, 2 * scale);
            ctx.stroke();

            ctx.restore();
        });
    }

    draw3DDoors(ctx, cx, cy, fov) {
        // Doors are at worldZ: 110. Distance from player:
        const relZ = Math.max(20, this.player.z - 110);
        const scale = fov / relZ;

        this.doors.forEach(d => {
            const camX = this.smoothX !== undefined ? this.smoothX : this.player.x;
            const sx = cx + (d.worldX - camX) * scale;
            const sy = cy + 130 * scale; // Ground level of door

            const w = 110 * scale;
            const h = 180 * scale;
            const topY = sy - h;

            // 1. Door Frame (Glossy 3D Dark Slate Arch)
            if (typeof GFX !== 'undefined') {
                GFX.drawGlossyBox(ctx, sx - w / 2, topY, w, h, Math.max(4, 12 * scale), '#2d3436', '#1e272e', Math.max(1, 3 * scale));
            } else {
                ctx.fillStyle = '#2d3436';
                ctx.fillRect(sx - w / 2, topY, w, h);
            }

            // Studs on top of frame (Roblox signature)
            ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
            for (let sxStud = sx - w / 2 + 12 * scale; sxStud <= sx + w / 2 - 12 * scale; sxStud += 22 * scale) {
                ctx.beginPath();
                ctx.arc(sxStud, topY + 5 * scale, Math.max(2, 4 * scale), 0, Math.PI * 2);
                ctx.fill();
            }

            // 2. Door Panel (Vibrant Glossy Cartoon Panel, swings open smoothly on pass)
            const openFactor = d.openAngle ? Math.max(0.15, 1 - d.openAngle * 0.75) : 1;
            const padW = (w - 16 * scale) * openFactor;
            const padH = h - 20 * scale;
            if (typeof GFX !== 'undefined') {
                GFX.drawGlossyBox(ctx, sx - (w - 16 * scale) / 2, topY + 12 * scale, padW, padH, Math.max(3, 10 * scale), d.color, 'rgba(255,255,255,0.85)', Math.max(1, 2.5 * scale));
            } else {
                ctx.fillStyle = d.color;
                ctx.fillRect(sx - (w - 16 * scale) / 2, topY + 12 * scale, padW, padH);
            }

            if (openFactor > 0.4) {
                // 3. Door Label ([ PINTU A ] / [ PINTU B ])
                const fontSizeLabel = Math.max(11, Math.min(24, Math.floor(18 * scale)));
                ctx.fillStyle = '#ffffff';
                ctx.font = `900 ${fontSizeLabel}px 'Fredoka', sans-serif`;
                ctx.textAlign = 'center';
                ctx.shadowColor = 'rgba(0,0,0,0.65)';
                ctx.shadowBlur = 4;
                ctx.fillText(`PINTU ${d.label}`, sx, topY + 38 * scale);

                // 4. Door Answer Text (Big & Bold)
                const fontSizeText = Math.max(13, Math.min(28, Math.floor(22 * scale)));
                ctx.font = `900 ${fontSizeText}px 'Fredoka', sans-serif`;
                ctx.fillText(d.text, sx, topY + padH / 2 + 20 * scale);
                ctx.shadowBlur = 0;
            }
        });
    }

    // =========================================================================
    // TRUE 1ST-PERSON ROBLOX NOOB ARMS & HANDS!
    // Yellow blocky hands with authentic bobbing and jump swing
    // =========================================================================
    drawFirstPersonArms(ctx) {
        ctx.save();

        const bob = Math.sin(this.player.walkCycle) * 12;
        const jumpOffset = this.player.isGrounded ? 0 : -35;

        // Base hand positions at bottom corners
        const leftHandX = 90 + Math.cos(this.player.walkCycle) * 4;
        const leftHandY = 480 + bob + jumpOffset;

        const rightHandX = 390 - Math.cos(this.player.walkCycle) * 4;
        const rightHandY = 480 - bob + jumpOffset;

        // Draw Left Roblox Hand (Yellow Block)
        this.drawRobloxBlockHand(ctx, leftHandX, leftHandY, -0.15, '#fed330', '#0984e3');

        // Draw Right Roblox Hand (Yellow Block)
        this.drawRobloxBlockHand(ctx, rightHandX, rightHandY, 0.15, '#fed330', '#0984e3');

        ctx.restore();
    }

    drawRobloxBlockHand(ctx, x, y, rot, skinColor, sleeveColor) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rot);

        // Blue Torso Sleeve cuff
        ctx.fillStyle = sleeveColor;
        ctx.fillRect(-28, 40, 56, 40);
        ctx.strokeStyle = '#1e272e';
        ctx.lineWidth = 2.5;
        ctx.strokeRect(-28, 40, 56, 40);

        // Yellow Blocky Roblox Hand
        ctx.fillStyle = skinColor;
        ctx.fillRect(-24, -30, 48, 70);
        ctx.strokeStyle = '#1e272e';
        ctx.lineWidth = 2.5;
        ctx.strokeRect(-24, -30, 48, 70);

        // Top highlight
        ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
        ctx.fillRect(-24, -30, 48, 12);

        // Cylindrical grip indentation in hand
        ctx.fillStyle = '#d1a81f';
        ctx.beginPath();
        ctx.ellipse(0, -10, 10, 16, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#1e272e';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.restore();
    }

    drawParticles(ctx) {
        this.particles.forEach(p => {
            ctx.save();
            ctx.globalAlpha = Math.max(0, p.life);
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        });
    }

    drawFloatingTexts(ctx) {
        this.floatingTexts.forEach(ft => {
            ctx.save();
            ctx.globalAlpha = Math.max(0, ft.life);
            ctx.fillStyle = ft.color;
            ctx.font = '900 20px sans-serif';
            ctx.textAlign = 'center';
            ctx.shadowColor = 'rgba(0,0,0,0.8)';
            ctx.shadowBlur = 8;
            ctx.fillText(ft.text, ft.x, ft.y);
            ctx.restore();
        });
    }

    renderVictory() {
        this.isRunning = false;
        if (this.animId) cancelAnimationFrame(this.animId);

        sounds.playWin();
        if (window.triggerConfetti) window.triggerConfetti();

        storage.saveScore('robloxobby', this.score);
        storage.addTrophy('Juara Roblox Obby');
        storage.addCoins(this.coins + 30);
        storage.addStars(5);

        const area = document.getElementById('game-play-area');
        if (!area) return;

        area.innerHTML = `
            <div class="arcade-card-finish" style="text-align: center; max-width: 500px; margin: 20px auto; background: linear-gradient(180deg, #1e272e, #2f3542); color: #fff; padding: 32px 24px; border-radius: 24px; border: 4px solid #fed330; box-shadow: 0 12px 36px rgba(0,0,0,0.4);">
                <div style="font-size: 4rem; animation: bounce 1s infinite alternate;">🏆</div>
                <h2 style="font-size: 2rem; color: #fed330; margin-top: 8px; font-weight: 900; text-transform: uppercase;">JUARA ROBLOX 1ST PERSON!</h2>
                <p style="font-size: 1.1rem; color: #dff9fb; margin-top: 6px;">Tahniah! Anda berjaya berjalan masuk ke semua pintu jawapan betul!</p>

                <div style="background: rgba(0,0,0,0.3); border-radius: 16px; padding: 18px; margin: 20px 0; display: flex; justify-content: space-around;">
                    <div>
                        <div style="font-size: 0.85rem; color: #a4b0be;">SKOR AKHIR</div>
                        <div style="font-size: 1.8rem; font-weight: 900; color: #2ed573;">${this.score}</div>
                    </div>
                    <div>
                        <div style="font-size: 0.85rem; color: #a4b0be;">KOIN DIKUMPUL</div>
                        <div style="font-size: 1.8rem; font-weight: 900; color: #ffd32a;">+${this.coins + 30} 🪙</div>
                    </div>
                    <div>
                        <div style="font-size: 0.85rem; color: #a4b0be;">BINTANG BONUS</div>
                        <div style="font-size: 1.8rem; font-weight: 900; color: #00d2d3;">+5 ⭐</div>
                    </div>
                </div>

                <div style="background: rgba(46, 213, 115, 0.15); border: 2px dashed #2ed573; border-radius: 14px; padding: 12px; margin-bottom: 22px;">
                    <div style="font-weight: 800; color: #2ed573; font-size: 1rem;">🎖️ Lencana Dibuka: "Juara Roblox Obby"</div>
                    <div style="font-size: 0.85rem; color: #ced6e0;">Pandangan mata 1st Person anda sangat tajam & tepat!</div>
                </div>

                <div style="display: flex; gap: 12px;">
                    <button id="btn-rbx-replay" style="flex: 1; padding: 14px; background: #2ed573; color: #fff; font-size: 1.1rem; font-weight: 900; border: none; border-radius: 14px; cursor: pointer; box-shadow: 0 4px 0 #218c74;">
                        MAIN SEMULA 🔄
                    </button>
                    <button id="btn-rbx-menu" style="flex: 1; padding: 14px; background: #747d8c; color: #fff; font-size: 1.1rem; font-weight: 900; border: none; border-radius: 14px; cursor: pointer; box-shadow: 0 4px 0 #57606f;">
                        MENU UTAMA 🏠
                    </button>
                </div>
            </div>
        `;

        document.getElementById('btn-rbx-replay').onclick = () => {
            sounds.playClick();
            this.start();
        };

        document.getElementById('btn-rbx-menu').onclick = () => {
            sounds.playClick();
            if (window.app) window.app.showScreen('menu');
        };
    }

    renderGameOver() {
        this.isRunning = false;
        if (this.animId) cancelAnimationFrame(this.animId);

        sounds.playCrash();

        const area = document.getElementById('game-play-area');
        if (!area) return;

        area.innerHTML = `
            <div class="arcade-card-finish" style="text-align: center; max-width: 500px; margin: 20px auto; background: linear-gradient(180deg, #1e272e, #2f3542); color: #fff; padding: 32px 24px; border-radius: 24px; border: 4px solid #ff4757; box-shadow: 0 12px 36px rgba(0,0,0,0.4);">
                <div style="font-size: 4rem;">💥</div>
                <h2 style="font-size: 2rem; color: #ff4757; margin-top: 8px; font-weight: 900;">OOF! CUBA LAGI!</h2>
                <p style="font-size: 1.05rem; color: #ced6e0; margin-top: 6px;">Nyawa telah habis. Jangan putus asa, mari cuba jalan sekali lagi!</p>

                <div style="background: rgba(0,0,0,0.3); border-radius: 16px; padding: 16px; margin: 20px 0;">
                    <div style="font-size: 0.9rem; color: #a4b0be;">SKOR DIPEROLEHI</div>
                    <div style="font-size: 2rem; font-weight: 900; color: #ffd32a;">${this.score}</div>
                </div>

                <div style="display: flex; gap: 12px;">
                    <button id="btn-rbx-tryagain" style="flex: 1; padding: 14px; background: #00d2d3; color: #fff; font-size: 1.1rem; font-weight: 900; border: none; border-radius: 14px; cursor: pointer; box-shadow: 0 4px 0 #01a3a4;">
                        CUBA LAGI 🔁
                    </button>
                    <button id="btn-rbx-menu-go" style="flex: 1; padding: 14px; background: #747d8c; color: #fff; font-size: 1.1rem; font-weight: 900; border: none; border-radius: 14px; cursor: pointer; box-shadow: 0 4px 0 #57606f;">
                        MENU UTAMA 🏠
                    </button>
                </div>
            </div>
        `;

        document.getElementById('btn-rbx-tryagain').onclick = () => {
            sounds.playClick();
            this.start();
        };

        document.getElementById('btn-rbx-menu-go').onclick = () => {
            sounds.playClick();
            if (window.app) window.app.showScreen('menu');
        };
    }
}

const robloxObbyGame = new RobloxObbyGame();
