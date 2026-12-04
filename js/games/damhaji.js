// ============================================================================
// Dam Haji Pintar (Gaya Moden Biru & Putih ala Tablet/iPad + 2D HD)
// Lengkap dengan Timer Masa, Kiraan Langkah, Ditangkap, Buat Asal (Undo) & Petunjuk!
// ============================================================================

class DamHajiGame {
    constructor() {
        this.canvas = null;
        this.ctx = null;
        this.isRunning = false;
        this.logicalSize = 440;
        this.cellSize = 55;

        this.board = []; // 8x8: null or { player: 1|2, king: bool }
        this.turn = 1; // 1 = Pemain Biru (bawah), 2 = Pemain Merah/Robot (atas)
        this.vsAI = true;
        this.selected = null;
        this.validMoves = [];
        this.mustContinuePiece = null;
        this.hintMove = null;
        this.aiTimeout = null;

        // Stats & History
        this.movesCount = 0;
        this.capturedByP1 = 0;
        this.capturedByP2 = 0;
        this.secondsElapsed = 0;
        this.timerInterval = null;
        this.history = [];
    }

    start() {
        this.isRunning = true;
        this.vsAI = true;
        this.resetGame();
        this.renderShell();
        this.initCanvas();
        this.bindEvents();
        this.startTimer();
        this.updateUI();
        this.draw();
    }

