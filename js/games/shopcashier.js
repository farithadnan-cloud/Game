// ============================================================================
// Kedai Runcit Pintar (Pelajar Membeli Barang Menggunakan Duit Dompet - 2D HD)
// Khas untuk Darjah 3: Pelajar ada duit, pekedai beri barang rawak, bayar
// jumlah yang betul menggunakan duit yang ada untuk mendapatkan markah!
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

        // Dompet Pelajar (Duit yang ada pada pelajar)
        this.wallet = 50;
        this.trayAmount = 0;
        this.trayNotes = [];
        this.shopBounce = 0;
        this.particles = [];
        this.popTexts = [];
        this.shakeTimer = 0;

        // Senarai Barang Kedai
        this.itemsCatalog = [
            { name: 'Pensel', icon: '✏️', price: 1 },
            { name: 'Pemadam', icon: '🧽', price: 1 },
            { name: 'Gula-gula', icon: '🍬', price: 1 },
            { name: 'Jus Oren', icon: '🧃', price: 2 },
            { name: 'Roti', icon: '🥐', price: 2 },
            { name: 'Susu Kotak', icon: '🥛', price: 2 },
            { name: 'Buku Tulis', icon: '📒', price: 3 },
            { name: 'Epal Merah', icon: '🍎', price: 3 },
            { name: 'Kek Coklat', icon: '🍰', price: 4 },
            { name: 'Bola', icon: '⚽', price: 5 },
            { name: 'Teddy Bear', icon: '🧸', price: 6 },
            { name: 'Beg Sekolah', icon: '🎒', price: 10 }
        ];

        this.currentItems = [];
        this.targetPrice = 0;
    }

    start() {
        this.isRunning = true;
        this.score = 0;
        this.coins = 0;
        this.lives = 7;
        this.round = 1;
        this.wallet = 50; // Pelajar mula dengan RM50 dalam dompet
        this.trayAmount = 0;
        this.trayNotes = [];
        this.particles = [];
        this.popTexts = [];
        this.shakeTimer = 0;

        this.renderShell();
        this.initCanvas();
        this.bindEvents();
        this.nextShoppingRound();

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
                    <div class="hud-item score-box">🏆 Skor: <span id="shop-score">0</span></div>
                    <div class="hud-item coins-box">🏪 <span id="shop-round">1</span>/5</div>
                </div>

                <!-- DOMPET PELAJAR & ARAHAN -->
                <div class="fps-question-banner" id="shop-q-banner" style="background: linear-gradient(135deg, #00b894, #00cec9); border-color: #ffeaa7; flex-direction: column; gap: 4px;">
                    <div style="display: flex; justify-content: space-between; width: 100%; align-items: center; font-size: 0.9rem; color: #ffeaa7; font-weight: 900;">
                        <span>🛒 KIRA & BAYAR BARANG INI</span>
                        <span id="shop-wallet-badge" style="background: #2d3436; color: #ffeaa7; padding: 3px 10px; border-radius: 14px;">👛 Dompet Anda: RM50</span>
                    </div>
                    <div id="shop-q-text" style="font-size: 1.05rem; font-weight: 800; color: #ffffff;">Mengambil barang rawak...</div>
                </div>

                <!-- CANVAS KEDAI 2D HD -->
                <div class="canvas-viewport">
                    <canvas id="shopCanvas" width="460" height="440" style="width:100%;max-width:460px;height:auto;"></canvas>
                </div>

                <!-- DOMPET DUIT PELAJAR -->
                <div style="background: #ffffff; border-radius: 18px; padding: 12px; margin-top: 10px; box-shadow: 0 6px 18px rgba(0,0,0,0.08); border: 2px solid #dfe6e9;">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
                        <span style="font-weight: 800; color: #2d3436; font-size: 0.95rem;">👛 Duit Dalam Dompet Anda:</span>
                        <span id="shop-tray-badge" style="background: #ffeaa7; color: #b7791f; padding: 4px 12px; border-radius: 20px; font-weight: 900; font-size: 1rem;">Bayaran: RM0</span>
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
                            🔄 Pulang ke Dompet
                        </button>
                        <button class="btn-play-mode" id="btn-shop-pay" style="flex: 1.6; background: linear-gradient(135deg, #f39c12, #e67e22); color: white; border: none; border-radius: 12px; padding: 12px; font-size: 1.1rem; font-weight: 900; cursor: pointer;">
                            ✅ BAYAR SEKARANG!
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
        document.getElementById('btn-rm-1').onclick = () => this.useWalletNote(1, '#3498db');
        document.getElementById('btn-rm-5').onclick = () => this.useWalletNote(5, '#2ecc71');
        document.getElementById('btn-rm-10').onclick = () => this.useWalletNote(10, '#e74c3c');
        document.getElementById('btn-shop-clear').onclick = () => this.returnTrayToWallet();
        document.getElementById('btn-shop-pay').onclick = () => this.submitPayment();
    }

    useWalletNote(val, color) {
        if (!this.isRunning) return;
        if (this.wallet < val) {
            sounds.playWrong();
            this.popTexts.push({ x: 230, y: 200, text: 'DUIT DOMPET TAK CUKUP!', color: '#ff4757', life: 1 });
            return;
        }
        sounds.playCoin();
        this.wallet -= val;
        this.trayAmount += val;
        this.trayNotes.push({ val, color, pop: 0 });
        this.updateMoneyUI();
    }

    returnTrayToWallet() {
        sounds.playClick();
        this.wallet += this.trayAmount;
        this.trayAmount = 0;
        this.trayNotes = [];
        this.updateMoneyUI();
    }

    updateMoneyUI() {
        const trayEl = document.getElementById('shop-tray-badge');
        const walletEl = document.getElementById('shop-wallet-badge');
        if (trayEl) trayEl.textContent = `Bayaran: RM${this.trayAmount}`;
        if (walletEl) walletEl.textContent = `👛 Dompet Anda: RM${this.wallet}`;
    }

    nextShoppingRound() {
        this.trayAmount = 0;
        this.trayNotes = [];
        this.shopBounce = 1;

        // Pastikan dompet sentiasa cukup untuk membeli barang
        if (this.wallet < 12) {
            this.wallet += 20;
        }
        this.updateMoneyUI();

        // Pilih 2 atau 3 barang secara rawak yang jumlahnya <= duit dompet pelajar
        const count = this.round >= 3 ? 3 : 2;
        const pool = this.itemsCatalog.filter(it => it.price <= 6);
        let picked = [];
        let total = 0;

        for (let attempt = 0; attempt < 15; attempt++) {
            const shuffled = [...pool].sort(() => Math.random() - 0.5);
            const candidate = shuffled.slice(0, count);
            const sum = candidate.reduce((acc, it) => acc + it.price, 0);
            if (sum <= this.wallet) {
                picked = candidate;
                total = sum;
                break;
            }
        }

        if (picked.length === 0) {
            picked = [this.itemsCatalog[0], this.itemsCatalog[3]];
            total = 3;
        }

        this.currentItems = picked;
        this.targetPrice = total;

        const desc = picked.map(it => `${it.icon} ${it.name} (RM${it.price})`).join(' + ');
        document.getElementById('shop-q-text').textContent = `Barang dibeli: ${desc}. Sila bayar jumlah yang tepat!`;
        document.getElementById('shop-round').textContent = this.round;
    }

    submitPayment() {
        if (!this.isRunning) return;

        if (this.trayAmount === this.targetPrice) {
            sounds.playCorrect();
            this.score += 100;
            this.coins += 10;
            document.getElementById('shop-score').textContent = this.score;
            this.popTexts.push({ x: 230, y: 170, text: `BETUL! +100 MARKAH 🎉`, color: '#2ed573', life: 1 });

            for (let i = 0; i < 24; i++) {
                const a = Math.random() * Math.PI * 2;
                const s = 2 + Math.random() * 5;
                this.particles.push({
                    x: 230, y: 250,
                    vx: Math.cos(a) * s, vy: Math.sin(a) * s,
                    size: 5, color: i % 2 === 0 ? '#2ed573' : '#f1c40f', life: 1
                });
            }

            if (this.round >= this.totalRounds) {
                setTimeout(() => this.onVictory(), 750);
            } else {
                this.round++;
                setTimeout(() => { if (this.isRunning) this.nextShoppingRound(); }, 800);
            }
        } else {
            sounds.playWrong();
            this.lives--;
            this.shakeTimer = 14;
            const hEl = document.getElementById('shop-hearts');
            if (hEl) hEl.textContent = '❤️'.repeat(Math.max(0, this.lives)) + '🖤'.repeat(Math.max(0, 7 - this.lives));

            const hint = this.trayAmount < this.targetPrice ? 'KURANG DUIT!' : 'TERLEBIH DUIT!';
            this.popTexts.push({ x: 230, y: 170, text: `${hint} Cuba kira semula ❌`, color: '#ff4757', life: 1 });

            // Pulangkan duit dulang ke dompet supaya pelajar boleh cuba lagi
            this.wallet += this.trayAmount;
            this.trayAmount = 0;
            this.trayNotes = [];
            this.updateMoneyUI();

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
        this.shopBounce = Math.max(0, this.shopBounce - 0.04 * dt);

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

        // Dinding Kedai Ceria
        const bg = ctx.createLinearGradient(0, 0, 0, ch);
        bg.addColorStop(0, '#fff3cd');
        bg.addColorStop(1, '#ffeaa7');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, cw, ch);

        // Awning Kedai Belang Merah Putih
        const stripeW = cw / 8;
        for (let i = 0; i < 8; i++) {
            ctx.fillStyle = i % 2 === 0 ? '#ff4757' : '#ffffff';
            ctx.fillRect(i * stripeW, 0, stripeW, 38);
            ctx.beginPath();
            ctx.arc(i * stripeW + stripeW / 2, 38, stripeW / 2, 0, Math.PI);
            ctx.fill();
        }

        // Pekedai Mesra di Kaunter
        const bounceY = Math.sin(this.shopBounce * Math.PI) * 14;
        ctx.font = '78px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('🧑🏻‍🍳', cw / 2, 138 - bounceY);

        if (typeof GFX !== 'undefined') {
            GFX.drawGlossyBox(ctx, cw / 2 - 90, 148, 180, 28, 12, '#0984e3', '#ffffff', 2);
        }
        ctx.fillStyle = '#ffffff';
        ctx.font = '800 14px "Fredoka", sans-serif';
        ctx.fillText('KEDAI RUNCIT PINTAR', cw / 2, 167);

        // Kaunter Kayu & Dulang Barang Rawak
        if (typeof GFX !== 'undefined') {
            GFX.drawGlossyBox(ctx, 16, 188, cw - 32, 236, 18, '#e67e22', '#d35400', 4);
            GFX.drawGlossyBox(ctx, 26, 198, cw - 52, 112, 14, '#fffdf7', '#f39c12', 2.5);
        }

        // Lukis Barang Rawak + Tag Harga
        const count = this.currentItems.length;
        const slotW = (cw - 64) / Math.max(1, count);
        this.currentItems.forEach((it, idx) => {
            const ix = 32 + slotW * idx + slotW / 2;
            ctx.font = '44px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(it.icon, ix, 248);

            ctx.fillStyle = '#2d3436';
            ctx.font = '800 13px "Fredoka", sans-serif';
            ctx.fillText(it.name, ix, 274);

            if (typeof GFX !== 'undefined') {
                GFX.drawGlossyBox(ctx, ix - 32, 280, 64, 24, 8, '#2ecc71', '#ffffff', 1.5);
            }
            ctx.fillStyle = '#ffffff';
            ctx.font = '900 13px "Fredoka", sans-serif';
            ctx.fillText(`RM${it.price}`, ix, 297);
        });

        // Dulang Bayaran Pelajar
        if (typeof GFX !== 'undefined') {
            GFX.drawGlossyBox(ctx, 32, 322, cw - 64, 90, 14, '#2d3436', '#ffeaa7', 3);
        }
        ctx.fillStyle = '#ffeaa7';
        ctx.font = '800 13px "Fredoka", sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(`DULANG BAYARAN ANDA: RM${this.trayAmount}`, 46, 344);

        // Kepingan Wang dalam Dulang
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
            if (typeof GFX !== 'undefined') GFX.drawPopText(ctx, pt.text, pt.x, pt.y, pt.color, pt.life, 22);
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
                    <h2 class="result-title">PEMBELI PINTAR!</h2>
                    <p class="result-subtitle">Hebat! Semua barang berjaya dibeli dengan jumlah bayaran yang tepat!</p>
                    <div class="stats-grid">
                        <div class="stat-box"><span class="stat-num">${this.score}</span><span class="stat-lbl">Skor</span></div>
                        <div class="stat-box"><span class="stat-num">RM${this.wallet}</span><span class="stat-lbl">Baki Dompet</span></div>
                        <div class="stat-box"><span class="stat-num">+5 ⭐</span><span class="stat-lbl">Bintang</span></div>
                    </div>
                    <div class="result-actions">
                        <button class="btn-primary" id="btn-shop-retry">Beli Lagi 🏪</button>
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
                    <p class="result-subtitle">Kira jumlah harga setiap barang dahulu sebelum menekan butang bayar.</p>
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
