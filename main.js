const WIDTH = 960;
const HEIGHT = 540;
const PLAYER_SPEED = 250;
const JUMP_VELOCITY = -560;

const config = {
  type: Phaser.AUTO,
  parent: 'game-container',
  width: WIDTH,
  height: HEIGHT,
  backgroundColor: '#07111f',
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { y: 980 },
      debug: false
    }
  },
  scene: {
    preload,
    create,
    update
  }
};

const game = new Phaser.Game(config);
window.marioCloneGame = game;

const playerSpriteSheets = [
  { key: 'mask-double-jump', path: 'assets/images/Mask Dude/Double jump (32x32).png', frameRate: 10, repeat: 0 },
  { key: 'mask-fall', path: 'assets/images/Mask Dude/Fall (32x32).png', frameRate: 1, repeat: -1 },
  { key: 'mask-hit', path: 'assets/images/Mask Dude/Hit (32x32).png', frameRate: 8, repeat: 0 },
  { key: 'mask-idle', path: 'assets/images/Mask Dude/Idle (32x32).png', frameRate: 10, repeat: -1 },
  { key: 'mask-jump', path: 'assets/images/Mask Dude/Jump (32x32).png', frameRate: 1, repeat: -1 },
  { key: 'mask-run', path: 'assets/images/Mask Dude/Run (32x32).png', frameRate: 12, repeat: -1 },
  { key: 'mask-wall-jump', path: 'assets/images/Mask Dude/Wall jump (32x32).png', frameRate: 8, repeat: 0 }
];

let sceneRef;
let player;
let cursors;
let jumpKey;
let restartKey;
let platforms;
let stars;
let enemies;
let backgroundLayer;
let scoreText;
let levelText;
let statusText;
let currentPlayerAnimation;
let score = 0;
let level = 1;
let starsRemaining = 0;
let gameState = 'playing';

function preload() {
  playerSpriteSheets.forEach(({ key, path }) => {
    this.load.spritesheet(key, path, { frameWidth: 32, frameHeight: 32 });
  });

  this.load.spritesheet('enemy', 'assets/images/enemy(32x32).png', {
    frameWidth: 32,
    frameHeight: 32
  });
}

function create() {
  sceneRef = this;

  createGeneratedTextures(this);
  createPlayerAnimations(this);
  createEnemyAnimation(this);

  scoreText = this.add.text(24, 18, '', hudTextStyle(22)).setDepth(20);
  levelText = this.add.text(WIDTH - 24, 18, '', hudTextStyle(22)).setOrigin(1, 0).setDepth(20);
  statusText = this.add.text(WIDTH / 2, HEIGHT / 2, '', {
    fontFamily: 'Arial, sans-serif',
    fontSize: '42px',
    fontStyle: 'bold',
    color: '#ffffff',
    align: 'center',
    stroke: '#111827',
    strokeThickness: 8
  }).setOrigin(0.5).setDepth(30).setVisible(false);

  cursors = this.input.keyboard.createCursorKeys();
  jumpKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
  restartKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.R);

  generateLevel(this);

  window.marioCloneDebug = {
    getState: () => ({ score, level, starsRemaining, gameState }),
    collectAllStarsForTest: () => {
      stars.children.getArray().slice().forEach((star) => collectStar(sceneRef, player, star));
    },
    triggerGameOverForTest: () => handleEnemyCollision(sceneRef, player, enemies.children.getArray()[0])
  };
}

function update() {
  if (!player) {
    return;
  }

  if (gameState !== 'playing') {
    player.body.setVelocityX(0);

    if (Phaser.Input.Keyboard.JustDown(restartKey)) {
      restartGame(sceneRef);
    }

    return;
  }

  handlePlayerMovement();
  updatePlayerAnimation();
  updateEnemyMovement();
}

