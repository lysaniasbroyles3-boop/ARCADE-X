
"use strict";

/* =========================================
   ARCADE X — MAIN APPLICATION
========================================= */

const $ = id => document.getElementById(id);

const gameList = [
  {id:"mech",name:"MECH ASSAULT",category:"Action",icon:"AX-01",description:"Control a futuristic mech and survive enemy waves.",colors:["#102b67","#792cff"],playable:true},
  {id:"velocity",name:"VELOCITY RUSH",category:"Racing",icon:"VR",description:"Race through a futuristic neon city.",colors:["#082e52","#00c9ff"]},
  {id:"shadow",name:"SHADOW QUEST",category:"Adventure",icon:"SQ",description:"Explore a mysterious world.",colors:["#291348","#a64cff"]},
  {id:"galaxy",name:"GALAXY WARS",category:"Action",icon:"GW",description:"Defend the galaxy from incoming threats.",colors:["#11134a","#5c5cff"]},
  {id:"cyber",name:"CYBER RUNNER",category:"Adventure",icon:"CR",description:"Run through a futuristic digital world.",colors:["#102d36","#21e5c4"]},
  {id:"drift",name:"NEON DRIFT",category:"Racing",icon:"ND",description:"Master high-speed futuristic racing.",colors:["#391047","#ff42b9"]},
  {id:"titan",name:"TITAN DEFENSE",category:"Strategy",icon:"TD",description:"Build a defense against robot waves.",colors:["#17294e","#448dff"]},
  {id:"sky",name:"SKY BREAKER",category:"Action",icon:"SB",description:"Take to the skies in an arcade adventure.",colors:["#083c55","#20caff"]},
  {id:"crystal",name:"CRYSTAL CAVES",category:"Adventure",icon:"CC",description:"Explore mysterious underground caves.",colors:["#321b55","#ba6aff"]},
  {id:"turbo",name:"TURBO CIRCUIT",category:"Racing",icon:"TC",description:"Compete on high-speed circuits.",colors:["#54210e","#ff8d32"]},
  {id:"pixel",name:"PIXEL LEGENDS",category:"Adventure",icon:"PL",description:"Enter a retro-inspired adventure.",colors:["#172c3b","#45e9a8"]},
  {id:"nova",name:"NOVA STRIKE",category:"Action",icon:"NS",description:"Experience a futuristic arcade challenge.",colors:["#30114c","#e34fff"]},
  {id:"kingdom",name:"KINGDOM BUILDER",category:"Strategy",icon:"KB",description:"Plan and expand your own kingdom.",colors:["#423016","#ffc45d"]},
  {id:"overdrive",name:"OVERDRIVE",category:"Racing",icon:"OD",description:"Push your racing skills to the limit.",colors:["#163a3c","#35f5c4"]},
  {id:"deep",name:"DEEP FRONTIER",category:"Adventure",icon:"DF",description:"Discover a world beyond the stars.",colors:["#112c4d","#569aff"]},
  {id:"storm",name:"STORM FORCE",category:"Action",icon:"SF",description:"Enter a challenging arcade arena.",colors:["#25244b","#a16aff"]},
  {id:"tactics",name:"TACTICAL COMMAND",category:"Strategy",icon:"TX",description:"Think ahead and plan your next move.",colors:["#17362b","#43d68e"]},
  {id:"hyper",name:"HYPER RACE",category:"Racing",icon:"HR",description:"Race through colorful sci-fi tracks.",colors:["#43204b","#ff55e5"]},
  {id:"lost",name:"LOST PLANET",category:"Adventure",icon:"LP",description:"Explore an unknown alien world.",colors:["#183e38","#63e8a0"]},
  {id:"quantum",name:"QUANTUM BREAK",category:"Action",icon:"QB",description:"Enter a high-energy science-fiction world.",colors:["#29214f","#8c7bff"]}
];

let activeFilter = "All";

function loadStats() {
  try {
    return JSON.parse(localStorage.getItem("arcadex_stats")) || {
      gamesPlayed:0,
      bestScore:0,
      highScores:{}
    };
  } catch {
    return {gamesPlayed:0,bestScore:0,highScores:{}};
  }
}

let stats = loadStats();

function saveStats() {
  localStorage.setItem("arcadex_stats",JSON.stringify(stats));
}

