// LocalStorage & Player State Manager
const STORAGE_KEY = 'GAME_CUTI_SEKOLAH_TAHAP1_STATE';

const defaultPlayer = {
    name: 'Juara Pintar',
    year: 'Semua', // 'Tahun 1', 'Tahun 2', 'Tahun 3', 'Semua'
    avatar: '🐱',
    coins: 50,
    stars: 10,
    trophies: [],
    highScores: {
        quiz: 0,
        memory: 0,
        wordhunter: 0,
        fpsshooter: 0,
        spacedefender: 0,
        archery: 0,
        brickbreaker: 0,
        shopcashier: 0,
        damhaji: 0,
        othello: 0,
        robloxobby: 0,
        mathrace: 0,
        platformer: 0,
        balloonpop: 0,
        catchdrop: 0,
        sciencedetective: 0,
        luckyspin: 0,
        treasurehunt: 0,
        escaperoom: 0
    },
    unlockedWorlds: ['bahasa', 'matematik', 'sains', 'sejarah', 'islam', 'kreativiti', 'digital', 'genius']
};

class StorageManager {
    constructor() {
        this.data = this.load();
    }

    load() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (raw) {
                return { ...defaultPlayer, ...JSON.parse(raw) };
            }
        } catch (e) {
            console.warn('Storage read error:', e);
        }
        return { ...defaultPlayer };
    }

    save() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
        } catch (e) {
            console.warn('Storage save error:', e);
        }
    }

    getProfile() {
        return {
            name: this.data.name,
            year: this.data.year,
            avatar: this.data.avatar,
            coins: this.data.coins,
            stars: this.data.stars
        };
    }

    updateProfile(name, year, avatar) {
        if (name) this.data.name = name.trim();
        if (year) this.data.year = year;
        if (avatar) this.data.avatar = avatar;
        this.save();
    }

    addRewards(coins = 0, stars = 0) {
        this.data.coins += coins;
        this.data.stars += stars;
        this.save();
    }

    saveScore(gameKey, score) {
        if (!this.data.highScores[gameKey] || score > this.data.highScores[gameKey]) {
            this.data.highScores[gameKey] = score;
            this.save();
            return true; // new high score
        }
        return false;
    }

    addTrophy(trophyTitle) {
        if (!this.data.trophies.includes(trophyTitle)) {
            this.data.trophies.push(trophyTitle);
            this.save();
            return true;
        }
        return false;
    }

    resetProgress() {
        this.data = { ...defaultPlayer };
        this.save();
    }
}

const storage = new StorageManager();