function generateLevel(scene) {
  gameState = 'playing';
  currentPlayerAnimation = undefined;
  statusText.setVisible(false);

  if (backgroundLayer) {
    backgroundLayer.destroy(true);
  }

  if (platforms) {
    platforms.children.iterate((platform) => {
      if (platform && platform.shadow) {
        platform.shadow.destroy();
      }
    });
    platforms.clear(true, true);
  }

  if (stars) {
    stars.clear(true, true);
  }

  if (enemies) {
    enemies.clear(true, true);
  }

  drawModernBackground(scene);

  platforms = scene.physics.add.staticGroup();
  stars = scene.physics.add.group({ allowGravity: false, immovable: true });
  enemies = scene.physics.add.group({ allowGravity: true, bounceX: 1, collideWorldBounds: true });

  const platformData = createPlatforms(scene);
  createStars(scene, platformData);
  createEnemies(scene, platformData);
  createPlayer(scene);

  scene.physics.add.collider(player, platforms);
  scene.physics.add.collider(enemies, platforms);
  scene.physics.add.overlap(player, stars, (activePlayer, star) => collectStar(scene, activePlayer, star), null, scene);
  scene.physics.add.overlap(player, enemies, (activePlayer, enemy) => handleEnemyCollision(scene, activePlayer, enemy), null, scene);

  updateHud();
}

function drawModernBackground(scene) {
  backgroundLayer = scene.add.container(0, 0).setDepth(-10);

  const sky = scene.add.rectangle(WIDTH / 2, HEIGHT / 2, WIDTH, HEIGHT, 0x081225);
  const horizon = scene.add.rectangle(WIDTH / 2, HEIGHT * 0.72, WIDTH, HEIGHT * 0.58, 0x10204a, 0.9);
  const glowOne = scene.add.circle(160, 120, 120, 0x00f5d4, 0.16);
  const glowTwo = scene.add.circle(780, 90, 150, 0xff4d6d, 0.14);

  backgroundLayer.add([sky, horizon, glowOne, glowTwo]);

  for (let i = 0; i < 18; i += 1) {
    backgroundLayer.add(scene.add.circle(
      Phaser.Math.Between(20, WIDTH - 20),
      Phaser.Math.Between(25, 260),
      Phaser.Math.Between(1, 3),
      0xffffff,
      Phaser.Math.FloatBetween(0.35, 0.85)
    ));
  }

  for (let i = 0; i < 9; i += 1) {
    const buildingWidth = Phaser.Math.Between(58, 105);
    const buildingHeight = Phaser.Math.Between(75, 175);
    const x = i * 115 + Phaser.Math.Between(0, 35);
    const building = scene.add.rectangle(x, HEIGHT - 52 - buildingHeight / 2, buildingWidth, buildingHeight, 0x111936, 0.78);
    backgroundLayer.add(building);
  }
}

function createPlatforms(scene) {
  const platformData = [];
  const ground = addPlatform(scene, WIDTH / 2, HEIGHT - 26, WIDTH - 60, 52, 0x1dd1a1);
  platformData.push({ x: ground.x, y: ground.y, width: ground.width, isGround: true });

  const platformCount = Phaser.Math.Clamp(4 + Math.floor(level * 0.65), 4, 9);
  const rowYs = [430, 360, 300, 240, 185, 135];

  for (let i = 0; i < platformCount; i += 1) {
    const y = rowYs[i % rowYs.length] + Phaser.Math.Between(-14, 14);
    const x = Phaser.Math.Between(120, WIDTH - 120);
    const width = Phaser.Math.Between(118, 220);
    const color = i % 2 === 0 ? 0x5f6fff : 0x00f5d4;
    const platform = addPlatform(scene, x, y, width, 22, color);
    platformData.push({ x: platform.x, y: platform.y, width: platform.width, isGround: false });
  }

  platforms.refresh();
  return platformData;
}

function addPlatform(scene, x, y, width, height, color) {
  const shadow = scene.add.rectangle(x + 6, y + 8, width, height, 0x050816, 0.45).setDepth(1);
  const platform = scene.add.rectangle(x, y, width, height, color).setDepth(2);
  platform.setStrokeStyle(2, 0xffffff, 0.3);
  platform.shadow = shadow;
  platforms.add(platform);
  return platform;
}