function renderGames() {
  const grid = $("games-grid");
  const search = $("game-search").value.toLowerCase();

  const filtered = gameList.filter(game => {
    const categoryMatch =
      activeFilter === "All" || game.category === activeFilter;

    const searchMatch =
      game.name.toLowerCase().includes(search) ||
      game.description.toLowerCase().includes(search);

    return categoryMatch && searchMatch;
  });

  grid.innerHTML = "";

  if (!filtered.length) {
    grid.innerHTML = '<p class="empty-games">NO GAMES FOUND.</p>';
    return;
  }

  filtered.forEach(game => {
    const card = document.createElement("article");
    card.className = "game-card";

    const art = document.createElement("div");
    art.className = "game-art";
    art.style.background =
      `radial-gradient(circle, ${game.colors[1]}55, transparent 70%), linear-gradient(135deg, ${game.colors[0]}, #09091b)`;

    const artText = document.createElement("span");
    artText.textContent = game.icon;
    art.appendChild(artText);

    const info = document.createElement("div");
    info.className = "game-card-info";

    const heading = document.createElement("h3");
    heading.textContent = game.name;

    const description = document.createElement("p");
    description.textContent = game.description;

    const bottom = document.createElement("div");
    bottom.className = "card-bottom";

    const category = document.createElement("span");
    category.className = "card-category";
    category.textContent = game.category.toUpperCase();

    const button = document.createElement("button");
    button.className = "card-play";
    button.textContent = game.playable ? "PLAY ↗" : "COMING SOON";
    button.disabled = !game.playable;

    if (game.playable) {
      button.addEventListener("click",openGame);
    }

    bottom.append(category,button);
    info.append(heading,description,bottom);
    card.append(art,info);
    grid.appendChild(card);
  });
}

function updateProfile() {
  $("games-played").textContent = stats.gamesPlayed;
  $("best-score").textContent = stats.bestScore;
}

document.querySelectorAll(".filter-btn").forEach(button => {
  button.addEventListener("click",() => {
    document.querySelectorAll(".filter-btn").forEach(b =>
      b.classList.remove("selected")
    );

    button.classList.add("selected");
    activeFilter = button.dataset.filter;
    renderGames();
  });
});

$("game-search").addEventListener("input",renderGames);

document.querySelectorAll('[data-play="mech"]').forEach(button => {
  button.addEventListener("click",openGame);
});

renderGames();
updateProfile();

/* =========================================
   MECH ASSAULT — GAME ENGINE
========================================= */

const canvas = $("game-canvas");
const ctx = canvas.getContext("2d");

const W = canvas.width;
const H = canvas.height;

let running = false;
let paused = false;
let animationId = null;
let lastTime = 0;
let score = 0;
let wave = 1;
let health = 100;
let spawnTimer = 0;
let shotTimer = 0;
let screenShake = 0;
let gameOver = false;

let player;
let enemies = [];
let bullets = [];
let particles = [];
let stars = [];

const keys = {};

const random = (min,max) => Math.random()*(max-min)+min;

function makeStars() {
  stars = Array.from({length:130},() => ({
    x:random(0,W),
    y:random(0,H),
    size:random(.5,2.5),
    speed:random(15,80),
    alpha:random(.2,.9)
  }));
}

makeStars();

function resetGame() {
  score = 0;
  wave = 1;
  health = 100;
  spawnTimer = 0;
  shotTimer = 0;
  screenShake = 0;
  gameOver = false;

  enemies = [];
  bullets = [];
  particles = [];

  player = {
    x:W/2,
    y:H-105,
    speed:350,
    angle:0,
    invincible:0,
    shield:100
  };

  updateHUD();
}

function updateHUD() {
  $("score").textContent = score;
  $("wave").textContent = wave;
  $("health").textContent = Math.max(0,Math.ceil(health));
  $("high-score").textContent =
    stats.highScores.mech || 0;
}

function openGame() {
  $("game-modal").classList.add("open");
  $("game-overlay").classList.remove("hidden");
  $("pause-overlay").classList.add("hidden");

  running = false;
  paused = false;

  cancelAnimationFrame(animationId);

  resetGame();
  drawGame();
}

function closeGame() {
  running = false;
  paused = false;

  cancelAnimationFrame(animationId);

  $("game-modal").classList.remove("open");
  $("pause-overlay").classList.add("hidden");
}

$("close-game").addEventListener("click",closeGame);

$("game-modal").addEventListener("click",e => {
  if (e.target === $("game-modal")) closeGame();
});

