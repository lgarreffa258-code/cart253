
let player1;
let player2;

let activePlayer = 1;
let selectedCard = -1;
let selectedAttacker = -1;
let gameOver = false;
let winner = "";
let placedThisTurn = false;

// MUSIC
let music;
console.log("SCRIPT FILE LOADED");

function setup() {
  console.log("SETUP RUNNING");
  createCanvas(900, 700);
}
let amp;
let musicStarted = false;

function preload() {
  console.log("PRELOAD STARTED");

  if (typeof loadSound === "undefined") {
    console.log("ERROR: LOADSOUND DOES NOT EXIST");
    return;
  }

  music = loadSound(
    "assets/sounds/inscryption.mp3",
    function () {
      console.log("MUSIC LOADED SUCCESSFULLY");
    },
    function (error) {
      console.log("MUSIC FAILED:", error);
    }
  );

  console.log("MUSIC OBJECT CREATED:", music);
}
function createRandomHand() {
  let possibleCards = [
    { name: "ANIMA WOLF", attack: 2, health: 6 },
    { name: "THE FORSAKEN", attack: 3, health: 5 }
  ];

  let hand = [];

  for (let i = 0; i < 3; i++) {
    let randomIndex = floor(random(possibleCards.length));
    let card = possibleCards[randomIndex];

    hand.push({
      name: card.name,
      attack: card.attack,
      health: card.health,
      maxHealth: card.health,
      hasAttacked: false
    });
  }

  return hand;
}

function setup() {
  createCanvas(900, 700);
  textFont("Georgia");

  amp = new p5.Amplitude();

  if (music && music.isLoaded()) {
    amp.setInput(music);
    music.setVolume(0.5);
  }

  // PLAYER 1
  player1 = {
    name: "PLAYER 1",
    hand: createRandomHand(),
    board: [null, null, null],
    dagger: true
  };

  // PLAYER 2
  player2 = {
    name: "PLAYER 2",
    hand: createRandomHand(),
    board: [null, null, null],
    dagger: true
  };
}

function draw() {
  background(20, 14, 9);

  drawMusicBackground();

  // TITLE
  fill(220);
  noStroke();
  textAlign(CENTER);
  textSize(28);
  text("AFTER HOURS", 450, 35);

  // DRAW PLAYERS
  drawPlayer(player1, 1);
  drawPlayer(player2, 2);

  // TURN INFORMATION
  fill(230, 190, 120);
  textSize(18);
  text("CURRENT TURN: PLAYER " + activePlayer, 450, 350);

  // END TURN BUTTON
  fill(100, 75, 55);
  stroke(180, 140, 90);
  rect(700, 320, 150, 55, 8);

  fill(255);
  noStroke();
  textSize(16);
  text("END TURN", 775, 353);

  // MUSIC INFORMATION
  fill(230, 190, 120);
  textSize(13);
  text("INSCRYPTION MUSIC", 775, 405);

  // INSTRUCTIONS
  fill(190);
  textSize(13);

  if (selectedAttacker !== -1) {
    text("Click an enemy creature to attack it.", 450, 680);
  } else if (selectedCard !== -1) {
    text("Click an empty space to place your card.", 450, 680);
  } else {
    text("Select a card to place, or select one of your creatures to attack.", 450, 680);
  }

  // GAME OVER SCREEN
  if (gameOver) {
    fill(0, 0, 0, 220);
    noStroke();
    rect(0, 0, 900, 700);

    fill(230, 190, 120);
    textAlign(CENTER);
    textSize(42);
    text("GAME OVER", 450, 280);

    fill(255);
    textSize(25);
    text(winner, 450, 340);
  }
}

function drawPlayer(player, playerNumber) {
  let isActive = activePlayer === playerNumber;

  let boardY = playerNumber === 1 ? 190 : 400;
  let handY = playerNumber === 1 ? 85 : 565;

  // PLAYER NAME
  fill(isActive ? color(230, 190, 120) : color(180));
  noStroke();
  textSize(18);
  textAlign(CENTER);
  text(player.name, 450, playerNumber === 1 ? 65 : 540);

  // BOARD SPACES
  for (let i = 0; i < 3; i++) {
    let x = 100 + i * 190;

    stroke(130);
    strokeWeight(1);
    fill(45);
    rect(x, boardY, 150, 110, 8);

    if (player.board[i] !== null) {

      if (isActive && selectedAttacker === i) {
        stroke(255, 210, 100);
        strokeWeight(3);
      } else {
        stroke(130);
        strokeWeight(1);
      }

      drawCard(player.board[i], x + 5, boardY + 5, 140, 100);

    } else {
      noStroke();
      fill(130);
      textSize(13);
      text("EMPTY SPACE", x + 75, boardY + 60);
    }
  }

  // HAND
  for (let i = 0; i < player.hand.length; i++) {
    let x = 100 + i * 130;

    if (isActive && selectedCard === i) {
      stroke(255, 210, 100);
      strokeWeight(3);
    } else {
      stroke(100);
      strokeWeight(1);
    }

    drawCard(player.hand[i], x, handY, 110, 85);
  }

  noStroke();
}

function drawCard(card, x, y, w, h) {
  fill(65, 62, 54);
  rect(x, y, w, h, 6);

  fill(240);
  noStroke();
  textAlign(CENTER);

  textSize(12);
  text(card.name, x + w / 2, y + 22);

  textSize(13);
  text("ATK: " + card.attack, x + w / 2, y + 48);
  text("HP: " + card.health, x + w / 2, y + 68);
}

