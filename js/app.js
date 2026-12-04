// Master Application Controller for Game Cuti Sekolah Tahap 1
class AppController {
    constructor() {
        this.currentScreen = 'menu';
        this.currentTab = 'modes'; // 'modes' or 'worlds'
        this.init();
    }

    init() {
        this.updateProfileUI();
        this.renderWorlds();
        this.bindEvents();
        this.initConfetti();
    }

    updateProfileUI() {
        const profile = storage.getProfile();
        const avatarEl = document.getElementById('user-avatar-display');
        const nameEl = document.getElementById('user-name-display');
        const yearEl = document.getElementById('user-year-display');
        const coinsEl = document.getElementById('user-coins-display');
        const starsEl = document.getElementById('user-stars-display');

        if (avatarEl) avatarEl.textContent = profile.avatar;
        if (nameEl) nameEl.textContent = profile.name;
        if (yearEl) yearEl.textContent = profile.year;
        if (coinsEl) coinsEl.textContent = profile.coins;
        if (starsEl) starsEl.textContent = profile.stars;
    }

    renderWorlds() {
        const grid = document.getElementById('worlds-grid');
        if (!grid) return;

        grid.innerHTML = WORLDS.map(w => `
            <div class="world-card" data-world="${w.id}" style="border-top: 6px solid ${w.color};">
                <div class="world-icon" style="background: ${w.bg};">${w.icon}</div>
                <div class="world-details">
                    <h3 class="world-title">${w.name}</h3>
                    <p class="world-subtitle">${w.subtitle}</p>
                </div>
                <button class="btn-play-world" data-world="${w.id}">Mula Kuiz 🎯</button>
            </div>
        `).join('');

        grid.querySelectorAll('.btn-play-world').forEach(btn => {
            btn.onclick = (e) => {
                e.stopPropagation();
                sounds.playClick();
                const worldId = btn.dataset.world;
                this.launchQuizWorld(worldId);
            };
        });

        grid.querySelectorAll('.world-card').forEach(card => {
            card.onclick = () => {
                sounds.playClick();
                const worldId = card.dataset.world;
                this.launchQuizWorld(worldId);
            };
        });
    }

    launchQuizWorld(worldId) {
        this.showScreen('game');
        const profile = storage.getProfile();
        quizGame.start(worldId, profile.year);
    }

    launchGameMode(modeKey) {
        sounds.playClick();
        this.showScreen('game');

        switch (modeKey) {
            case 'quiz':
                quizGame.start('semua', storage.getProfile().year);
                break;
            case 'memory':
                memoryGame.start('sifir');
                break;
            case 'wordhunter':
                wordHunterGame.start();
                break;
            case 'fpsshooter':
                fpsLaserGame.start();
                break;
            case 'spacedefender':
                spaceDefenderGame.start();
                break;
            case 'archery':
                archeryArcadeGame.start();
                break;
            case 'brickbreaker':
                brickBreakerGame.start();
                break;
            case 'shopcashier':
                shopCashierGame.start();
                break;
            case 'damhaji':
                damHajiGame.start();
                break;
            case 'othello':
                othelloGame.start();
                break;
            case 'robloxobby':
                robloxObbyGame.start();
                break;
            case 'mathrace':
                mathRaceGame.start();
                break;
            case 'platformer':
                superJumpGame.start();
                break;
            case 'balloonpop':
                balloonPopGame.start();
                break;
            case 'catchdrop':
                basketCatchGame.start();
                break;
            case 'sciencedetective':
                scienceDetectiveGame.start();
                break;
            case 'luckyspin':
                luckySpinGame.start();
                break;
            case 'treasurehunt':
                treasureHuntGame.start();
                break;
            case 'escaperoom':
                escapeRoomGame.start();
                break;
            default:
                quizGame.start();
        }
    }

    showScreen(screenName) {
        this.currentScreen = screenName;
        const menuScreen = document.getElementById('screen-main-menu');
        const gameScreen = document.getElementById('screen-game-play');

        if (screenName === 'menu') {
            document.body.classList.remove('in-game-mode');
            if (document.fullscreenElement && document.exitFullscreen) {
                document.exitFullscreen().catch(() => {});
            }
            if (menuScreen) menuScreen.classList.remove('hidden');
            if (gameScreen) gameScreen.classList.add('hidden');
            this.updateProfileUI();
        } else if (screenName === 'game') {
            document.body.classList.add('in-game-mode');
            if (menuScreen) menuScreen.classList.add('hidden');
            if (gameScreen) gameScreen.classList.remove('hidden');
        }
    }