function startGame() {
  resetGame();

  running = true;
  paused = false;

  $("game-overlay").classList.add("hidden");
  $("pause-overlay").classList.add("hidden");

  lastTime = performance.now();
  cancelAnimationFrame(animationId);
  animationId = requestAnimationFrame(gameLoop);
}

$("start-game").addEventListener("click",startGame);

$("resume-game").addEventListener("click",() => {
  if (!gameOver) {
    paused = false;
    $("pause-overlay").classList.add("hidden");
    lastTime = performance.now();
    animationId = requestAnimationFrame(gameLoop);
  }
});

function togglePause() {
  if (!running || gameOver) return;

  paused = !paused;

  if (paused) {
    $("pause-overlay").classList.remove("hidden");
    cancelAnimationFrame(animationId);
  } else {
    $("pause-overlay").classList.add("hidden");
    lastTime = performance.now();
    animationId = requestAnimationFrame(gameLoop);
  }
}

/* KEYBOARD */

window.addEventListener("keydown",e => {
  const key = e.key === " " ? "Space" : e.key;

  if (["ArrowUp","ArrowDown","ArrowLeft","ArrowRight","Space"].includes(key)) {
    e.preventDefault();
  }

  keys[key] = true;

  if (key.toLowerCase() === "p") {
    togglePause();
  }

  if (key === "Escape" && $("game-modal").classList.contains("open")) {
    closeGame();
  }
});

window.addEventListener("keyup",e => {
  const key = e.key === " " ? "Space" : e.key;
  keys[key] = false;
});

/* TOUCH CONTROLS */

document.querySelectorAll("[data-key]").forEach(button => {
  const key = button.dataset.key;

  button.addEventListener("pointerdown",e => {
    e.preventDefault();
    keys[key] = true;
  });

  ["pointerup","pointerleave","pointercancel"].forEach(event => {
    button.addEventListener(event,() => {
      keys[key] = false;
    });
  });
});

/* PARTICLES */

function burst(x,y,color,count=12) {
  for (let i=0;i<count;i++) {
    const angle=random(0,Math.PI*2);
    const speed=random(45,240);

    particles.push({
      x,y,
      vx:Math.cos(angle)*speed,
      vy:Math.sin(angle)*speed,
      life:random(.25,.8),
      maxLife:.8,
      size:random(2,5),
      color
    });
  }
}

/* MECH DRAWING */

function drawMech(x,y,scale=1) {
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(scale,scale);

  ctx.shadowColor="#20caff";
  ctx.shadowBlur=15;

  // Legs
  const metal = ctx.createLinearGradient(-30,0,30,0);
  metal.addColorStop(0,"#1a315a");
  metal.addColorStop(.5,"#a6c6e8");
  metal.addColorStop(1,"#263a65");

  ctx.fillStyle=metal;

  ctx.beginPath();
  ctx.moveTo(-25,25);
  ctx.lineTo(-5,25);
  ctx.lineTo(-9,66);
  ctx.lineTo(-35,72);
  ctx.lineTo(-40,58);
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(5,25);
  ctx.lineTo(25,25);
  ctx.lineTo(40,58);
  ctx.lineTo(35,72);
  ctx.lineTo(9,66);
  ctx.fill();

  // Feet
  ctx.fillStyle="#23375b";
  ctx.fillRect(-44,65,31,10);
  ctx.fillRect(13,65,31,10);

  // Arms
  ctx.fillStyle="#456b9d";
  ctx.fillRect(-52,-24,19,59);
  ctx.fillRect(33,-24,19,59);

  // Shoulder armor
  ctx.fillStyle=metal;
  ctx.beginPath();
  ctx.moveTo(-52,-40);
  ctx.lineTo(-25,-45);
  ctx.lineTo(-24,-13);
  ctx.lineTo(-57,-8);
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(52,-40);
  ctx.lineTo(25,-45);
  ctx.lineTo(24,-13);
  ctx.lineTo(57,-8);
  ctx.fill();

  // Main body
  const body = ctx.createLinearGradient(-35,-40,35,35);
  body.addColorStop(0,"#c8e6ff");
  body.addColorStop(.3,"#597eae");
  body.addColorStop(1,"#162a4d");

  ctx.fillStyle=body;
  ctx.beginPath();
  ctx.moveTo(-30,-40);
  ctx.lineTo(-22,-53);
  ctx.lineTo(22,-53);
  ctx.lineTo(30,-40);
  ctx.lineTo(25,30);
  ctx.lineTo(-25,30);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle="#56dfff";
  ctx.lineWidth=2;
  ctx.stroke();

  // Glowing energy core
  const core=ctx.createRadialGradient(0,-15,2,0,-15,18);
  core.addColorStop(0,"#ffffff");
  core.addColorStop(.3,"#23eaff");
  core.addColorStop(1,"#0875ff00");

  ctx.fillStyle=core;
  ctx.beginPath();
  ctx.arc(0,-15,18,0,Math.PI*2);
  ctx.fill();

  // Cockpit/head
  ctx.fillStyle="#829fcb";
  ctx.beginPath();
  ctx.moveTo(-18,-50);
  ctx.lineTo(-13,-76);
  ctx.lineTo(13,-76);
  ctx.lineTo(18,-50);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle="#17dfff";
  ctx.shadowBlur=20;
  ctx.fillRect(-13,-64,26,5);

  // Weapon barrels
  ctx.fillStyle="#b4c9e5";
  ctx.fillRect(-47,-23,8,33);
  ctx.fillRect(39,-23,8,33);

  ctx.fillStyle="#21dfff";
  ctx.fillRect(-48,5,10,5);
  ctx.fillRect(38,5,10,5);

  // Energy exhaust
  ctx.fillStyle="#17baff";
  ctx.shadowBlur=25;
  ctx.fillRect(-25,32,9,13);
  ctx.fillRect(16,32,9,13);

  ctx.restore();
}

