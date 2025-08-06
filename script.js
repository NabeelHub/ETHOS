const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const overlay = document.getElementById("overlay");
const restartButton = document.getElementById("restartButton");

const lanePositions = [150, 300, 450];
let player, coins, obstacles, score, gameOver, speed, gravity;

const playerImage = new Image();
playerImage.src = "assets/eth-icon.png";

playerImage.onload = function () {
  initGame();
};

function initGame() {
  player = {
    x: lanePositions[1],
    y: 300,
    width: 40,
    height: 40,
    lane: 1,
    velocityY: 0,
    jumping: false
  };

  coins = [];
  obstacles = [];
  score = 0;
  gameOver = false;
  speed = 4;
  gravity = 1.2;

  overlay.textContent = "Ethereum_OS Surfer — Tap or Swipe to Move, Jump to Collect ETH/$AIR";
  restartButton.style.display = "none";

  requestAnimationFrame(update);
}

function spawnCoin() {
  coins.push({
    x: canvas.width,
    y: 300,
    width: 20,
    height: 20,
    lane: Math.floor(Math.random() * 3)
  });
}

function spawnObstacle() {
  obstacles.push({
    x: canvas.width,
    y: 320,
    width: 30,
    height: 40,
    lane: Math.floor(Math.random() * 3)
  });
}

let frame = 0;
function update() {
  if (gameOver) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  frame++;
  if (frame % 90 === 0) spawnCoin();
  if (frame % 130 === 0) spawnObstacle();

  player.y += player.velocityY;
  if (player.y < 300) {
    player.velocityY += gravity;
  } else {
    player.y = 300;
    player.velocityY = 0;
    player.jumping = false;
  }

  ctx.drawImage(playerImage, player.x - 20, player.y - 20, player.width, player.height);

  for (let i = coins.length - 1; i >= 0; i--) {
    const coin = coins[i];
    coin.x -= speed;
    ctx.fillStyle = "#00ffff";
    ctx.beginPath();
    ctx.arc(coin.x, 320, 10, 0, Math.PI * 2);
    ctx.fill();

    if (Math.abs(player.x - coin.x) < 25 && Math.abs(player.y - 300) < 25 && coin.lane === player.lane) {
      score++;
      coins.splice(i, 1);
    } else if (coin.x < 0) {
      coins.splice(i, 1);
    }
  }

  for (let i = obstacles.length - 1; i >= 0; i--) {
    const obs = obstacles[i];
    obs.x -= speed;
    ctx.fillStyle = "#ff0033";
    ctx.fillRect(obs.x, 320, obs.width, obs.height);

    if (Math.abs(player.x - obs.x) < 25 && Math.abs(player.y - 300) < 25 && obs.lane === player.lane) {
      gameOver = true;
      overlay.textContent = `Game Over — Score: ${score}`;
      restartButton.style.display = "block";
    }

    if (obs.x < 0) obstacles.splice(i, 1);
  }

  ctx.fillStyle = "#00ffcc";
  ctx.font = "20px monospace";
  ctx.fillText(`Score: ${score}`, 10, 30);

  requestAnimationFrame(update);
}

document.addEventListener("keydown", (e) => {
  if ((e.code === "ArrowLeft" || e.key === "a") && player.lane > 0) {
    player.lane--;
    player.x = lanePositions[player.lane];
  }
  if ((e.code === "ArrowRight" || e.key === "d") && player.lane < 2) {
    player.lane++;
    player.x = lanePositions[player.lane];
  }
  if ((e.code === "ArrowUp" || e.key === "w" || e.code === "Space") && !player.jumping) {
    player.velocityY = -18;
    player.jumping = true;
  }
});

// Touch controls
canvas.addEventListener("touchstart", (e) => {
  const touchX = e.touches[0].clientX;
  if (touchX < canvas.width / 3 && player.lane > 0) {
    player.lane--;
    player.x = lanePositions[player.lane];
  } else if (touchX > canvas.width * 2 / 3 && player.lane < 2) {
    player.lane++;
    player.x = lanePositions[player.lane];
  } else if (!player.jumping) {
    player.velocityY = -18;
    player.jumping = true;
  }
});