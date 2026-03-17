
(function () {
    // ---------- 固定参数 ----------
    const canvas = document.getElementById('gameCanvas');
    const ctx = canvas.getContext('2d');
    const scoreSpan = document.getElementById('scoreDisplay');
    const timerSpan = document.getElementById('timerDisplay');
    const highScoreSpan = document.getElementById('highScoreDisplay');

    const CANVAS_WIDTH = 400;
    const CANVAS_HEIGHT = 600;

    const PLAYER_RADIUS = 32;  // 稍微大一点更可爱
    const ITEM_RADIUS = 20;

    // 人物初始位置
    let playerX = CANVAS_WIDTH / 2;
    const playerY = CANVAS_HEIGHT - 70;

    // 物品数组
    let items = [];
    let score = 0;

    // 帧计数
    let frameCounter = 0;
    const GENERATE_INTERVAL = 22;
    const BOMB_RATIO = 0.5;    // 50%炸弹

    // 计时 (1分钟)
    const TOTAL_GAME_SECONDS = 60;
    let remainingSeconds = TOTAL_GAME_SECONDS;
    let gameActive = true;
    let timerInterval = null;

    // 最高分
    let highScore = 0;
    try {
        const saved = localStorage.getItem('xiechunyu_cute_highscore');
        if (saved) highScore = parseInt(saved, 10) || 0;
    } catch (e) { }
    highScoreSpan.textContent = highScore;

    let isMouseDown = false;

    function updateHighScoreDisplay() {
        highScoreSpan.textContent = highScore;
    }

    function saveHighScore() {
        if (score > highScore) {
            highScore = score;
            try {
                localStorage.setItem('xiechunyu_cute_highscore', highScore);
            } catch (e) { }
            updateHighScoreDisplay();
        }
    }

    function gameOver() {
        if (!gameActive) return;
        gameActive = false;

        if (timerInterval) {
            clearInterval(timerInterval);
            timerInterval = null;
        }

        saveHighScore();

        setTimeout(() => {
            alert('🎂 十六岁生日快乐！乖乖永远开心！ 🎂');
        }, 30);
    }

    function resetGame() {
        if (timerInterval) {
            clearInterval(timerInterval);
            timerInterval = null;
        }

        score = 0;
        items = [];
        playerX = CANVAS_WIDTH / 2;
        frameCounter = 0;
        remainingSeconds = TOTAL_GAME_SECONDS;
        gameActive = true;

        updateScoreDisplay();
        updateTimerDisplay();

        timerInterval = setInterval(() => {
            if (!gameActive) return;

            if (remainingSeconds > 0) {
                remainingSeconds -= 1;
                updateTimerDisplay();

                if (remainingSeconds <= 0) {
                    remainingSeconds = 0;
                    updateTimerDisplay();
                    gameOver();
                }
            } else {
                if (gameActive) gameOver();
            }
        }, 1000);
    }

    function updateScoreDisplay() {
        scoreSpan.textContent = score;
    }

    function updateTimerDisplay() {
        const mins = Math.floor(remainingSeconds / 60);
        const secs = remainingSeconds % 60;
        timerSpan.textContent = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }

    function setPlayerFromClientX(clientX) {
        if (!gameActive) return;
        const rect = canvas.getBoundingClientRect();
        let relativeX = (clientX - rect.left) / rect.width;
        relativeX = Math.max(0, Math.min(1, relativeX));
        let canvasX = relativeX * CANVAS_WIDTH;
        const minX = PLAYER_RADIUS;
        const maxX = CANVAS_WIDTH - PLAYER_RADIUS;
        playerX = Math.min(maxX, Math.max(minX, canvasX));
    }

    // 事件绑定
    document.addEventListener('touchmove', function (e) {
        e.preventDefault();
        if (!gameActive) return;
        if (e.touches.length > 0) {
            setPlayerFromClientX(e.touches[0].clientX);
        }
    }, { passive: false });

    document.addEventListener('touchstart', function (e) {
        e.preventDefault();
        if (!gameActive) return;
        if (e.touches.length > 0) {
            setPlayerFromClientX(e.touches[0].clientX);
        }
    }, { passive: false });

    canvas.addEventListener('mousedown', function (e) {
        e.preventDefault();
        if (!gameActive) return;
        isMouseDown = true;
        setPlayerFromClientX(e.clientX);
    });

    window.addEventListener('mousemove', function (e) {
        if (isMouseDown && gameActive) {
            e.preventDefault();
            setPlayerFromClientX(e.clientX);
        }
    });

    window.addEventListener('mouseup', function () {
        isMouseDown = false;
    });

    canvas.addEventListener('mouseleave', function () {
        isMouseDown = false;
    });
    canvas.addEventListener('dragstart', (e) => e.preventDefault());

    document.getElementById('resetGameBtn').addEventListener('click', function () {
        resetGame();
    });

    function generateItem() {
        const type = Math.random() < BOMB_RATIO ? 'bomb' : 'cake';
        const x = ITEM_RADIUS + Math.random() * (CANVAS_WIDTH - 2 * ITEM_RADIUS);
        const y = -ITEM_RADIUS * 2;
        const speed = 1.8 + Math.random() * 1.8;
        items.push({
            x, y,
            type: type,
            speed: speed,
            radius: ITEM_RADIUS
        });
    }

    function updateGame() {
        if (!gameActive) return;

        frameCounter++;
        if (frameCounter >= GENERATE_INTERVAL) {
            generateItem();
            frameCounter = 0;
        }

        for (let i = 0; i < items.length; i++) {
            items[i].y += items[i].speed;
        }

        for (let i = items.length - 1; i >= 0; i--) {
            const item = items[i];
            const dx = playerX - item.x;
            const dy = playerY - item.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            const collisionDist = PLAYER_RADIUS + item.radius;

            if (distance < collisionDist) {
                if (item.type === 'cake') {
                    score += 5;
                } else {
                    score -= 8;
                }
                items.splice(i, 1);
                updateScoreDisplay();

                if (score > highScore) {
                    highScore = score;
                    updateHighScoreDisplay();
                }
                continue;
            }

            if (item.y > CANVAS_HEIGHT + item.radius * 2) {
                items.splice(i, 1);
            }
        }
    }

    // ========== 绘制超可爱人物 ==========
    function draw() {
        ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

        // 背景装饰
        ctx.save();
        ctx.shadowBlur = 8;
        ctx.shadowColor = '#f598aa';
        for (let i = 0; i < 6; i++) {
            ctx.font = '32px "Apple Color Emoji", "Segoe UI Emoji"';
            ctx.fillText('🎈', 30 + i * 60, 60 + (i % 3) * 30);
        }
        ctx.restore();

        // 绘制物品
        for (let item of items) {
            ctx.save();
            ctx.font = '44px "Apple Color Emoji", "Segoe UI Emoji", sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.shadowColor = '#b3848f';
            ctx.shadowBlur = 12;
            if (item.type === 'cake') {
                ctx.fillText('🍰', item.x, item.y);
                ctx.font = '22px sans-serif';
                ctx.fillStyle = '#fffbc2';
                ctx.fillText('✨', item.x - 8, item.y - 15);
            } else {
                ctx.fillText('💣', item.x, item.y);
                ctx.font = 'bold 20px "KaiTi", sans-serif';
                ctx.fillStyle = '#fee48c';
                ctx.shadowBlur = 6;
                ctx.fillText('-3', item.x + 18, item.y - 20);
            }
            ctx.restore();
        }

        // ---------- 超可爱版谢春雨 (短发戴眼镜) ----------
        ctx.save();
        ctx.shadowColor = '#b84b62';
        ctx.shadowBlur = 14;

        // 圆圆脸蛋 (更Q)
        ctx.beginPath();
        ctx.arc(playerX, playerY, PLAYER_RADIUS, 0, 2 * Math.PI);
        ctx.fillStyle = '#ffe0b5';  // 更粉嫩的肤色
        ctx.fill();
        ctx.strokeStyle = '#ff9eb5';
        ctx.lineWidth = 3;
        ctx.stroke();

        // 短发 (软萌短发，带点翘翘)
        ctx.fillStyle = '#b57c4a';  // 暖棕色

        // 左侧短发 (蓬松)
        ctx.beginPath();
        ctx.ellipse(playerX - 18, playerY - 22, 10, 12, 0, 0, Math.PI * 2);
        ctx.fill();
        // 右侧短发
        ctx.beginPath();
        ctx.ellipse(playerX + 18, playerY - 22, 10, 12, 0, 0, Math.PI * 2);
        ctx.fill();
        // 刘海 (中间两小撮)
        ctx.beginPath();
        ctx.ellipse(playerX - 8, playerY - 30, 8, 10, -0.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(playerX + 8, playerY - 30, 8, 10, 0.1, 0, Math.PI * 2);
        ctx.fill();
        // 头顶小蝴蝶结 (更精致)
        ctx.fillStyle = '#ff99bb';
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.ellipse(playerX - 12, playerY - 44, 6, 8, -0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(playerX + 12, playerY - 44, 6, 8, 0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffc0cb';
        ctx.beginPath();
        ctx.arc(playerX, playerY - 48, 6, 0, 2 * Math.PI);
        ctx.fill();

        // 眼镜 (圆圆的，稍微大一点显可爱)
        ctx.shadowBlur = 6;
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = '#6b4f3a';
        // 左镜框
        ctx.beginPath();
        ctx.ellipse(playerX - 14, playerY - 12, 7, 6, 0, 0, Math.PI * 2);
        ctx.stroke();
        // 右镜框
        ctx.beginPath();
        ctx.ellipse(playerX + 14, playerY - 12, 7, 6, 0, 0, Math.PI * 2);
        ctx.stroke();
        // 鼻梁连接 (小横线)
        ctx.beginPath();
        ctx.moveTo(playerX - 7, playerY - 14);
        ctx.lineTo(playerX + 7, playerY - 14);
        ctx.strokeStyle = '#6b4f3a';
        ctx.lineWidth = 2;
        ctx.stroke();
        // 眼镜腿 (短短的更Q)
        ctx.beginPath();
        ctx.moveTo(playerX - 21, playerY - 13);
        ctx.lineTo(playerX - 28, playerY - 10);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(playerX + 21, playerY - 13);
        ctx.lineTo(playerX + 28, playerY - 10);
        ctx.stroke();

        // 大眼睛 (水汪汪)
        ctx.fillStyle = '#2f1e1e';
        // 左眼
        ctx.beginPath();
        ctx.arc(playerX - 14, playerY - 14, 3.5, 0, 2 * Math.PI);
        ctx.fill();
        // 右眼
        ctx.beginPath();
        ctx.arc(playerX + 14, playerY - 14, 3.5, 0, 2 * Math.PI);
        ctx.fill();
        // 高光 (让眼睛有神)
        ctx.fillStyle = 'white';
        ctx.beginPath();
        ctx.arc(playerX - 16, playerY - 16, 1.2, 0, 2 * Math.PI);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(playerX + 12, playerY - 16, 1.2, 0, 2 * Math.PI);
        ctx.fill();

        // 腮红 (粉粉的)
        ctx.fillStyle = '#ffa5b4';
        ctx.globalAlpha = 0.35;
        ctx.beginPath();
        ctx.arc(playerX - 20, playerY, 7, 0, 2 * Math.PI);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(playerX + 20, playerY, 7, 0, 2 * Math.PI);
        ctx.fill();
        ctx.globalAlpha = 1;

        // 嘴巴 (甜甜的微笑)
        ctx.beginPath();
        ctx.arc(playerX, playerY + 4, 8, 0.1, Math.PI - 0.1);
        ctx.strokeStyle = '#d44e6a';
        ctx.lineWidth = 3;
        ctx.stroke();

        // 名字标签 (更可爱的手写感)
        ctx.font = 'bold 20px "KaiTi", "Comic Sans MS", cursive';
        ctx.fillStyle = '#bf3f5c';
        ctx.shadowBlur = 8;
        ctx.fillText('🌸 谢春雨 🌸', playerX - 58, playerY - 72);
        ctx.restore();

        // 分数展示
        ctx.save();
        ctx.font = 'bold 38px "KaiTi", cursive';
        ctx.fillStyle = '#bc3f5e';
        ctx.shadowColor = '#ffbfcb';
        ctx.shadowBlur = 10;
        ctx.fillText(`🍰 ${score}`, 30, 95);
        ctx.restore();

        // 生日快乐字
        ctx.save();
        ctx.font = 'bold 24px "KaiTi", cursive';
        ctx.fillStyle = '#d4456b';
        ctx.fillText('🥳 16岁啦', 210, 130);
        ctx.restore();
    }

    function gameLoop() {
        if (gameActive) {
            updateGame();
        }
        draw();
        requestAnimationFrame(gameLoop);
    }

    resetGame();
    gameLoop();
})();
