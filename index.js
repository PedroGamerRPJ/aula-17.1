// Estados do jogo
const GameState = {
    START: 'start',
    COUNTDOWN: 'countdown',
    SPACE_PHASE: 'space',
    PLANET_PHASE: 'planet',
    GAME_OVER: 'gameOver',
    VICTORY: 'victory',
    FINAL_VICTORY: 'finalVictory'
};

// Variáveis globais
let currentState = GameState.START;
let countdownTime = 3;
let spaceTimer = 60;
let playerHealth = 100;

// Canvas e contextos
let spaceCanvas, spaceCtx;
let planetCanvas, planetCtx;

// Objetos do jogo
let rocket = {};
let astronaut = {};
let obstacles = [];
let enemies = [];
let bullets = [];
let platforms = [];

// Controles
let keys = {};

// Inicialização
document.addEventListener('DOMContentLoaded', function() {
    initGame();
    setupEventListeners();
});

function initGame() {
    // Inicializar canvas
    spaceCanvas = document.getElementById('spaceCanvas');
    spaceCtx = spaceCanvas.getContext('2d');
    planetCanvas = document.getElementById('planetCanvas');
    planetCtx = planetCanvas.getContext('2d');
    
    // Ajustar tamanho do canvas
    resizeCanvas();
    
    showScreen('startScreen');
}

function resizeCanvas() {
    const maxWidth = Math.min(800, window.innerWidth - 40);
    const maxHeight = Math.min(600, window.innerHeight - 120);
    
    spaceCanvas.width = maxWidth;
    spaceCanvas.height = maxHeight;
    planetCanvas.width = maxWidth;
    planetCanvas.height = maxHeight;
}

function setupEventListeners() {
    // Botões de tempo
    document.querySelectorAll('.time-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            countdownTime = parseInt(this.dataset.time);
            startCountdown();
        });
    });
    
    // Botões de controle
    document.getElementById('restartBtn').addEventListener('click', restartGame);
    document.getElementById('restartGameBtn').addEventListener('click', restartGame);
    document.getElementById('nextPhaseBtn').addEventListener('click', startPlanetPhase);
    document.getElementById('restartPhaseBtn').addEventListener('click', startPlanetPhase);
    document.getElementById('restartFullGameBtn').addEventListener('click', restartGame);
    
    // Controles do teclado
    document.addEventListener('keydown', function(e) {
        keys[e.key.toLowerCase()] = true;
        
        // Atirar na fase planetária
        if (currentState === GameState.PLANET_PHASE && e.key === ' ') {
            e.preventDefault();
            shootPlasma();
        }
    });
    
    document.addEventListener('keyup', function(e) {
        keys[e.key.toLowerCase()] = false;
    });
    
    // Redimensionar canvas
    window.addEventListener('resize', resizeCanvas);
}

function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.remove('active');
    });
    document.getElementById(screenId).classList.add('active');
}

function startCountdown() {
    currentState = GameState.COUNTDOWN;
    showScreen('countdownScreen');
    
    let counter = countdownTime;
    const countdownElement = document.getElementById('countdown');
    
    const countdownInterval = setInterval(() => {
        countdownElement.textContent = counter;
        counter--;
        
        if (counter < 0) {
            clearInterval(countdownInterval);
            startSpacePhase();
        }
    }, 1000);
}

function startSpacePhase() {
    currentState = GameState.SPACE_PHASE;
    showScreen('spacePhase');
    
    // Inicializar foguete
    rocket = {
        x: spaceCanvas.width / 2,
        y: spaceCanvas.height - 80,
        width: 40,
        height: 60,
        speed: 5
    };
    
    // Limpar obstáculos
    obstacles = [];
    
    // Iniciar timer
    spaceTimer = 60;
    updateSpaceTimer();
    
    // Iniciar loop do jogo espacial
    spaceGameLoop();
}

function spaceGameLoop() {
    if (currentState !== GameState.SPACE_PHASE) return;
    
    updateSpaceGame();
    drawSpaceGame();
    
    requestAnimationFrame(spaceGameLoop);
}

function updateSpaceGame() {
    // Controles do foguete
    if (keys['a'] && rocket.x > 0) {
        rocket.x -= rocket.speed;
    }
    if (keys['d'] && rocket.x < spaceCanvas.width - rocket.width) {
        rocket.x += rocket.speed;
    }
    
    // Gerar obstáculos
    if (Math.random() < 0.02) {
        obstacles.push({
            x: Math.random() * (spaceCanvas.width - 40),
            y: -40,
            width: 40,
            height: 40,
            speed: 2 + Math.random() * 3,
            type: Math.random() < 0.5 ? 'asteroid' : 'satellite'
        });
    }
    
    // Atualizar obstáculos
    obstacles.forEach((obstacle, index) => {
        obstacle.y += obstacle.speed;
        
        // Remover obstáculos que saíram da tela
        if (obstacle.y > spaceCanvas.height) {
            obstacles.splice(index, 1);
        }
        
        // Verificar colisão
        if (checkCollision(rocket, obstacle)) {
            gameOver();
        }
    });
}

