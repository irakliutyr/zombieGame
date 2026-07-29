(function () {
  var canvas = document.querySelector("#game");
  var ctx = canvas.getContext("2d");
  var scoreEl = document.querySelector("#score");
  var waveEl = document.querySelector("#wave");
  var arenaNameEl = document.querySelector("#arena-name");
  var eventNameEl = document.querySelector("#event-name");
  var ammoEl = document.querySelector("#ammo");
  var cashEl = document.querySelector("#cash");
  var skillPointsEl = document.querySelector("#skill-points");
  var shieldEl = document.querySelector("#shield");
  var weaponEl = document.querySelector("#weapon");
  var grenadesEl = document.querySelector("#grenades");
  var healthBar = document.querySelector("#health-bar");
  var reloadBar = document.querySelector("#reload-bar");
  var statusEl = document.querySelector("#status");
  var startScreen = document.querySelector("#start-screen");
  var gameOverScreen = document.querySelector("#game-over");
  var bossShopScreen = document.querySelector("#boss-shop-screen");
  var skillScreen = document.querySelector("#skill-screen");
  var rewardScreen = document.querySelector("#reward-screen");
  var startButton = document.querySelector("#start-button");
  var continueButton = document.querySelector("#continue-button");
  var resetSaveButton = document.querySelector("#reset-save-button");
  var restartButton = document.querySelector("#restart-button");
  var finalScore = document.querySelector("#final-score");
  var heroList = document.querySelector("#hero-list");
  var shopList = document.querySelector("#shop-list");
  var skillList = document.querySelector("#skill-list");
  var rewardList = document.querySelector("#reward-list");
  var shopContinueButton = document.querySelector("#shop-continue-button");
  var skillContinueButton = document.querySelector("#skill-continue-button");
  var rewardContinueButton = document.querySelector("#reward-continue-button");
  var bossShopTitle = document.querySelector("#boss-shop-title");
  var bossShopSummary = document.querySelector("#boss-shop-summary");
  var skillTitle = document.querySelector("#skill-title");
  var skillSummary = document.querySelector("#skill-summary");
  var rewardTitle = document.querySelector("#reward-title");
  var rewardSummary = document.querySelector("#reward-summary");
  var bestScoreEl = document.querySelector("#best-score");
  var bestWaveEl = document.querySelector("#best-wave");
  var touchKeys = document.querySelectorAll(".touch-key");
  var touchFire = document.querySelector("#touch-fire");
  var touchGrenade = document.querySelector("#touch-grenade");
  var touchReload = document.querySelector("#touch-reload");

  var arena = { width: 1280, height: 720 };
  var SAVE_KEY = "zombieLastStand.run.v3";
  var META_KEY = "zombieLastStand.meta.v3";

  var heroes = {
    soldier: {
      name: "Солдат",
      mark: "S",
      color: "#6aa9ff",
      desc: "+10% к урону и +5% к критическому шансу.",
      damage: 0.1,
      crit: 0.05,
      speed: 0,
      maxHealth: 0,
      regen: 0,
      discount: 0,
      turretLife: 1
    },
    medic: {
      name: "Медик",
      mark: "M",
      color: "#ff6f91",
      desc: "+30 здоровья и медленная регенерация в бою.",
      damage: 0,
      crit: 0,
      speed: 0,
      maxHealth: 30,
      regen: 1.4,
      discount: 0,
      turretLife: 1
    },
    engineer: {
      name: "Инженер",
      mark: "E",
      color: "#ffc247",
      desc: "Скидка 15% в магазине, турели живут дольше.",
      damage: 0,
      crit: 0,
      speed: 0,
      maxHealth: 0,
      regen: 0,
      discount: 0.15,
      turretLife: 1.35
    },
    hunter: {
      name: "Охотник",
      mark: "H",
      color: "#9dff5f",
      desc: "+12% к скорости и +10% к критическому шансу.",
      damage: 0,
      crit: 0.1,
      speed: 0.12,
      maxHealth: 0,
      regen: 0,
      discount: 0,
      turretLife: 1
    },
    sapper: {
      name: "Сапер",
      mark: "P",
      color: "#ff784f",
      desc: "Стартует с гранатами, +18% к взрывам и небольшой щит.",
      damage: 0,
      crit: 0,
      speed: 0,
      maxHealth: 0,
      regen: 0,
      discount: 0,
      turretLife: 1,
      explosive: 0.18,
      startShield: 35,
      startGrenades: { frag: 2, fire: 1, shock: 0 }
    }
  };
  var heroOrder = ["soldier", "medic", "engineer", "hunter", "sapper"];

  var weapons = {
    pistol: {
      name: "Пистолет",
      key: "1",
      price: 0,
      desc: "Стабильный стартовый вариант с точным одиночным выстрелом.",
      maxAmmo: 12,
      magStep: 3,
      damage: 30,
      fireRate: 0.14,
      reloadTime: 1,
      bulletSpeed: 860,
      bullets: 1,
      spread: 0.035,
      pierce: 0,
      range: 760,
      crit: 0.06,
      color: "#6aa9ff"
    },
    shotgun: {
      name: "Дробовик",
      key: "2",
      price: 220,
      desc: "Шесть дробин, широкий конус, огромный урон вблизи.",
      maxAmmo: 6,
      magStep: 1,
      damage: 18,
      fireRate: 0.48,
      reloadTime: 1.35,
      bulletSpeed: 760,
      bullets: 6,
      spread: 0.36,
      pierce: 0,
      range: 430,
      crit: 0.04,
      color: "#ffc247"
    },
    rifle: {
      name: "Винтовка",
      key: "3",
      price: 390,
      desc: "Быстрая и точная, пробивает первого зомби насквозь.",
      maxAmmo: 24,
      magStep: 5,
      damage: 24,
      fireRate: 0.075,
      reloadTime: 1.55,
      bulletSpeed: 980,
      bullets: 1,
      spread: 0.02,
      pierce: 1,
      range: 880,
      crit: 0.07,
      color: "#9dff5f"
    },
    smg: {
      name: "ПП Шторм",
      key: "4",
      price: 540,
      desc: "Очень быстрый огонь, хорош против мелких и быстрых целей.",
      maxAmmo: 36,
      magStep: 7,
      damage: 16,
      fireRate: 0.048,
      reloadTime: 1.45,
      bulletSpeed: 900,
      bullets: 1,
      spread: 0.095,
      pierce: 0,
      range: 700,
      crit: 0.05,
      color: "#c68cff"
    },
    minigun: {
      name: "Пулемет",
      key: "5",
      price: 780,
      desc: "Плотная очередь, много патронов и отличный урон по боссам.",
      maxAmmo: 64,
      magStep: 12,
      damage: 15,
      fireRate: 0.038,
      reloadTime: 2.2,
      bulletSpeed: 920,
      bullets: 1,
      spread: 0.12,
      pierce: 0,
      range: 760,
      crit: 0.03,
      color: "#ff784f"
    },
    railgun: {
      name: "Рельсотрон",
      key: "6",
      price: 1120,
      desc: "Редкий тяжелый выстрел, пробивает толпу и ломает броню.",
      maxAmmo: 5,
      magStep: 1,
      damage: 110,
      fireRate: 0.82,
      reloadTime: 2.55,
      bulletSpeed: 1200,
      bullets: 1,
      spread: 0.01,
      pierce: 4,
      range: 1050,
      crit: 0.12,
      color: "#e8f6ff"
    }
  };
  var weaponOrder = ["pistol", "shotgun", "rifle", "smg", "minigun", "railgun"];

  var weaponUpgradeOrder = ["damage", "fireRate", "magazine", "crit"];
  var weaponUpgrades = {
    damage: { name: "Урон", desc: "+13% базового урона.", max: 5 },
    fireRate: { name: "Темп", desc: "Стреляет быстрее.", max: 5 },
    magazine: { name: "Магазин", desc: "Больше патронов до перезарядки.", max: 4 },
    crit: { name: "Крит", desc: "Выше шанс двойного попадания.", max: 5 }
  };

  var weaponMods = {
    fire: {
      name: "Огонь",
      price: 260,
      color: "#ff784f",
      desc: "Пули поджигают цель на несколько секунд."
    },
    shock: {
      name: "Электро",
      price: 330,
      color: "#6aa9ff",
      desc: "Попадания оглушают и цепляют ближайших зомби."
    },
    venom: {
      name: "Яд",
      price: 300,
      color: "#9dff5f",
      desc: "Цели получают урон со временем и двигаются медленнее."
    }
  };
  var weaponModOrder = ["fire", "shock", "venom"];

  var grenades = {
    frag: {
      name: "Осколочная",
      short: "Оск.",
      key: "F",
      price: 95,
      damage: 190,
      radius: 150,
      color: "#ffc247",
      desc: "Большой мгновенный взрыв по толпе."
    },
    fire: {
      name: "Зажигательная",
      short: "Огонь",
      key: "B",
      price: 145,
      damage: 120,
      radius: 132,
      color: "#ff784f",
      desc: "Оставляет горящую зону после взрыва."
    },
    shock: {
      name: "ЭМИ",
      short: "ЭМИ",
      key: "E",
      price: 170,
      damage: 115,
      radius: 182,
      color: "#6aa9ff",
      desc: "Оглушает врагов и сбивает рывки боссов."
    }
  };
  var grenadeOrder = ["frag", "fire", "shock"];

  var skills = {
    health: {
      name: "Крепкое сердце",
      desc: "+20 к максимальному здоровью за уровень.",
      max: 6,
      baseCost: 3,
      stepCost: 2
    },
    damage: {
      name: "Меткий стрелок",
      desc: "+10% урона всех пушек за уровень.",
      max: 6,
      baseCost: 4,
      stepCost: 3
    },
    speed: {
      name: "Быстрые ноги",
      desc: "+7% к скорости передвижения за уровень.",
      max: 5,
      baseCost: 3,
      stepCost: 2
    },
    reload: {
      name: "Ловкие руки",
      desc: "Перезарядка быстрее на 8% за уровень.",
      max: 5,
      baseCost: 4,
      stepCost: 2
    },
    explosive: {
      name: "Пиротехник",
      desc: "Гранаты сильнее и радиус взрыва больше.",
      max: 5,
      baseCost: 5,
      stepCost: 3
    },
    armor: {
      name: "Бронежилет",
      desc: "-7% входящего урона за уровень.",
      max: 5,
      baseCost: 4,
      stepCost: 3
    },
    scavenger: {
      name: "Сборщик",
      desc: "Чаще выпадает полезный лут.",
      max: 4,
      baseCost: 4,
      stepCost: 2
    },
    turret: {
      name: "Оружейник",
      desc: "Турели живут дольше и стреляют быстрее.",
      max: 4,
      baseCost: 5,
      stepCost: 3
    }
  };
  var skillOrder = ["health", "damage", "speed", "reload", "explosive", "armor", "scavenger", "turret"];

  var arenaThemes = {
    warehouse: {
      name: "Склад",
      floor: "#101419",
      grid: "rgba(255,255,255,0.05)",
      accent: "#ffc247",
      wall: "#28313a"
    },
    city: {
      name: "Город",
      floor: "#111317",
      grid: "rgba(106,169,255,0.065)",
      accent: "#6aa9ff",
      wall: "#252a31"
    },
    forest: {
      name: "Лес",
      floor: "#0d1712",
      grid: "rgba(157,255,95,0.045)",
      accent: "#9dff5f",
      wall: "#25351f"
    },
    bunker: {
      name: "Бункер",
      floor: "#0c1015",
      grid: "rgba(255,255,255,0.07)",
      accent: "#c68cff",
      wall: "#303744"
    }
  };
  var arenaOrder = ["warehouse", "city", "forest", "bunker"];

  var waveEvents = {
    standard: { name: "Обычная", desc: "Классическая волна." },
    swarm: { name: "Рой", desc: "Больше зомби и более быстрый спавн." },
    fog: { name: "Туман", desc: "Плохая видимость и больше токсичных зомби." },
    ammo: { name: "Мало патронов", desc: "Стартовый магазин урезан, лут с патронами важнее." },
    elite: { name: "Элита", desc: "Больше бронированных и сильных зомби." },
    fast: { name: "Погоня", desc: "Волна быстрых зомби и прыгунов." },
    miniBoss: { name: "Мини-босс", desc: "Вместе с волной приходит крупная цель." },
    boss: { name: "Босс", desc: "Уникальный босс каждые 3 волны." }
  };
  var eventOrder = ["standard", "swarm", "fog", "ammo", "elite", "fast", "miniBoss"];

  var bossTypes = {
    charger: {
      name: "Таран",
      color: "#ff784f",
      desc: "Разгоняется по прямой и бьет очень больно."
    },
    summoner: {
      name: "Призыватель",
      color: "#c68cff",
      desc: "Регулярно зовет подкрепление."
    },
    acid: {
      name: "Кислотник",
      color: "#9dff5f",
      desc: "Заливает арену опасными лужами."
    },
    splitter: {
      name: "Разлом",
      color: "#ffc247",
      desc: "После смерти распадается на стаю мелких зомби."
    }
  };
  var bossOrder = ["charger", "summoner", "acid", "splitter"];

  var keys = {};
  var mouse = {
    x: arena.width / 2,
    y: arena.height / 2,
    down: false
  };

  var meta = loadJson(META_KEY, { bestScore: 0, bestWave: 0, selectedHero: "soldier" });
  var selectedHeroId = heroes[meta.selectedHero] ? meta.selectedHero : "soldier";
  var state = makeInitialState(selectedHeroId);
  var lastTime = performance.now();
  var animationId = 0;

  function loadJson(key, fallback) {
    try {
      var raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (error) {
      return fallback;
    }
  }

  function saveJson(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      setStatus("Сохранение недоступно в этом браузере.", 1.8);
    }
  }

  function removeJson(key) {
    try {
      window.localStorage.removeItem(key);
    } catch (error) {
      return;
    }
  }

  function makeInitialState(heroId) {
    var hero = heroes[heroId] || heroes.soldier;
    var baseMaxHealth = 100 + hero.maxHealth;
    var startGrenades = hero.startGrenades || { frag: 1, fire: 0, shock: 0 };

    return {
      running: false,
      ended: false,
      score: 0,
      cash: 0,
      skillPoints: 0,
      totalSkillPoints: 0,
      heroId: heroId,
      skills: defaultSkillLevels(),
      bonusMaxHealth: 0,
      wave: 1,
      pendingWave: 1,
      completedWave: 0,
      waveTime: 0,
      waveEvent: "standard",
      arenaId: "warehouse",
      pendingReward: false,
      pendingTurretReward: 0,
      intermission: "none",
      nextSpawn: 0,
      zombiesToSpawn: 8,
      miniBossSpawned: false,
      bossAlive: false,
      bossDefeated: false,
      bossType: null,
      obstacles: [],
      decals: [],
      ownedWeapons: { pistol: true },
      weaponId: "pistol",
      weaponLevels: defaultWeaponLevels(),
      weaponMods: defaultWeaponMods(),
      ammo: weapons.pistol.maxAmmo,
      grenadeStock: {
        frag: startGrenades.frag || 0,
        fire: startGrenades.fire || 0,
        shock: startGrenades.shock || 0
      },
      grenadeId: startGrenades.fire > 0 ? "fire" : "frag",
      grenadeCooldown: 0,
      shield: hero.startShield || 0,
      slowTime: 0,
      player: {
        x: arena.width / 2,
        y: arena.height / 2,
        radius: 18,
        health: baseMaxHealth,
        maxHealth: baseMaxHealth,
        angle: 0,
        speed: 292,
        hurtTime: 0,
        regenTick: 0,
        hazardTick: 0
      },
      bullets: [],
      grenadesInFlight: [],
      explosions: [],
      enemyShots: [],
      hazards: [],
      zombies: [],
      particles: [],
      pickups: [],
      turrets: [],
      shotCooldown: 0,
      reload: 0,
      messageTimer: 0
    };
  }

  function defaultSkillLevels() {
    var result = {};
    skillOrder.forEach(function (id) {
      result[id] = 0;
    });
    return result;
  }

  function defaultWeaponLevels() {
    var result = {};
    weaponOrder.forEach(function (id) {
      result[id] = { damage: 0, fireRate: 0, magazine: 0, crit: 0 };
    });
    return result;
  }

  function defaultWeaponMods() {
    var result = {};
    weaponOrder.forEach(function (id) {
      result[id] = null;
    });
    return result;
  }

  function clonePlain(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function distance(a, b) {
    return Math.hypot(a.x - b.x, a.y - b.y);
  }

  function randomBetween(min, max) {
    return min + Math.random() * (max - min);
  }

  function angleTo(a, b) {
    return Math.atan2(b.y - a.y, b.x - a.x);
  }

  function currentHero() {
    return heroes[state.heroId] || heroes.soldier;
  }

  function currentWeapon() {
    return weapons[state.weaponId];
  }

  function currentGrenade() {
    return grenades[state.grenadeId] || grenades.frag;
  }

  function currentArena() {
    return arenaThemes[state.arenaId] || arenaThemes.warehouse;
  }

  function currentWaveEvent() {
    return waveEvents[state.waveEvent] || waveEvents.standard;
  }

  function skillLevel(id) {
    return state.skills[id] || 0;
  }

  function skillCost(id) {
    var skill = skills[id];
    return skill.baseCost + skillLevel(id) * skill.stepCost;
  }

  function playerMaxHealth() {
    return 100 + currentHero().maxHealth + state.bonusMaxHealth + skillLevel("health") * 20;
  }

  function damageMultiplier() {
    return 1 + currentHero().damage + skillLevel("damage") * 0.1;
  }

  function speedMultiplier() {
    return 1 + currentHero().speed + skillLevel("speed") * 0.07;
  }

  function reloadMultiplier() {
    return Math.max(0.52, 1 - skillLevel("reload") * 0.08);
  }

  function explosiveMultiplier() {
    return 1 + (currentHero().explosive || 0) + skillLevel("explosive") * 0.14;
  }

  function incomingDamageMultiplier() {
    return Math.max(0.56, 1 - skillLevel("armor") * 0.07);
  }

  function lootChanceBonus() {
    return skillLevel("scavenger") * 0.035;
  }

  function turretMultiplier() {
    return currentHero().turretLife * (1 + skillLevel("turret") * 0.18);
  }

  function priceWithDiscount(price) {
    var discounted = price * (1 - currentHero().discount);
    return Math.max(0, Math.round(discounted / 5) * 5);
  }

  function formatCash(value) {
    return "$" + value;
  }

  function totalGrenades() {
    return grenadeOrder.reduce(function (sum, id) {
      return sum + (state.grenadeStock[id] || 0);
    }, 0);
  }

  function weaponStats(id) {
    var weaponId = id || state.weaponId;
    var weapon = weapons[weaponId];
    var levels = state.weaponLevels[weaponId] || { damage: 0, fireRate: 0, magazine: 0, crit: 0 };
    var fireRateBoost = Math.max(0.56, 1 - levels.fireRate * 0.075);

    return {
      id: weaponId,
      name: weapon.name,
      maxAmmo: weapon.maxAmmo + levels.magazine * weapon.magStep,
      damage: weapon.damage * (1 + levels.damage * 0.13),
      fireRate: weapon.fireRate * fireRateBoost,
      reloadTime: weapon.reloadTime,
      bulletSpeed: weapon.bulletSpeed,
      bullets: weapon.bullets,
      spread: weapon.spread,
      pierce: weapon.pierce,
      range: weapon.range,
      crit: clamp(weapon.crit + levels.crit * 0.055 + currentHero().crit, 0, 0.55),
      color: weaponMods[state.weaponMods[weaponId]]
        ? weaponMods[state.weaponMods[weaponId]].color
        : weapon.color,
      element: state.weaponMods[weaponId] || null
    };
  }

  function syncPlayerStats(healDifference) {
    var oldMax = state.player.maxHealth;
    state.player.maxHealth = playerMaxHealth();
    if (healDifference) {
      state.player.health = clamp(state.player.health + (state.player.maxHealth - oldMax), 1, state.player.maxHealth);
    } else {
      state.player.health = clamp(state.player.health, 1, state.player.maxHealth);
    }
  }

  function setStatus(text, duration) {
    statusEl.textContent = text;
    state.messageTimer = duration || 1.5;
  }

  function defaultStatus() {
    var grenade = currentGrenade();
    statusEl.textContent =
      "Боссы дают деньги. G - " +
      grenade.name.toLowerCase() +
      ", Q - смена гранаты, 1-6 - оружие.";
  }

  function hideChoiceScreens() {
    bossShopScreen.classList.add("is-hidden");
    skillScreen.classList.add("is-hidden");
    rewardScreen.classList.add("is-hidden");
  }

  function updateMenu() {
    meta = loadJson(META_KEY, { bestScore: 0, bestWave: 0, selectedHero: selectedHeroId });
    bestScoreEl.textContent = String(meta.bestScore || 0);
    bestWaveEl.textContent = String(meta.bestWave || 0);
    continueButton.disabled = !loadJson(SAVE_KEY, null);
    renderHeroes();
  }

  function saveMeta() {
    meta.selectedHero = selectedHeroId;
    saveJson(META_KEY, meta);
  }

  function recordRun() {
    meta = loadJson(META_KEY, { bestScore: 0, bestWave: 0, selectedHero: selectedHeroId });
    meta.bestScore = Math.max(meta.bestScore || 0, state.score);
    meta.bestWave = Math.max(meta.bestWave || 0, state.wave);
    meta.selectedHero = selectedHeroId;
    saveJson(META_KEY, meta);
  }

  function saveRun() {
    if (!state || state.ended) return;
    var stats = weaponStats();
    var resumeWave = state.intermission === "none" ? state.wave : state.pendingWave;
    saveJson(SAVE_KEY, {
      heroId: state.heroId,
      wave: resumeWave,
      score: state.score,
      cash: state.cash,
      skillPoints: state.skillPoints,
      totalSkillPoints: state.totalSkillPoints,
      skills: clonePlain(state.skills),
      bonusMaxHealth: state.bonusMaxHealth,
      ownedWeapons: clonePlain(state.ownedWeapons),
      weaponId: state.weaponId,
      weaponLevels: clonePlain(state.weaponLevels),
      weaponMods: clonePlain(state.weaponMods),
      ammo: clamp(state.ammo, 0, stats.maxAmmo),
      grenadeStock: clonePlain(state.grenadeStock),
      grenadeId: state.grenadeId,
      playerHealth: clamp(state.player.health, 1, state.player.maxHealth),
      shield: state.shield,
      pendingTurretReward: state.pendingTurretReward || 0
    });
    updateMenu();
  }

  function loadRunState() {
    var saved = loadJson(SAVE_KEY, null);
    if (!saved || !heroes[saved.heroId]) return null;

    var loaded = makeInitialState(saved.heroId);
    loaded.running = true;
    loaded.score = saved.score || 0;
    loaded.cash = saved.cash || 0;
    loaded.skillPoints = saved.skillPoints || 0;
    loaded.totalSkillPoints = saved.totalSkillPoints || 0;
    loaded.skills = Object.assign(defaultSkillLevels(), saved.skills || {});
    loaded.bonusMaxHealth = saved.bonusMaxHealth || 0;
    loaded.wave = Math.max(1, saved.wave || 1);
    loaded.pendingWave = loaded.wave;
    loaded.ownedWeapons = Object.assign({ pistol: true }, saved.ownedWeapons || {});
    loaded.weaponId = loaded.ownedWeapons[saved.weaponId] ? saved.weaponId : "pistol";
    loaded.weaponLevels = mergeWeaponLevels(saved.weaponLevels || {});
    loaded.weaponMods = Object.assign(defaultWeaponMods(), saved.weaponMods || {});
    loaded.grenadeStock = Object.assign({ frag: 0, fire: 0, shock: 0 }, saved.grenadeStock || {});
    loaded.grenadeId = grenades[saved.grenadeId] ? saved.grenadeId : firstAvailableGrenade(loaded.grenadeStock);
    loaded.shield = saved.shield || 0;
    loaded.pendingTurretReward = saved.pendingTurretReward || 0;
    state = loaded;
    syncPlayerStats(false);
    state.player.health = clamp(saved.playerHealth || state.player.maxHealth, 1, state.player.maxHealth);
    state.ammo = clamp(typeof saved.ammo === "number" ? saved.ammo : weaponStats().maxAmmo, 0, weaponStats().maxAmmo);
    setupWaveState(state.wave);
    return state;
  }

  function mergeWeaponLevels(savedLevels) {
    var result = defaultWeaponLevels();
    weaponOrder.forEach(function (id) {
      result[id] = Object.assign(result[id], savedLevels[id] || {});
    });
    return result;
  }

  function firstAvailableGrenade(stock) {
    for (var i = 0; i < grenadeOrder.length; i += 1) {
      if ((stock || state.grenadeStock)[grenadeOrder[i]] > 0) return grenadeOrder[i];
    }
    return "frag";
  }

  function renderHeroes() {
    heroList.innerHTML = "";
    heroOrder.forEach(function (id) {
      var hero = heroes[id];
      var card = document.createElement("article");
      card.className = "hero-card" + (selectedHeroId === id ? " is-selected" : "");
      card.style.setProperty("--hero-color", hero.color);
      card.innerHTML =
        "<div class=\"hero-avatar\">" +
        hero.mark +
        "</div><h3><span>" +
        hero.name +
        "</span></h3><p>" +
        hero.desc +
        "</p>";
      card.addEventListener("click", function () {
        selectedHeroId = id;
        saveMeta();
        renderHeroes();
      });
      heroList.appendChild(card);
    });
  }

  function waveIsBoss(wave) {
    return wave % 3 === 0;
  }

  function arenaIdForWave(wave) {
    return arenaOrder[Math.floor((wave - 1) / 3) % arenaOrder.length];
  }

  function eventIdForWave(wave) {
    if (waveIsBoss(wave)) return "boss";
    if (wave <= 1) return "standard";
    return eventOrder[(wave - 2) % eventOrder.length];
  }

  function bossTypeForWave(wave) {
    return bossOrder[(Math.floor(wave / 3) - 1) % bossOrder.length];
  }

  function setupWaveState(wave) {
    state.wave = wave;
    state.pendingWave = wave;
    state.waveTime = 0;
    state.waveEvent = eventIdForWave(wave);
    state.arenaId = arenaIdForWave(wave);
    state.bossType = waveIsBoss(wave) ? bossTypeForWave(wave) : null;
    state.bossAlive = false;
    state.bossDefeated = false;
    state.miniBossSpawned = false;
    state.zombiesToSpawn = waveIsBoss(wave) ? 0 : zombiesForWave(wave);
    state.nextSpawn = wave === 1 ? 0.55 : 1;
    state.obstacles = createObstacles(state.arenaId);
    state.decals = createDecals(state.arenaId);
    state.bullets = [];
    state.grenadesInFlight = [];
    state.explosions = [];
    state.enemyShots = [];
    state.hazards = [];
    state.zombies = [];
    state.particles = [];
    state.pickups = [];
    state.turrets = [];
  }

  function zombiesForWave(wave) {
    var count = 7 + wave * 3;
    var eventId = eventIdForWave(wave);
    if (eventId === "swarm") count = Math.round(count * 1.45);
    if (eventId === "fast") count += 4;
    if (eventId === "elite") count = Math.round(count * 0.88);
    if (eventId === "miniBoss") count += 3;
    return count;
  }

  function rectObstacle(x, y, w, h, kind) {
    return { shape: "rect", x: x, y: y, w: w, h: h, kind: kind || "crate" };
  }

  function circleObstacle(x, y, radius, kind) {
    return { shape: "circle", x: x, y: y, r: radius, kind: kind || "rock" };
  }

  function createObstacles(id) {
    if (id === "city") {
      return [
        rectObstacle(172, 145, 150, 48, "car"),
        rectObstacle(920, 112, 170, 54, "car"),
        rectObstacle(618, 552, 164, 54, "car"),
        rectObstacle(222, 474, 72, 118, "bus-stop"),
        rectObstacle(1020, 405, 58, 160, "wall"),
        circleObstacle(552, 118, 32, "lamp"),
        circleObstacle(780, 348, 26, "lamp")
      ];
    }

    if (id === "forest") {
      return [
        circleObstacle(185, 142, 44, "tree"),
        circleObstacle(1040, 166, 52, "tree"),
        circleObstacle(820, 560, 46, "tree"),
        circleObstacle(272, 540, 40, "rock"),
        rectObstacle(575, 118, 172, 34, "log"),
        rectObstacle(930, 392, 160, 34, "log"),
        rectObstacle(390, 405, 138, 32, "log")
      ];
    }

    if (id === "bunker") {
      return [
        rectObstacle(164, 154, 220, 34, "wall"),
        rectObstacle(896, 154, 220, 34, "wall"),
        rectObstacle(180, 530, 220, 34, "wall"),
        rectObstacle(880, 530, 220, 34, "wall"),
        rectObstacle(610, 88, 58, 170, "pillar"),
        rectObstacle(610, 462, 58, 170, "pillar"),
        circleObstacle(230, 342, 33, "barrel"),
        circleObstacle(1048, 342, 33, "barrel")
      ];
    }

    return [
      rectObstacle(150, 130, 210, 42, "crate"),
      rectObstacle(910, 112, 210, 42, "crate"),
      rectObstacle(145, 510, 180, 48, "crate"),
      rectObstacle(935, 520, 190, 46, "crate"),
      rectObstacle(540, 105, 48, 140, "shelf"),
      rectObstacle(700, 480, 48, 140, "shelf"),
      circleObstacle(620, 360, 31, "barrel"),
      circleObstacle(770, 310, 28, "barrel")
    ];
  }

  function createDecals(id) {
    var decals = [];
    for (var i = 0; i < 24; i += 1) {
      decals.push({
        x: (i * 197 + 43) % arena.width,
        y: (i * 113 + 71) % arena.height,
        size: 14 + (i % 5) * 7,
        turn: (i * 0.73) % Math.PI,
        kind: id
      });
    }
    return decals;
  }

  function randomEdgePoint(offset) {
    var pad = offset || 44;
    var side = Math.floor(Math.random() * 4);
    if (side === 0) return { x: Math.random() * arena.width, y: -pad };
    if (side === 1) return { x: arena.width + pad, y: Math.random() * arena.height };
    if (side === 2) return { x: Math.random() * arena.width, y: arena.height + pad };
    return { x: -pad, y: Math.random() * arena.height };
  }

  function resolveObstacles(entity) {
    for (var i = 0; i < state.obstacles.length; i += 1) {
      var obstacle = state.obstacles[i];
      if (obstacle.shape === "rect") {
        resolveCircleRect(entity, obstacle);
      } else {
        resolveCircleCircle(entity, obstacle);
      }
    }
  }

  function resolveCircleCircle(entity, obstacle) {
    var dx = entity.x - obstacle.x;
    var dy = entity.y - obstacle.y;
    var minDist = entity.radius + obstacle.r;
    var dist = Math.hypot(dx, dy) || 0.001;
    if (dist >= minDist) return;
    var push = minDist - dist;
    entity.x += (dx / dist) * push;
    entity.y += (dy / dist) * push;
  }

  function resolveCircleRect(entity, obstacle) {
    var closestX = clamp(entity.x, obstacle.x, obstacle.x + obstacle.w);
    var closestY = clamp(entity.y, obstacle.y, obstacle.y + obstacle.h);
    var dx = entity.x - closestX;
    var dy = entity.y - closestY;
    var dist = Math.hypot(dx, dy);

    if (dist >= entity.radius) return;

    if (dist === 0) {
      var left = Math.abs(entity.x - obstacle.x);
      var right = Math.abs(entity.x - (obstacle.x + obstacle.w));
      var top = Math.abs(entity.y - obstacle.y);
      var bottom = Math.abs(entity.y - (obstacle.y + obstacle.h));
      var min = Math.min(left, right, top, bottom);
      if (min === left) entity.x = obstacle.x - entity.radius;
      else if (min === right) entity.x = obstacle.x + obstacle.w + entity.radius;
      else if (min === top) entity.y = obstacle.y - entity.radius;
      else entity.y = obstacle.y + obstacle.h + entity.radius;
      return;
    }

    var push = entity.radius - dist;
    entity.x += (dx / dist) * push;
    entity.y += (dy / dist) * push;
  }

  function hitsObstacle(point, radius) {
    for (var i = 0; i < state.obstacles.length; i += 1) {
      var obstacle = state.obstacles[i];
      if (obstacle.shape === "circle") {
        if (distance(point, obstacle) <= radius + obstacle.r) return true;
      } else {
        var closestX = clamp(point.x, obstacle.x, obstacle.x + obstacle.w);
        var closestY = clamp(point.y, obstacle.y, obstacle.y + obstacle.h);
        if (Math.hypot(point.x - closestX, point.y - closestY) <= radius) return true;
      }
    }
    return false;
  }

  function createZombie(kind, point, options) {
    var stats = zombieStats(kind, options || {});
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
      armor: stats.armor || 0,
      wobble: Math.random() * Math.PI * 2,
      kind: kind,
      bossType: stats.bossType || null,
      bossName: stats.bossName || null,
      biteTimer: 0,
      phase: Math.random() * Math.PI * 2,
      burn: 0,
      poison: 0,
      stun: 0,
      spitTimer: randomBetween(0.6, 1.5),
      acidTimer: randomBetween(0.6, 1.6),
      leapTimer: randomBetween(0.8, 2.2),
      leapTime: 0,
      abilityTimer: randomBetween(1.1, 2.2),
      chargeTime: 0,
      chargeAngle: 0,
      splitSpawn: !!(options && options.splitSpawn)
    };
    state.zombies.push(zombie);
    return zombie;
  }

  function zombieStats(kind, options) {
    var wave = state.wave;
    var table = {
      normal: {
        radius: 18,
        speed: 78 + wave * 4.4,
        health: 54 + wave * 5.2,
        damage: 13,
        reward: 32,
        skillReward: 1
      },
      fast: {
        radius: 14,
        speed: 128 + wave * 5.4,
        health: 38 + wave * 3.6,
        damage: 10,
        reward: 42,
        skillReward: 2
      },
      crawler: {
        radius: 12,
        speed: 105 + wave * 4.2,
        health: 30 + wave * 2.8,
        damage: 8,
        reward: 26,
        skillReward: 1
      },
      jumper: {
        radius: 17,
        speed: 88 + wave * 4.5,
        health: 72 + wave * 6,
        damage: 18,
        reward: 74,
        skillReward: 4
      },
      brute: {
        radius: 25,
        speed: 58 + wave * 3.6,
        health: 116 + wave * 11,
        damage: 24,
        reward: 78,
        skillReward: 3
      },
      toxic: {
        radius: 18,
        speed: 88 + wave * 4.4,
        health: 82 + wave * 8.5,
        damage: 17,
        reward: 92,
        skillReward: 4
      },
      armored: {
        radius: 29,
        speed: 46 + wave * 3.1,
        health: 178 + wave * 17,
        damage: 28,
        reward: 124,
        skillReward: 5,
        armor: 0.32
      },
      spitter: {
        radius: 19,
        speed: 64 + wave * 3.1,
        health: 92 + wave * 9,
        damage: 14,
        reward: 110,
        skillReward: 5
      },
      miniBoss: {
        radius: 38,
        speed: 44 + wave * 2.8,
        health: 360 + wave * 56,
        damage: 30,
        reward: 180,
        skillReward: 9,
        armor: 0.18
      }
    };

    if (kind !== "boss") return table[kind] || table.normal;

    var bossType = options.bossType || bossTypeForWave(wave);
    var boss = bossTypes[bossType];
    return {
      radius: 52 + Math.min(wave, 18),
      speed: 40 + wave * 2.35,
      health: 720 + wave * 150,
      damage: 34 + wave * 1.5,
      reward: 230 + wave * 58,
      skillReward: 0,
      armor: bossType === "charger" ? 0.14 : bossType === "splitter" ? 0.08 : 0,
      bossType: bossType,
      bossName: boss.name
    };
  }

  function weightedZombieKind() {
    var eventId = state.waveEvent;
    var wave = state.wave;
    var roll = Math.random();

    if (eventId === "fast") {
      if (roll < 0.44) return "fast";
      if (roll < 0.76 && wave >= 4) return "jumper";
      return roll < 0.88 ? "crawler" : "normal";
    }

    if (eventId === "elite") {
      if (wave >= 7 && roll < 0.24) return "armored";
      if (roll < 0.48) return "brute";
      if (roll < 0.68) return "spitter";
      if (roll < 0.82) return "toxic";
      return "normal";
    }

    if (eventId === "fog") {
      if (roll < 0.28 && wave >= 4) return "toxic";
      if (roll < 0.46 && wave >= 5) return "spitter";
      if (roll > 0.74 && wave >= 3) return "fast";
      return "normal";
    }

    if (eventId === "swarm") {
      if (roll < 0.34) return "crawler";
      if (roll < 0.62 && wave >= 3) return "fast";
      if (roll > 0.9 && wave >= 5) return "brute";
      return "normal";
    }

    if (wave >= 9 && roll < 0.12) return "spitter";
    if (wave >= 7 && roll < 0.2) return "armored";
    if (wave >= 5 && roll < 0.36) return "brute";
    if (wave >= 5 && roll > 0.84) return "jumper";
    if (wave >= 4 && roll > 0.7) return "toxic";
    if (wave >= 3 && roll > 0.58) return "fast";
    return "normal";
  }

  function spawnZombie() {
    createZombie(weightedZombieKind(), randomEdgePoint());
  }

  function spawnBossWave() {
    if (state.bossAlive || state.bossDefeated) return;
    var bossType = bossTypeForWave(state.wave);
    createZombie("boss", randomEdgePoint(82), { bossType: bossType });
    state.bossAlive = true;
    state.zombiesToSpawn = 0;
    setStatus("Босс: " + bossTypes[bossType].name + ". За победу дадут деньги.", 3);
  }

  function spawnPickup(x, y, forcedKind) {
    if (!forcedKind && Math.random() > 0.16 + lootChanceBonus()) return;
    var kind = forcedKind;

    if (!kind) {
      var roll = Math.random();
      if (roll < 0.24) kind = "ammo";
      else if (roll < 0.43) kind = "health";
      else if (roll < 0.58) kind = "grenade";
      else if (roll < 0.74) kind = "shield";
      else if (roll < 0.88) kind = "slow";
      else kind = "turret";
    }

    state.pickups.push({
      x: x,
      y: y,
      radius: kind === "cash" ? 17 : 15,
      kind: kind,
      life: kind === "cash" ? 12 : 9,
      spin: Math.random() * Math.PI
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
        size: 2 + Math.random() * 4,
        color: color,
        life: 0.28 + Math.random() * 0.5
      });
    }
  }

  function createHazard(x, y, kind, radius, life, dps) {
    state.hazards.push({
      x: x,
      y: y,
      kind: kind,
      radius: radius,
      maxRadius: radius,
      life: life,
      maxLife: life,
      dps: dps,
      pulse: Math.random() * Math.PI * 2
    });
  }

  function spawnEnemyShot(zombie, kind, target) {
    var targetPoint = target || state.player;
    var angle = angleTo(zombie, targetPoint);
    var speed = kind === "bone" ? 430 : 360;
    state.enemyShots.push({
      x: zombie.x + Math.cos(angle) * (zombie.radius + 4),
      y: zombie.y + Math.sin(angle) * (zombie.radius + 4),
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      radius: kind === "bone" ? 6 : 8,
      damage: kind === "bone" ? 16 : 18,
      kind: kind || "acid",
      life: 2.4
    });
  }

  function deployTurret(x, y) {
    state.turrets.push({
      x: clamp(x, 38, arena.width - 38),
      y: clamp(y, 38, arena.height - 38),
      radius: 17,
      range: 330 + skillLevel("turret") * 28,
      life: 8.5 * turretMultiplier(),
      cooldown: 0.25,
      angle: 0
    });
    setStatus("Турель поставлена.", 1.2);
  }

  function switchWeapon(id) {
    if (!state.ownedWeapons[id] || state.weaponId === id) return;
    state.weaponId = id;
    state.ammo = weaponStats(id).maxAmmo;
    state.reload = 0;
    setStatus("Оружие: " + weapons[id].name, 1.1);
    renderShop();
    saveRun();
  }

  function cycleGrenade() {
    var startIndex = grenadeOrder.indexOf(state.grenadeId);
    for (var i = 1; i <= grenadeOrder.length; i += 1) {
      var id = grenadeOrder[(startIndex + i + grenadeOrder.length) % grenadeOrder.length];
      if ((state.grenadeStock[id] || 0) > 0) {
        state.grenadeId = id;
        setStatus("Граната: " + grenades[id].name, 1.1);
        saveRun();
        return;
      }
    }
    state.grenadeId = grenadeOrder[(startIndex + 1 + grenadeOrder.length) % grenadeOrder.length];
    setStatus("Гранат нет. Можно купить после босса.", 1.4);
  }

  function buyWeapon(id) {
    var weapon = weapons[id];
    if (!weapon || state.ownedWeapons[id]) {
      switchWeapon(id);
      return;
    }

    var price = priceWithDiscount(weapon.price);
    if (state.cash < price) {
      setStatus("Не хватает денег. Боссы платят лучше всех.", 1.5);
      return;
    }

    state.cash -= price;
    state.ownedWeapons[id] = true;
    switchWeapon(id);
    renderShop();
    updateHud();
    saveRun();
  }

  function buyGrenade(id) {
    var grenade = grenades[id];
    var price = priceWithDiscount(grenade.price);
    if (state.cash < price) {
      setStatus(grenade.name + " стоит " + formatCash(price) + ".", 1.4);
      return;
    }

    state.cash -= price;
    state.grenadeStock[id] += 1;
    state.grenadeId = id;
    setStatus("Куплено: " + grenade.name + ".", 1.5);
    renderShop();
    updateHud();
    saveRun();
  }

  function weaponUpgradeCost(id, upgradeId) {
    var weapon = weapons[id];
    var level = state.weaponLevels[id][upgradeId] || 0;
    var base = 80 + Math.round(weapon.price * 0.26);
    var step = upgradeId === "magazine" ? 62 : upgradeId === "crit" ? 78 : upgradeId === "fireRate" ? 86 : 70;
    return priceWithDiscount(base + step * (level + 1));
  }

  function upgradeWeapon(id, upgradeId, free) {
    if (!state.ownedWeapons[id]) return false;
    var upgrade = weaponUpgrades[upgradeId];
    var level = state.weaponLevels[id][upgradeId] || 0;
    if (level >= upgrade.max) return false;
    var price = weaponUpgradeCost(id, upgradeId);
    if (!free && state.cash < price) {
      setStatus("Улучшение стоит " + formatCash(price) + ".", 1.4);
      return false;
    }

    if (!free) state.cash -= price;
    state.weaponLevels[id][upgradeId] += 1;
    if (id === state.weaponId && upgradeId === "magazine") {
      state.ammo = weaponStats(id).maxAmmo;
    }
    setStatus("Улучшено: " + weapons[id].name + " - " + upgrade.name + ".", 1.6);
    renderShop();
    updateHud();
    saveRun();
    return true;
  }

  function buyWeaponMod(id, modId) {
    if (!state.ownedWeapons[id]) return;
    var mod = weaponMods[modId];
    var price = priceWithDiscount(mod.price + Math.round(weapons[id].price * 0.22));
    if (state.weaponMods[id] === modId) {
      setStatus("Этот мод уже стоит на оружии.", 1.3);
      return;
    }

    if (state.cash < price) {
      setStatus("Мод стоит " + formatCash(price) + ".", 1.4);
      return;
    }

    state.cash -= price;
    state.weaponMods[id] = modId;
    setStatus("Мод установлен: " + mod.name + ".", 1.6);
    renderShop();
    updateHud();
    saveRun();
  }

  function buySkill(id) {
    var skill = skills[id];
    var level = skillLevel(id);
    if (!skill || level >= skill.max) return;

    var cost = skillCost(id);
    if (state.skillPoints < cost) {
      setStatus("Нужно " + cost + " очков навыков. Сильные зомби дают больше.", 1.6);
      return;
    }

    state.skillPoints -= cost;
    state.skills[id] += 1;
    if (id === "health") syncPlayerStats(true);

    setStatus("Навык: " + skill.name + " " + state.skills[id] + "/" + skill.max + ".", 1.7);
    renderSkills();
    updateHud();
    saveRun();
  }

  function renderShop() {
    var currentStats = weaponStats();
    bossShopSummary.textContent =
      "Деньги: " +
      formatCash(state.cash) +
      ". Можно купить оружие, гранаты, моды и апгрейды текущей пушки.";
    shopList.innerHTML = "";

    weaponOrder.forEach(function (id) {
      var weapon = weapons[id];
      var owned = !!state.ownedWeapons[id];
      var stats = weaponStats(id);
      var item = document.createElement("article");
      item.className = "shop-item" + (owned ? " is-owned" : "");
      item.innerHTML =
        "<h3><span>" +
        weapon.name +
        "</span><small>" +
        weapon.key +
        "</small></h3><p>" +
        weapon.desc +
        "</p><div class=\"shop-meta\"><span>" +
        (owned ? "Куплено" : "Цена: " + formatCash(priceWithDiscount(weapon.price))) +
        "</span><span>Урон: " +
        Math.round(stats.damage) +
        "</span><span>Маг.: " +
        stats.maxAmmo +
        "</span></div>";
      var button = document.createElement("button");
      button.type = "button";
      button.className = owned ? "secondary" : "is-buy";
      button.textContent = owned ? (state.weaponId === id ? "Выбрано" : "Выбрать") : "Купить";
      button.disabled = !owned && state.cash < priceWithDiscount(weapon.price);
      button.addEventListener("click", function () {
        buyWeapon(id);
      });
      item.appendChild(button);
      shopList.appendChild(item);
    });

    grenadeOrder.forEach(function (id) {
      var grenade = grenades[id];
      var item = document.createElement("article");
      item.className = "shop-item";
      item.innerHTML =
        "<h3><span>" +
        grenade.name +
        "</span><small>" +
        (state.grenadeStock[id] || 0) +
        "</small></h3><p>" +
        grenade.desc +
        "</p><div class=\"shop-meta\"><span>Цена: " +
        formatCash(priceWithDiscount(grenade.price)) +
        "</span><span>Радиус: " +
        grenade.radius +
        "</span></div>";
      var button = document.createElement("button");
      button.type = "button";
      button.className = "is-warn";
      button.textContent = "Купить";
      button.disabled = state.cash < priceWithDiscount(grenade.price);
      button.addEventListener("click", function () {
        buyGrenade(id);
      });
      item.appendChild(button);
      shopList.appendChild(item);
    });

    weaponUpgradeOrder.forEach(function (upgradeId) {
      var upgrade = weaponUpgrades[upgradeId];
      var level = state.weaponLevels[state.weaponId][upgradeId] || 0;
      var maxed = level >= upgrade.max;
      var cost = weaponUpgradeCost(state.weaponId, upgradeId);
      var item = document.createElement("article");
      item.className = "shop-item" + (maxed ? " is-maxed" : "");
      item.innerHTML =
        "<h3><span>" +
        currentStats.name +
        ": " +
        upgrade.name +
        "</span><small>" +
        level +
        "/" +
        upgrade.max +
        "</small></h3><p>" +
        upgrade.desc +
        "</p><div class=\"shop-meta\"><span>" +
        (maxed ? "Максимум" : "Цена: " + formatCash(cost)) +
        "</span><span>Тек. урон: " +
        Math.round(currentStats.damage) +
        "</span></div>";
      var button = document.createElement("button");
      button.type = "button";
      button.textContent = maxed ? "Предел" : "Улучшить";
      button.disabled = maxed || state.cash < cost;
      button.addEventListener("click", function () {
        upgradeWeapon(state.weaponId, upgradeId, false);
      });
      item.appendChild(button);
      shopList.appendChild(item);
    });

    weaponModOrder.forEach(function (modId) {
      var mod = weaponMods[modId];
      var active = state.weaponMods[state.weaponId] === modId;
      var price = priceWithDiscount(mod.price + Math.round(currentWeapon().price * 0.22));
      var item = document.createElement("article");
      item.className = "shop-item" + (active ? " is-owned" : "");
      item.innerHTML =
        "<h3><span>Мод: " +
        mod.name +
        "</span><small>" +
        currentStats.name +
        "</small></h3><p>" +
        mod.desc +
        "</p><div class=\"shop-meta\"><span>" +
        (active ? "Установлен" : "Цена: " + formatCash(price)) +
        "</span><span>Эффект</span></div>";
      var button = document.createElement("button");
      button.type = "button";
      button.textContent = active ? "Стоит" : "Установить";
      button.disabled = active || state.cash < price;
      button.addEventListener("click", function () {
        buyWeaponMod(state.weaponId, modId);
      });
      item.appendChild(button);
      shopList.appendChild(item);
    });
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

  function renderRewards() {
    rewardTitle.textContent = "Награда после волны " + state.completedWave;
    rewardSummary.textContent = "Выбери один бонус. Он применится сразу перед следующей волной.";
    rewardList.innerHTML = "";

    var options = [
      {
        id: "supply",
        name: "Боевой ящик",
        desc: "+2 осколочные, +1 зажигательная, полный магазин и +70 щита.",
        meta: "Выживание"
      },
      {
        id: "workshop",
        name: "Мастерская",
        desc: "Бесплатно улучшает урон и магазин текущего оружия.",
        meta: currentWeapon().name
      },
      {
        id: "medical",
        name: "Медпункт",
        desc: "+25 максимального здоровья, лечение до полного и +2 очка навыков.",
        meta: "Здоровье"
      },
      {
        id: "turret",
        name: "Турельный комплект",
        desc: "Ставит две турели в начале следующей волны и дает +1 ЭМИ.",
        meta: "Контроль"
      }
    ];

    options.forEach(function (option) {
      var item = document.createElement("article");
      item.className = "shop-item";
      item.innerHTML =
        "<h3><span>" +
        option.name +
        "</span><small>" +
        option.meta +
        "</small></h3><p>" +
        option.desc +
        "</p>";
      var button = document.createElement("button");
      button.type = "button";
      button.textContent = "Взять";
      button.addEventListener("click", function () {
        applyReward(option.id);
      });
      item.appendChild(button);
      rewardList.appendChild(item);
    });
  }

  function applyReward(id) {
    if (id === "supply") {
      state.grenadeStock.frag += 2;
      state.grenadeStock.fire += 1;
      state.grenadeId = "frag";
      state.shield = clamp(state.shield + 70, 0, 160);
      state.ammo = weaponStats().maxAmmo;
      setStatus("Боевой ящик забран.", 1.4);
    } else if (id === "workshop") {
      upgradeWeapon(state.weaponId, "damage", true);
      upgradeWeapon(state.weaponId, "magazine", true);
      setStatus("Мастерская прокачала текущее оружие.", 1.4);
    } else if (id === "medical") {
      state.bonusMaxHealth += 25;
      state.skillPoints += 2;
      state.totalSkillPoints += 2;
      syncPlayerStats(true);
      state.player.health = state.player.maxHealth;
      setStatus("Медпункт восстановил бойца.", 1.4);
    } else if (id === "turret") {
      state.grenadeStock.shock += 1;
      state.pendingTurretReward = 2;
      setStatus("Турельный комплект готов.", 1.4);
    }

    state.pendingReward = false;
    saveRun();
    startNextWave();
  }

  function openBossShopIntermission(wave) {
    state.running = false;
    state.intermission = "boss-shop";
    mouse.down = false;
    renderShop();
    bossShopTitle.textContent = "Покупки после босса";
    bossShopSummary.textContent =
      "За босса ты получил деньги. Купи оружие, гранаты или улучшения, либо откажись.";
    bossShopScreen.classList.remove("is-hidden");
    setStatus("Босс побежден. Можно закупиться или отказаться.", 2);
    saveRun();
  }

  function openSkillIntermission(wave) {
    state.running = false;
    state.intermission = "skills";
    mouse.down = false;
    renderSkills();
    skillTitle.textContent = "Навыки после волны " + wave;
    skillScreen.classList.remove("is-hidden");
    setStatus("Волна пройдена. Выбери улучшения или продолжай.", 2);
    saveRun();
  }

  function openRewardIntermission() {
    state.running = false;
    state.intermission = "reward";
    mouse.down = false;
    renderRewards();
    rewardScreen.classList.remove("is-hidden");
    setStatus("Бонусная награда за пятую волну.", 2);
    saveRun();
  }

  function completeWave() {
    if (!state.running || state.intermission !== "none") return;

    state.completedWave = state.wave;
    state.pendingWave = state.wave + 1;
    state.pendingReward = state.completedWave % 5 === 0;
    state.player.health = clamp(state.player.health + 18, 0, state.player.maxHealth);
    state.ammo = weaponStats().maxAmmo;

    if (waveIsBoss(state.completedWave)) {
      openBossShopIntermission(state.completedWave);
    } else {
      openSkillIntermission(state.completedWave);
    }
  }

  function finishSkillIntermission() {
    skillScreen.classList.add("is-hidden");
    if (state.pendingReward) {
      openRewardIntermission();
    } else {
      startNextWave();
    }
  }

  function startNextWave() {
    hideChoiceScreens();
    setupWaveState(state.pendingWave || state.wave + 1);
    state.intermission = "none";
    state.running = true;
    mouse.down = false;

    if (state.waveEvent === "ammo") {
      state.ammo = Math.max(1, Math.ceil(weaponStats().maxAmmo * 0.45));
    } else {
      state.ammo = weaponStats().maxAmmo;
    }

    if (state.pendingTurretReward) {
      deployTurret(state.player.x - 44, state.player.y + 34);
      deployTurret(state.player.x + 44, state.player.y + 34);
      state.pendingTurretReward = 0;
    }

    setStatus(
      "Волна " +
        state.wave +
        ": " +
        currentWaveEvent().name +
        " на арене " +
        currentArena().name +
        ".",
      2.4
    );
    saveRun();
  }

  function shoot() {
    var stats = weaponStats();
    if (state.shotCooldown > 0 || state.reload > 0 || state.ammo <= 0) {
      if (state.ammo <= 0 && state.reload <= 0) startReload();
      return;
    }

    var player = state.player;
    for (var i = 0; i < stats.bullets; i += 1) {
      var offset = stats.bullets === 1 ? 0 : i / (stats.bullets - 1) - 0.5;
      var randomSpread = (Math.random() - 0.5) * stats.spread;
      var angle = player.angle + offset * stats.spread + randomSpread;
      var crit = Math.random() < stats.crit;
      var muzzleX = player.x + Math.cos(angle) * 30;
      var muzzleY = player.y + Math.sin(angle) * 30;
      state.bullets.push({
        x: muzzleX,
        y: muzzleY,
        vx: Math.cos(angle) * stats.bulletSpeed,
        vy: Math.sin(angle) * stats.bulletSpeed,
        radius: stats.bullets > 1 ? 3 : stats.id === "railgun" ? 6 : 4,
        damage: Math.round(stats.damage * damageMultiplier() * (crit ? 1.85 : 1)),
        pierce: stats.pierce,
        life: stats.range / stats.bulletSpeed,
        color: stats.color,
        element: stats.element,
        crit: crit,
        fromTurret: false
      });
    }

    state.ammo -= 1;
    state.shotCooldown = stats.fireRate;
    addParticles(
      player.x + Math.cos(player.angle) * 31,
      player.y + Math.sin(player.angle) * 31,
      stats.color,
      stats.bullets > 1 ? 9 : 5,
      280
    );
  }

  function throwGrenade() {
    if (state.grenadeCooldown > 0 || !state.running) return;
    if ((state.grenadeStock[state.grenadeId] || 0) <= 0) {
      var next = firstAvailableGrenade();
      if ((state.grenadeStock[next] || 0) <= 0) {
        setStatus("Гранат нет. После босса можно купить новые.", 1.5);
        return;
      }
      state.grenadeId = next;
    }

    var grenade = currentGrenade();
    state.grenadeStock[state.grenadeId] -= 1;
    state.grenadeCooldown = 0.72;

    var player = state.player;
    var angle = player.angle;
    var targetDistance = clamp(distance(player, mouse), 120, 430);
    state.grenadesInFlight.push({
      x: player.x + Math.cos(angle) * 24,
      y: player.y + Math.sin(angle) * 24,
      vx: Math.cos(angle) * targetDistance * 1.6,
      vy: Math.sin(angle) * targetDistance * 1.6,
      radius: 8,
      timer: 0.72,
      spin: 0,
      kind: state.grenadeId,
      color: grenade.color
    });
    setStatus("Брошена: " + grenade.name + ".", 0.9);
    saveRun();
  }

  function explode(x, y, kind) {
    var grenade = grenades[kind] || grenades.frag;
    var blast = explosiveMultiplier();
    var radius = grenade.radius * blast;
    var damage = grenade.damage * blast;
    state.explosions.push({ x: x, y: y, radius: 1, maxRadius: radius, life: 0.42, color: grenade.color });
    addParticles(x, y, grenade.color, 46, 440);
    addParticles(x, y, "#ff4d4d", 24, 360);

    state.zombies.forEach(function (zombie) {
      var d = distance({ x: x, y: y }, zombie);
      if (d < radius) {
        var falloff = 1 - d / radius;
        damageZombie(zombie, damage * falloff + 36 * blast, { element: kind === "fire" ? "fire" : kind === "shock" ? "shock" : null });
        if (kind === "shock") zombie.stun = Math.max(zombie.stun, 1.2);
      }
    });

    if (kind === "fire") createHazard(x, y, "fire", radius * 0.58, 4.4, 24);
    if (kind === "shock") addParticles(x, y, "#e8f6ff", 26, 520);
    cleanupDeadZombies();
  }

  function startReload() {
    var stats = weaponStats();
    if (state.reload > 0 || state.ammo === stats.maxAmmo) return;
    state.reload = stats.reloadTime * reloadMultiplier();
    setStatus("Перезарядка: " + stats.name.toLowerCase() + ".", state.reload);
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
    resolveObstacles(player);
    player.x = clamp(player.x, player.radius, arena.width - player.radius);
    player.y = clamp(player.y, player.radius, arena.height - player.radius);
    player.angle = Math.atan2(mouse.y - player.y, mouse.x - player.x);
    player.hurtTime = Math.max(0, player.hurtTime - dt);

    if (currentHero().regen > 0 && player.health < player.maxHealth && state.zombies.length > 0) {
      player.regenTick += dt;
      if (player.regenTick >= 0.35) {
        player.health = clamp(player.health + currentHero().regen * player.regenTick, 0, player.maxHealth);
        player.regenTick = 0;
      }
    }
  }

  function updateCombat(dt) {
    var stats = weaponStats();
    state.shotCooldown = Math.max(0, state.shotCooldown - dt);
    state.grenadeCooldown = Math.max(0, state.grenadeCooldown - dt);
    state.slowTime = Math.max(0, state.slowTime - dt);

    if (state.reload > 0) {
      state.reload -= dt;
      if (state.reload <= 0) {
        state.ammo = stats.maxAmmo;
        state.reload = 0;
        setStatus("Магазин полный.", 1.1);
      }
    }

    if (mouse.down || keys.Space) shoot();
  }

  function aimAtNearestZombie() {
    if (!state.zombies.length) return;
    var player = state.player;
    var nearest = state.zombies[0];
    var nearestDistance = Infinity;
    state.zombies.forEach(function (zombie) {
      var distance = (zombie.x - player.x) ** 2 + (zombie.y - player.y) ** 2;
      if (distance < nearestDistance) {
        nearest = zombie;
        nearestDistance = distance;
      }
    });
    mouse.x = nearest.x;
    mouse.y = nearest.y;
  }

  function updateWave(dt) {
    state.waveTime += dt;
    state.nextSpawn -= dt;

    if (waveIsBoss(state.wave)) {
      spawnBossWave();
    } else {
      if (state.waveEvent === "miniBoss" && !state.miniBossSpawned && state.waveTime > 1.2) {
        createZombie("miniBoss", randomEdgePoint(72));
        state.miniBossSpawned = true;
        setStatus("Мини-босс на арене. За него много очков развития.", 2);
      }

      if (state.zombiesToSpawn > 0 && state.nextSpawn <= 0) {
        spawnZombie();
        state.zombiesToSpawn -= 1;
        var delay = clamp(0.82 - state.wave * 0.033, 0.25, 0.82);
        if (state.waveEvent === "swarm") delay *= 0.62;
        if (state.waveEvent === "elite") delay *= 1.12;
        state.nextSpawn = delay;
      }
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
        bullet.y > arena.height + 30 ||
        (!bullet.fromTurret && hitsObstacle(bullet, bullet.radius))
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
        grenade.y > arena.height - 10 ||
        hitsObstacle(grenade, grenade.radius)
      ) {
        explode(clamp(grenade.x, 12, arena.width - 12), clamp(grenade.y, 12, arena.height - 12), grenade.kind);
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

  function updateEnemyShots(dt) {
    for (var i = state.enemyShots.length - 1; i >= 0; i -= 1) {
      var shot = state.enemyShots[i];
      shot.x += shot.vx * dt;
      shot.y += shot.vy * dt;
      shot.life -= dt;

      if (distance(shot, state.player) < shot.radius + state.player.radius) {
        applyDamageToPlayer(shot.damage, shot.kind === "acid" ? "#9dff5f" : "#ff4d4d");
        if (shot.kind === "acid") createHazard(shot.x, shot.y, "acid", 44, 3.8, 18);
        state.enemyShots.splice(i, 1);
      } else if (
        shot.life <= 0 ||
        shot.x < -20 ||
        shot.x > arena.width + 20 ||
        shot.y < -20 ||
        shot.y > arena.height + 20 ||
        hitsObstacle(shot, shot.radius)
      ) {
        if (shot.kind === "acid") createHazard(shot.x, shot.y, "acid", 36, 3, 12);
        state.enemyShots.splice(i, 1);
      }
    }
  }

  function updateHazards(dt) {
    var player = state.player;
    player.hazardTick = Math.max(0, player.hazardTick - dt);

    for (var i = state.hazards.length - 1; i >= 0; i -= 1) {
      var hazard = state.hazards[i];
      hazard.life -= dt;
      hazard.pulse += dt * 4;

      if (distance(player, hazard) < player.radius + hazard.radius && player.hazardTick <= 0) {
        applyDamageToPlayer(hazard.dps * 0.45, hazard.kind === "fire" ? "#ff784f" : "#9dff5f");
        player.hazardTick = 0.45;
        if (hazard.kind === "acid") state.slowTime = Math.max(state.slowTime, 0.8);
      }

      if (hazard.life <= 0) state.hazards.splice(i, 1);
    }
  }

  function updateTurrets(dt) {
    for (var i = state.turrets.length - 1; i >= 0; i -= 1) {
      var turret = state.turrets[i];
      turret.life -= dt;
      turret.cooldown -= dt;
      if (turret.life <= 0) {
        addParticles(turret.x, turret.y, "#6aa9ff", 10, 180);
        state.turrets.splice(i, 1);
        continue;
      }

      var target = nearestZombie(turret, turret.range);
      if (!target) continue;
      turret.angle = angleTo(turret, target);
      if (turret.cooldown <= 0) {
        turret.cooldown = Math.max(0.14, 0.34 - skillLevel("turret") * 0.035);
        state.bullets.push({
          x: turret.x + Math.cos(turret.angle) * 18,
          y: turret.y + Math.sin(turret.angle) * 18,
          vx: Math.cos(turret.angle) * 900,
          vy: Math.sin(turret.angle) * 900,
          radius: 4,
          damage: Math.round(18 * (1 + skillLevel("turret") * 0.12)),
          pierce: 0,
          life: 0.65,
          color: "#6aa9ff",
          element: "shock",
          crit: false,
          fromTurret: true
        });
      }
    }
  }

  function nearestZombie(origin, range) {
    var best = null;
    var bestDistance = range;
    state.zombies.forEach(function (zombie) {
      var d = distance(origin, zombie);
      if (d < bestDistance) {
        bestDistance = d;
        best = zombie;
      }
    });
    return best;
  }

  function updateZombies(dt) {
    var player = state.player;
    var globalSlow = state.slowTime > 0 ? 0.54 : 1;

    for (var i = state.zombies.length - 1; i >= 0; i -= 1) {
      var zombie = state.zombies[i];
      updateZombieStatus(zombie, dt);
      updateZombieAbilities(zombie, dt);

      var angle = Math.atan2(player.y - zombie.y, player.x - zombie.x);
      var distToPlayer = distance(zombie, player);
      var sway = Math.sin(performance.now() / (zombie.kind === "fast" ? 120 : 260) + zombie.wobble) * 0.55;
      var speed = zombie.speed * globalSlow;

      if (zombie.poison > 0) speed *= 0.72;
      if (zombie.stun > 0) speed = 0;
      if (zombie.kind === "spitter" && distToPlayer < 285) angle += Math.PI;
      if (zombie.kind === "spitter" && distToPlayer > 430) angle = Math.atan2(player.y - zombie.y, player.x - zombie.x);
      if (zombie.leapTime > 0) speed *= 2.6;
      if (zombie.chargeTime > 0) {
        angle = zombie.chargeAngle;
        speed *= 3.25;
        zombie.chargeTime -= dt;
      }

      zombie.x += Math.cos(angle + sway * 0.16) * speed * dt;
      zombie.y += Math.sin(angle + sway * 0.16) * speed * dt;
      zombie.x = clamp(zombie.x, zombie.radius, arena.width - zombie.radius);
      zombie.y = clamp(zombie.y, zombie.radius, arena.height - zombie.radius);
      resolveObstacles(zombie);
      zombie.biteTimer = Math.max(0, zombie.biteTimer - dt);

      if (distance(zombie, player) < zombie.radius + player.radius) {
        var push = Math.atan2(zombie.y - player.y, zombie.x - player.x);
        zombie.x += Math.cos(push) * 80 * dt;
        zombie.y += Math.sin(push) * 80 * dt;

        if (zombie.biteTimer <= 0) {
          var hitDamage = zombie.damage * (zombie.chargeTime > 0 ? 1.45 : 1);
          applyDamageToPlayer(hitDamage, zombie.kind === "toxic" ? "#9dff5f" : "#ff4d4d");
          zombie.biteTimer = zombie.kind === "boss" ? 0.72 : 0.52;
        }
      }
    }

    cleanupDeadZombies();
  }

  function updateZombieStatus(zombie, dt) {
    if (zombie.burn > 0) {
      zombie.burn -= dt;
      zombie.health -= 18 * dt;
      if (Math.random() < 0.18) addParticles(zombie.x, zombie.y, "#ff784f", 1, 80);
    }

    if (zombie.poison > 0) {
      zombie.poison -= dt;
      zombie.health -= 12 * dt;
      if (Math.random() < 0.12) addParticles(zombie.x, zombie.y, "#9dff5f", 1, 70);
    }

    zombie.stun = Math.max(0, zombie.stun - dt);
    zombie.leapTime = Math.max(0, zombie.leapTime - dt);
  }

  function updateZombieAbilities(zombie, dt) {
    if (zombie.kind === "toxic") {
      zombie.acidTimer -= dt;
      if (zombie.acidTimer <= 0) {
        zombie.acidTimer = randomBetween(1.7, 2.8);
        createHazard(zombie.x, zombie.y, "acid", 30, 2.8, 11);
      }
    }

    if (zombie.kind === "spitter") {
      zombie.spitTimer -= dt;
      if (zombie.spitTimer <= 0 && distance(zombie, state.player) < 560) {
        zombie.spitTimer = randomBetween(1.7, 2.5);
        spawnEnemyShot(zombie, "acid");
      }
    }

    if (zombie.kind === "jumper") {
      zombie.leapTimer -= dt;
      if (zombie.leapTimer <= 0 && distance(zombie, state.player) < 480) {
        zombie.leapTimer = randomBetween(2.5, 4.4);
        zombie.leapTime = 0.38;
        addParticles(zombie.x, zombie.y, "#ffc247", 8, 140);
      }
    }

    if (zombie.kind !== "boss") return;

    zombie.abilityTimer -= dt;
    if (zombie.bossType === "charger" && zombie.abilityTimer <= 0) {
      zombie.abilityTimer = randomBetween(3.1, 4.3);
      zombie.chargeTime = 0.75;
      zombie.chargeAngle = angleTo(zombie, state.player);
      zombie.stun = 0;
      setStatus("Босс Таран разгоняется.", 1.1);
    }

    if (zombie.bossType === "summoner" && zombie.abilityTimer <= 0) {
      zombie.abilityTimer = randomBetween(3.4, 4.6);
      createZombie(Math.random() > 0.45 ? "fast" : "normal", {
        x: clamp(zombie.x + randomBetween(-80, 80), 30, arena.width - 30),
        y: clamp(zombie.y + randomBetween(-80, 80), 30, arena.height - 30)
      });
      createZombie(Math.random() > 0.62 ? "brute" : "crawler", {
        x: clamp(zombie.x + randomBetween(-95, 95), 30, arena.width - 30),
        y: clamp(zombie.y + randomBetween(-95, 95), 30, arena.height - 30)
      });
      setStatus("Призыватель зовет стаю.", 1.1);
    }

    if (zombie.bossType === "acid" && zombie.abilityTimer <= 0) {
      zombie.abilityTimer = randomBetween(2.2, 3.2);
      createHazard(state.player.x + randomBetween(-48, 48), state.player.y + randomBetween(-48, 48), "acid", 58, 4.6, 22);
      spawnEnemyShot(zombie, "acid");
      setStatus("Кислотник заливает арену.", 1.1);
    }

    if (zombie.bossType === "splitter" && zombie.abilityTimer <= 0) {
      zombie.abilityTimer = randomBetween(3.2, 4.2);
      createZombie("crawler", {
        x: clamp(zombie.x + randomBetween(-75, 75), 30, arena.width - 30),
        y: clamp(zombie.y + randomBetween(-75, 75), 30, arena.height - 30)
      });
      spawnEnemyShot(zombie, "bone");
    }
  }

  function applyDamageToPlayer(amount, color) {
    var damage = amount * incomingDamageMultiplier();
    if (state.shield > 0) {
      var absorbed = Math.min(state.shield, damage);
      state.shield -= absorbed;
      damage -= absorbed;
      addParticles(state.player.x, state.player.y, "#6aa9ff", 5, 170);
    }

    if (damage > 0) {
      state.player.health -= damage;
      state.player.hurtTime = 0.16;
      addParticles(state.player.x, state.player.y, color || "#ff4d4d", 8, 180);
    }

    if (state.player.health <= 0) {
      endGame();
    }
  }

  function damageZombie(zombie, amount, options) {
    var finalDamage = amount * (1 - (zombie.armor || 0));
    zombie.health -= finalDamage;

    if (options && options.element === "fire") zombie.burn = Math.max(zombie.burn, 3.2);
    if (options && options.element === "venom") zombie.poison = Math.max(zombie.poison, 3.8);
    if (options && options.element === "shock") {
      zombie.stun = Math.max(zombie.stun, zombie.kind === "boss" ? 0.28 : 0.65);
      chainShock(zombie, finalDamage * 0.34);
    }
  }

  function chainShock(source, damage) {
    var hits = 0;
    state.zombies.forEach(function (zombie) {
      if (zombie === source || hits >= 2) return;
      if (distance(source, zombie) <= 116) {
        zombie.health -= damage * (1 - (zombie.armor || 0));
        zombie.stun = Math.max(zombie.stun, 0.34);
        addParticles(zombie.x, zombie.y, "#6aa9ff", 4, 140);
        hits += 1;
      }
    });
  }

  function handleBulletHits() {
    for (var i = state.bullets.length - 1; i >= 0; i -= 1) {
      var bullet = state.bullets[i];
      for (var j = state.zombies.length - 1; j >= 0; j -= 1) {
        var zombie = state.zombies[j];
        if (distance(bullet, zombie) > bullet.radius + zombie.radius) continue;

        damageZombie(zombie, bullet.damage, { element: bullet.element });
        addParticles(
          bullet.x,
          bullet.y,
          bullet.element === "fire"
            ? "#ff784f"
            : bullet.element === "shock"
              ? "#6aa9ff"
              : bullet.element === "venom"
                ? "#9dff5f"
                : zombie.kind === "boss"
                  ? "#ff4d4d"
                  : "#9dff5f",
          bullet.crit ? 12 : 7,
          bullet.crit ? 280 : 220
        );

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
      addParticles(
        zombie.x,
        zombie.y,
        zombie.kind === "boss" ? "#ffc247" : zombie.kind === "toxic" ? "#9dff5f" : "#6fda57",
        zombie.kind === "boss" ? 48 : 16,
        zombie.kind === "boss" ? 420 : 260
      );

      if (zombie.kind === "boss") {
        state.cash += zombie.reward;
        state.grenadeStock.frag += 1;
        state.grenadeId = "frag";
        state.bossAlive = false;
        state.bossDefeated = true;
        spawnPickup(zombie.x, zombie.y, "cash");
        setStatus("Босс повержен: +" + formatCash(zombie.reward) + " и граната.", 3);
        if (zombie.bossType === "splitter") splitBoss(zombie);
        renderShop();
      } else {
        state.skillPoints += zombie.skillReward;
        state.totalSkillPoints += zombie.skillReward;
        if (zombie.kind === "toxic") createHazard(zombie.x, zombie.y, "acid", 42, 3.6, 16);
        if (zombie.kind === "miniBoss") {
          state.cash += 90 + state.wave * 12;
          setStatus("Мини-босс: +" + zombie.skillReward + " очков и немного денег.", 1.6);
        } else if (zombie.skillReward >= 4) {
          setStatus("Сильный зомби: +" + zombie.skillReward + " очков навыков.", 1.3);
        }
        renderSkills();
        spawnPickup(zombie.x, zombie.y);
      }

      state.zombies.splice(i, 1);
    }
  }

  function splitBoss(zombie) {
    for (var i = 0; i < 7; i += 1) {
      createZombie(i % 3 === 0 ? "jumper" : "fast", {
        x: clamp(zombie.x + randomBetween(-92, 92), 30, arena.width - 30),
        y: clamp(zombie.y + randomBetween(-92, 92), 30, arena.height - 30)
      }, { splitSpawn: true });
    }
    setStatus("Босс распался. Добей осколки.", 1.8);
  }

  function updatePickups(dt) {
    var player = state.player;
    for (var i = state.pickups.length - 1; i >= 0; i -= 1) {
      var pickup = state.pickups[i];
      pickup.life -= dt;
      pickup.spin += dt * 2.2;

      if (distance(player, pickup) < player.radius + pickup.radius) {
        collectPickup(pickup);
        state.pickups.splice(i, 1);
      } else if (pickup.life <= 0) {
        state.pickups.splice(i, 1);
      }
    }
  }

  function collectPickup(pickup) {
    if (pickup.kind === "health") {
      state.player.health = clamp(state.player.health + 32, 0, state.player.maxHealth);
      setStatus("Аптечка подобрана.", 1.1);
    } else if (pickup.kind === "ammo") {
      state.ammo = weaponStats().maxAmmo;
      setStatus("Патроны подобраны.", 1.1);
    } else if (pickup.kind === "grenade") {
      var id = grenadeOrder[Math.floor(Math.random() * grenadeOrder.length)];
      state.grenadeStock[id] += 1;
      state.grenadeId = id;
      setStatus("Найдена граната: " + grenades[id].name + ".", 1.2);
    } else if (pickup.kind === "shield") {
      state.shield = clamp(state.shield + 48, 0, 160);
      setStatus("Щит восстановлен.", 1.1);
    } else if (pickup.kind === "slow") {
      state.slowTime = Math.max(state.slowTime, 5.4);
      setStatus("Замедление времени.", 1.1);
    } else if (pickup.kind === "turret") {
      deployTurret(state.player.x, state.player.y);
    } else if (pickup.kind === "cash") {
      setStatus("Боссовская добыча подобрана.", 1.1);
    }

    addParticles(
      pickup.x,
      pickup.y,
      pickup.kind === "health"
        ? "#ff4d4d"
        : pickup.kind === "shield"
          ? "#6aa9ff"
          : pickup.kind === "slow"
            ? "#c68cff"
            : "#ffc247",
      12,
      260
    );
    saveRun();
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
    updateEnemyShots(dt);
    updateHazards(dt);
    updateTurrets(dt);
    updateZombies(dt);
    handleBulletHits();
    updatePickups(dt);
    updateParticles(dt);

    if (state.messageTimer > 0) {
      state.messageTimer -= dt;
      if (state.messageTimer <= 0) defaultStatus();
    }
  }

  function drawArena() {
    var theme = currentArena();
    ctx.fillStyle = theme.floor;
    ctx.fillRect(0, 0, arena.width, arena.height);

    ctx.save();
    ctx.strokeStyle = theme.grid;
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

    state.decals.forEach(function (decal) {
      ctx.save();
      ctx.translate(decal.x, decal.y);
      ctx.rotate(decal.turn);
      if (state.arenaId === "city") {
        ctx.fillStyle = "rgba(255,255,255,0.055)";
        ctx.fillRect(-decal.size, -2, decal.size * 2.2, 4);
      } else if (state.arenaId === "forest") {
        ctx.fillStyle = "rgba(157,255,95,0.045)";
        ctx.beginPath();
        ctx.ellipse(0, 0, decal.size * 0.9, decal.size * 0.24, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (state.arenaId === "bunker") {
        ctx.strokeStyle = "rgba(198,140,255,0.075)";
        ctx.strokeRect(-decal.size * 0.6, -decal.size * 0.24, decal.size * 1.2, decal.size * 0.48);
      } else {
        ctx.fillStyle = "rgba(255,194,71,0.045)";
        ctx.fillRect(-decal.size * 0.6, -3, decal.size * 1.2, 6);
      }
      ctx.restore();
    });

    state.obstacles.forEach(drawObstacle);
  }

  function drawObstacle(obstacle) {
    var theme = currentArena();
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,0.36)";
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 5;

    if (obstacle.shape === "rect") {
      var color = theme.wall;
      if (obstacle.kind === "car") color = "#25354a";
      if (obstacle.kind === "log") color = "#4a3724";
      if (obstacle.kind === "crate") color = "#3b3121";
      if (obstacle.kind === "shelf") color = "#26323c";
      ctx.fillStyle = color;
      ctx.fillRect(obstacle.x, obstacle.y, obstacle.w, obstacle.h);
      ctx.shadowBlur = 0;
      ctx.strokeStyle = "rgba(255,255,255,0.13)";
      ctx.strokeRect(obstacle.x + 2, obstacle.y + 2, obstacle.w - 4, obstacle.h - 4);
      if (obstacle.kind === "car") {
        ctx.fillStyle = "rgba(106,169,255,0.22)";
        ctx.fillRect(obstacle.x + 16, obstacle.y + 7, obstacle.w * 0.28, obstacle.h - 14);
        ctx.fillRect(obstacle.x + obstacle.w - 54, obstacle.y + 7, obstacle.w * 0.22, obstacle.h - 14);
      }
    } else {
      var fill = obstacle.kind === "tree" ? "#263d22" : obstacle.kind === "barrel" ? "#26323c" : "#343d45";
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.arc(obstacle.x, obstacle.y, obstacle.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = obstacle.kind === "tree" ? "rgba(157,255,95,0.2)" : "rgba(255,255,255,0.14)";
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawHazards() {
    state.hazards.forEach(function (hazard) {
      var alpha = clamp(hazard.life / hazard.maxLife, 0, 1);
      ctx.save();
      ctx.globalAlpha = 0.18 + alpha * 0.25;
      ctx.fillStyle = hazard.kind === "fire" ? "#ff784f" : "#9dff5f";
      ctx.beginPath();
      ctx.arc(hazard.x, hazard.y, hazard.radius * (0.92 + Math.sin(hazard.pulse) * 0.04), 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = alpha * 0.72;
      ctx.strokeStyle = hazard.kind === "fire" ? "#ffc247" : "#c8ff47";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    });
  }

  function drawPlayer() {
    var player = state.player;
    var hero = currentHero();
    ctx.save();
    ctx.translate(player.x, player.y);
    ctx.rotate(player.angle);

    ctx.fillStyle = "rgba(0,0,0,0.28)";
    ctx.beginPath();
    ctx.ellipse(0, 7, player.radius * 1.35, player.radius * 0.82, 0, 0, Math.PI * 2);
    ctx.fill();

    if (state.shield > 0) {
      ctx.strokeStyle = "rgba(106,169,255,0.72)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, player.radius + 8 + Math.sin(performance.now() / 120) * 1.4, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.strokeStyle = "#0a0d12";
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-6, -15);
    ctx.lineTo(-1, -29);
    ctx.moveTo(-6, 15);
    ctx.lineTo(-1, 29);
    ctx.stroke();

    ctx.fillStyle = player.hurtTime > 0 ? "#ff6969" : hero.color;
    ctx.beginPath();
    ctx.ellipse(-4, 0, player.radius * 0.92, player.radius * 0.7, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#f4f7fb";
    ctx.beginPath();
    ctx.arc(9, 0, player.radius * 0.58, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#0a0d12";
    ctx.lineWidth = 3;
    ctx.stroke();

    var stats = weaponStats();
    ctx.fillStyle = stats.color;
    ctx.fillRect(8, -5, stats.id === "railgun" ? 44 : stats.id === "minigun" ? 38 : 31, 10);
    ctx.fillStyle = "#101720";
    ctx.fillRect(18, -2, 12, 4);
    ctx.restore();
  }

  function zombiePalette(kind, bossType) {
    if (kind === "boss") {
      var boss = bossTypes[bossType] || bossTypes.charger;
      return { skin: boss.color, shirt: "#2a1e26", glow: boss.color };
    }
    if (kind === "miniBoss") return { skin: "#b45f4a", shirt: "#3a2420", glow: "#ffc247" };
    if (kind === "spitter") return { skin: "#8cff72", shirt: "#143b2a", glow: "#c8ff47" };
    if (kind === "jumper") return { skin: "#c0e65d", shirt: "#2b4934", glow: "#ffc247" };
    if (kind === "crawler") return { skin: "#7ad45e", shirt: "#213728", glow: "#9dff5f" };
    if (kind === "armored") return { skin: "#7d8792", shirt: "#202933", glow: "#6aa9ff" };
    if (kind === "toxic") return { skin: "#5bd96f", shirt: "#183d2f", glow: "#c8ff47" };
    if (kind === "brute") return { skin: "#5f8b41", shirt: "#273c2b", glow: "#ffc247" };
    if (kind === "fast") return { skin: "#a3e864", shirt: "#28513b", glow: "#9dff5f" };
    return { skin: "#72b957", shirt: "#25432f", glow: "#d8ff9b" };
  }

  function drawZombie(zombie) {
    var palette = zombiePalette(zombie.kind, zombie.bossType);
    var healthPct = clamp(zombie.health / zombie.maxHealth, 0, 1);
    var leg = Math.sin(performance.now() / 120 + zombie.phase) * zombie.radius * 0.18;
    var angle = Math.atan2(state.player.y - zombie.y, state.player.x - zombie.x);

    ctx.save();
    ctx.translate(zombie.x, zombie.y);
    ctx.rotate(angle);

    ctx.fillStyle = "rgba(0,0,0,0.26)";
    ctx.beginPath();
    ctx.ellipse(0, zombie.radius * 0.22, zombie.radius * 1.05, zombie.radius * 0.68, 0, 0, Math.PI * 2);
    ctx.fill();

    if (zombie.kind === "boss" || zombie.kind === "miniBoss") {
      ctx.strokeStyle = palette.glow;
      ctx.globalAlpha = 0.32;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, zombie.radius + 12, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    ctx.strokeStyle = palette.shirt;
    ctx.lineWidth = Math.max(7, zombie.radius * 0.28);
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-zombie.radius * 0.18, -zombie.radius * 0.7);
    ctx.lineTo(zombie.radius * 0.34, -zombie.radius * 1.02 + leg);
    ctx.moveTo(-zombie.radius * 0.18, zombie.radius * 0.7);
    ctx.lineTo(zombie.radius * 0.34, zombie.radius * 1.02 - leg);
    ctx.moveTo(0, -zombie.radius * 0.56);
    ctx.lineTo(zombie.radius * 0.52, -zombie.radius * 0.8 - leg * 0.3);
    ctx.moveTo(0, zombie.radius * 0.56);
    ctx.lineTo(zombie.radius * 0.52, zombie.radius * 0.8 + leg * 0.3);
    ctx.stroke();

    ctx.fillStyle = palette.shirt;
    ctx.beginPath();
    ctx.ellipse(-zombie.radius * 0.1, 0, zombie.radius * 0.82, zombie.radius * 0.6, 0, 0, Math.PI * 2);
    ctx.fill();

    if (zombie.armor) {
      ctx.strokeStyle = "#b4bdc8";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(-zombie.radius * 0.06, 0, zombie.radius * 0.62, -0.9, 0.9);
      ctx.stroke();
    }

    ctx.fillStyle = palette.skin;
    ctx.beginPath();
    ctx.arc(zombie.radius * 0.42, 0, zombie.radius * 0.58, 0, Math.PI * 2);
    ctx.fill();

    if (zombie.kind === "spitter") {
      ctx.fillStyle = "rgba(157,255,95,0.5)";
      ctx.beginPath();
      ctx.arc(zombie.radius * 0.2, 0, zombie.radius * 0.28, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = "rgba(0,0,0,0.32)";
    ctx.beginPath();
    ctx.arc(zombie.radius * 0.58, -zombie.radius * 0.2, zombie.radius * 0.12, 0, Math.PI * 2);
    ctx.arc(zombie.radius * 0.58, zombie.radius * 0.2, zombie.radius * 0.12, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = palette.glow;
    ctx.beginPath();
    ctx.arc(zombie.radius * 0.64, -zombie.radius * 0.2, zombie.radius * 0.065, 0, Math.PI * 2);
    ctx.arc(zombie.radius * 0.64, zombie.radius * 0.2, zombie.radius * 0.065, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#101720";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(zombie.radius * 0.85, 0, zombie.radius * 0.12, 0.08, Math.PI - 0.08);
    ctx.stroke();

    ctx.restore();

    ctx.fillStyle = "rgba(255,77,77,0.94)";
    ctx.fillRect(zombie.x - zombie.radius, zombie.y - zombie.radius - 16, zombie.radius * 2 * healthPct, zombie.kind === "boss" ? 8 : 5);
    ctx.strokeStyle = "rgba(255,255,255,0.18)";
    ctx.strokeRect(zombie.x - zombie.radius, zombie.y - zombie.radius - 16, zombie.radius * 2, zombie.kind === "boss" ? 8 : 5);
  }

  function drawZombies() {
    state.zombies.forEach(drawZombie);
  }

  function drawBullets() {
    state.bullets.forEach(function (bullet) {
      ctx.save();
      ctx.strokeStyle = bullet.color;
      ctx.globalAlpha = 0.58;
      ctx.lineWidth = bullet.radius;
      ctx.beginPath();
      ctx.moveTo(bullet.x, bullet.y);
      ctx.lineTo(bullet.x - bullet.vx * 0.025, bullet.y - bullet.vy * 0.025);
      ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.fillStyle = bullet.crit ? "#f4f7fb" : bullet.color;
      ctx.beginPath();
      ctx.arc(bullet.x, bullet.y, bullet.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  }

  function drawEnemyShots() {
    state.enemyShots.forEach(function (shot) {
      ctx.save();
      ctx.fillStyle = shot.kind === "bone" ? "#d7c0a2" : "#9dff5f";
      ctx.shadowColor = shot.kind === "bone" ? "#d7c0a2" : "#9dff5f";
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(shot.x, shot.y, shot.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  }

  function drawGrenades() {
    state.grenadesInFlight.forEach(function (grenade) {
      ctx.save();
      ctx.translate(grenade.x, grenade.y);
      ctx.rotate(grenade.spin);
      ctx.fillStyle = "#1e2b23";
      ctx.fillRect(-8, -8, 16, 16);
      ctx.fillStyle = grenade.color;
      ctx.fillRect(-3, -12, 6, 5);
      ctx.restore();
    });

    state.explosions.forEach(function (explosion) {
      var alpha = clamp(explosion.life / 0.42, 0, 1);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = explosion.color;
      ctx.globalAlpha = alpha * 0.22;
      ctx.beginPath();
      ctx.arc(explosion.x, explosion.y, explosion.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = explosion.color;
      ctx.lineWidth = 5;
      ctx.stroke();
      ctx.restore();
    });
  }

  function drawPickups() {
    state.pickups.forEach(function (pickup) {
      var colors = {
        health: "#ff4d4d",
        ammo: "#ffc247",
        cash: "#9dff5f",
        grenade: "#ff784f",
        shield: "#6aa9ff",
        slow: "#c68cff",
        turret: "#e8f6ff"
      };
      var labels = {
        health: "+",
        ammo: "A",
        cash: "$",
        grenade: "G",
        shield: "S",
        slow: "T",
        turret: "R"
      };
      ctx.save();
      ctx.translate(pickup.x, pickup.y);
      ctx.rotate(pickup.spin);
      ctx.fillStyle = colors[pickup.kind] || "#ffc247";
      ctx.fillRect(-pickup.radius, -pickup.radius, pickup.radius * 2, pickup.radius * 2);
      ctx.strokeStyle = "rgba(255,255,255,0.36)";
      ctx.strokeRect(-pickup.radius + 2, -pickup.radius + 2, pickup.radius * 2 - 4, pickup.radius * 2 - 4);
      ctx.rotate(-pickup.spin);
      ctx.fillStyle = "#101720";
      ctx.font = "900 18px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(labels[pickup.kind] || "?", 0, 1);
      ctx.restore();
    });
  }

  function drawTurrets() {
    state.turrets.forEach(function (turret) {
      ctx.save();
      ctx.translate(turret.x, turret.y);
      ctx.rotate(turret.angle);
      ctx.fillStyle = "rgba(0,0,0,0.24)";
      ctx.beginPath();
      ctx.ellipse(0, 8, 24, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#6aa9ff";
      ctx.beginPath();
      ctx.arc(0, 0, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#101720";
      ctx.fillRect(3, -4, 28, 8);
      ctx.strokeStyle = "rgba(255,255,255,0.34)";
      ctx.beginPath();
      ctx.arc(0, 0, 20, 0, Math.PI * 2 * clamp(turret.life / (8.5 * turretMultiplier()), 0, 1));
      ctx.stroke();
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
    ctx.strokeStyle = "rgba(244,247,251,0.72)";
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

  function drawFogAndVignette() {
    if (state.waveEvent === "fog") {
      var fog = ctx.createRadialGradient(state.player.x, state.player.y, 90, state.player.x, state.player.y, 430);
      fog.addColorStop(0, "rgba(10,12,15,0.02)");
      fog.addColorStop(0.55, "rgba(10,12,15,0.28)");
      fog.addColorStop(1, "rgba(10,12,15,0.62)");
      ctx.fillStyle = fog;
      ctx.fillRect(0, 0, arena.width, arena.height);
    }

    var lowHealth = 1 - clamp(state.player.health / state.player.maxHealth, 0, 1);
    var gradient = ctx.createRadialGradient(
      arena.width / 2,
      arena.height / 2,
      120,
      arena.width / 2,
      arena.height / 2,
      arena.width * 0.72
    );
    gradient.addColorStop(0, "rgba(0,0,0,0)");
    gradient.addColorStop(0.72, "rgba(0,0,0,0.18)");
    gradient.addColorStop(1, "rgba(0,0,0," + (0.5 + lowHealth * 0.22) + ")");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, arena.width, arena.height);

    if (lowHealth > 0.45) {
      ctx.fillStyle = "rgba(255,77,77," + (lowHealth * 0.12) + ")";
      ctx.fillRect(0, 0, arena.width, arena.height);
    }

    if (state.slowTime > 0) {
      ctx.fillStyle = "rgba(198,140,255,0.08)";
      ctx.fillRect(0, 0, arena.width, arena.height);
    }
  }

  function render() {
    drawArena();
    drawHazards();
    drawPickups();
    drawTurrets();
    drawGrenades();
    drawEnemyShots();
    drawBullets();
    drawZombies();
    drawPlayer();
    drawParticles();
    drawAim();
    drawFogAndVignette();
  }

  function updateHud() {
    var stats = weaponStats();
    var grenade = currentGrenade();
    scoreEl.textContent = String(state.score);
    waveEl.textContent = String(state.wave);
    arenaNameEl.textContent = currentArena().name;
    eventNameEl.textContent = currentWaveEvent().name;
    ammoEl.textContent = state.ammo + " / " + stats.maxAmmo;
    cashEl.textContent = formatCash(state.cash);
    skillPointsEl.textContent = String(state.skillPoints);
    shieldEl.textContent = String(Math.round(state.shield));
    weaponEl.textContent = stats.name;
    grenadesEl.textContent = grenade.short + " " + (state.grenadeStock[state.grenadeId] || 0) + "/" + totalGrenades();
    healthBar.style.width =
      clamp((state.player.health / state.player.maxHealth) * 100, 0, 100) + "%";
    reloadBar.style.width =
      state.reload > 0
        ? (1 - state.reload / (stats.reloadTime * reloadMultiplier())) * 100 + "%"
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
    selectedHeroId = selectedHeroId || "soldier";
    saveMeta();
    removeJson(SAVE_KEY);
    state = makeInitialState(selectedHeroId);
    setupWaveState(1);
    state.running = true;
    startScreen.classList.add("is-hidden");
    gameOverScreen.classList.add("is-hidden");
    hideChoiceScreens();
    renderShop();
    renderSkills();
    setStatus("Первая волна. Деньги придут с босса на 3 волне.", 2.8);
    saveRun();
  }

  function continueGame() {
    var loaded = loadRunState();
    if (!loaded) {
      setStatus("Сохраненная игра не найдена.", 1.5);
      updateMenu();
      return;
    }

    selectedHeroId = loaded.heroId;
    startScreen.classList.add("is-hidden");
    gameOverScreen.classList.add("is-hidden");
    hideChoiceScreens();
    renderShop();
    renderSkills();
    setStatus("Продолжаем с волны " + state.wave + ".", 2);
  }

  function resetProgress() {
    removeJson(SAVE_KEY);
    removeJson(META_KEY);
    meta = { bestScore: 0, bestWave: 0, selectedHero: "soldier" };
    selectedHeroId = "soldier";
    updateMenu();
    setStatus("Прогресс сброшен.", 1.4);
  }

  function endGame() {
    state.running = false;
    state.ended = true;
    mouse.down = false;
    recordRun();
    removeJson(SAVE_KEY);
    updateMenu();
    finalScore.textContent =
      state.score +
      " очков, " +
      formatCash(state.cash) +
      ", навыки: " +
      state.totalSkillPoints +
      ", волна " +
      state.wave +
      ", герой: " +
      currentHero().name +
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
    if (event.code === "KeyQ" && state.running) cycleGrenade();
    weaponOrder.forEach(function (id, index) {
      if (event.code === "Digit" + (index + 1)) switchWeapon(id);
    });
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
  canvas.addEventListener("mouseleave", function () {
    mouse.down = false;
  });
  window.addEventListener("mouseup", function () {
    mouse.down = false;
  });

  touchKeys.forEach(function (button) {
    var code = button.dataset.key;
    function press(event) {
      event.preventDefault();
      keys[code] = true;
      button.setPointerCapture(event.pointerId);
    }
    function release(event) {
      event.preventDefault();
      keys[code] = false;
    }
    button.addEventListener("pointerdown", press);
    button.addEventListener("pointerup", release);
    button.addEventListener("pointercancel", release);
    button.addEventListener("lostpointercapture", function () {
      keys[code] = false;
    });
  });

  touchFire.addEventListener("pointerdown", function (event) {
    event.preventDefault();
    aimAtNearestZombie();
    mouse.down = true;
    touchFire.setPointerCapture(event.pointerId);
  });
  ["pointerup", "pointercancel", "lostpointercapture"].forEach(function (type) {
    touchFire.addEventListener(type, function () {
      mouse.down = false;
    });
  });
  touchGrenade.addEventListener("pointerdown", function (event) {
    event.preventDefault();
    aimAtNearestZombie();
    throwGrenade();
  });
  touchReload.addEventListener("pointerdown", function (event) {
    event.preventDefault();
    startReload();
  });

  startButton.addEventListener("click", startGame);
  continueButton.addEventListener("click", continueGame);
  resetSaveButton.addEventListener("click", resetProgress);
  restartButton.addEventListener("click", startGame);
  shopContinueButton.addEventListener("click", function () {
    bossShopScreen.classList.add("is-hidden");
    openSkillIntermission(state.completedWave);
  });
  skillContinueButton.addEventListener("click", finishSkillIntermission);
  rewardContinueButton.addEventListener("click", function () {
    state.pendingReward = false;
    startNextWave();
  });

  setupWaveState(1);
  resizeCanvas();
  hideChoiceScreens();
  renderHeroes();
  renderShop();
  renderSkills();
  render();
  updateHud();
  updateMenu();
  animationId = requestAnimationFrame(loop);

  window.addEventListener("beforeunload", function () {
    cancelAnimationFrame(animationId);
  });
})();
