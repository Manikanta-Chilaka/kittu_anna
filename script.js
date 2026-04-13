document.addEventListener('DOMContentLoaded', () => {
    const introScreen = document.getElementById('intro-screen');
    const cakeScreen = document.getElementById('cake-screen');
    const cakeWrapper = document.getElementById('cake-wrapper');
    const cakeContainer = document.getElementById('cake-container');
    const sliceLine = document.getElementById('slice-line');
    const instruction = document.getElementById('instruction');
    const celebration = document.getElementById('celebration');
    const confettiContainer = document.getElementById('confetti');
    const sparkleCanvas = document.getElementById('sparkle-canvas');
    const knifCanvas = document.getElementById('knife-trail');
    const flashOverlay = document.getElementById('flash-overlay');
    const knifeBlade = document.getElementById('knife-blade');
    const creamFill = document.getElementById('cream-fill');

    // ===== Create twinkling stars =====
    const starsContainer = document.getElementById('stars');
    for (let i = 0; i < 60; i++) {
        const star = document.createElement('div');
        star.classList.add('star');
        star.style.left = Math.random() * 100 + '%';
        star.style.top = Math.random() * 100 + '%';
        star.style.setProperty('--dur', (Math.random() * 3 + 2) + 's');
        star.style.animationDelay = (Math.random() * 5) + 's';
        star.style.width = star.style.height = (Math.random() * 3 + 1) + 'px';
        starsContainer.appendChild(star);
    }

    // ===== Setup sparkle canvas =====
    sparkleCanvas.width = window.innerWidth;
    sparkleCanvas.height = window.innerHeight;
    const sCtx = sparkleCanvas.getContext('2d');

    // ===== Setup knife trail canvas =====
    function setupKnifeCanvas() {
        const rect = cakeWrapper.getBoundingClientRect();
        knifCanvas.width = rect.width;
        knifCanvas.height = rect.height;
    }

    // ===== Transition to cake screen =====
    setTimeout(() => {
        introScreen.classList.remove('active');
        setTimeout(() => {
            cakeScreen.classList.add('active');
            setupKnifeCanvas();
        }, 1200);
    }, 7000);

    // ===== Cake cutting logic =====
    let hasCut = false;
    const kCtx = knifCanvas.getContext('2d');

    // INSTANT CUT: Any touch or click on the cake = immediate cut
    cakeWrapper.addEventListener('click', () => {
        if (hasCut) return;
        cutCake();
    });

    // Also trigger on touchstart for fastest possible response on mobile
    cakeWrapper.addEventListener('touchstart', (e) => {
        if (hasCut) return;
        cutCake();
    }, { passive: true });

    // ===== Draw glowing knife trail =====
    function drawKnifeTrail(pos) {
        if (dragPoints.length < 2) return;
        const prev = dragPoints[dragPoints.length - 2];

        // Outer glow
        kCtx.beginPath();
        kCtx.moveTo(prev.x, prev.y);
        kCtx.lineTo(pos.x, pos.y);
        kCtx.strokeStyle = 'rgba(251, 191, 36, 0.25)';
        kCtx.lineWidth = 18;
        kCtx.lineCap = 'round';
        kCtx.shadowColor = '#fbbf24';
        kCtx.shadowBlur = 30;
        kCtx.stroke();

        // Core bright line
        kCtx.beginPath();
        kCtx.moveTo(prev.x, prev.y);
        kCtx.lineTo(pos.x, pos.y);
        kCtx.strokeStyle = 'rgba(255, 255, 255, 0.95)';
        kCtx.lineWidth = 3;
        kCtx.shadowColor = '#fff';
        kCtx.shadowBlur = 15;
        kCtx.stroke();

        // Emit sparks along the trail
        emitSparks(
            pos.x + cakeWrapper.getBoundingClientRect().left,
            pos.y + cakeWrapper.getBoundingClientRect().top,
            3
        );
    }

    // checkAndCut is no longer needed — we cut instantly on any interaction

    function clearKnifeTrail() {
        kCtx.clearRect(0, 0, knifCanvas.width, knifCanvas.height);
        dragPoints = [];
    }

    // ===== Cut animation sequence =====
    function cutCake() {
        hasCut = true;

        // 1. Flash the screen white
        flashOverlay.classList.add('flash');

        // 2. Screen shake
        document.body.style.animation = 'shake 0.5s ease';
        setTimeout(() => { document.body.style.animation = ''; }, 500);

        // 3. Knife blade sweeps down
        knifeBlade.classList.add('sweeping');

        // 4. Slice glow line
        sliceLine.classList.add('active');

        // 5. Burst sparks along the center cut line
        const rect = cakeWrapper.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        for (let i = 0; i < 40; i++) {
            setTimeout(() => {
                const y = rect.top + (rect.height * i / 40);
                emitSparks(centerX + (Math.random() - 0.5) * 20, y, 5);
            }, i * 12);
        }

        // 6. Start splitting the cake
        setTimeout(() => {
            cakeContainer.classList.add('cutting');
            clearKnifeTrail();

            setTimeout(() => {
                cakeContainer.classList.add('cut');
                // Show cream filling between halves
                creamFill.classList.add('show');
            }, 150);
        }, 350);

        // 7. Hide instruction
        instruction.classList.add('hidden');

        // 8. Move cake down, show celebration at top, confetti + fireworks
        setTimeout(() => {
            cakeWrapper.classList.add('moved-down');
        }, 900);

        setTimeout(() => {
            celebration.classList.add('show');
            createConfetti();
            createFireworks();

            // Vibrate phone if supported
            if (navigator.vibrate) {
                navigator.vibrate([100, 50, 100, 50, 200]);
            }
        }, 1300);
    }

    // ===== Sparkle particles =====
    const sparks = [];

    function emitSparks(x, y, count) {
        for (let i = 0; i < count; i++) {
            sparks.push({
                x, y,
                vx: (Math.random() - 0.5) * 8,
                vy: (Math.random() - 0.5) * 8 - 2,
                life: 1,
                decay: Math.random() * 0.025 + 0.015,
                size: Math.random() * 3.5 + 1,
                color: ['#fbbf24', '#ec4899', '#fff', '#8b5cf6', '#f97316'][Math.floor(Math.random() * 5)]
            });
        }
    }

    function animateSparks() {
        sCtx.clearRect(0, 0, sparkleCanvas.width, sparkleCanvas.height);

        for (let i = sparks.length - 1; i >= 0; i--) {
            const s = sparks[i];
            s.x += s.vx;
            s.y += s.vy;
            s.vy += 0.12; // gravity
            s.life -= s.decay;

            if (s.life <= 0) {
                sparks.splice(i, 1);
                continue;
            }

            sCtx.save();
            sCtx.globalAlpha = s.life;
            sCtx.fillStyle = s.color;
            sCtx.shadowBlur = 10;
            sCtx.shadowColor = s.color;
            sCtx.beginPath();
            sCtx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
            sCtx.fill();
            sCtx.restore();
        }

        requestAnimationFrame(animateSparks);
    }
    animateSparks();

    // ===== Confetti =====
    function createConfetti() {
        const colors = ['#ec4899', '#f59e0b', '#3b82f6', '#10b981', '#8b5cf6', '#ef4444', '#06b6d4', '#fbbf24'];
        const numPieces = window.innerWidth < 500 ? 100 : 180;

        for (let i = 0; i < numPieces; i++) {
            const piece = document.createElement('div');
            piece.classList.add('confetti-piece');

            const color = colors[Math.floor(Math.random() * colors.length)];
            const left = Math.random() * 100;
            const delay = Math.random() * 2.5;
            const duration = Math.random() * 3 + 3;
            const size = Math.random() * 8 + 4;

            piece.style.backgroundColor = color;
            piece.style.left = left + '%';
            piece.style.width = size + 'px';
            piece.style.height = (Math.random() > 0.5 ? size * 1.8 : size) + 'px';
            piece.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
            piece.style.animation = `fallConfetti ${duration}s ${delay}s linear forwards`;

            confettiContainer.appendChild(piece);
        }
    }

    // ===== Fireworks =====
    function createFireworks() {
        const colors = ['#fbbf24', '#ec4899', '#8b5cf6', '#3b82f6', '#10b981', '#f97316'];

        function burst(cx, cy) {
            const count = 35;
            for (let i = 0; i < count; i++) {
                const angle = (Math.PI * 2 / count) * i;
                const speed = Math.random() * 5 + 3;
                sparks.push({
                    x: cx, y: cy,
                    vx: Math.cos(angle) * speed,
                    vy: Math.sin(angle) * speed,
                    life: 1,
                    decay: Math.random() * 0.012 + 0.008,
                    size: Math.random() * 3.5 + 2,
                    color: colors[Math.floor(Math.random() * colors.length)]
                });
            }
        }

        const w = window.innerWidth;
        const h = window.innerHeight;
        burst(w * 0.25, h * 0.2);
        setTimeout(() => burst(w * 0.75, h * 0.15), 300);
        setTimeout(() => burst(w * 0.5, h * 0.1), 600);
        setTimeout(() => burst(w * 0.15, h * 0.3), 1000);
        setTimeout(() => burst(w * 0.85, h * 0.25), 1400);
        setTimeout(() => burst(w * 0.5, h * 0.35), 1800);
    }

    // ===== Handle resize =====
    window.addEventListener('resize', () => {
        sparkleCanvas.width = window.innerWidth;
        sparkleCanvas.height = window.innerHeight;
        if (cakeScreen.classList.contains('active')) {
            setupKnifeCanvas();
        }
    });
});