function createStars(scene, platformData) {
  const collectableCount = Phaser.Math.Clamp(5 + level, 5, 15);
  starsRemaining = collectableCount;

  for (let i = 0; i < collectableCount; i += 1) {
    const platform = Phaser.Utils.Array.GetRandom(platformData);
    const x = Phaser.Math.Clamp(
      platform.x + Phaser.Math.Between(-platform.width / 2 + 24, platform.width / 2 - 24),
      32,
      WIDTH - 32
    );
    const y = platform.isGround ? HEIGHT - 88 : platform.y - 34;
    const star = stars.create(x, y, 'star');
    star.setDepth(8);
    star.body.setAllowGravity(false);
    star.body.setCircle(12);
    star.setData('baseY', y);

    scene.tweens.add({
      targets: star,
      y: y - 8,
      duration: Phaser.Math.Between(850, 1250),
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });
  }
}

function createEnemies(scene, platformData) {
  const enemyCount = Phaser.Math.Clamp(1 + Math.floor(level * 0.55), 1, 7);
  const safePlatforms = platformData.filter((platform) => !platform.isGround);
  const spawnPlatforms = safePlatforms.length > 0 ? safePlatforms : platformData;

  for (let i = 0; i < enemyCount; i += 1) {
    const platform = Phaser.Utils.Array.GetRandom(spawnPlatforms);
    const enemy = enemies.create(platform.x, platform.y - 38, 'enemy');
    const speed = Phaser.Math.Between(55, 105) + level * 6;

    enemy.setScale(1.45);
    enemy.setDepth(9);
    enemy.setCollideWorldBounds(true);
    enemy.setBounce(1, 0);
    enemy.body.setSize(20, 24);
    enemy.body.setOffset(6, 8);
    enemy.setVelocityX(Math.random() > 0.5 ? speed : -speed);
    enemy.setData('speed', speed);

    if (scene.anims.exists('enemy-walk')) {
      enemy.play('enemy-walk');
    }
  }
}

function createPlayer(scene) {
  player = scene.physics.add.sprite(72, HEIGHT - 110, 'mask-idle');
  player.setScale(2);
  player.setDepth(10);
  player.setCollideWorldBounds(true);
  player.body.setSize(18, 28);
  player.body.setOffset(7, 4);
  safePlayPlayerAnimation('mask-idle');
}

function createGeneratedTextures(scene) {
  if (!scene.textures.exists('star')) {
    const starGraphics = scene.add.graphics();
    starGraphics.fillStyle(0xffd166, 1);
    starGraphics.lineStyle(2, 0xffffff, 0.8);
    starGraphics.beginPath();

    for (let i = 0; i < 10; i += 1) {
      const radius = i % 2 === 0 ? 14 : 6;
      const angle = -Math.PI / 2 + i * Math.PI / 5;
      const x = 16 + Math.cos(angle) * radius;
      const y = 16 + Math.sin(angle) * radius;

      if (i === 0) {
        starGraphics.moveTo(x, y);
      } else {
        starGraphics.lineTo(x, y);
      }
    }

    starGraphics.closePath();
    starGraphics.fillPath();
    starGraphics.strokePath();
    starGraphics.generateTexture('star', 32, 32);
    starGraphics.destroy();
  }
}

function createPlayerAnimations(scene) {
  playerSpriteSheets.forEach(({ key, frameRate, repeat }) => {
    const frames = ensureTextureFrames(scene, key);

    if (frames.length === 0 || scene.anims.exists(key)) {
      return;
    }

    scene.anims.create({ key, frames, frameRate, repeat });
  });
}

function createEnemyAnimation(scene) {
  const frames = ensureTextureFrames(scene, 'enemy');

  if (frames.length === 0 || scene.anims.exists('enemy-walk')) {
    return;
  }

  scene.anims.create({
    key: 'enemy-walk',
    frames,
    frameRate: 11,
    repeat: -1
  });
}

function ensureTextureFrames(scene, key) {
  if (!scene.textures.exists(key)) {
    console.warn(`Using fallback behavior because ${key} was not loaded.`);
    return [];
  }

  return scene.textures
    .get(key)
    .getFrameNames()
    .filter((frame) => frame !== '__BASE')
    .map((frame) => ({ key, frame }));
}