function mousePressed() {

  if (!musicStarted && music && music.isLoaded()) {
    userStartAudio().then(() => {
      music.loop();
      musicStarted = true;
      console.log("MUSIC STARTED");
    });
  }

  if (gameOver) {
    return;
  }

  let player = activePlayer === 1 ? player1 : player2;
  let opponent = activePlayer === 1 ? player2 : player1;

  // END TURN
  if (mouseX > 700 && mouseX < 850 &&
    mouseY > 320 && mouseY < 375) {

    activePlayer = activePlayer === 1 ? 2 : 1;

    selectedCard = -1;
    selectedAttacker = -1;
    placedThisTurn = false;

    let nextPlayer = activePlayer === 1 ? player1 : player2;

    for (let i = 0; i < 3; i++) {
      if (nextPlayer.board[i] !== null) {
        nextPlayer.board[i].hasAttacked = false;
      }
    }

    return;
  }

  // SELECT CARD FROM HAND
  if (!placedThisTurn) {
    let handY = activePlayer === 1 ? 85 : 565;

    if (mouseY > handY && mouseY < handY + 85) {
      let cardIndex = floor((mouseX - 100) / 130);

      if (cardIndex >= 0 && cardIndex < player.hand.length) {
        selectedCard = cardIndex;
        selectedAttacker = -1;
        return;
      }
    }
  }

  // PLACE CARD ON BOARD
  if (selectedCard !== -1 && !placedThisTurn) {
    let boardY = activePlayer === 1 ? 190 : 400;

    if (mouseY > boardY && mouseY < boardY + 110) {
      let slot = floor((mouseX - 100) / 190);

      if (slot >= 0 && slot < 3) {
        if (player.board[slot] === null) {

          player.board[slot] = player.hand[selectedCard];

          player.hand.splice(selectedCard, 1);

          selectedCard = -1;
          placedThisTurn = true;

          checkGameOver();
          return;
        }
      }
    }
  }

  // SELECT OWN CREATURE
  let ownBoardY = activePlayer === 1 ? 190 : 400;

  if (mouseY > ownBoardY && mouseY < ownBoardY + 110) {
    let slot = floor((mouseX - 100) / 190);

    if (slot >= 0 && slot < 3) {
      let creature = player.board[slot];

      if (creature !== null && !creature.hasAttacked) {
        selectedAttacker = slot;
        selectedCard = -1;
        return;
      }
    }
  }

  // ATTACK ENEMY CREATURE
  let enemyBoardY = activePlayer === 1 ? 400 : 190;

  if (selectedAttacker !== -1 &&
    mouseY > enemyBoardY &&
    mouseY < enemyBoardY + 110) {

    let targetSlot = floor((mouseX - 100) / 190);

    if (targetSlot >= 0 && targetSlot < 3) {
      let attacker = player.board[selectedAttacker];
      let target = opponent.board[targetSlot];

      if (attacker !== null && target !== null) {

        target.health -= attacker.attack;
        attacker.hasAttacked = true;

        if (target.health <= 0) {
          opponent.board[targetSlot] = null;
        }

        selectedAttacker = -1;

        checkGameOver();
        return;
      }
    }
  }
}

// CHECK GAME OVER
function checkGameOver() {
  let player1HasCreatures = false;
  let player2HasCreatures = false;

  for (let i = 0; i < 3; i++) {
    if (player1.board[i] !== null) {
      player1HasCreatures = true;
    }

    if (player2.board[i] !== null) {
      player2HasCreatures = true;
    }
  }

  let noCardsLeft =
    player1.hand.length === 0 &&
    player2.hand.length === 0;

  let playerLost =
    !player1HasCreatures || !player2HasCreatures;

  if (noCardsLeft && playerLost) {
    gameOver = true;

    if (!player1HasCreatures && !player2HasCreatures) {
      winner = "IT'S A TIE!";
    } else if (!player1HasCreatures) {
      winner = "PLAYER 2 WINS!";
    } else {
      winner = "PLAYER 1 WINS!";
    }
  }
}

// BROWN PIXELATED MUSIC BACKGROUND
function drawMusicBackground() {

  let volume = 0;

  if (amp) {
    volume = amp.getLevel();
  }

  let reaction = map(volume, 0, 0.15, 0, 100);
  reaction = constrain(reaction, 0, 100);

  let pixelSize = 12;

  noStroke();

  for (let x = 0; x < width; x += pixelSize) {
    for (let y = 0; y < height; y += pixelSize) {

      let n = noise(
        x * 0.015,
        y * 0.015,
        frameCount * 0.008
      );

      let movement = sin(
        frameCount * 0.025 + n * 10
      ) * reaction;

      let brightness = map(n, 0, 1, 20, 65);
      brightness += movement;
      brightness = constrain(brightness, 5, 130);

      fill(
        brightness + 35,
        brightness * 0.7,
        brightness * 0.4
      );

      rect(x, y, pixelSize, pixelSize);
    }
  }
}

function keyPressed() {
  console.log("MUSIC OBJECT:", music);

  if (!music) {
    console.log("MUSIC IS UNDEFINED");
    return;
  }

  console.log("IS LOADED:", music.isLoaded());

  userStartAudio();

  if (music.isLoaded()) {
    music.setVolume(1);
    music.loop();
    musicStarted = true;
    console.log("STARTING MUSIC");
  }
}