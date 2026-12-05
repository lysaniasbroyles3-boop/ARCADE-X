
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js";

/* =========================================
   ARCADE X — ROBOT COMBAT
   Phase 2
========================================= */

const $ = (id) => document.getElementById(id);

// ---------- GAME SETTINGS ----------

const SETTINGS = {
    playerSpeed: 12,
    sprintSpeed: 21,
    jumpPower: 10,
    playerMaxHealth: 100,
    robotHealth: 3,
    robotCount: 6,
    shootCooldown: 250
};

// ---------- SCENE ----------

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x080d20);
scene.fog = new THREE.Fog(0x080d20, 35, 100);

const camera = new THREE.PerspectiveCamera(
    70,
    window.innerWidth / window.innerHeight,
    0.1,
    200
);

camera.position.set(0, 7, 12);

const renderer = new THREE.WebGLRenderer({
    antialias: true,
    powerPreference: "high-performance"
});

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
renderer.domElement.style.position = "fixed";
renderer.domElement.style.inset = "0";
renderer.domElement.style.zIndex = "0";
renderer.domElement.style.pointerEvents = "none";

document.body.appendChild(renderer.domElement);

// ---------- LIGHTING ----------

scene.add(new THREE.HemisphereLight(0x8ebaff, 0x17172e, 2));

const mainLight = new THREE.DirectionalLight(0xffffff, 2);
mainLight.position.set(10, 20, 10);
scene.add(mainLight);

// ---------- ARENA ----------

const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(100, 100),
    new THREE.MeshStandardMaterial({
        color: 0x151d35,
        roughness: 0.85
    })
);

floor.rotation.x = -Math.PI / 2;
floor.position.y = -0.1;
scene.add(floor);

const grid = new THREE.GridHelper(100, 50, 0x168aff, 0x24365c);
grid.position.y = 0;
scene.add(grid);

// Arena walls
const wallMaterial = new THREE.MeshStandardMaterial({
    color: 0x17294c,
    metalness: 0.6,
    roughness: 0.5
});

function createWall(x, z, width, depth) {
    const wall = new THREE.Mesh(
        new THREE.BoxGeometry(width, 5, depth),
        wallMaterial
    );

    wall.position.set(x, 2.5, z);
    scene.add(wall);
}

createWall(0, -50, 100, 2);
createWall(0, 50, 100, 2);
createWall(-50, 0, 2, 100);
createWall(50, 0, 2, 100);

// ---------- PLAYER MECH ----------

const player = new THREE.Group();
scene.add(player);

const mechMaterial = new THREE.MeshStandardMaterial({
    color: 0x168cff,
    metalness: 0.8,
    roughness: 0.3
});

const darkMaterial = new THREE.MeshStandardMaterial({
    color: 0x17233e,
    metalness: 0.7,
    roughness: 0.4
});

const glowMaterial = new THREE.MeshStandardMaterial({
    color: 0x00d9ff,
    emissive: 0x0077ff,
    emissiveIntensity: 2
});

function addPart(parent, geometry, material, x, y, z) {
    const part = new THREE.Mesh(geometry, material);
    part.position.set(x, y, z);
    parent.add(part);
    return part;
}

// Body
addPart(player, new THREE.BoxGeometry(1.5, 1.7, 0.9),
    mechMaterial, 0, 2.1, 0);

// Head
addPart(player, new THREE.BoxGeometry(0.9, 0.65, 0.75),
    darkMaterial, 0, 3.35, 0);

addPart(player, new THREE.BoxGeometry(0.55, 0.12, 0.08),
    glowMaterial, 0, 3.4, -0.4);

// Arms
addPart(player, new THREE.BoxGeometry(0.45, 1.5, 0.5),
    darkMaterial, -1.05, 2.1, 0);

addPart(player, new THREE.BoxGeometry(0.45, 1.5, 0.5),
    darkMaterial, 1.05, 2.1, 0);

// Legs
addPart(player, new THREE.BoxGeometry(0.55, 1.2, 0.65),
    mechMaterial, -0.45, 0.7, 0);

addPart(player, new THREE.BoxGeometry(0.55, 1.2, 0.65),
    mechMaterial, 0.45, 0.7, 0);

player.position.set(0, 0, 5);

// ---------- ROBOT ENEMIES ----------

const robots = [];

const robotMaterial = new THREE.MeshStandardMaterial({
    color: 0xd63854,
    metalness: 0.7,
    roughness: 0.35
});

