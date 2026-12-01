// ============================================================================
// Kedai Runcit Pintar (Game Membeli & Mengira Wang Ringgit Malaysia - 2D HD)
// Khas untuk Murid Darjah 3: Belajar membeli barang, mengira jumlah & baki wang
// ============================================================================

class ShopCashierGame {
    constructor() {
        this.canvas = null;
        this.ctx = null;
        this.animId = null;
        this.isRunning = false;
        this.logicalW = 460;
        this.logicalH = 440;

        this.score = 0;
        this.coins = 0;
        this.lives = 7;
        this.round = 1;
        this.totalRounds = 5;

        this.trayAmount = 0;
        this.trayNotes = [];
        this.customerBounce = 0;
        this.particles = [];
        this.popTexts = [];
        this.shakeTimer = 0;

        this.itemsCatalog = [
            { name: 'Pensel', icon: '✏️', price: 1 },
            { name: 'Pemadam', icon: '🧽', price: 1 },
            { name: 'Jus Oren', icon: '🧃', price: 2 },
            { name: 'Roti', icon: '🥐', price: 2 },
            { name: 'Buku Tulis', icon: '📒', price: 3 },
            { name: 'Epal Merah', icon: '🍎', price: 3 },
            { name: 'Kek Coklat', icon: '🍰', price: 4 },
            { name: 'Bola', icon: '⚽', price: 5 },
            { name: 'Teddy Bear', icon: '🧸', price: 6 },
            { name: 'Beg Sekolah', icon: '🎒', price: 10 }
        ];

        this.customers = [
            { name: 'Adik Ali', avatar: '👦🏽' },
            { name: 'Adik Siti', avatar: '👧🏻' },
            { name: 'Adik Mei', avatar: '👧🏻' },
            { name: 'Adik Raju', avatar: '👦🏾' },
            { name: 'Cikgu Ani', avatar: '👩🏻‍🏫' }
        ];

        this.currentTask = null;
        this.currentCustomer = null;
    }

    start() {
        this.isRunning = true;
        this.score = 0;
        this.coins = 0;
        this.lives = 7;
        this.round = 1;
        this.trayAmount = 0;
        this.trayNotes = [];
        this.particles = [];
        this.popTexts = [];
        this.shakeTimer = 0;

        this.renderShell();
        this.initCanvas();
        this.bindEvents();
        this.nextCustomer();

        if (this.animId) cancelAnimationFrame(this.animId);
        this.lastTime = performance.now();
        this.loop(this.lastTime);
    }