/* ENEMY DRONES */

function spawnEnemy() {
  const size=random(17,29);

  enemies.push({
    x:random(45,W-45),
    y:-40,
    size,
    speed:random(75,125)+wave*9,
    hp:wave>3?2:1,
    maxHp:wave>3?2:1,
    phase:random(0,Math.PI*2),
    angle:0
  });
}

function drawEnemy(enemy) {
  ctx.save();
  ctx.translate(enemy.x,enemy.y);
  ctx.rotate(Math.sin(enemy.phase)*.15);

  ctx.shadowColor="#d04aff";
  ctx.shadowBlur=18;

  ctx.fillStyle="#39205e";
  ctx.beginPath();
  ctx.moveTo(0,-enemy.size);
  ctx.lineTo(enemy.size*1.4,-4);
  ctx.lineTo(enemy.size,enemy.size*.8);
  ctx.lineTo(0,enemy.size);
  ctx.lineTo(-enemy.size,enemy.size*.8);
  ctx.lineTo(-enemy.size*1.4,-4);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle="#d85dff";
  ctx.lineWidth=2;
  ctx.stroke();

  ctx.fillStyle="#ff5eeb";
  ctx.shadowBlur=22;
  ctx.fillRect(-8,-3,16,5);

  ctx.fillStyle="#9b56ff";
  ctx.fillRect(-enemy.size*1.5,5,enemy.size*3,3);

  ctx.restore();

  if (enemy.hp<enemy.maxHp) {
    ctx.fillStyle="#321b49";
    ctx.fillRect(enemy.x-18,enemy.y-enemy.size-10,36,4);
    ctx.fillStyle="#dd59ff";
    ctx.fillRect(enemy.x-18,enemy.y-enemy.size-10,
      36*(enemy.hp/enemy.maxHp),4);
  }
}

/* LASER FIRE */

function fireBullet() {
  if (!player) return;

  bullets.push({
    x:player.x-15,
    y:player.y-52,
    vx:-25,
    vy:-720,
    life:1.2
  });

  bullets.push({
    x:player.x+15,
    y:player.y-52,
    vx:25,
    vy:-720,
    life:1.2
  });

  burst(player.x,player.y-55,"#24dfff",2);
}

/* BACKGROUND */