function drawSpaceGame() {
    // Limpar canvas
    spaceCtx.fillStyle = 'rgba(0, 0, 17, 0.1)';
    spaceCtx.fillRect(0, 0, spaceCanvas.width, spaceCanvas.height);
    
    // Desenhar estrelas
    drawStars();
    
    // Desenhar foguete
    drawRocket();
    
    // Desenhar obstáculos
    obstacles.forEach(obstacle => {
        if (obstacle.type === 'asteroid') {
            drawAsteroid(obstacle);
        } else {
            drawSatellite(obstacle);
        }
    });
}

function drawStars() {
    spaceCtx.fillStyle = 'white';
    for (let i = 0; i < 50; i++) {
        const x = Math.random() * spaceCanvas.width;
        const y = Math.random() * spaceCanvas.height;
        spaceCtx.fillRect(x, y, 1, 1);
    }
}

function drawRocket() {
    spaceCtx.fillStyle = '#ff6b6b';
    spaceCtx.fillRect(rocket.x, rocket.y, rocket.width, rocket.height);
    
    // Chama do foguete
    spaceCtx.fillStyle = '#ffaa00';
    spaceCtx.fillRect(rocket.x + 10, rocket.y + rocket.height, 20, 15);
    spaceCtx.fillStyle = '#ff4400';
    spaceCtx.fillRect(rocket.x + 15, rocket.y + rocket.height + 5, 10, 10);
}

function drawAsteroid(asteroid) {
    spaceCtx.fillStyle = '#8b4513';
    spaceCtx.fillRect(asteroid.x, asteroid.y, asteroid.width, asteroid.height);
    
    // Detalhes do asteroide
    spaceCtx.fillStyle = '#654321';
    spaceCtx.fillRect(asteroid.x + 5, asteroid.y + 5, 10, 10);
    spaceCtx.fillRect(asteroid.x + 20, asteroid.y + 15, 8, 8);
}

function drawSatellite(satellite) {
    spaceCtx.fillStyle = '#c0c0c0';
    spaceCtx.fillRect(satellite.x, satellite.y, satellite.width, satellite.height);
    
    // Painéis solares
    spaceCtx.fillStyle = '#000080';
    spaceCtx.fillRect(satellite.x - 10, satellite.y + 10, 10, 20);
    spaceCtx.fillRect(satellite.x + satellite.width, satellite.y + 10, 10, 20);
}

function updateSpaceTimer() {
    document.getElementById('spaceTimer').textContent = spaceTimer;
    
    if (spaceTimer > 0) {
        setTimeout(() => {
            spaceTimer--;
            updateSpaceTimer();
        }, 1000);
    } else {
        spaceVictory();
    }
}

function checkCollision(obj1, obj2) {
    return obj1.x < obj2.x + obj2.width &&
           obj1.x + obj1.width > obj2.x &&
           obj1.y < obj2.y + obj2.height &&
           obj1.y + obj1.height > obj2.y;
}

function gameOver() {
    currentState = GameState.GAME_OVER;
    showScreen('gameOverScreen');
}

function spaceVictory() {
    currentState = GameState.VICTORY;
    showScreen('victoryScreen');
}

function startPlanetPhase() {
    currentState = GameState.PLANET_PHASE;
    showScreen('planetPhase');
    
    // Inicializar astronauta
    astronaut = {
        x: 50,
        y: planetCanvas.height - 100,
        width: 30,
        height: 50,
        speed: 4,
        jumpSpeed: 0,
        onGround: true,
        health: 100,
        facingRight: true
    };
    
    // Limpar arrays
    enemies = [];
    bullets = [];
    
    // Criar plataformas
    createPlatforms();
    
    // Criar inimigos
    createEnemies();
    
    // Atualizar UI
    playerHealth = 100;
    document.getElementById('playerHealth').textContent = playerHealth;
    
    // Iniciar loop do jogo planetário
    planetGameLoop();
}

function createPlatforms() {
    platforms = [
        { x: 0, y: planetCanvas.height - 20, width: planetCanvas.width, height: 20 },
        { x: 200, y: planetCanvas.height - 120, width: 150, height: 20 },
        { x: 400, y: planetCanvas.height - 200, width: 150, height: 20 },
        { x: 600, y: planetCanvas.height - 150, width: 100, height: 20 }
    ];
}

function createEnemies() {
    enemies = [
        { x: 300, y: planetCanvas.height - 70, width: 40, height: 50, health: 5, type: 'xenomorph', speed: 1, direction: 1 },
        { x: 500, y: planetCanvas.height - 170, width: 40, height: 50, health: 5, type: 'predator', speed: 1.5, direction: -1 },
        { x: 700, y: planetCanvas.height - 120, width: 40, height: 50, health: 5, type: 'xenomorph', speed: 1, direction: 1 }
    ];
}

function planetGameLoop() {
    if (currentState !== GameState.PLANET_PHASE) return;
    
    updatePlanetGame();
    drawPlanetGame();
    
    requestAnimationFrame(planetGameLoop);
}