    renderShell() {
        const area = document.getElementById('game-play-area');
        if (!area) return;

        area.innerHTML = `
            <div class="arcade-fps-wrapper" style="max-width: 520px; margin: 0 auto;">
                <!-- HUD -->
                <div class="fps-hud" style="background: linear-gradient(135deg, #e17055, #d63031);">
                    <div class="hud-item hearts-box" id="shop-hearts">❤️❤️❤️❤️❤️❤️❤️</div>
                    <div class="hud-item score-box">🏪 Pusingan: <span id="shop-round">1</span> / 5</div>
                    <div class="hud-item coins-box">🪙 <span id="shop-coins">0</span></div>
                </div>

                <!-- ARAHAN MEMBELI -->
                <div class="fps-question-banner" id="shop-q-banner" style="background: linear-gradient(135deg, #00b894, #00cec9); border-color: #ffeaa7; flex-direction: column; gap: 4px;">
                    <div style="font-size: 0.85rem; color: #ffeaa7; font-weight: 800;" id="shop-mode-tag">🛒 JOM BELI DI KEDAI!</div>
                    <div id="shop-q-text" style="font-size: 1.15rem; font-weight: 900;">Mengira harga barang...</div>
                </div>

                <!-- CANVAS KEDAI 2D HD -->
                <div class="canvas-viewport">
                    <canvas id="shopCanvas" width="460" height="440" style="width:100%;max-width:460px;height:auto;"></canvas>
                </div>

                <!-- WANG KERTAS MALAYSIA (RINGGIT MALAYSIA) -->
                <div style="background: #ffffff; border-radius: 18px; padding: 12px; margin-top: 10px; box-shadow: 0 6px 18px rgba(0,0,0,0.08); border: 2px solid #dfe6e9;">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
                        <span style="font-weight: 800; color: #2d3436; font-size: 0.95rem;">💵 Tekan Duit untuk Masuk ke Dulang:</span>
                        <span id="shop-tray-badge" style="background: #ffeaa7; color: #b7791f; padding: 4px 12px; border-radius: 20px; font-weight: 900; font-size: 1rem;">Dulang: RM0</span>
                    </div>

                    <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-bottom: 10px;">
                        <button class="btn-play-mode" id="btn-rm-1" style="background: linear-gradient(135deg, #3498db, #2980b9); color: white; border: none; border-radius: 12px; padding: 12px 6px; font-size: 1.1rem; font-weight: 900; cursor: pointer;">
                            💵 RM1
                        </button>
                        <button class="btn-play-mode" id="btn-rm-5" style="background: linear-gradient(135deg, #2ecc71, #27ae60); color: white; border: none; border-radius: 12px; padding: 12px 6px; font-size: 1.1rem; font-weight: 900; cursor: pointer;">
                            💵 RM5
                        </button>
                        <button class="btn-play-mode" id="btn-rm-10" style="background: linear-gradient(135deg, #e74c3c, #c0392b); color: white; border: none; border-radius: 12px; padding: 12px 6px; font-size: 1.1rem; font-weight: 900; cursor: pointer;">
                            💵 RM10
                        </button>
                    </div>

                    <div style="display: flex; gap: 8px;">
                        <button class="btn-play-mode" id="btn-shop-clear" style="flex: 1; background: #636e72; color: white; border: none; border-radius: 12px; padding: 12px; font-size: 1rem; font-weight: 800; cursor: pointer;">
                            🔄 Kosongkan
                        </button>
                        <button class="btn-play-mode" id="btn-shop-pay" style="flex: 2; background: linear-gradient(135deg, #f39c12, #e67e22); color: white; border: none; border-radius: 12px; padding: 12px; font-size: 1.1rem; font-weight: 900; cursor: pointer;">
                            ✅ BAYAR / SERAH WANG!
                        </button>
                    </div>
                </div>
            </div>
        `;
    }

    initCanvas() {
        this.canvas = document.getElementById('shopCanvas');
        if (!this.canvas) return;
        this.ctx = typeof GFX !== 'undefined'
            ? GFX.setupHiDPI(this.canvas, this.logicalW, this.logicalH)
            : this.canvas.getContext('2d');
    }

    bindEvents() {
        document.getElementById('btn-rm-1').onclick = () => this.addNote(1, '#3498db');
        document.getElementById('btn-rm-5').onclick = () => this.addNote(5, '#2ecc71');
        document.getElementById('btn-rm-10').onclick = () => this.addNote(10, '#e74c3c');
        document.getElementById('btn-shop-clear').onclick = () => {
            sounds.playClick();
            this.trayAmount = 0;
            this.trayNotes = [];
            this.updateTrayUI();
        };
        document.getElementById('btn-shop-pay').onclick = () => this.submitPayment();
    }

    addNote(val, color) {
        if (!this.isRunning) return;
        if (this.trayAmount + val > 30) {
            sounds.playWrong();
            return;
        }
        sounds.playCoin();
        this.trayAmount += val;
        this.trayNotes.push({ val, color, pop: 0 });
        this.updateTrayUI();
    }

    updateTrayUI() {
        const b = document.getElementById('shop-tray-badge');
        if (b) b.textContent = `Dulang: RM${this.trayAmount}`;
    }