function drawBackground(dt=0) {
  const gradient=ctx.createLinearGradient(0,0,0,H);
  gradient.addColorStop(0,"#080b22");
  gradient.addColorStop(.6,"#11102f");
  gradient.addColorStop(1,"#090c20");

  ctx.fillStyle=gradient;
  ctx.fillRect(0,0,W,H);

  // Stars
  stars.forEach(star => {
    if (dt) {
      star.y += star.speed*dt;
      if (star.y>H) {
        star.y=0;
        star.x=random(0,W);
      }
    }

    ctx.globalAlpha=star.alpha;
    ctx.fillStyle="#b6e9ff";
    ctx.fillRect(star.x,star.y,star.size,star.size);
  });

  ctx.globalAlpha=1;

  // Grid
  ctx.save();
  ctx.strokeStyle="#3149a01c";
  ctx.lineWidth=1;

  const offset=(performance.now()*.025)%45;

  for(let x=0;x<W;x+=45) {
    ctx.beginPath();
    ctx.moveTo(x,0);
    ctx.lineTo(x,H);
    ctx.stroke();
  }

  for(let y=offset;y<H;y+=45) {
    ctx.beginPath();
    ctx.moveTo(0,y);
    ctx.lineTo(W,y);
    ctx.stroke();
  }

  ctx.restore();

  // Horizon glow
  const glow=ctx.createRadialGradient(W/2,H*.55,10,W/2,H*.55,400);
  glow.addColorStop(0,"#243d9c22");
  glow.addColorStop(1,"#243d9c00");

  ctx.fillStyle=glow;
  ctx.fillRect(0,0,W,H);
}

/* UPDATE GAME */

function update(dt) {
  if (!player) return;

  const oldX=player.x;
  const oldY=player.y;

  let dx=0;
  let dy=0;

  if(keys.ArrowLeft||keys.a||keys.A) dx--;
  if(keys.ArrowRight||keys.d||keys.D) dx++;
  if(keys.ArrowUp||keys.w||keys.W) dy--;
  if(keys.ArrowDown||keys.s||keys.S) dy++;

  if(dx&&dy) {
    dx*=.7071;
    dy*=.7071;
  }

  player.x+=dx*player.speed*dt;
  player.y+=dy*player.speed*dt;

  player.x=Math.max(45,Math.min(W-45,player.x));
  player.y=Math.max(85,Math.min(H-65,player.y));

  player.angle=dx*.07;

  if(player.invincible>0) player.invincible-=dt;

  // Shooting
  shotTimer-=dt;

  if(keys.Space&&shotTimer<=0) {
    fireBullet();
    shotTimer=.19;
  }

  // Enemy generation
  spawnTimer-=dt;

  if(spawnTimer<=0) {
    spawnEnemy();
    spawnTimer=Math.max(.25,1.05-wave*.07);
  }

  // Bullets
  bullets.forEach(bullet => {
    bullet.x+=bullet.vx*dt;
    bullet.y+=bullet.vy*dt;
    bullet.life-=dt;
  });

  bullets=bullets.filter(b =>
    b.life>0&&b.y>-20&&b.x>-20&&b.x<W+20
  );

  // Enemies
  enemies.forEach(enemy => {
    enemy.phase+=dt*3;
    enemy.y+=enemy.speed*dt;
    enemy.x+=Math.sin(enemy.phase)*35*dt;

    // Collision with bullets
    bullets.forEach(bullet => {
      const distance=Math.hypot(
        bullet.x-enemy.x,
        bullet.y-enemy.y
      );

      if(distance<enemy.size+8&&enemy.hp>0) {
        enemy.hp--;
        bullet.life=0;

        burst(bullet.x,bullet.y,"#35dfff",4);

        if(enemy.hp<=0) {
          score+=100*wave;
          burst(enemy.x,enemy.y,"#c05aff",22);
          screenShake=5;
        }
      }
    });

    // Drone reaches the player
    if(enemy.hp>0&&
      Math.hypot(enemy.x-player.x,enemy.y-player.y)<enemy.size+24) {

      if(player.invincible<=0) {
        health-=15;
        player.invincible=.8;
        screenShake=10;
        burst(enemy.x,enemy.y,"#ff647e",15);
        enemy.hp=0;
      }
    }

    // Escaped drone
    if(enemy.y>H+30&&enemy.hp>0) {
      enemy.hp=0;
      health-=5;
    }
  });

  enemies=enemies.filter(enemy => enemy.hp>0);

  // Particles
  particles.forEach(p => {
    p.x+=p.vx*dt;
    p.y+=p.vy*dt;
    p.vx*=Math.pow(.08,dt);
    p.vy*=Math.pow(.08,dt);
    p.life-=dt;
  });

  particles=particles.filter(p=>p.life>0);

  // Wave progression
  wave=1+Math.floor(score/1200);

  // Camera shake
  screenShake=Math.max(0,screenShake-dt*25);

  if(health<=0) {
    health=0;
    endGame();
  }

  updateHUD();
}

