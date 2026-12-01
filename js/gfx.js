// ============================================================================
// Shared Modern 2D HD Cartoon Engine & Smooth Animation Helpers (gfx.js)
// Memberikan grafik HD tajam (HiDPI), animasi spring/lerp, delta-time & partikel
// ============================================================================

const GFX = {
    /**
     * Setup canvas dengan sokongan HiDPI (Retina / skrin telefon tajam)
     * mengekalkan koordinat logikal (cth: 480x540) supaya semua logik kekal tepat.
     */
    setupHiDPI(canvas, logicalW, logicalH) {
        if (!canvas) return null;
        const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
        canvas.width = Math.round(logicalW * dpr);
        canvas.height = Math.round(logicalH * dpr);
        const ctx = canvas.getContext('2d');
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        return ctx;
    },

    /**
     * Kira delta-time ternormal (1.0 = 60fps) dengan had selamat supaya tidak melompat
     */
    calcDt(now, lastTime) {
        if (!lastTime) return 1;
        const raw = (now - lastTime) / 16.6667;
        return Math.min(Math.max(raw, 0.25), 2.5);
    },

    lerp(a, b, t) {
        return a + (b - a) * Math.min(1, t);
    },

    clamp(v, min, max) {
        return Math.min(max, Math.max(min, v));
    },

    easeOutBack(t) {
        const c1 = 1.70158;
        const c3 = c1 + 1;
        return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
    },

    /**
     * Lukis segi empat bucu bulat (cross-browser safe)
     */
    roundRectPath(ctx, x, y, w, h, r) {
        const radius = Math.min(r, w / 2, h / 2);
        ctx.beginPath();
        ctx.moveTo(x + radius, y);
        ctx.lineTo(x + w - radius, y);
        ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
        ctx.lineTo(x + w, y + h - radius);
        ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
        ctx.lineTo(x + radius, y + h);
        ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
        ctx.lineTo(x, y + radius);
        ctx.quadraticCurveTo(x, y, x + radius, y);
        ctx.closePath();
    },

    /**
     * Lukis kad/panel gaya kartun Android moden dengan kilauan atas & bayang lembut
     */
    drawGlossyBox(ctx, x, y, w, h, r, fillStyle, borderColor = 'rgba(255,255,255,0.85)', borderWidth = 3) {
        ctx.save();
        // Drop shadow
        ctx.shadowColor = 'rgba(15, 23, 42, 0.22)';
        ctx.shadowBlur = 12;
        ctx.shadowOffsetY = 5;
        this.roundRectPath(ctx, x, y, w, h, r);
        ctx.fillStyle = fillStyle;
        ctx.fill();

        // Reset shadow for crisp highlight & border
        ctx.shadowColor = 'transparent';
        ctx.shadowBlur = 0;
        ctx.shadowOffsetY = 0;

        // Glossy top shine
        ctx.save();
        this.roundRectPath(ctx, x + 2, y + 2, w - 4, h * 0.45, Math.max(2, r - 2));
        ctx.clip();
        const shine = ctx.createLinearGradient(0, y, 0, y + h * 0.45);
        shine.addColorStop(0, 'rgba(255, 255, 255, 0.42)');
        shine.addColorStop(1, 'rgba(255, 255, 255, 0.02)');
        ctx.fillStyle = shine;
        ctx.fillRect(x, y, w, h * 0.45);
        ctx.restore();

        if (borderWidth > 0 && borderColor) {
            this.roundRectPath(ctx, x, y, w, h, r);
            ctx.strokeStyle = borderColor;
            ctx.lineWidth = borderWidth;
            ctx.stroke();
        }
        ctx.restore();
    },

    /**
     * Lukis awan kartun gebu yang licin
     */
    drawFluffyCloud(ctx, x, y, scale = 1, alpha = 0.85) {
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(scale, scale);
        ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
        ctx.beginPath();
        ctx.arc(0, 0, 20, 0, Math.PI * 2);
        ctx.arc(20, -6, 24, 0, Math.PI * 2);
        ctx.arc(42, 0, 18, 0, Math.PI * 2);
        ctx.arc(20, 8, 20, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    },

    /**
     * Lukis bintang 5 bucu bercahaya untuk partikel & ganjaran
     */
    drawStar(ctx, cx, cy, spikes, outerR, innerR, color) {
        let rot = (Math.PI / 2) * 3;
        const step = Math.PI / spikes;
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(cx, cy - outerR);
        for (let i = 0; i < spikes; i++) {
            ctx.lineTo(cx + Math.cos(rot) * outerR, cy + Math.sin(rot) * outerR);
            rot += step;
            ctx.lineTo(cx + Math.cos(rot) * innerR, cy + Math.sin(rot) * innerR);
            rot += step;
        }
        ctx.closePath();
        ctx.fillStyle = color;
        ctx.fill();
        ctx.restore();
    },

    /**
     * Lukis teks terapung dengan skala pop-in & outline kartun kemas
     */
    drawPopText(ctx, text, x, y, color, life = 1, fontSize = 20) {
        ctx.save();
        const age = 1 - life;
        const popScale = age < 0.2 ? this.easeOutBack(age / 0.2) : 1;
        ctx.translate(x, y);
        ctx.scale(popScale, popScale);
        ctx.globalAlpha = this.clamp(life * 1.4, 0, 1);
        ctx.font = `900 ${fontSize}px 'Fredoka', 'Quicksand', sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.lineWidth = 5;
        ctx.strokeStyle = 'rgba(15, 23, 42, 0.75)';
        ctx.lineJoin = 'round';
        ctx.strokeText(text, 0, 0);
        ctx.fillStyle = color;
        ctx.fillText(text, 0, 0);
        ctx.restore();
    }
};