    nextCustomer() {
        this.trayAmount = 0;
        this.trayNotes = [];
        this.updateTrayUI();
        this.customerBounce = 1;

        this.currentCustomer = this.customers[(this.round - 1) % this.customers.length];

        // Selang-seli antara Mod Beli Barang (Jumlah) dan Mod Kira Baki
        const isChangeMode = this.round % 2 === 0;

        if (!isChangeMode) {
            // Beli 2 barang mudah & bayar jumlah tepat
            const item1 = this.itemsCatalog[Math.floor(Math.random() * 6)];
            const item2 = this.itemsCatalog[Math.floor(Math.random() * 6)];
            const target = item1.price + item2.price;

            this.currentTask = {
                type: 'buy',
                items: [item1, item2],
                paidNote: null,
                target,
                q: `Beli ${item1.icon} ${item1.name} (RM${item1.price}) + ${item2.icon} ${item2.name} (RM${item2.price}). Masukkan bayaran tepat!`
            };
            document.getElementById('shop-mode-tag').textContent = '🛒 MOD MEMBELI: KIRA JUMLAH HARGA';
        } else {
            // Kira Baki Wang (bayar guna RM5 atau RM10)
            const cheapItems = this.itemsCatalog.filter(it => it.price <= 4);
            const item = cheapItems[Math.floor(Math.random() * cheapItems.length)];
            const paidNote = item.price <= 4 && Math.random() > 0.4 ? 5 : 10;
            const target = paidNote - item.price;

            this.currentTask = {
                type: 'change',
                items: [item],
                paidNote,
                target,
                q: `Harga ${item.icon} ${item.name} ialah RM${item.price}. Bayar guna RM${paidNote}. Berapa baki wang?`
            };
            document.getElementById('shop-mode-tag').textContent = '🪙 MOD KIRA BAKI: PULANGKAN BAKI BETUL';
        }

        document.getElementById('shop-q-text').textContent = this.currentTask.q;
        document.getElementById('shop-round').textContent = this.round;
    }

    submitPayment() {
        if (!this.isRunning || !this.currentTask) return;

        if (this.trayAmount === this.currentTask.target) {
            sounds.playCorrect();
            this.score += 100;
            this.coins += 10;
            document.getElementById('shop-coins').textContent = this.coins;
            this.popTexts.push({ x: 230, y: 180, text: `TEPAT! RM${this.trayAmount} 🎉`, color: '#2ed573', life: 1 });

            for (let i = 0; i < 24; i++) {
                const a = Math.random() * Math.PI * 2;
                const s = 2 + Math.random() * 5;
                this.particles.push({
                    x: 230, y: 260,
                    vx: Math.cos(a) * s, vy: Math.sin(a) * s,
                    size: 5, color: i % 2 === 0 ? '#2ed573' : '#f1c40f', life: 1
                });
            }

            if (this.round >= this.totalRounds) {
                setTimeout(() => this.onVictory(), 700);
            } else {
                this.round++;
                setTimeout(() => { if (this.isRunning) this.nextCustomer(); }, 750);
            }
        } else {
            sounds.playWrong();
            this.lives--;
            this.shakeTimer = 14;
            const hEl = document.getElementById('shop-hearts');
            if (hEl) hEl.textContent = '❤️'.repeat(Math.max(0, this.lives)) + '🖤'.repeat(Math.max(0, 7 - this.lives));

            const hint = this.trayAmount < this.currentTask.target ? 'KURANG LAGI!' : 'TERLEBIH DUIT!';
            this.popTexts.push({ x: 230, y: 180, text: `${hint} ❌`, color: '#ff4757', life: 1 });

            if (this.lives <= 0) {
                setTimeout(() => this.onGameOver(), 500);
            }
        }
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
        this.customerBounce = Math.max(0, this.customerBounce - 0.04 * dt);

        this.trayNotes.forEach(n => {
            n.pop = Math.min(1, n.pop + 0.12 * dt);
        });

        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.life -= 0.03 * dt;
            if (p.life <= 0) this.particles.splice(i, 1);
        }