/* DRAW GAME */

function drawGame(dt=0) {
  ctx.save();

  if(screenShake>0) {
    ctx.translate(
      random(-screenShake,screenShake),
      random(-screenShake,screenShake)
    );
  }

  drawBackground(dt);

  // Bullets
  bullets.forEach(bullet => {
    ctx.save();

    ctx.shadowColor="#23ddff";
    ctx.shadowBlur=22;
    ctx.strokeStyle="#a5f7ff";
    ctx.lineWidth=4;

    ctx.beginPath();
    ctx.moveTo(bullet.x,bullet.y);
    ctx.lineTo(bullet.x-bullet.vx*.025,
      bullet.y+25);
    ctx.stroke();

    ctx.restore();
  });

  // Enemies
  enemies.forEach(drawEnemy);

  // Player
  if(player) {
    if(player.invincible<=0||Math.floor(performance.now()/80)%2===0) {
      drawMech(player.x,player.y,1.05);
    }

    // Shield ring
    if(player.shield>0) {
      ctx.save();
      ctx.strokeStyle="#24caff66";
      ctx.lineWidth=2;
      ctx.shadowColor="#24caff";
      ctx.shadowBlur=15;

      ctx.beginPath();
      ctx.ellipse(player.x,player.y,55,85,0,0,Math.PI*2);
      ctx.stroke();

      ctx.restore();
    }
  }

  // Particles
  particles.forEach(p => {
    ctx.save();

    ctx.globalAlpha=Math.max(0,p.life/p.maxLife);
    ctx.fillStyle=p.color;
    ctx.shadowColor=p.color;
    ctx.shadowBlur=15;

    ctx.beginPath();
    ctx.arc(p.x,p.y,p.size,0,Math.PI*2);
    ctx.fill();

    ctx.restore();
  });

  // HUD inside battlefield
  ctx.save();
  ctx.fillStyle="#b9d8ff";
  ctx.font="12px Orbitron";
  ctx.fillText("ARCADE X // BATTLEFIELD",25,30);
  ctx.fillStyle="#20caff";
  ctx.fillText("UNIT AX-01",25,H-25);
  ctx.restore();

  ctx.restore();
}

function gameLoop(timestamp) {
  if(!running||paused||gameOver) return;

  const dt=Math.min((timestamp-lastTime)/1000,.04);
  lastTime=timestamp;

  update(dt);
  drawGame(dt);

  if(running&&!paused&&!gameOver) {
    animationId=requestAnimationFrame(gameLoop);
  }
}

/* GAME OVER */

function endGame() {
  running=false;
  gameOver=true;

  cancelAnimationFrame(animationId);

  stats.gamesPlayed++;
  stats.bestScore=Math.max(stats.bestScore,score);
  stats.highScores.mech=Math.max(
    stats.highScores.mech||0,score
  );

  saveStats();
  updateProfile();
  updateHUD();

  $("game-overlay").classList.remove("hidden");

  $("game-overlay").innerHTML=`
    <div class="overlay-panel">
      <span class="section-kicker">MISSION COMPLETE</span>
      <h2>MECH <span>DISABLED</span></h2>
      <p>FINAL SCORE: ${score.toLocaleString()}</p>
      <p>WAVE REACHED: ${wave}</p>
      <button class="primary-btn" id="restart-game">
        PLAY AGAIN ↗
      </button>
      <small>YOUR HIGH SCORE HAS BEEN SAVED.</small>
    </div>
  `;

  $("restart-game").addEventListener("click",() => {
    $("game-overlay").innerHTML=`
      <div class="overlay-panel">
        <span class="section-kicker">ARCADE X ORIGINAL</span>
        <h2>MECH <span>ASSAULT</span></h2>
        <p>THE BATTLEFIELD IS WAITING.</p>
        <button class="primary-btn" id="start-game">
          START MISSION
        </button>
        <small>WASD / ARROW KEYS TO MOVE · SPACE TO FIRE</small>
      </div>
    `;

    $("start-game").addEventListener("click",startGame);
    startGame();
  });
}

/* INITIAL SCREEN */

function initialDraw() {
  resetGame();
  drawGame();
}

initialDraw();

/* LOADING SCREEN */

window.addEventListener("load",() => {
  setTimeout(() => {
    $("loading-screen").classList.add("done");
  },2100);
});