    bindEvents() {
        // Tab switching
        const tabModesBtn = document.getElementById('tab-modes-btn');
        const tabWorldsBtn = document.getElementById('tab-worlds-btn');
        const sectionModes = document.getElementById('section-game-modes');
        const sectionWorlds = document.getElementById('section-worlds');

        if (tabModesBtn && tabWorldsBtn) {
            tabModesBtn.onclick = () => {
                sounds.playClick();
                tabModesBtn.classList.add('active');
                tabWorldsBtn.classList.remove('active');
                sectionModes.classList.remove('hidden');
                sectionWorlds.classList.add('hidden');
            };

            tabWorldsBtn.onclick = () => {
                sounds.playClick();
                tabWorldsBtn.classList.add('active');
                tabModesBtn.classList.remove('active');
                sectionWorlds.classList.remove('hidden');
                sectionModes.classList.add('hidden');
            };
        }

        // Game mode cards
        document.querySelectorAll('.mode-card').forEach(card => {
            card.onclick = () => {
                const mode = card.dataset.mode;
                this.launchGameMode(mode);
            };
        });

        // Topbar back to menu button
        const backBtn = document.getElementById('btn-back-menu');
        if (backBtn) {
            backBtn.onclick = () => {
                sounds.playClick();
                this.showScreen('menu');
            };
        }

        // Fullscreen toggle button
        const fsBtn = document.getElementById('btn-toggle-fullscreen');
        if (fsBtn) {
            const updateFsLabel = () => {
                const isFs = !!(document.fullscreenElement || document.webkitFullscreenElement);
                fsBtn.textContent = isFs ? '🗗 Keluar Skrin Penuh' : '⛶ Skrin Penuh';
            };

            fsBtn.onclick = () => {
                sounds.playClick();
                const el = document.documentElement;
                if (!document.fullscreenElement && !document.webkitFullscreenElement) {
                    if (el.requestFullscreen) el.requestFullscreen().catch(() => {});
                    else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
                } else {
                    if (document.exitFullscreen) document.exitFullscreen().catch(() => {});
                    else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
                }
            };

            document.addEventListener('fullscreenchange', updateFsLabel);
            document.addEventListener('webkitfullscreenchange', updateFsLabel);
        }

        // Sound Toggle
        const soundBtn = document.getElementById('btn-toggle-sound');
        if (soundBtn) {
            soundBtn.onclick = () => {
                const state = sounds.toggleSound();
                soundBtn.textContent = state ? '🔊 Bunyi: ON' : '🔇 Bunyi: OFF';
                sounds.playClick();
            };
        }

        // Profile Edit Modal
        const editProfileBtn = document.getElementById('btn-edit-profile');
        const profileModal = document.getElementById('profile-modal');
        const saveProfileBtn = document.getElementById('btn-save-profile');
        const closeProfileBtn = document.getElementById('btn-close-profile');

        if (editProfileBtn && profileModal) {
            editProfileBtn.onclick = () => {
                sounds.playClick();
                const p = storage.getProfile();
                document.getElementById('input-player-name').value = p.name;
                document.getElementById('select-player-year').value = p.year;
                profileModal.classList.remove('hidden');
            };

            closeProfileBtn.onclick = () => {
                sounds.playClick();
                profileModal.classList.add('hidden');
            };

            saveProfileBtn.onclick = () => {
                sounds.playClick();
                const newName = document.getElementById('input-player-name').value;
                const newYear = document.getElementById('select-player-year').value;
                const selectedAvatarBtn = document.querySelector('.avatar-choice.selected');
                const newAvatar = selectedAvatarBtn ? selectedAvatarBtn.textContent : storage.getProfile().avatar;

                storage.updateProfile(newName, newYear, newAvatar);
                this.updateProfileUI();
                profileModal.classList.add('hidden');
            };

            // Avatar picker
            document.querySelectorAll('.avatar-choice').forEach(btn => {
                btn.onclick = () => {
                    sounds.playClick();
                    document.querySelectorAll('.avatar-choice').forEach(b => b.classList.remove('selected'));
                    btn.classList.add('selected');
                };
            });
        }

        // Trophies Modal
        const trophyBtn = document.getElementById('btn-view-trophies');
        const trophyModal = document.getElementById('trophy-modal');
        const closeTrophyBtn = document.getElementById('btn-close-trophy');

        if (trophyBtn && trophyModal) {
            trophyBtn.onclick = () => {
                sounds.playClick();
                this.renderTrophies();
                trophyModal.classList.remove('hidden');
            };

            closeTrophyBtn.onclick = () => {
                sounds.playClick();
                trophyModal.classList.add('hidden');
            };
        }

        // Buku Teks Info Modal
        const textbookBtn = document.getElementById('btn-info-buku');
        const textbookModal = document.getElementById('textbook-modal');
        const closeTextbookBtn = document.getElementById('btn-close-textbook');

        if (textbookBtn && textbookModal) {
            textbookBtn.onclick = () => {
                sounds.playClick();
                textbookModal.classList.remove('hidden');
            };

            closeTextbookBtn.onclick = () => {
                sounds.playClick();
                textbookModal.classList.add('hidden');
            };
        }
    }