const robotGlow = new THREE.MeshStandardMaterial({
    color: 0xff3333,
    emissive: 0xff0000,
    emissiveIntensity: 2
});

function createRobot(x, z) {
    const robot = new THREE.Group();

    robot.userData.health = SETTINGS.robotHealth;
    robot.userData.lastAttack = 0;
    robot.userData.speed = 2 + Math.random() * 1.2;

    // Main body
    addPart(robot, new THREE.BoxGeometry(1.2, 1.5, 0.8),
        robotMaterial, 0, 1.8, 0);

    // Head
    addPart(robot, new THREE.BoxGeometry(0.85, 0.6, 0.7),
        darkMaterial, 0, 2.9, 0);

    // Eyes
    addPart(robot, new THREE.BoxGeometry(0.55, 0.13, 0.08),
        robotGlow, 0, 2.95, -0.37);

    // Arms
    addPart(robot, new THREE.BoxGeometry(0.35, 1.2, 0.4),
        robotMaterial, -0.8, 1.8, 0);

    addPart(robot, new THREE.BoxGeometry(0.35, 1.2, 0.4),
        robotMaterial, 0.8, 1.8, 0);

    // Legs
    addPart(robot, new THREE.BoxGeometry(0.4, 1, 0.5),
        darkMaterial, -0.35, 0.5, 0);

    addPart(robot, new THREE.BoxGeometry(0.4, 1, 0.5),
        darkMaterial, 0.35, 0.5, 0);

    robot.position.set(x, 0, z);

    scene.add(robot);
    robots.push(robot);

    return robot;
}

function spawnRobots() {
    for (let i = 0; i < SETTINGS.robotCount; i++) {
        const angle = (i / SETTINGS.robotCount) * Math.PI * 2;

        createRobot(
            Math.cos(angle) * 20,
            Math.sin(angle) * 20
        );
    }
}

spawnRobots();

// ---------- PLAYER STATS ----------

let health = SETTINGS.playerMaxHealth;
let score = 0;
let level = 1;
let lastShot = 0;
let verticalVelocity = 0;
let grounded = true;
let gameOver = false;

const keys = {};

function updateHUD() {
    const healthElement = $("health");
    const levelElement = $("level");
    const ammoElement = $("ammo");

    if (healthElement) {
        healthElement.textContent = Math.max(0, health);
    }

    if (levelElement) {
        levelElement.textContent = level;
    }

    if (ammoElement) {
        ammoElement.textContent = "∞";
    }

    const scoreElement = $("score");

    if (scoreElement) {
        scoreElement.textContent = score;
    }
}

updateHUD();

// ---------- KEYBOARD CONTROLS ----------

window.addEventListener("keydown", (event) => {
    keys[event.code] = true;

    if (
        ["Space", "ArrowUp", "ArrowDown",
         "ArrowLeft", "ArrowRight"].includes(event.code)
    ) {
        event.preventDefault();
    }

    if (event.code === "Space" && grounded && !gameOver) {
        verticalVelocity = SETTINGS.jumpPower;
        grounded = false;
    }

    if (event.code === "KeyF") {
        shoot();
    }
});

window.addEventListener("keyup", (event) => {
    keys[event.code] = false;
});

// ---------- SHOOTING ----------

const raycaster = new THREE.Raycaster();

function shoot() {
    if (gameOver) return;

    const now = performance.now();

    if (now - lastShot < SETTINGS.shootCooldown) return;

    lastShot = now;

    // Aim toward the center of the screen
    raycaster.setFromCamera(
        new THREE.Vector2(0, 0),
        camera
    );

    const targets = [];

    robots.forEach(robot => {
        if (robot.visible) {
            robot.traverse(object => {
                if (object.isMesh) targets.push(object);
            });
        }
    });

    const hits = raycaster.intersectObjects(targets, false);

    if (hits.length > 0) {
        let hitRobot = hits[0].object;

        while (hitRobot.parent && !robots.includes(hitRobot)) {
            hitRobot = hitRobot.parent;
        }

        if (robots.includes(hitRobot)) {
            hitRobot.userData.health--;

            showMessage("ROBOT HIT!");

            if (hitRobot.userData.health <= 0) {
                destroyRobot(hitRobot);
            }
        }
    }
}

window.addEventListener("mousedown", shoot);

