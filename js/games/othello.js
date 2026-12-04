// ============================================================================
// Othello Pintar (Gaya Moden Biru & Putih ala Tablet/iPad + 2D HD)
// Lengkap dengan Timer Masa, Kiraan Langkah, Buat Asal (Undo) & Petunjuk!
// ============================================================================

class OthelloGame {
    constructor() {
        this.canvas = null;
        this.ctx = null;
        this.isRunning = false;
        this.logicalSize = 440;
        this.cellSize = 55;

        this.board = []; // 8x8: 0 empty, 1 Black (Anda), 2 White (Robot/P2)
        this.turn = 1;
        this.vsAI = true;
        this.aiTimeout = null;
        this.hintCell = null;
        this.lastMove = null;

        this.movesCount = 0;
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
        this.board = Array.from({ length: 8 }, () => Array(8).fill(0));
        this.board[3][3] = 2;
        this.board[3][4] = 1;
        this.board[4][3] = 1;
        this.board[4][4] = 2;
        this.turn = 1;
        this.hintCell = null;
        this.lastMove = null;
        this.movesCount = 0;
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
            const tEl = document.getElementById('oth-time');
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
                <div class="board-turn-bar" id="oth-turn-banner">Giliran: Hitam (Anda) ⚫</div>

                <div class="board-game-layout">
                    <!-- PAPAN OTHELLO KIRI -->
                    <div class="board-card canvas-viewport">
                        <canvas id="othelloCanvas" width="440" height="440" style="width:100%;max-width:440px;height:auto;touch-action:manipulation;cursor:pointer;"></canvas>
                    </div>

                    <!-- PANEL INFO KANAN -->
                    <div class="board-side-panel">
                        <div class="player-stat-box active" id="oth-card-p1">
                            <div class="p-title">⚫ Hitam (Anda)</div>
                            <div class="p-sub" id="oth-p1-sub">2 buah</div>
                        </div>

                        <div class="player-stat-box" id="oth-card-p2">
                            <div class="p-title" id="oth-p2-label">⚪ Robot Putih</div>
                            <div class="p-sub" id="oth-p2-sub">2 buah</div>
                        </div>

                        <div class="mini-stats-grid">
                            <div class="mini-stat">
                                <div class="ms-val" id="oth-time">00:00</div>
                                <div class="ms-lbl">MASA</div>
                            </div>
                            <div class="mini-stat">
                                <div class="ms-val" id="oth-moves">0</div>
                                <div class="ms-lbl">LANGKAH</div>
                            </div>
                            <div class="mini-stat">
                                <div class="ms-val" id="oth-valid-cnt">4</div>
                                <div class="ms-lbl">PILIHAN</div>
                            </div>
                            <div class="mini-stat">
                                <div class="ms-val" id="oth-mode-short">🤖 AI</div>
                                <div class="ms-lbl">MOD</div>
                            </div>
                        </div>

                        <div class="board-btn-grid">
                            <button id="oth-mode-btn" class="board-btn">🤖 Lawan Robot</button>
                            <button id="oth-reset-btn" class="board-btn">🔄 Mula Semula</button>
                            <button id="oth-undo-btn" class="board-btn">↩️ Buat Asal</button>
                            <button id="oth-hint-btn" class="board-btn">💡 Petunjuk</button>
                        </div>

                        <p class="board-tip">Cincin emas menandakan petak yang sah. Kepung buah lawan untuk menukar warnanya!</p>
                    </div>
                </div>
            </div>
        `;
    }

    initCanvas() {
        this.canvas = document.getElementById('othelloCanvas');
        if (!this.canvas) return;
        this.ctx = typeof GFX !== 'undefined'
            ? GFX.setupHiDPI(this.canvas, this.logicalSize, this.logicalSize)
            : this.canvas.getContext('2d');
    }

    bindEvents() {
        document.getElementById('oth-mode-btn').onclick = () => {
            sounds.playClick();
            this.vsAI = !this.vsAI;
            document.getElementById('oth-mode-btn').textContent = this.vsAI ? '🤖 Lawan Robot' : '👥 2 Pemain';
            document.getElementById('oth-p2-label').textContent = this.vsAI ? '⚪ Robot Putih' : '⚪ Pemain Putih';
            document.getElementById('oth-mode-short').textContent = this.vsAI ? '🤖 AI' : '👥 2P';
            this.resetGame();
            this.updateUI();
            this.draw();
        };

        document.getElementById('oth-reset-btn').onclick = () => {
            sounds.playClick();
            this.resetGame();
            this.updateUI();
            this.draw();
        };

        document.getElementById('oth-undo-btn').onclick = () => this.undoMove();
        document.getElementById('oth-hint-btn').onclick = () => this.showHint();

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
                    this.tryMove(r, c);
                }
            };
        }
    }

    saveSnapshot() {
        this.history.push({
            board: this.board.map(row => [...row]),
            turn: this.turn,
            movesCount: this.movesCount
        });
        if (this.history.length > 20) this.history.shift();
    }

    undoMove() {
        if (!this.isRunning || this.history.length === 0) return;
        if (this.aiTimeout) clearTimeout(this.aiTimeout);
        sounds.playClick();

        let snap = this.history.pop();
        if (this.vsAI && snap.turn === 2 && this.history.length > 0) {
            snap = this.history.pop();
        }
        this.board = snap.board;
        this.turn = snap.turn;
        this.movesCount = snap.movesCount;
        this.hintCell = null;
        this.updateUI();
        this.draw();
    }

    showHint() {
        if (!this.isRunning || (this.vsAI && this.turn === 2)) return;
        const moves = this.getValidMoves(this.turn);
        if (moves.length === 0) return;
        sounds.playClick();
        moves.sort((a, b) => b.flips.length - a.flips.length);
        this.hintCell = { r: moves[0].r, c: moves[0].c };
        this.draw();
    }

    getFlips(r, c, player) {
        if (this.board[r][c] !== 0) return [];
        const opp = player === 1 ? 2 : 1;
        const dirs = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];
        const allFlips = [];

        dirs.forEach(([dr, dc]) => {
            const line = [];
            let nr = r + dr;
            let nc = c + dc;
            while (nr >= 0 && nr < 8 && nc >= 0 && nc < 8 && this.board[nr][nc] === opp) {
                line.push({ r: nr, c: nc });
                nr += dr;
                nc += dc;
            }
            if (line.length > 0 && nr >= 0 && nr < 8 && nc >= 0 && nc < 8 && this.board[nr][nc] === player) {
                allFlips.push(...line);
            }
        });
        return allFlips;
    }

    getValidMoves(player) {
        const moves = [];
        for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 8; c++) {
                const flips = this.getFlips(r, c, player);
                if (flips.length > 0) moves.push({ r, c, flips });
            }
        }
        return moves;
    }

    tryMove(r, c) {
        const flips = this.getFlips(r, c, this.turn);
        if (flips.length === 0) return;

        this.saveSnapshot();
        this.hintCell = null;
        this.lastMove = { r, c };
        this.board[r][c] = this.turn;
        flips.forEach(f => { this.board[f.r][f.c] = this.turn; });
        this.movesCount++;
        sounds.playPop();

        this.advanceTurn();
    }

    advanceTurn() {
        const nextPlayer = this.turn === 1 ? 2 : 1;
        const nextMoves = this.getValidMoves(nextPlayer);

        if (nextMoves.length > 0) {
            this.turn = nextPlayer;
        } else {
            const currMoves = this.getValidMoves(this.turn);
            if (currMoves.length === 0) {
                this.updateUI();
                this.draw();
                setTimeout(() => this.onEnd(), 450);
                return;
            }
        }

        this.updateUI();
        this.draw();

        if (this.vsAI && this.turn === 2) {
            this.aiTimeout = setTimeout(() => this.runAITurn(), 850);
        }
    }

    runAITurn() {
        if (!this.isRunning || this.turn !== 2) return;
        const moves = this.getValidMoves(2);
        if (moves.length === 0) {
            this.advanceTurn();
            return;
        }

        const corners = moves.filter(m => (m.r === 0 || m.r === 7) && (m.c === 0 || m.c === 7));
        const pick = corners.length > 0 && Math.random() > 0.3
            ? corners[0]
            : moves[Math.floor(Math.random() * moves.length)];

        this.tryMove(pick.r, pick.c);
    }

    countDiscs() {
        let p1 = 0, p2 = 0;
        for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 8; c++) {
                if (this.board[r][c] === 1) p1++;
                else if (this.board[r][c] === 2) p2++;
            }
        }
        return { p1, p2 };
    }

    updateUI() {
        const counts = this.countDiscs();
        const validCnt = this.getValidMoves(this.turn).length;
        const p1Sub = document.getElementById('oth-p1-sub');
        const p2Sub = document.getElementById('oth-p2-sub');
        const movesEl = document.getElementById('oth-moves');
        const validEl = document.getElementById('oth-valid-cnt');
        const banner = document.getElementById('oth-turn-banner');
        const card1 = document.getElementById('oth-card-p1');
        const card2 = document.getElementById('oth-card-p2');

        if (p1Sub) p1Sub.textContent = `${counts.p1} buah`;
        if (p2Sub) p2Sub.textContent = `${counts.p2} buah`;
        if (movesEl) movesEl.textContent = this.movesCount;
        if (validEl) validEl.textContent = validCnt;

        if (banner) {
            banner.textContent = this.turn === 1
                ? 'Giliran Hitam (Anda) ⚫'
                : (this.vsAI ? 'Giliran Robot Putih 🤖' : 'Giliran Putih ⚪');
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

        // Crisp Blue-Green / Emerald Othello Board with White Border Feel
        ctx.fillStyle = '#059669';
        ctx.fillRect(0, 0, this.logicalSize, this.logicalSize);

        ctx.strokeStyle = '#065f46';
        ctx.lineWidth = 2;
        for (let i = 0; i <= 8; i++) {
            ctx.beginPath();
            ctx.moveTo(i * s, 0);
            ctx.lineTo(i * s, this.logicalSize);
            ctx.stroke();

            ctx.beginPath();
            ctx.moveTo(0, i * s);
            ctx.lineTo(this.logicalSize, i * s);
            ctx.stroke();
        }

        // Golden Rings for valid placements
        if (!(this.vsAI && this.turn === 2)) {
            const valid = this.getValidMoves(this.turn);
            valid.forEach(m => {
                const cx = m.c * s + s / 2;
                const cy = m.r * s + s / 2;
                const isHint = this.hintCell && this.hintCell.r === m.r && this.hintCell.c === m.c;
                ctx.save();
                ctx.strokeStyle = isHint ? '#38bdf8' : '#facc15';
                ctx.lineWidth = isHint ? 4.5 : 3;
                ctx.beginPath();
                ctx.arc(cx, cy, s * 0.28, 0, Math.PI * 2);
                ctx.stroke();
                ctx.restore();
            });
        }

        // Discs
        for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 8; c++) {
                const val = this.board[r][c];
                if (val === 0) continue;
                const cx = c * s + s / 2;
                const cy = r * s + s / 2;
                const rad = s * 0.38;

                ctx.fillStyle = 'rgba(0,0,0,0.28)';
                ctx.beginPath();
                ctx.arc(cx, cy + 3, rad, 0, Math.PI * 2);
                ctx.fill();

                ctx.fillStyle = val === 1 ? '#1e293b' : '#ffffff';
                ctx.beginPath();
                ctx.arc(cx, cy, rad, 0, Math.PI * 2);
                ctx.fill();

                ctx.strokeStyle = val === 1 ? '#475569' : '#cbd5e1';
                ctx.lineWidth = 2.5;
                ctx.stroke();

                ctx.fillStyle = val === 1 ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.9)';
                ctx.beginPath();
                ctx.ellipse(cx - 5, cy - 7, rad * 0.45, rad * 0.24, -0.4, 0, Math.PI * 2);
                ctx.fill();

                // Highlight last played disc so player sees opponent's move clearly
                if (this.lastMove && this.lastMove.r === r && this.lastMove.c === c) {
                    ctx.strokeStyle = '#38bdf8';
                    ctx.lineWidth = 3;
                    ctx.beginPath();
                    ctx.arc(cx, cy, rad + 3, 0, Math.PI * 2);
                    ctx.stroke();
                }
            }
        }
    }

    onEnd() {
        this.isRunning = false;
        if (this.timerInterval) clearInterval(this.timerInterval);
        const { p1, p2 } = this.countDiscs();
        const playerWon = p1 > p2;

        if (playerWon) {
            sounds.playWin();
            if (window.triggerConfetti) window.triggerConfetti();
            storage.addRewards(60, 4);
            storage.saveScore('othello', p1 * 10);
            storage.addTrophy('Master Othello Cilik');
        } else {
            sounds.playClick();
        }

        const msg = p1 === p2
            ? 'SERI! SAMA KUAT!'
            : (playerWon ? 'TAHNIAH! ANDA MENANG OTHELLO!' : (this.vsAI ? 'ROBOT MENANG! CUBA LAGI!' : 'PEMAIN PUTIH MENANG!'));

        const area = document.getElementById('game-play-area');
        if (!area) return;
        area.innerHTML = `
            <div class="result-modal">
                <div class="result-card">
                    <div class="result-trophy">${playerWon ? '⚫🏆' : '⚪'}</div>
                    <h2 class="result-title">${msg}</h2>
                    <div class="stats-grid">
                        <div class="stat-box"><span class="stat-num">${p1}</span><span class="stat-lbl">⚫ Hitam</span></div>
                        <div class="stat-box"><span class="stat-num">${p2}</span><span class="stat-lbl">⚪ Putih</span></div>
                    </div>
                    <div class="result-actions">
                        <button class="btn-primary" id="btn-oth-retry">Main Lagi 🔄</button>
                        <button class="btn-secondary" id="btn-oth-menu">Menu Utama 🏠</button>
                    </div>
                </div>
            </div>
        `;
        document.getElementById('btn-oth-retry').onclick = () => { sounds.playClick(); this.start(); };
        document.getElementById('btn-oth-menu').onclick = () => { sounds.playClick(); if (window.app) window.app.showScreen('menu'); };
    }
}

const othelloGame = new OthelloGame();