        for (let i = this.popTexts.length - 1; i >= 0; i--) {
            const pt = this.popTexts[i];
            pt.y -= 1.0 * dt;
            pt.life -= 0.02 * dt;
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
            ctx.translate((Math.random() - 0.5) * 6, (Math.random() - 0.5) * 6);
        }

        // Latar Dinding Kedai Ceria
        const bg = ctx.createLinearGradient(0, 0, 0, ch);
        bg.addColorStop(0, '#fff3cd');
        bg.addColorStop(1, '#ffeaa7');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, cw, ch);

        // Bumbung Awning Kedai Belang Merah Putih
        const stripeW = cw / 8;
        for (let i = 0; i < 8; i++) {
            ctx.fillStyle = i % 2 === 0 ? '#ff4757' : '#ffffff';
            ctx.fillRect(i * stripeW, 0, stripeW, 38);
            ctx.beginPath();
            ctx.arc(i * stripeW + stripeW / 2, 38, stripeW / 2, 0, Math.PI);
            ctx.fill();
        }

        // Pelanggan di belakang kaunter
        if (this.currentCustomer) {
            const bounceY = Math.sin(this.customerBounce * Math.PI) * 18;
            ctx.font = '84px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(this.currentCustomer.avatar, cw / 2, 145 - bounceY);

            if (typeof GFX !== 'undefined') {
                GFX.drawGlossyBox(ctx, cw / 2 - 65, 155, 130, 28, 12, '#0984e3', '#ffffff', 2);
            }
            ctx.fillStyle = '#ffffff';
            ctx.font = '800 14px "Fredoka", sans-serif';
            ctx.fillText(this.currentCustomer.name, cw / 2, 174);
        }

        // Meja Kaunter Kayu
        if (typeof GFX !== 'undefined') {
            GFX.drawGlossyBox(ctx, 16, 195, cw - 32, 230, 18, '#e67e22', '#d35400', 4);
            GFX.drawGlossyBox(ctx, 26, 205, cw - 52, 105, 14, '#fffdf7', '#f39c12', 2.5);
        }

        // Barang yang dibeli di atas kaunter
        if (this.currentTask) {
            const items = this.currentTask.items;
            items.forEach((it, idx) => {
                const ix = items.length === 1 ? 130 : (130 + idx * 200);
                ctx.font = '44px sans-serif';
                ctx.textAlign = 'center';
                ctx.fillText(it.icon, ix, 255);

                ctx.fillStyle = '#2d3436';
                ctx.font = '800 14px "Fredoka", sans-serif';
                ctx.fillText(`${it.name} (RM${it.price})`, ix, 286);
            });

            if (this.currentTask.type === 'change') {
                if (typeof GFX !== 'undefined') {
                    GFX.drawGlossyBox(ctx, 270, 222, 135, 68, 12, '#2ecc71', '#ffffff', 2.5);
                }
                ctx.fillStyle = '#ffffff';
                ctx.font = '800 13px "Fredoka", sans-serif';
                ctx.fillText('BAYAR GUNA:', 337, 245);
                ctx.font = '900 22px "Fredoka", sans-serif';
                ctx.fillText(`RM${this.currentTask.paidNote}`, 337, 273);
            }
        }

        // Dulang Wang Anda di bahagian bawah kaunter
        if (typeof GFX !== 'undefined') {
            GFX.drawGlossyBox(ctx, 32, 322, cw - 64, 90, 14, '#2d3436', '#ffeaa7', 3);
        }
        ctx.fillStyle = '#ffeaa7';
        ctx.font = '800 13px "Fredoka", sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(`DULANG WANG ANDA: RM${this.trayAmount}`, 46, 344);

        // Lukis kepingan duit dalam dulang
        this.trayNotes.slice(-6).forEach((n, idx) => {
            const nx = 48 + idx * 60;
            const ny = 356;
            const sc = typeof GFX !== 'undefined' ? GFX.easeOutBack(n.pop) : 1;
            ctx.save();
            ctx.translate(nx + 26, ny + 20);
            ctx.scale(sc, sc);
            if (typeof GFX !== 'undefined') {
                GFX.drawGlossyBox(ctx, -26, -20, 52, 40, 8, n.color, '#ffffff', 2);
            }
            ctx.fillStyle = '#ffffff';
            ctx.font = '900 14px "Fredoka", sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(`RM${n.val}`, 0, 1);
            ctx.restore();
        });

        // Particles & Pop Texts
        this.particles.forEach(p => {
            ctx.save();
            ctx.globalAlpha = Math.max(0, p.life);
            if (typeof GFX !== 'undefined') GFX.drawStar(ctx, p.x, p.y, 5, p.size, p.size * 0.45, p.color);
            ctx.restore();
        });
        this.popTexts.forEach(pt => {
            if (typeof GFX !== 'undefined') GFX.drawPopText(ctx, pt.text, pt.x, pt.y, pt.color, pt.life, 24);
        });

        ctx.restore();
    }

    onVictory() {
        this.isRunning = false;
        if (this.animId) cancelAnimationFrame(this.animId);
        sounds.playWin();
        if (window.triggerConfetti) window.triggerConfetti();

        storage.addRewards(this.coins + 60, 5);
        storage.saveScore('shopcashier', this.score);
        storage.addTrophy('Usahawan Kedai Cilik');

        const area = document.getElementById('game-play-area');
        if (!area) return;
        area.innerHTML = `
            <div class="result-modal">
                <div class="result-card">
                    <div class="result-trophy">🏪🏆</div>
                    <h2 class="result-title">USAHAWAN KEDAI CILIK!</h2>
                    <p class="result-subtitle">Hebat! Anda pandai mengira harga barang dan baki wang di kedai!</p>
                    <div class="stats-grid">
                        <div class="stat-box"><span class="stat-num">${this.score}</span><span class="stat-lbl">Skor</span></div>
                        <div class="stat-box"><span class="stat-num">+${this.coins + 60} 🪙</span><span class="stat-lbl">Syiling</span></div>
                        <div class="stat-box"><span class="stat-num">+5 ⭐</span><span class="stat-lbl">Bintang</span></div>
                    </div>
                    <div class="result-actions">
                        <button class="btn-primary" id="btn-shop-retry">Main Lagi 🏪</button>
                        <button class="btn-secondary" id="btn-shop-menu">Menu Utama 🏠</button>
                    </div>
                </div>
            </div>
        `;
        document.getElementById('btn-shop-retry').onclick = () => { sounds.playClick(); this.start(); };
        document.getElementById('btn-shop-menu').onclick = () => { sounds.playClick(); if (window.app) window.app.showScreen('menu'); };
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
                    <div class="result-trophy">🏪💸</div>
                    <h2 class="result-title">CUBA LAGI!</h2>
                    <p class="result-subtitle">Kira harga atau baki dengan teliti menggunakan wang kertas RM1, RM5 dan RM10.</p>
                    <div class="stats-grid">
                        <div class="stat-box"><span class="stat-num">${this.score}</span><span class="stat-lbl">Skor</span></div>
                        <div class="stat-box"><span class="stat-num">+${this.coins} 🪙</span><span class="stat-lbl">Syiling</span></div>
                    </div>
                    <div class="result-actions">
                        <button class="btn-primary" id="btn-shop-retry2">Cuba Lagi 🔄</button>
                        <button class="btn-secondary" id="btn-shop-menu2">Menu Utama 🏠</button>
                    </div>
                </div>
            </div>
        `;
        document.getElementById('btn-shop-retry2').onclick = () => { sounds.playClick(); this.start(); };
        document.getElementById('btn-shop-menu2').onclick = () => { sounds.playClick(); if (window.app) window.app.showScreen('menu'); };
    }
}

const shopCashierGame = new ShopCashierGame();