function destroyRobot(robot) {
    scene.remove(robot);

    const index = robots.indexOf(robot);

    if (index !== -1) {
        robots.splice(index, 1);
    }

    score += 100;
    updateHUD();

    showMessage("+100 POINTS");

    if (robots.length === 0) {
        level++;
        SETTINGS.robotCount = Math.min(SETTINGS.robotCount + 2, 20);

        updateHUD();
        showMessage("LEVEL " + level + " COMPLETE!");

        setTimeout(() => {
            if (!gameOver) spawnRobots();
        }, 1800);
    } else {
        setTimeout(() => {
            if (!gameOver) {
                createRobot(
                    (Math.random() - 0.5) * 65,
                    (Math.random() - 0.5) * 65
                );
            }
        }, 1500);
    }
}

// ---------- MESSAGES ----------

let messageTimer;

function showMessage(message) {
    const element = $("message");

    if (!element) return;

    element.textContent = message;
    element.style.opacity = "1";

    clearTimeout(messageTimer);

    messageTimer = setTimeout(() => {
        element.style.opacity = "0";
    }, 1000);
}

// ---------- ROBOT AI ----------

function updateRobots(delta) {
    robots.forEach(robot => {
        const dx = player.position.x - robot.position.x;
        const dz = player.position.z - robot.position.z;

        const distance = Math.sqrt(dx * dx + dz * dz);

        if (distance > 2.5) {
            robot.position.x += (dx / distance) *
                robot.userData.speed * delta;

            robot.position.z += (dz / distance) *
                robot.userData.speed * delta;
        } else {
            const now = performance.now();

            if (now - robot.userData.lastAttack > 1200) {
                robot.userData.lastAttack = now;

                health -= 10;
                health = Math.max(0, health);

                updateHUD();
                showMessage("MECH HIT!");

                if (health <= 0) {
                    endGame();
                }
            }
        }

        robot.lookAt(player.position.x, 0, player.position.z);
    });
}

// ---------- PLAYER MOVEMENT ----------

function updatePlayer(delta) {
    if (gameOver) return;

    let speed = keys.ShiftLeft || keys.ShiftRight
        ? SETTINGS.sprintSpeed
        : SETTINGS.playerSpeed;

    const direction = new THREE.Vector3();

    if (keys.KeyW || keys.ArrowUp) direction.z -= 1;
    if (keys.KeyS || keys.ArrowDown) direction.z += 1;
    if (keys.KeyA || keys.ArrowLeft) direction.x -= 1;
    if (keys.KeyD || keys.ArrowRight) direction.x += 1;

    if (direction.length() > 0) {
        direction.normalize();

        player.position.x += direction.x * speed * delta;
        player.position.z += direction.z * speed * delta;

        player.rotation.y = Math.atan2(
            direction.x,
            direction.z
        );
    }

    // Jump physics
    verticalVelocity -= 25 * delta;
    player.position.y += verticalVelocity * delta;

    if (player.position.y <= 0) {
        player.position.y = 0;
        verticalVelocity = 0;
        grounded = true;
    }

    // Keep the mech inside the arena
    player.position.x = THREE.MathUtils.clamp(
        player.position.x, -45, 45
    );

    player.position.z = THREE.MathUtils.clamp(
        player.position.z, -45, 45
    );
}

// ---------- CAMERA ----------

function updateCamera() {
    const offset = new THREE.Vector3(0, 6, 11);

    const desiredPosition = player.position.clone().add(offset);

    camera.position.lerp(desiredPosition, 0.08);

    const lookTarget = player.position.clone();
    lookTarget.y += 2;

    camera.lookAt(lookTarget);
}

// ---------- GAME OVER ----------

function endGame() {
    gameOver = true;

    showMessage("MECH DISABLED!");

    const element = $("message");

    if (element) {
        element.textContent = "MECH DISABLED! — REFRESH TO RESTART";
        element.style.opacity = "1";
    }
}

// ---------- RESIZE ----------

window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();

    renderer.setSize(window.innerWidth, window.innerHeight);
});

// ---------- GAME LOOP ----------

let previousTime = performance.now();

function animate() {
    requestAnimationFrame(animate);

    const now = performance.now();

    const delta = Math.min((now - previousTime) / 1000, 0.05);
    previousTime = now;

    updatePlayer(delta);
    updateRobots(delta);
    updateCamera();

    renderer.render(scene, camera);
}

animate();

console.log("ARCADE X ROBOT COMBAT ONLINE");