    renderTrophies() {
        const list = document.getElementById('trophies-list');
        if (!list) return;

        const allPossibleTrophies = [
            { title: 'Juara Roblox Obby', icon: '🟥', desc: 'Melepasi pintu jawapan betul dan menamatkan menara Obby Roblox Noob' },
            { title: 'Penembak Laser Handal', icon: '🎯', desc: 'Membidik dan memusnahkan semua dron sasaran dengan tepat dalam 1st Person Shooter' },
            { title: 'Kapten Angkasa Cilik', icon: '🚀', desc: 'Menembak jatuh semua meteor jawapan dalam Space Defender 1st-Person' },
            { title: 'Pemanah Pintar', icon: '🏹', desc: 'Memanah tepat ke papan sasaran jawapan yang betul' },
            { title: 'Pemecah Bata Pintar', icon: '🧱', desc: 'Melantunkan bola dan memecahkan semua bata jawapan betul' },
            { title: 'Usahawan Kedai Cilik', icon: '🏪', desc: 'Membeli barang dan mengira bayaran serta baki Ringgit Malaysia di kedai' },
            { title: 'Jaguh Dam Haji', icon: '👑', desc: 'Menewaskan lawan dalam permainan papan Dam Haji' },
            { title: 'Master Othello Cilik', icon: '⚫', desc: 'Menguasai papan Othello dengan mengumpul lebih banyak buah' },
            { title: 'Juara Lumba Matematik', icon: '🏎️', desc: 'Menewaskan bot lumba dalam Math Racing' },
            { title: 'Bintang Pelari Cilik', icon: '🦘', desc: 'Berjaya menamatkan larian halangan dan melompat kotak jawapan' },
            { title: 'Raja Pecah Belon', icon: '🎈', desc: 'Mencapai skor tinggi dalam arked pecah belon pintar' },
            { title: 'Pakar Sambut Bintang', icon: '🧺', desc: 'Menyambut semua jawapan jatuh ke dalam bakul dengan tepat' },
            { title: 'Lencana Detektif Sains', icon: '🕵️‍♂️', desc: 'Menyelesaikan semua fail siasatan misteri sains' },
            { title: 'Penjelajah Peta Harta Karun', icon: '💎', desc: 'Membuka semua 5 peti pulau harta karun' },
            { title: 'Pakar Melepaskan Diri Escape Room', icon: '🚪', desc: 'Menyahkod 5 digit rahsia dan membuka pintu makmal' },
            { title: 'Bintang Pelajar Pintar', icon: '🌟', desc: 'Mencapai lebih 50 bintang dalam permainan' }
        ];

        const userTrophies = storage.data.trophies || [];
        if (storage.data.stars >= 50 && !userTrophies.includes('Bintang Pelajar Pintar')) {
            storage.addTrophy('Bintang Pelajar Pintar');
            userTrophies.push('Bintang Pelajar Pintar');
        }

        list.innerHTML = allPossibleTrophies.map(t => {
            const isUnlocked = userTrophies.includes(t.title);
            return `
                <div class="trophy-card ${isUnlocked ? 'unlocked' : 'locked'}">
                    <div class="trophy-icon">${isUnlocked ? t.icon : '🔒'}</div>
                    <div class="trophy-details">
                        <h4>${t.title}</h4>
                        <p>${t.desc}</p>
                    </div>
                    <span class="trophy-badge">${isUnlocked ? 'Tercapai 🏆' : 'Belum Dicapai'}</span>
                </div>
            `;
        }).join('');
    }

    initConfetti() {
        window.triggerConfetti = () => {
            const canvas = document.getElementById('confetti-canvas');
            if (!canvas) return;
            const ctx = canvas.getContext('2d');
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;

            const particles = [];
            const colors = ['#ff7675', '#74b9ff', '#55efc4', '#ffeaa7', '#a29bfe', '#fd79a8'];

            for (let i = 0; i < 90; i++) {
                particles.push({
                    x: Math.random() * canvas.width,
                    y: Math.random() * canvas.height * 0.4,
                    r: Math.random() * 6 + 4,
                    d: Math.random() * 5 + 2,
                    color: colors[Math.floor(Math.random() * colors.length)],
                    tilt: Math.random() * 10,
                    tiltAngle: 0,
                    tiltAngleInc: Math.random() * 0.07 + 0.05
                });
            }

            let animFrame;
            const startTime = performance.now();

            const draw = (t) => {
                ctx.clearRect(0, 0, canvas.width, canvas.height);
                particles.forEach(p => {
                    p.tiltAngle += p.tiltAngleInc;
                    p.y += (Math.cos(p.d) + 3 + p.r / 2) * 0.8;
                    p.x += Math.sin(p.d) * 2;
                    p.tilt = Math.sin(p.tiltAngle) * 12;

                    ctx.beginPath();
                    ctx.lineWidth = p.r / 2;
                    ctx.strokeStyle = p.color;
                    ctx.moveTo(p.x + p.tilt + p.r / 4, p.y);
                    ctx.lineTo(p.x + p.tilt, p.y + p.tilt + p.r / 4);
                    ctx.stroke();
                });

                if (t - startTime < 3500) {
                    animFrame = requestAnimationFrame(draw);
                } else {
                    ctx.clearRect(0, 0, canvas.width, canvas.height);
                    cancelAnimationFrame(animFrame);
                }
            };

            animFrame = requestAnimationFrame(draw);
        };
    }
}

// Global initialization
window.addEventListener('DOMContentLoaded', () => {
    window.app = new AppController();
});