    resetGame() {
        if (this.aiTimeout) clearTimeout(this.aiTimeout);
        this.board = Array.from({ length: 8 }, () => Array(8).fill(null));
        for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 8; c++) {
                if ((r + c) % 2 === 1) {
                    if (r < 3) this.board[r][c] = { player: 2, king: false };
                    else if (r > 4) this.board[r][c] = { player: 1, king: false };
                }
            }
        }
        this.turn = 1;
        this.selected = null;
        this.validMoves = [];
        this.mustContinuePiece = null;
        this.hintMove = null;
        this.movesCount = 0;
        this.capturedByP1 = 0;
        this.capturedByP2 = 0;
        this.secondsElapsed = 0;
        this.history = [];
    }

    startTimer() {
        if (this.timerInterval) clearInterval(this.timerInterval);
        this.timerInterval = setInterval(() => {
            if (!this.isRunning) {
                clearInterval(this.timerInterval);
                return;
            }
            this.secondsElapsed++;
            const tEl = document.getElementById('dh-time');
            if (tEl) tEl.textContent = this.formatTime(this.secondsElapsed);
        }, 1000);
    }

    formatTime(sec) {
        const m = String(Math.floor(sec / 60)).padStart(2, '0');
        const s = String(sec % 60).padStart(2, '0');
        return `${m}:${s}`;
    }

    renderShell() {
        const area = document.getElementById('game-play-area');
        if (!area) return;

        area.innerHTML = `
            <div class="board-game-shell">
                <div class="board-turn-bar" id="dh-turn-banner">Giliran: Pemain Biru 🔵</div>

                <div class="board-game-layout">
                    <!-- PAPAN DAM KIRI -->
                    <div class="board-card canvas-viewport">
                        <canvas id="damHajiCanvas" width="440" height="440" style="width:100%;max-width:440px;height:auto;touch-action:manipulation;cursor:pointer;"></canvas>
                    </div>

                    <!-- PANEL INFO KANAN -->
                    <div class="board-side-panel">
                        <div class="player-stat-box active" id="dh-card-p1">
                            <div class="p-title">🔵 Pemain Biru (Anda)</div>
                            <div class="p-sub" id="dh-p1-sub">12 buah • 0 haji</div>
                        </div>

                        <div class="player-stat-box" id="dh-card-p2">
                            <div class="p-title" id="dh-p2-label">🔴 Robot Merah</div>
                            <div class="p-sub" id="dh-p2-sub">12 buah • 0 haji</div>
                        </div>

                        <div class="mini-stats-grid">
                            <div class="mini-stat">
                                <div class="ms-val" id="dh-time">00:00</div>
                                <div class="ms-lbl">MASA</div>
                            </div>
                            <div class="mini-stat">
                                <div class="ms-val" id="dh-moves">0</div>
                                <div class="ms-lbl">LANGKAH</div>
                            </div>
                            <div class="mini-stat">
                                <div class="ms-val" id="dh-cap">0</div>
                                <div class="ms-lbl">DITANGKAP</div>
                            </div>
                            <div class="mini-stat">
                                <div class="ms-val" id="dh-mode-short">🤖 AI</div>
                                <div class="ms-lbl">MOD</div>
                            </div>
                        </div>

                        <div class="board-btn-grid">
                            <button id="dh-mode-btn" class="board-btn">🤖 Tukar Mod</button>
                            <button id="dh-reset-btn" class="board-btn">🔄 Mula Semula</button>
                            <button id="dh-undo-btn" class="board-btn">↩️ Buat Asal</button>
                            <button id="dh-hint-btn" class="board-btn">💡 Petunjuk</button>
                        </div>

                        <p class="board-tip">Cincin emas menandakan destinasi langkah yang sah. Sentuh buah untuk memilih.</p>
                    </div>
                </div>
            </div>
        `;
    }

    initCanvas() {
        this.canvas = document.getElementById('damHajiCanvas');
        if (!this.canvas) return;
        this.ctx = typeof GFX !== 'undefined'
            ? GFX.setupHiDPI(this.canvas, this.logicalSize, this.logicalSize)
            : this.canvas.getContext('2d');
    }

    bindEvents() {
        document.getElementById('dh-mode-btn').onclick = () => {
            sounds.playClick();
            this.vsAI = !this.vsAI;
            document.getElementById('dh-p2-label').textContent = this.vsAI ? '🔴 Robot Merah' : '🔴 Pemain Merah';
            document.getElementById('dh-mode-short').textContent = this.vsAI ? '🤖 AI' : '👥 2P';
            this.resetGame();
            this.updateUI();
            this.draw();
        };

        document.getElementById('dh-reset-btn').onclick = () => {
            sounds.playClick();
            this.resetGame();
            this.updateUI();
            this.draw();
        };

        document.getElementById('dh-undo-btn').onclick = () => this.undoMove();
        document.getElementById('dh-hint-btn').onclick = () => this.showHint();

        if (this.canvas) {
            this.canvas.onpointerdown = (e) => {
                e.preventDefault();
                if (!this.isRunning) return;
                if (this.vsAI && this.turn === 2) return;

                const rect = this.canvas.getBoundingClientRect();
                const x = (e.clientX - rect.left) * (this.logicalSize / rect.width);
                const y = (e.clientY - rect.top) * (this.logicalSize / rect.height);
                const c = Math.floor(x / this.cellSize);
                const r = Math.floor(y / this.cellSize);
                if (r >= 0 && r < 8 && c >= 0 && c < 8) {
                    this.handleCellTap(r, c);
                }
            };
        }
    }

    saveSnapshot() {
        this.history.push({
            board: this.board.map(row => row.map(cell => (cell ? { ...cell } : null))),
            turn: this.turn,
            movesCount: this.movesCount,
            capturedByP1: this.capturedByP1,
            capturedByP2: this.capturedByP2
        });
        if (this.history.length > 20) this.history.shift();
    }

    undoMove() {
        if (!this.isRunning || this.history.length === 0) return;
        if (this.aiTimeout) clearTimeout(this.aiTimeout);
        sounds.playClick();

        // In vsAI mode, undo back to player 1's turn if possible
        let snap = this.history.pop();
        if (this.vsAI && snap.turn === 2 && this.history.length > 0) {
            snap = this.history.pop();
        }
        this.board = snap.board;
        this.turn = snap.turn;
        this.movesCount = snap.movesCount;
        this.capturedByP1 = snap.capturedByP1;
        this.capturedByP2 = snap.capturedByP2;
        this.selected = null;
        this.validMoves = [];
        this.mustContinuePiece = null;
        this.hintMove = null;
        this.updateUI();
        this.draw();
    }

    showHint() {
        if (!this.isRunning || (this.vsAI && this.turn === 2)) return;
        sounds.playClick();
        const all = [];
        for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 8; c++) {
                if (this.board[r][c] && this.board[r][c].player === this.turn) {
                    this.getMovesForPiece(r, c).forEach(m => all.push({ fr: r, fc: c, move: m }));
                }
            }
        }
        if (all.length === 0) return;
        const caps = all.filter(x => x.move.capture);
        const pick = caps.length > 0 ? caps[0] : all[Math.floor(Math.random() * all.length)];
        this.selected = { r: pick.fr, c: pick.fc };
        this.validMoves = this.getMovesForPiece(pick.fr, pick.fc);
        this.hintMove = pick.move;
        this.draw();
    }

    handleCellTap(r, c) {
        this.hintMove = null;
        const move = this.validMoves.find(m => m.r === r && m.c === c);
        if (move && this.selected) {
            this.saveSnapshot();
            this.executeMove(this.selected.r, this.selected.c, move);
            return;
        }

        if (this.mustContinuePiece) return;

        const piece = this.board[r][c];
        if (piece && piece.player === this.turn) {
            sounds.playClick();
            this.selected = { r, c };
            this.validMoves = this.getMovesForPiece(r, c);
            this.draw();
        }
    }

    getMovesForPiece(r, c, capturesOnly = false) {
        const piece = this.board[r][c];
        if (!piece) return [];
        const moves = [];
        const dirs = [[-1, -1], [-1, 1], [1, -1], [1, 1]];

        if (!piece.king) {
            const forwardDr = piece.player === 1 ? -1 : 1;
            if (!capturesOnly) {
                [-1, 1].forEach(dc => {
                    const nr = r + forwardDr;
                    const nc = c + dc;
                    if (this.inBounds(nr, nc) && !this.board[nr][nc]) {
                        moves.push({ r: nr, c: nc, capture: null });
                    }
                });
            }
            dirs.forEach(([dr, dc]) => {
                const mr = r + dr;
                const mc = c + dc;
                const lr = r + dr * 2;
                const lc = c + dc * 2;
                if (this.inBounds(lr, lc) && this.board[mr][mc] && this.board[mr][mc].player !== piece.player && !this.board[lr][lc]) {
                    moves.push({ r: lr, c: lc, capture: { r: mr, c: mc } });
                }
            });
        } else {
            dirs.forEach(([dr, dc]) => {
                let nr = r + dr;
                let nc = c + dc;
                let enemyFound = null;

                while (this.inBounds(nr, nc)) {
                    const cell = this.board[nr][nc];
                    if (!cell) {
                        if (!enemyFound && !capturesOnly) {
                            moves.push({ r: nr, c: nc, capture: null });
                        } else if (enemyFound) {
                            moves.push({ r: nr, c: nc, capture: enemyFound });
                        }
                    } else if (cell.player === piece.player) {
                        break;
                    } else {
                        if (enemyFound) break;
                        enemyFound = { r: nr, c: nc };
                    }
                    nr += dr;
                    nc += dc;
                }
            });
        }
        return moves;
    }

    inBounds(r, c) {
        return r >= 0 && r < 8 && c >= 0 && c < 8;
    }

    executeMove(fr, fc, move) {
        const piece = this.board[fr][fc];
        this.board[fr][fc] = null;
        this.board[move.r][move.c] = piece;
        this.movesCount++;

        let captured = false;
        if (move.capture) {
            this.board[move.capture.r][move.capture.c] = null;
            captured = true;
            if (piece.player === 1) this.capturedByP1++;
            else this.capturedByP2++;
            sounds.playPop();
        } else {
            sounds.playClick();
        }

        let justPromoted = false;
        if (!piece.king && ((piece.player === 1 && move.r === 0) || (piece.player === 2 && move.r === 7))) {
            piece.king = true;
            justPromoted = true;
            sounds.playCoin();
        }

        if (captured && !justPromoted) {
            const moreCaps = this.getMovesForPiece(move.r, move.c, true);
            if (moreCaps.length > 0) {
                this.selected = { r: move.r, c: move.c };
                this.validMoves = moreCaps;
                this.mustContinuePiece = { r: move.r, c: move.c };
                this.updateUI();
                this.draw();
                if (this.vsAI && this.turn === 2) {
                    this.aiTimeout = setTimeout(() => {
                        this.executeMove(move.r, move.c, moreCaps[0]);
                    }, 420);
                }
                return;
            }
        }

        this.mustContinuePiece = null;
        this.selected = null;
        this.validMoves = [];

        const stats = this.countStats();
        this.updateUI();
        this.draw();

        if (stats.p2 === 0 || !this.hasAnyMove(2)) {
            this.onEnd(1);
            return;
        }
        if (stats.p1 === 0 || !this.hasAnyMove(1)) {
            this.onEnd(2);
            return;
        }

        this.turn = this.turn === 1 ? 2 : 1;
        this.updateUI();
        this.draw();

        if (this.vsAI && this.turn === 2) {
            this.aiTimeout = setTimeout(() => this.runAITurn(), 450);
        }
    }

    hasAnyMove(player) {
        for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 8; c++) {
                if (this.board[r][c] && this.board[r][c].player === player) {
                    if (this.getMovesForPiece(r, c).length > 0) return true;
                }
            }
        }
        return false;
    }

    runAITurn() {
        if (!this.isRunning || this.turn !== 2) return;
        const allMoves = [];
        for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 8; c++) {
                if (this.board[r][c] && this.board[r][c].player === 2) {
                    this.getMovesForPiece(r, c).forEach(m => allMoves.push({ fr: r, fc: c, move: m }));
                }
            }
        }
        if (allMoves.length === 0) {
            this.onEnd(1);
            return;
        }

        const captures = allMoves.filter(x => x.move.capture);
        const pick = captures.length > 0
            ? captures[Math.floor(Math.random() * captures.length)]
            : allMoves[Math.floor(Math.random() * allMoves.length)];

        this.saveSnapshot();
        this.executeMove(pick.fr, pick.fc, pick.move);
    }

    countStats() {
        let p1 = 0, p1K = 0, p2 = 0, p2K = 0;
        for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 8; c++) {
                const cell = this.board[r][c];
                if (!cell) continue;
                if (cell.player === 1) { p1++; if (cell.king) p1K++; }
                else { p2++; if (cell.king) p2K++; }
            }
        }
        return { p1, p1K, p2, p2K };
    }

    updateUI() {
        const st = this.countStats();
        const p1Sub = document.getElementById('dh-p1-sub');
        const p2Sub = document.getElementById('dh-p2-sub');
        const movesEl = document.getElementById('dh-moves');
        const capEl = document.getElementById('dh-cap');
        const banner = document.getElementById('dh-turn-banner');
        const card1 = document.getElementById('dh-card-p1');
        const card2 = document.getElementById('dh-card-p2');

        if (p1Sub) p1Sub.textContent = `${st.p1} buah • ${st.p1K} haji`;
        if (p2Sub) p2Sub.textContent = `${st.p2} buah • ${st.p2K} haji`;
        if (movesEl) movesEl.textContent = this.movesCount;
        if (capEl) capEl.textContent = this.capturedByP1;

        if (banner) {
            banner.textContent = this.turn === 1
                ? 'Giliran Biru (Anda) 🔵'
                : (this.vsAI ? 'Giliran Robot Merah 🤖' : 'Giliran Merah 🔴');
        }
        if (card1 && card2) {
            card1.classList.toggle('active', this.turn === 1);
            card2.classList.toggle('active', this.turn === 2);
        }
    }

    draw() {
        const ctx = this.ctx;
        if (!ctx) return;
        const s = this.cellSize;

        // Crisp Blue & White Checkered Board (just like tablet example!)
        for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 8; c++) {
                const isDark = (r + c) % 2 === 1;
                ctx.fillStyle = isDark ? '#1565c0' : '#f8fafc';
                ctx.fillRect(c * s, r * s, s, s);

                if (this.selected && this.selected.r === r && this.selected.c === c) {
                    ctx.fillStyle = 'rgba(250, 204, 21, 0.45)';
                    ctx.fillRect(c * s, r * s, s, s);
                }
            }
        }

        // Golden Rings for valid move destinations!
        this.validMoves.forEach(m => {
            const cx = m.c * s + s / 2;
            const cy = m.r * s + s / 2;
            const isHint = this.hintMove && this.hintMove.r === m.r && this.hintMove.c === m.c;
            ctx.save();
            ctx.strokeStyle = isHint ? '#2ecc71' : '#facc15';
            ctx.lineWidth = isHint ? 5 : 4;
            ctx.beginPath();
            ctx.arc(cx, cy, s * 0.34, 0, Math.PI * 2);
            ctx.stroke();

            ctx.fillStyle = m.capture ? 'rgba(239, 68, 68, 0.3)' : 'rgba(250, 204, 21, 0.2)';
            ctx.fill();
            ctx.restore();
        });

        // Glossy Blue (Player 1) & Red (Player 2) Pieces
        for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 8; c++) {
                const p = this.board[r][c];
                if (!p) continue;
                const cx = c * s + s / 2;
                const cy = r * s + s / 2;
                const rad = s * 0.36;

                // Shadow
                ctx.fillStyle = 'rgba(0,0,0,0.28)';
                ctx.beginPath();
                ctx.arc(cx, cy + 3, rad, 0, Math.PI * 2);
                ctx.fill();

                // Glossy Disc
                const grad = ctx.createRadialGradient(cx - 5, cy - 5, 3, cx, cy, rad);
                if (p.player === 1) {
                    grad.addColorStop(0, '#60a5fa');
                    grad.addColorStop(1, '#1d4ed8');
                } else {
                    grad.addColorStop(0, '#fb7185');
                    grad.addColorStop(1, '#dc2626');
                }
                ctx.fillStyle = grad;
                ctx.beginPath();
                ctx.arc(cx, cy, rad, 0, Math.PI * 2);
                ctx.fill();

                ctx.strokeStyle = '#ffffff';
                ctx.lineWidth = 2.5;
                ctx.stroke();

                ctx.strokeStyle = 'rgba(255,255,255,0.45)';
                ctx.lineWidth = 1.5;
                ctx.beginPath();
                ctx.arc(cx, cy, rad * 0.72, 0, Math.PI * 2);
                ctx.stroke();

                if (p.king) {
                    ctx.font = '19px sans-serif';
                    ctx.textAlign = 'center';
                    ctx.textBaseline = 'middle';
                    ctx.fillText('👑', cx, cy + 1);
                }
            }
        }
    }

    onEnd(winner) {
        this.isRunning = false;
        if (this.timerInterval) clearInterval(this.timerInterval);
        if (winner === 1) {
            sounds.playWin();
            if (window.triggerConfetti) window.triggerConfetti();
            storage.addRewards(60, 4);
            storage.saveScore('damhaji', 400);
            storage.addTrophy('Jaguh Dam Haji');
        } else {
            sounds.playCrash();
        }

        const area = document.getElementById('game-play-area');
        if (!area) return;
        const msg = winner === 1 ? 'TAHNIAH! ANDA MENANG DAM HAJI!' : (this.vsAI ? 'ROBOT MERAH MENANG! CUBA LAGI!' : 'PEMAIN MERAH MENANG!');
        area.innerHTML = `
            <div class="result-modal">
                <div class="result-card">
                    <div class="result-trophy">${winner === 1 ? '👑🏆' : '♟️'}</div>
                    <h2 class="result-title">${msg}</h2>
                    <div class="result-actions">
                        <button class="btn-primary" id="btn-dh-retry">Main Lagi 🔄</button>
                        <button class="btn-secondary" id="btn-dh-menu">Menu Utama 🏠</button>
                    </div>
                </div>
            </div>
        `;
        document.getElementById('btn-dh-retry').onclick = () => { sounds.playClick(); this.start(); };
        document.getElementById('btn-dh-menu').onclick = () => { sounds.playClick(); if (window.app) window.app.showScreen('menu'); };
    }
}

const damHajiGame = new DamHajiGame();