function updatePlanetGame() {
    // Controles do astronauta
    if (keys['a']) {
        astronaut.x -= astronaut.speed;
        astronaut.facingRight = false;
    }
    if (keys['d']) {
        astronaut.x += astronaut.speed;
        astronaut.facingRight = true;
    }
    if (keys['w'] && astronaut.onGround) {
        astronaut.jumpSpeed = -12;
        astronaut.onGround = false;
    }
    if (keys['s']) {
        // Agachar (reduzir altura)
        astronaut.height = 30;
    } else {
        astronaut.height = 50;
    }
    
    // Física do pulo
    if (!astronaut.onGround) {
        astronaut.jumpSpeed += 0.5; // gravidade
        astronaut.y += astronaut.jumpSpeed;
    }
    
    // Verificar colisão com plataformas
    astronaut.onGround = false;
    platforms.forEach(platform => {
        if (checkCollision(astronaut, platform) && astronaut.jumpSpeed >= 0) {
            astronaut.y = platform.y - astronaut.height;
            astronaut.jumpSpeed = 0;
            astronaut.onGround = true;
        }
    });
    
    // Atualizar balas
    bullets.forEach((bullet, index) => {
        bullet.x += bullet.speed;
        
        // Remover balas que saíram da tela
        if (bullet.x < 0 || bullet.x > planetCanvas.width) {
            bullets.splice(index, 1);
        }
        
        // Verificar colisão com inimigos
        enemies.forEach((enemy, enemyIndex) => {
            if (checkCollision(bullet, enemy)) {
                enemy.health--;
                bullets.splice(index, 1);
                
                if (enemy.health <= 0) {
                    enemies.splice(enemyIndex, 1);
                }
            }
        });
    });
    
    // Atualizar inimigos
    enemies.forEach(enemy => {
        enemy.x += enemy.speed * enemy.direction;
        
        // Inverter direção nas bordas
        if (enemy.x <= 0 || enemy.x >= planetCanvas.width - enemy.width) {
            enemy.direction *= -1;
        }
        
        // Verificar colisão com astronauta
        if (checkCollision(astronaut, enemy)) {
            playerHealth -= 2;
            document.getElementById('playerHealth').textContent = playerHealth;
            
            if (playerHealth <= 0) {
                gameOver();
            }
        }
    });
    
    // Verificar vitória
    if (enemies.length === 0) {
        finalVictory();
    }
}

function drawPlanetGame() {
    // Limpar canvas
    planetCtx.fillStyle = '#2c1810';
    planetCtx.fillRect(0, 0, planetCanvas.width, planetCanvas.height);
    
    // Desenhar plataformas
    planetCtx.fillStyle = '#654321';
    platforms.forEach(platform => {
        planetCtx.fillRect(platform.x, platform.y, platform.width, platform.height);
    });
    
    // Desenhar astronauta
    drawAstronaut();
    
    // Desenhar inimigos
    enemies.forEach(enemy => {
        if (enemy.type === 'xenomorph') {
            drawXenomorph(enemy);
        } else {
            drawPredator(enemy);
        }
    });
    
    // Desenhar balas
    planetCtx.fillStyle = '#00ffff';
    bullets.forEach(bullet => {
        planetCtx.fillRect(bullet.x, bullet.y, bullet.width, bullet.height);
    });
}

function drawAstronaut() {
    // Corpo
    planetCtx.fillStyle = '#ffffff';
    planetCtx.fillRect(astronaut.x, astronaut.y, astronaut.width, astronaut.height);
    
    // Capacete
    planetCtx.fillStyle = '#cccccc';
    planetCtx.fillRect(astronaut.x + 5, astronaut.y, 20, 20);
    
    // Visor
    planetCtx.fillStyle = '#000080';
    planetCtx.fillRect(astronaut.x + 8, astronaut.y + 3, 14, 10);
}

function drawXenomorph(enemy) {
    planetCtx.fillStyle = '#000000';
    planetCtx.fillRect(enemy.x, enemy.y, enemy.width, enemy.height);
    
    // Detalhes
    planetCtx.fillStyle = '#333333';
    planetCtx.fillRect(enemy.x + 5, enemy.y + 5, 30, 10);
}

function drawPredator(enemy) {
    planetCtx.fillStyle = '#8b4513';
    planetCtx.fillRect(enemy.x, enemy.y, enemy.width, enemy.height);
    
    // Máscara
    planetCtx.fillStyle = '#654321';
    planetCtx.fillRect(enemy.x + 5, enemy.y, 30, 15);
}

function shootPlasma() {
    const bullet = {
        x: astronaut.facingRight ? astronaut.x + astronaut.width : astronaut.x,
        y: astronaut.y + 20,
        width: 8,
        height: 4,
        speed: astronaut.facingRight ? 8 : -8
    };
    
    bullets.push(bullet);
}

function finalVictory() {
    currentState = GameState.FINAL_VICTORY;
    showScreen('finalVictoryScreen');
}

function restartGame() {
    currentState = GameState.START;
    spaceTimer = 60;
    playerHealth = 100;
    obstacles = [];
    enemies = [];
    bullets = [];
    showScreen('startScreen');
}