function handlePlayerMovement() {
  const isMovingLeft = cursors.left.isDown;
  const isMovingRight = cursors.right.isDown;
  const didPressJump = Phaser.Input.Keyboard.JustDown(cursors.up) || Phaser.Input.Keyboard.JustDown(jumpKey);

  player.body.setVelocityX(0);

  if (isMovingLeft) {
    player.body.setVelocityX(-PLAYER_SPEED);
    player.setFlipX(true);
  } else if (isMovingRight) {
    player.body.setVelocityX(PLAYER_SPEED);
    player.setFlipX(false);
  }

  if (didPressJump && player.body.blocked.down) {
    player.body.setVelocityY(JUMP_VELOCITY);
  }
}

function updateEnemyMovement() {
  enemies.children.iterate((enemy) => {
    if (!enemy || !enemy.body) {
      return;
    }

    const speed = enemy.getData('speed') || 80;

    if (enemy.body.blocked.left) {
      enemy.setVelocityX(speed);
    } else if (enemy.body.blocked.right) {
      enemy.setVelocityX(-speed);
    } else if (Math.abs(enemy.body.velocity.x) < 1) {
      enemy.setVelocityX(Math.random() > 0.5 ? speed : -speed);
    }

    enemy.setFlipX(enemy.body.velocity.x < 0);
  });
}

function collectStar(scene, activePlayer, star) {
  if (!star.active || gameState !== 'playing') {
    return;
  }

  star.disableBody(true, true);
  score += 10;
  starsRemaining -= 1;
  updateHud();

  scene.tweens.add({
    targets: activePlayer,
    scaleX: 2.18,
    scaleY: 2.18,
    duration: 70,
    yoyo: true
  });

  if (starsRemaining <= 0) {
    showWinMessage(scene);
  }
}

function handleEnemyCollision(scene, activePlayer, enemy) {
  if (gameState !== 'playing' || !enemy) {
    return;
  }

  gameState = 'game-over';
  activePlayer.setTint(0xff4d6d);
  activePlayer.body.setVelocity(0, 0);
  activePlayer.body.enable = false;
  scene.physics.pause();

  statusText
    .setText('GAME OVER\nPress R to retry level')
    .setColor('#ff4d6d')
    .setVisible(true);
}

function showWinMessage(scene) {
  gameState = 'level-complete';
  score += 50 + level * 15;
  updateHud();

  statusText
    .setText(`LEVEL ${level} CLEAR!\nNext level incoming...`)
    .setColor('#00f5d4')
    .setVisible(true);

  scene.time.delayedCall(1600, () => startNextLevel(scene));
}

function startNextLevel(scene) {
  level += 1;
  scene.physics.resume();
  generateLevel(scene);
}

function restartGame(scene) {
  scene.physics.resume();
  score = Math.max(0, score - 20);
  generateLevel(scene);
}

function updateHud() {
  scoreText.setText(`Score ${score}  |  Stars ${starsRemaining}`);
  levelText.setText(`Level ${level}`);
}

function safePlayPlayerAnimation(animationKey) {
  if (!player || currentPlayerAnimation === animationKey || !player.scene.anims.exists(animationKey)) {
    return;
  }

  player.play(animationKey, true);
  currentPlayerAnimation = animationKey;
}

function updatePlayerAnimation() {
  if (!player.body.blocked.down) {
    safePlayPlayerAnimation(player.body.velocity.y < 0 ? 'mask-jump' : 'mask-fall');
    return;
  }

  if (player.body.velocity.x !== 0) {
    safePlayPlayerAnimation('mask-run');
    return;
  }

  safePlayPlayerAnimation('mask-idle');
}

function hudTextStyle(fontSize) {
  return {
    fontFamily: 'Arial, sans-serif',
    fontSize: `${fontSize}px`,
    fontStyle: 'bold',
    color: '#f8fbff',
    stroke: '#07111f',
    strokeThickness: 5
  };
}
