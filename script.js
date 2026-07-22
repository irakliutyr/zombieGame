(function () {
  var canvas = document.querySelector("#game");
  var ctx = canvas.getContext("2d");
  var scoreEl = document.querySelector("#score");
  var waveEl = document.querySelector("#wave");
  var ammoEl = document.querySelector("#ammo");
  var cashEl = document.querySelector("#cash");
  var skillPointsEl = document.querySelector("#skill-points");
  var weaponEl = document.querySelector("#weapon");
  var grenadesEl = document.querySelector("#grenades");
  var healthBar = document.querySelector("#health-bar");
  var reloadBar = document.querySelector("#reload-bar");
  var statusEl = document.querySelector("#status");
  var startScreen = document.querySelector("#start-screen");
  var gameOverScreen = document.querySelector("#game-over");
  var startButton = document.querySelector("#start-button");
  var restartButton = document.querySelector("#restart-button");
  var finalScore = document.querySelector("#final-score");
  var shopList = document.querySelector("#shop-list");
  var skillList = document.querySelector("#skill-list");
  var bossShopScreen = document.querySelector("#boss-shop-screen");
  var skillScreen = document.querySelector("#skill-screen");
  var shopContinueButton = document.querySelector("#shop-continue-button");
  var skillContinueButton = document.querySelector("#skill-continue-button");
  var bossShopTitle = document.querySelector("#boss-shop-title");
  var bossShopSummary = document.querySelector("#boss-shop-summary");
  var skillTitle = document.querySelector("#skill-title");
  var skillSummary = document.querySelector("#skill-summary");

  var arena = { width: 1280, height: 720 };

  var weapons = {
    pistol: {
      name: "Пистолет",
      price: 0,
      desc: "Надежный старт. Средний урон, точный выстрел.",
      maxAmmo: 12,
      damage: 30,
      fireRate: 0.14,
      reloadTime: 1.0,
      bulletSpeed: 850,
      bullets: 1,
      spread: 0.04,
      pierce: 0
    },
    shotgun: {
      name: "Дробовик",
      price: 220,
      desc: "Близко - больно. Выпускает 6 дробин за выстрел.",
      maxAmmo: 6,
      damage: 18,
      fireRate: 0.48,
      reloadTime: 1.35,
      bulletSpeed: 760,
      bullets: 6,
      spread: 0.36,
      pierce: 0
    },
    rifle: {
      name: "Винтовка",
      price: 420,
      desc: "Быстрая, точная, пробивает одного врага насквозь.",
      maxAmmo: 24,
      damage: 24,
      fireRate: 0.075,
      reloadTime: 1.55,
      bulletSpeed: 980,
      bullets: 1,
      spread: 0.025,
      pierce: 1
    },
    minigun: {
      name: "Пулемет",
      price: 760,
      desc: "Много патронов и плотный огонь. Любит боссов.",
      maxAmmo: 60,
      damage: 15,
      fireRate: 0.038,
      reloadTime: 2.2,
      bulletSpeed: 920,
      bullets: 1,
      spread: 0.11,
      pierce: 0
    }
  };

  var weaponOrder = ["pistol", "shotgun", "rifle", "minigun"];
  var grenadePrice = 95;
  var skillOrder = ["health", "damage", "speed", "reload", "explosive"];
  var skills = {
    health: {
      name: "Крепкое сердце",
      desc: "+20 к максимальному здоровью за уровень.",
      max: 5,
      baseCost: 3,
      stepCost: 2
    },
    damage: {
      name: "Меткий стрелок",
      desc: "+12% урона всех пушек за уровень.",
      max: 5,
      baseCost: 4,
      stepCost: 3
    },
    speed: {
      name: "Быстрые ноги",
      desc: "+7% к скорости передвижения за уровень.",
      max: 4,
      baseCost: 3,
      stepCost: 2
    },
    reload: {
      name: "Ловкие руки",
      desc: "Перезарядка быстрее на 8% за уровень.",
      max: 4,
      baseCost: 4,
      stepCost: 2
    },
    explosive: {
      name: "Пиротехник",
      desc: "Гранаты сильнее и радиус взрыва больше.",
      max: 4,
      baseCost: 5,
      stepCost: 3
    }
  };

  var keys = {};
  var mouse = {
    x: arena.width / 2,
    y: arena.height / 2,
    down: false
  };

  var state = makeInitialState();
  var lastTime = performance.now();
  var animationId = 0;

  function makeInitialState() {
    return {
      running: false,
      ended: false,
      score: 0,
      cash: 0,
      skillPoints: 0,
      totalSkillPoints: 0,
      skills: {
        health: 0,
        damage: 0,
        speed: 0,
        reload: 0,
        explosive: 0
      },
      wave: 1,
      pendingWave: 1,
      completedWave: 0,
      intermission: "none",
      nextSpawn: 0,
      zombiesToSpawn: 8,
      bossAlive: false,
      bossDefeated: false,
      ownedWeapons: { pistol: true },
      weaponId: "pistol",
      ammo: weapons.pistol.maxAmmo,
      grenades: 1,
      grenadeCooldown: 0,
      player: {
        x: arena.width / 2,
        y: arena.height / 2,
        radius: 18,
        health: 100,
        maxHealth: 100,
        angle: 0,
        speed: 292,
        hurtTime: 0
      },
      bullets: [],
      grenadesInFlight: [],
      explosions: [],
      zombies: [],
      particles: [],
      pickups: [],
      shotCooldown: 0,
      reload: 0,
      messageTimer: 0
    };
  }

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function distance(a, b) {
    return Math.hypot(a.x - b.x, a.y - b.y);
  }

  function currentWeapon() {
    return weapons[state.weaponId];
  }

  function skillLevel(id) {
    return state.skills[id] || 0;
  }

  function skillCost(id) {
    var skill = skills[id];
    return skill.baseCost + skillLevel(id) * skill.stepCost;
  }

  function playerMaxHealth() {
    return 100 + skillLevel("health") * 20;
  }

  function damageMultiplier() {
    return 1 + skillLevel("damage") * 0.12;
  }

  function speedMultiplier() {
    return 1 + skillLevel("speed") * 0.07;
  }

  function reloadMultiplier() {
    return Math.max(0.58, 1 - skillLevel("reload") * 0.08);
  }

  function explosiveMultiplier() {
    return 1 + skillLevel("explosive") * 0.14;
  }

  function formatCash(value) {
    return "$" + value;
  }

  function randomEdgePoint(offset) {
    var pad = offset || 44;
    var side = Math.floor(Math.random() * 4);
    if (side === 0) return { x: Math.random() * arena.width, y: -pad };
    if (side === 1) return { x: arena.width + pad, y: Math.random() * arena.height };
    if (side === 2) return { x: Math.random() * arena.width, y: arena.height + pad };
    return { x: -pad, y: Math.random() * arena.height };
  }

  function setStatus(text, duration) {
    statusEl.textContent = text;
    state.messageTimer = duration || 1.5;
  }

  function hideChoiceScreens() {
    bossShopScreen.classList.add("is-hidden");
    skillScreen.classList.add("is-hidden");
  }

  function openBossShopIntermission(wave) {
    state.running = false;
    state.intermission = "boss-shop";
    mouse.down = false;
    renderShop();
    bossShopTitle.textContent = "Покупки после босса";
    bossShopSummary.textContent =
      "За босса ты получил деньги. Купи оружие или гранаты, либо откажись и продолжай.";
    bossShopScreen.classList.remove("is-hidden");
    setStatus("Босс побежден. Можно закупиться или отказаться.", 2);
  }

  function openSkillIntermission(wave) {
    state.running = false;
    state.intermission = "skills";
    mouse.down = false;
    renderSkills();
    skillTitle.textContent = "Навыки после волны " + wave;
    skillSummary.textContent =
      "Доступно очков развития: " +
      state.skillPoints +
      ". Улучши навыки сейчас или оставь очки на потом.";
    skillScreen.classList.remove("is-hidden");
    setStatus("Волна пройдена. Выбери улучшения или продолжай.", 2);
  }

  function completeWave() {
    if (!state.running || state.intermission !== "none") return;

    state.completedWave = state.wave;
    state.pendingWave = state.wave + 1;
    state.player.health = clamp(state.player.health + 16, 0, state.player.maxHealth);
    state.ammo = currentWeapon().maxAmmo;

    if (waveIsBoss(state.completedWave)) {
      openBossShopIntermission(state.completedWave);
    } else {
      openSkillIntermission(state.completedWave);
    }
  }

  function startNextWave() {
    hideChoiceScreens();
    state.wave = state.pendingWave || state.wave + 1;
    state.intermission = "none";
    state.bossAlive = false;
    state.bossDefeated = false;
    state.zombiesToSpawn = waveIsBoss(state.wave) ? 0 : 7 + state.wave * 3;
    state.nextSpawn = 1;
    state.running = true;
    mouse.down = false;
    setStatus(
      waveIsBoss(state.wave)
        ? "Волна " + state.wave + ": готовься к боссу."
        : "Волна " + state.wave + ". Зомби стало больше.",
      2.2
    );
  }

  function waveIsBoss(wave) {
    return wave % 3 === 0;
  }

  function createZombie(kind, point) {
    var stats = {
      normal: {
        radius: 18,
        speed: 82 + state.wave * 5,
        health: 54 + state.wave * 5,
        damage: 14,
        reward: 35,
        skillReward: 1
      },
      fast: {
        radius: 14,
        speed: 125 + state.wave * 5,
        health: 38 + state.wave * 3,
        damage: 11,
        reward: 45,
        skillReward: 2
      },
      brute: {
        radius: 25,
        speed: 58 + state.wave * 4,
        health: 105 + state.wave * 10,
        damage: 25,
        reward: 75,
        skillReward: 3
      },
      toxic: {
        radius: 17,
        speed: 92 + state.wave * 5,
        health: 76 + state.wave * 8,
        damage: 18,
        reward: 90,
        skillReward: 4
      },
      armored: {
        radius: 29,
        speed: 46 + state.wave * 3,
        health: 170 + state.wave * 16,
        damage: 30,
        reward: 120,
        skillReward: 5
      },
      boss: {
        radius: 48 + Math.min(state.wave, 15),
        speed: 42 + state.wave * 2.4,
        health: 650 + state.wave * 130,
        damage: 34,
        reward: 160 + state.wave * 45,
        skillReward: 0
      }
    }[kind];

    var zombie = {
      x: point.x,
      y: point.y,
      radius: stats.radius,
      speed: stats.speed,
      health: stats.health,
      maxHealth: stats.health,
      damage: stats.damage,
      reward: stats.reward,
      skillReward: stats.skillReward,
      wobble: Math.random() * Math.PI * 2,
      kind: kind,
      biteTimer: 0,
      phase: Math.random() * Math.PI * 2
    };
    state.zombies.push(zombie);
  }

  function spawnZombie() {
    var typeRoll = Math.random();
    var kind = "normal";
    if (state.wave >= 7 && typeRoll < 0.1) kind = "armored";
    else if (state.wave >= 5 && typeRoll < 0.24) kind = "brute";
    else if (state.wave >= 4 && typeRoll > 0.84) kind = "toxic";
    else if (state.wave >= 3 && typeRoll > 0.68) kind = "fast";
    createZombie(kind, randomEdgePoint());
  }

  function spawnBossWave() {
    if (state.bossAlive || state.bossDefeated) return;
    createZombie("boss", randomEdgePoint(82));
    state.bossAlive = true;
    state.zombiesToSpawn = 0;
    setStatus("Босс волны " + state.wave + "! За него дадут деньги.", 3);
  }

  function spawnPickup(x, y, forcedKind) {
    if (!forcedKind && Math.random() > 0.16) return;
    state.pickups.push({
      x: x,
      y: y,
      radius: forcedKind === "cash" ? 17 : 15,
      kind: forcedKind || (Math.random() > 0.46 ? "ammo" : "health"),
      life: forcedKind === "cash" ? 12 : 9
    });
  }

  function addParticles(x, y, color, count, power) {
    for (var i = 0; i < count; i += 1) {
      var angle = Math.random() * Math.PI * 2;
      var speed = (power || 220) * (0.25 + Math.random());
      state.particles.push({
        x: x,
        y: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 2 + Math.random() * 5,
        color: color,
        life: 0.28 + Math.random() * 0.5
      });
    }
  }

  function switchWeapon(id) {
    if (!state.ownedWeapons[id] || state.weaponId === id) return;
    state.weaponId = id;
    state.ammo = weapons[id].maxAmmo;
    state.reload = 0;
    setStatus("Оружие: " + weapons[id].name, 1.1);
  }

  function buyWeapon(id) {
    var weapon = weapons[id];
    if (!weapon || state.ownedWeapons[id]) {
      switchWeapon(id);
      return;
    }
    if (state.cash < weapon.price) {
      setStatus("Не хватает денег. Боссы платят лучше всех.", 1.5);
      return;
    }
    state.cash -= weapon.price;
    state.ownedWeapons[id] = true;
    switchWeapon(id);
    renderShop();
    updateHud();
  }

  function buyGrenade() {
    if (state.cash < grenadePrice) {
      setStatus("Граната стоит " + formatCash(grenadePrice) + ".", 1.4);
      return;
    }
    state.cash -= grenadePrice;
    state.grenades += 1;
    setStatus("Граната куплена. Нажми G, чтобы бросить.", 1.5);
    renderShop();
    updateHud();
  }

  function renderShop() {
    bossShopSummary.textContent =
      "Деньги: " +
      formatCash(state.cash) +
      ". Купи оружие или гранаты, либо откажись и продолжай.";
    shopList.innerHTML = "";
    weaponOrder.forEach(function (id, index) {
      var weapon = weapons[id];
      var owned = !!state.ownedWeapons[id];
      var item = document.createElement("article");
      item.className = "shop-item" + (owned ? " is-owned" : "");
      item.innerHTML =
        "<h3><span>" +
        weapon.name +
        "</span><small>" +
        (index + 1) +
        "</small></h3><p>" +
        weapon.desc +
        "</p><div class=\"shop-meta\"><span>Цена: " +
        (weapon.price ? formatCash(weapon.price) : "старт") +
        "</span><span>Урон: " +
        weapon.damage +
        "</span></div>";
      var button = document.createElement("button");
      button.type = "button";
      button.textContent = owned
        ? state.weaponId === id
          ? "Выбрано"
          : "Выбрать"
        : "Купить";
      button.disabled = !owned && state.cash < weapon.price;
      button.addEventListener("click", function () {
        buyWeapon(id);
      });
      item.appendChild(button);
      shopList.appendChild(item);
    });

    var grenade = document.createElement("article");
    grenade.className = "shop-item";
    grenade.innerHTML =
      "<h3><span>Граната</span><small>G</small></h3><p>Взрыв по области. Отлично чистит толпу и снимает много здоровья боссу.</p><div class=\"shop-meta\"><span>Цена: " +
      formatCash(grenadePrice) +
      "</span><span>Урон: 170</span></div>";
    var grenadeButton = document.createElement("button");
    grenadeButton.type = "button";
    grenadeButton.textContent = "Купить гранату";
    grenadeButton.disabled = state.cash < grenadePrice;
    grenadeButton.addEventListener("click", buyGrenade);
    grenade.appendChild(grenadeButton);
    shopList.appendChild(grenade);
  }

  function buySkill(id) {
    var skill = skills[id];
    var level = skillLevel(id);
    if (!skill || level >= skill.max) return;

    var cost = skillCost(id);
    if (state.skillPoints < cost) {
      setStatus("Нужно " + cost + " очков навыков. Убей сильных зомби.", 1.6);
      return;
    }

    state.skillPoints -= cost;
    state.skills[id] += 1;

    if (id === "health") {
      var oldMax = state.player.maxHealth;
      state.player.maxHealth = playerMaxHealth();
      state.player.health = clamp(state.player.health + (state.player.maxHealth - oldMax), 0, state.player.maxHealth);
    }

    setStatus("Навык улучшен: " + skill.name + " " + state.skills[id] + "/" + skill.max + ".", 1.7);
    renderSkills();
    updateHud();
  }

  function renderSkills() {
    skillSummary.textContent =
      "Доступно очков развития: " +
      state.skillPoints +
      ". Улучши навыки сейчас или оставь очки на потом.";
    skillList.innerHTML = "";
    skillOrder.forEach(function (id) {
      var skill = skills[id];
      var level = skillLevel(id);
      var maxed = level >= skill.max;
      var cost = maxed ? 0 : skillCost(id);
      var item = document.createElement("article");
      item.className = "shop-item" + (maxed ? " is-maxed" : "");
      item.innerHTML =
        "<h3><span>" +
        skill.name +
        "</span><small>" +
        level +
        "/" +
        skill.max +
        "</small></h3><p>" +
        skill.desc +
        "</p><div class=\"shop-meta\"><span>" +
        (maxed ? "Максимум" : "Цена: " + cost) +
        "</span><span>Есть: " +
        state.skillPoints +
        "</span></div>";
      var button = document.createElement("button");
      button.type = "button";
      button.textContent = maxed ? "Предел" : "Улучшить";
      button.disabled = maxed || state.skillPoints < cost;
      button.addEventListener("click", function () {
        buySkill(id);
      });
      item.appendChild(button);
      skillList.appendChild(item);
    });
  }

  function shoot() {
    var weapon = currentWeapon();
    if (state.shotCooldown > 0 || state.reload > 0 || state.ammo <= 0) {
      if (state.ammo <= 0 && state.reload <= 0) startReload();
      return;
    }

    var player = state.player;
    for (var i = 0; i < weapon.bullets; i += 1) {
      var offset = weapon.bullets === 1 ? 0 : i / (weapon.bullets - 1) - 0.5;
      var randomSpread = (Math.random() - 0.5) * weapon.spread;
      var angle = player.angle + offset * weapon.spread + randomSpread;
      var muzzleX = player.x + Math.cos(angle) * 28;
      var muzzleY = player.y + Math.sin(angle) * 28;
      state.bullets.push({
        x: muzzleX,
        y: muzzleY,
        vx: Math.cos(angle) * weapon.bulletSpeed,
        vy: Math.sin(angle) * weapon.bulletSpeed,
        radius: weapon.bullets > 1 ? 3 : 4,
        damage: Math.round(weapon.damage * damageMultiplier()),
        pierce: weapon.pierce,
        life: weapon.bullets > 1 ? 0.42 : 0.9
      });
    }

    state.ammo -= 1;
    state.shotCooldown = weapon.fireRate;
    addParticles(
      player.x + Math.cos(player.angle) * 29,
      player.y + Math.sin(player.angle) * 29,
      "#ffc247",
      weapon.bullets > 1 ? 9 : 5,
      260
    );
  }

  function throwGrenade() {
    if (state.grenadeCooldown > 0 || state.grenades <= 0 || !state.running) return;
    state.grenades -= 1;
    state.grenadeCooldown = 0.75;

    var player = state.player;
    var angle = player.angle;
    var targetDistance = clamp(distance(player, mouse), 120, 420);
    state.grenadesInFlight.push({
      x: player.x + Math.cos(angle) * 24,
      y: player.y + Math.sin(angle) * 24,
      vx: Math.cos(angle) * targetDistance * 1.6,
      vy: Math.sin(angle) * targetDistance * 1.6,
      radius: 8,
      timer: 0.72,
      spin: 0
    });
    setStatus("Граната!", 0.8);
  }

  function explode(x, y) {
    var blast = explosiveMultiplier();
    state.explosions.push({ x: x, y: y, radius: 1, maxRadius: 132 * blast, life: 0.42 });
    addParticles(x, y, "#ffc247", 42, 420);
    addParticles(x, y, "#ff4d4d", 28, 360);
    state.zombies.forEach(function (zombie) {
      var d = distance({ x: x, y: y }, zombie);
      if (d < 150 * blast) {
        var falloff = 1 - d / (150 * blast);
        zombie.health -= (170 * falloff + 50) * blast;
      }
    });
    cleanupDeadZombies();
  }

  function startReload() {
    if (state.reload > 0 || state.ammo === currentWeapon().maxAmmo) return;
    state.reload = currentWeapon().reloadTime * reloadMultiplier();
    setStatus("Перезарядка " + currentWeapon().name.toLowerCase() + "...", state.reload);
  }

  function updatePlayer(dt) {
    var player = state.player;
    var moveX = 0;
    var moveY = 0;

    if (keys.KeyW || keys.ArrowUp) moveY -= 1;
    if (keys.KeyS || keys.ArrowDown) moveY += 1;
    if (keys.KeyA || keys.ArrowLeft) moveX -= 1;
    if (keys.KeyD || keys.ArrowRight) moveX += 1;

    if (moveX || moveY) {
      var length = Math.hypot(moveX, moveY);
      player.x += (moveX / length) * player.speed * speedMultiplier() * dt;
      player.y += (moveY / length) * player.speed * speedMultiplier() * dt;
    }

    player.x = clamp(player.x, player.radius, arena.width - player.radius);
    player.y = clamp(player.y, player.radius, arena.height - player.radius);
    player.angle = Math.atan2(mouse.y - player.y, mouse.x - player.x);
    player.hurtTime = Math.max(0, player.hurtTime - dt);
  }

  function updateCombat(dt) {
    state.shotCooldown = Math.max(0, state.shotCooldown - dt);
    state.grenadeCooldown = Math.max(0, state.grenadeCooldown - dt);

    if (state.reload > 0) {
      state.reload -= dt;
      if (state.reload <= 0) {
        state.ammo = currentWeapon().maxAmmo;
        state.reload = 0;
        setStatus("Магазин полный.", 1.1);
      }
    }

    if (mouse.down || keys.Space) shoot();
  }

  function updateWave(dt) {
    state.nextSpawn -= dt;

    if (waveIsBoss(state.wave)) {
      spawnBossWave();
    } else if (state.zombiesToSpawn > 0 && state.nextSpawn <= 0) {
      spawnZombie();
      state.zombiesToSpawn -= 1;
      state.nextSpawn = clamp(0.82 - state.wave * 0.035, 0.28, 0.82);
    }

    if (state.zombiesToSpawn === 0 && state.zombies.length === 0) {
      completeWave();
    }
  }

  function updateBullets(dt) {
    for (var i = state.bullets.length - 1; i >= 0; i -= 1) {
      var bullet = state.bullets[i];
      bullet.x += bullet.vx * dt;
      bullet.y += bullet.vy * dt;
      bullet.life -= dt;

      if (
        bullet.life <= 0 ||
        bullet.x < -30 ||
        bullet.x > arena.width + 30 ||
        bullet.y < -30 ||
        bullet.y > arena.height + 30
      ) {
        state.bullets.splice(i, 1);
      }
    }
  }

  function updateGrenades(dt) {
    for (var i = state.grenadesInFlight.length - 1; i >= 0; i -= 1) {
      var grenade = state.grenadesInFlight[i];
      grenade.x += grenade.vx * dt;
      grenade.y += grenade.vy * dt;
      grenade.vx *= 0.965;
      grenade.vy *= 0.965;
      grenade.spin += dt * 10;
      grenade.timer -= dt;
      if (
        grenade.timer <= 0 ||
        grenade.x < 10 ||
        grenade.x > arena.width - 10 ||
        grenade.y < 10 ||
        grenade.y > arena.height - 10
      ) {
        explode(clamp(grenade.x, 12, arena.width - 12), clamp(grenade.y, 12, arena.height - 12));
        state.grenadesInFlight.splice(i, 1);
      }
    }

    for (var j = state.explosions.length - 1; j >= 0; j -= 1) {
      var explosion = state.explosions[j];
      explosion.life -= dt;
      explosion.radius = explosion.maxRadius * (1 - explosion.life / 0.42);
      if (explosion.life <= 0) state.explosions.splice(j, 1);
    }
  }

  function updateZombies(dt) {
    var player = state.player;

    for (var i = state.zombies.length - 1; i >= 0; i -= 1) {
      var zombie = state.zombies[i];
      var angle = Math.atan2(player.y - zombie.y, player.x - zombie.x);
      var sway = Math.sin(performance.now() / (zombie.kind === "fast" ? 120 : 260) + zombie.wobble) * 0.55;

      zombie.x += Math.cos(angle + sway * 0.2) * zombie.speed * dt;
      zombie.y += Math.sin(angle + sway * 0.2) * zombie.speed * dt;
      zombie.biteTimer = Math.max(0, zombie.biteTimer - dt);

      if (distance(zombie, player) < zombie.radius + player.radius) {
        var push = Math.atan2(zombie.y - player.y, zombie.x - player.x);
        zombie.x += Math.cos(push) * 78 * dt;
        zombie.y += Math.sin(push) * 78 * dt;

        if (zombie.biteTimer <= 0) {
          player.health -= zombie.damage;
          zombie.biteTimer = zombie.kind === "boss" ? 0.72 : 0.52;
          player.hurtTime = 0.16;
          addParticles(player.x, player.y, "#ff4d4d", 8, 180);
        }

        if (player.health <= 0) {
          endGame();
          return;
        }
      }
    }
  }

  function handleBulletHits() {
    for (var i = state.bullets.length - 1; i >= 0; i -= 1) {
      var bullet = state.bullets[i];
      for (var j = state.zombies.length - 1; j >= 0; j -= 1) {
        var zombie = state.zombies[j];
        if (distance(bullet, zombie) > bullet.radius + zombie.radius) continue;

        zombie.health -= bullet.damage;
        addParticles(bullet.x, bullet.y, zombie.kind === "boss" ? "#ff4d4d" : "#9dff5f", 7, 230);
        if (bullet.pierce > 0) {
          bullet.pierce -= 1;
        } else {
          state.bullets.splice(i, 1);
        }
        break;
      }
    }
    cleanupDeadZombies();
  }

  function cleanupDeadZombies() {
    for (var i = state.zombies.length - 1; i >= 0; i -= 1) {
      var zombie = state.zombies[i];
      if (zombie.health > 0) continue;

      state.score += zombie.reward;
      addParticles(zombie.x, zombie.y, zombie.kind === "boss" ? "#ffb347" : "#6fda57", zombie.kind === "boss" ? 42 : 15, 360);

      if (zombie.kind === "boss") {
        state.cash += zombie.reward;
        state.grenades += 1;
        state.bossAlive = false;
        state.bossDefeated = true;
        spawnPickup(zombie.x, zombie.y, "cash");
        setStatus("Босс повержен: +" + formatCash(zombie.reward) + " и граната.", 3);
        renderShop();
      } else {
        state.skillPoints += zombie.skillReward;
        state.totalSkillPoints += zombie.skillReward;
        if (zombie.skillReward >= 4) {
          setStatus("Сильный зомби: +" + zombie.skillReward + " очка навыков.", 1.3);
        }
        renderSkills();
        spawnPickup(zombie.x, zombie.y);
      }

      state.zombies.splice(i, 1);
    }
  }

  function updatePickups(dt) {
    var player = state.player;
    for (var i = state.pickups.length - 1; i >= 0; i -= 1) {
      var pickup = state.pickups[i];
      pickup.life -= dt;

      if (distance(player, pickup) < player.radius + pickup.radius) {
        if (pickup.kind === "health") {
          player.health = clamp(player.health + 28, 0, player.maxHealth);
          setStatus("Аптечка. Еще живем.", 1.1);
        } else if (pickup.kind === "cash") {
          setStatus("Боссовская добыча подобрана.", 1.1);
        } else {
          state.ammo = currentWeapon().maxAmmo;
          setStatus("Патроны подобраны.", 1.1);
        }
        addParticles(pickup.x, pickup.y, pickup.kind === "health" ? "#ff4d4d" : "#ffc247", 12, 260);
        state.pickups.splice(i, 1);
      } else if (pickup.life <= 0) {
        state.pickups.splice(i, 1);
      }
    }
  }

  function updateParticles(dt) {
    for (var i = state.particles.length - 1; i >= 0; i -= 1) {
      var particle = state.particles[i];
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;
      particle.vx *= 0.9;
      particle.vy *= 0.9;
      particle.life -= dt;
      if (particle.life <= 0) state.particles.splice(i, 1);
    }
  }

  function update(dt) {
    updatePlayer(dt);
    updateCombat(dt);
    updateWave(dt);
    updateBullets(dt);
    updateGrenades(dt);
    updateZombies(dt);
    handleBulletHits();
    updatePickups(dt);
    updateParticles(dt);

    if (state.messageTimer > 0) {
      state.messageTimer -= dt;
      if (state.messageTimer <= 0) {
        statusEl.textContent = "Боссы дают деньги. G - граната, 1-4 - оружие.";
      }
    }
  }

  function drawGrid() {
    ctx.fillStyle = "#0a0d12";
    ctx.fillRect(0, 0, arena.width, arena.height);

    ctx.save();
    ctx.strokeStyle = "rgba(255,255,255,0.055)";
    ctx.lineWidth = 1;
    for (var x = 0; x <= arena.width; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, arena.height);
      ctx.stroke();
    }
    for (var y = 0; y <= arena.height; y += 64) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(arena.width, y);
      ctx.stroke();
    }
    ctx.restore();

    ctx.fillStyle = "rgba(255,255,255,0.035)";
    for (var i = 0; i < 22; i += 1) {
      var px = (i * 197) % arena.width;
      var py = (i * 113) % arena.height;
      ctx.fillRect(px, py, 52, 10);
      ctx.fillRect(px + 10, py - 18, 10, 46);
    }
  }

  function drawPlayer() {
    var player = state.player;
    ctx.save();
    ctx.translate(player.x, player.y);
    ctx.rotate(player.angle);

    ctx.fillStyle = player.hurtTime > 0 ? "#ff6969" : "#f4f7fb";
    ctx.beginPath();
    ctx.arc(0, 0, player.radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#0a0d12";
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.fillStyle = state.weaponId === "shotgun" ? "#ffc247" : state.weaponId === "minigun" ? "#9dff5f" : "#6aa9ff";
    ctx.fillRect(5, -6, state.weaponId === "minigun" ? 38 : 30, 12);
    ctx.fillStyle = "#0a0d12";
    ctx.fillRect(17, -3, 10, 6);
    ctx.restore();
  }

  function zombiePalette(kind) {
    if (kind === "boss") return { skin: "#7b3d45", shirt: "#3d1f2d", glow: "#ff4d4d" };
    if (kind === "armored") return { skin: "#6f7882", shirt: "#202933", glow: "#6aa9ff" };
    if (kind === "toxic") return { skin: "#5bd96f", shirt: "#183d2f", glow: "#c8ff47" };
    if (kind === "brute") return { skin: "#567f3a", shirt: "#273c2b", glow: "#ffc247" };
    if (kind === "fast") return { skin: "#a3e864", shirt: "#28513b", glow: "#9dff5f" };
    return { skin: "#72b957", shirt: "#25432f", glow: "#d8ff9b" };
  }

  function drawZombie(zombie) {
    var palette = zombiePalette(zombie.kind);
    var healthPct = clamp(zombie.health / zombie.maxHealth, 0, 1);
    var leg = Math.sin(performance.now() / 120 + zombie.phase) * zombie.radius * 0.18;
    var angle = Math.atan2(state.player.y - zombie.y, state.player.x - zombie.x);

    ctx.save();
    ctx.translate(zombie.x, zombie.y);
    ctx.rotate(angle);

    if (zombie.kind === "boss") {
      ctx.fillStyle = "rgba(255,77,77,0.14)";
      ctx.beginPath();
      ctx.arc(0, 0, zombie.radius + 18, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.strokeStyle = palette.shirt;
    ctx.lineWidth = Math.max(7, zombie.radius * 0.28);
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-zombie.radius * 0.2, -zombie.radius * 0.72);
    ctx.lineTo(zombie.radius * 0.35, -zombie.radius * 1.02 + leg);
    ctx.moveTo(-zombie.radius * 0.2, zombie.radius * 0.72);
    ctx.lineTo(zombie.radius * 0.35, zombie.radius * 1.02 - leg);
    ctx.stroke();

    ctx.fillStyle = palette.shirt;
    ctx.beginPath();
    ctx.ellipse(-zombie.radius * 0.1, 0, zombie.radius * 0.78, zombie.radius * 0.58, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = palette.skin;
    ctx.beginPath();
    ctx.arc(zombie.radius * 0.42, 0, zombie.radius * 0.58, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "rgba(0,0,0,0.28)";
    ctx.beginPath();
    ctx.arc(zombie.radius * 0.58, -zombie.radius * 0.2, zombie.radius * 0.12, 0, Math.PI * 2);
    ctx.arc(zombie.radius * 0.58, zombie.radius * 0.2, zombie.radius * 0.12, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = palette.glow;
    ctx.beginPath();
    ctx.arc(zombie.radius * 0.64, -zombie.radius * 0.2, zombie.radius * 0.06, 0, Math.PI * 2);
    ctx.arc(zombie.radius * 0.64, zombie.radius * 0.2, zombie.radius * 0.06, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#101720";
    ctx.beginPath();
    ctx.arc(zombie.radius * 0.85, 0, zombie.radius * 0.11, 0, Math.PI);
    ctx.fill();

    ctx.restore();

    ctx.fillStyle = "rgba(255,77,77,0.94)";
    ctx.fillRect(zombie.x - zombie.radius, zombie.y - zombie.radius - 16, zombie.radius * 2 * healthPct, zombie.kind === "boss" ? 7 : 4);
    ctx.strokeStyle = "rgba(255,255,255,0.16)";
    ctx.strokeRect(zombie.x - zombie.radius, zombie.y - zombie.radius - 16, zombie.radius * 2, zombie.kind === "boss" ? 7 : 4);
  }

  function drawZombies() {
    state.zombies.forEach(drawZombie);
  }

  function drawBullets() {
    state.bullets.forEach(function (bullet) {
      ctx.fillStyle = bullet.pierce > 0 ? "#6aa9ff" : "#ffc247";
      ctx.beginPath();
      ctx.arc(bullet.x, bullet.y, bullet.radius, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  function drawGrenades() {
    state.grenadesInFlight.forEach(function (grenade) {
      ctx.save();
      ctx.translate(grenade.x, grenade.y);
      ctx.rotate(grenade.spin);
      ctx.fillStyle = "#1e2b23";
      ctx.fillRect(-8, -8, 16, 16);
      ctx.fillStyle = "#9dff5f";
      ctx.fillRect(-3, -12, 6, 5);
      ctx.restore();
    });

    state.explosions.forEach(function (explosion) {
      var alpha = clamp(explosion.life / 0.42, 0, 1);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = "rgba(255,194,71,0.22)";
      ctx.beginPath();
      ctx.arc(explosion.x, explosion.y, explosion.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(255,77,77,0.7)";
      ctx.lineWidth = 5;
      ctx.stroke();
      ctx.restore();
    });
  }

  function drawPickups() {
    state.pickups.forEach(function (pickup) {
      ctx.save();
      ctx.translate(pickup.x, pickup.y);
      ctx.rotate(performance.now() / 450);
      ctx.fillStyle =
        pickup.kind === "health" ? "#ff4d4d" : pickup.kind === "cash" ? "#9dff5f" : "#ffc247";
      ctx.fillRect(-pickup.radius, -pickup.radius, pickup.radius * 2, pickup.radius * 2);
      ctx.fillStyle = "#111720";
      if (pickup.kind === "health") {
        ctx.fillRect(-4, -10, 8, 20);
        ctx.fillRect(-10, -4, 20, 8);
      } else if (pickup.kind === "cash") {
        ctx.font = "bold 20px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("$", 0, 1);
      } else {
        ctx.fillRect(-7, -8, 14, 16);
      }
      ctx.restore();
    });
  }

  function drawParticles() {
    state.particles.forEach(function (particle) {
      ctx.globalAlpha = clamp(particle.life * 2.5, 0, 1);
      ctx.fillStyle = particle.color;
      ctx.beginPath();
      ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    });
  }

  function drawAim() {
    ctx.save();
    ctx.strokeStyle = "rgba(244,247,251,0.7)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(mouse.x, mouse.y, 14, 0, Math.PI * 2);
    ctx.moveTo(mouse.x - 22, mouse.y);
    ctx.lineTo(mouse.x - 8, mouse.y);
    ctx.moveTo(mouse.x + 8, mouse.y);
    ctx.lineTo(mouse.x + 22, mouse.y);
    ctx.moveTo(mouse.x, mouse.y - 22);
    ctx.lineTo(mouse.x, mouse.y - 8);
    ctx.moveTo(mouse.x, mouse.y + 8);
    ctx.lineTo(mouse.x, mouse.y + 22);
    ctx.stroke();
    ctx.restore();
  }

  function drawVignette() {
    var gradient = ctx.createRadialGradient(
      arena.width / 2,
      arena.height / 2,
      120,
      arena.width / 2,
      arena.height / 2,
      arena.width * 0.72
    );
    gradient.addColorStop(0, "rgba(0,0,0,0)");
    gradient.addColorStop(1, "rgba(0,0,0,0.48)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, arena.width, arena.height);
  }

  function render() {
    drawGrid();
    drawPickups();
    drawGrenades();
    drawBullets();
    drawZombies();
    drawPlayer();
    drawParticles();
    drawAim();
    drawVignette();
  }

  function updateHud() {
    var weapon = currentWeapon();
    scoreEl.textContent = String(state.score);
    waveEl.textContent = String(state.wave);
    ammoEl.textContent = state.ammo + " / " + weapon.maxAmmo;
    cashEl.textContent = formatCash(state.cash);
    skillPointsEl.textContent = String(state.skillPoints);
    weaponEl.textContent = weapon.name;
    grenadesEl.textContent = String(state.grenades);
    healthBar.style.width =
      clamp((state.player.health / state.player.maxHealth) * 100, 0, 100) + "%";
    reloadBar.style.width =
      state.reload > 0
        ? (1 - state.reload / (weapon.reloadTime * reloadMultiplier())) * 100 + "%"
        : "0%";
  }

  function loop(now) {
    var dt = Math.min((now - lastTime) / 1000, 0.033);
    lastTime = now;

    if (state.running) update(dt);
    render();
    updateHud();
    animationId = requestAnimationFrame(loop);
  }

  function startGame() {
    state = makeInitialState();
    state.running = true;
    startScreen.classList.add("is-hidden");
    gameOverScreen.classList.add("is-hidden");
    hideChoiceScreens();
    renderShop();
    renderSkills();
    setStatus("Первая волна. Деньги придут с первого босса на 3 волне.", 2.8);
  }

  function endGame() {
    state.running = false;
    state.ended = true;
    finalScore.textContent =
      state.score +
      " очков, " +
      formatCash(state.cash) +
      ", навыки: " +
      state.totalSkillPoints +
      ", волна " +
      state.wave +
      ", оружие: " +
      currentWeapon().name;
    gameOverScreen.classList.remove("is-hidden");
  }

  function resizeCanvas() {
    var rect = canvas.getBoundingClientRect();
    var scale = window.devicePixelRatio || 1;
    canvas.width = Math.max(1, Math.floor(rect.width * scale));
    canvas.height = Math.max(1, Math.floor(rect.height * scale));
    ctx.setTransform(canvas.width / arena.width, 0, 0, canvas.height / arena.height, 0, 0);
  }

  function updateMouse(event) {
    var rect = canvas.getBoundingClientRect();
    mouse.x = ((event.clientX - rect.left) / rect.width) * arena.width;
    mouse.y = ((event.clientY - rect.top) / rect.height) * arena.height;
  }

  window.addEventListener("resize", resizeCanvas);
  window.addEventListener("keydown", function (event) {
    keys[event.code] = true;
    if (event.code === "Space") event.preventDefault();
    if (event.code === "KeyR" && state.running) startReload();
    if (event.code === "KeyG" && state.running) throwGrenade();
    if (event.code === "Digit1") switchWeapon("pistol");
    if (event.code === "Digit2") switchWeapon("shotgun");
    if (event.code === "Digit3") switchWeapon("rifle");
    if (event.code === "Digit4") switchWeapon("minigun");
    renderShop();
  });

  window.addEventListener("keyup", function (event) {
    keys[event.code] = false;
  });

  canvas.addEventListener("mousemove", updateMouse);
  canvas.addEventListener("mousedown", function (event) {
    updateMouse(event);
    mouse.down = true;
  });
  window.addEventListener("mouseup", function () {
    mouse.down = false;
  });

  startButton.addEventListener("click", startGame);
  restartButton.addEventListener("click", startGame);
  shopContinueButton.addEventListener("click", function () {
    bossShopScreen.classList.add("is-hidden");
    openSkillIntermission(state.completedWave);
  });
  skillContinueButton.addEventListener("click", startNextWave);

  resizeCanvas();
  hideChoiceScreens();
  renderShop();
  renderSkills();
  render();
  updateHud();
  animationId = requestAnimationFrame(loop);

  window.addEventListener("beforeunload", function () {
    cancelAnimationFrame(animationId);
  });
})();
