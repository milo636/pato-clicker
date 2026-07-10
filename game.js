"use strict";

const STORAGE_KEY = "pato-clicker-save-v1";
const SAVE_VERSION = 2;
const SAVE_INTERVAL_MS = 5000;
const MAX_OFFLINE_SECONDS = 8 * 60 * 60;
const PRESTIGE_REQUIREMENT = 250000;
const MAX_VALUE = 1e30;
const STREAK_WINDOW_MS = 1500;
const DAILY_CLICK_TARGET = 50;
const DAILY_REWARD = 500;
const DAILY_BONUS_MS = 5 * 60 * 1000;

const upgradeDefinitions = [
  {
    id: "bread",
    name: "Pan para pato",
    description: "Miguitas crujientes para sumar mas en cada click.",
    baseCost: 12,
    growth: 1.15,
    unlockLevel: 1,
    effectLabel: "+1 por click",
    apply: { click: 1 }
  },
  {
    id: "helper",
    name: "Pato ayudante",
    description: "Un ayudante que trae puntos mientras miras el estanque.",
    baseCost: 50,
    growth: 1.17,
    unlockLevel: 2,
    effectLabel: "+1 por segundo",
    apply: { auto: 1 }
  },
  {
    id: "pond",
    name: "Estanque mejorado",
    description: "Agua mas clara para acelerar la produccion automatica.",
    baseCost: 180,
    growth: 1.2,
    unlockLevel: 5,
    effectLabel: "+25% auto",
    apply: { autoMultiplier: 0.25 }
  },
  {
    id: "gloves",
    name: "Guantes de click",
    description: "Clickazos mas fuertes y con mejor tecnica.",
    baseCost: 420,
    growth: 1.21,
    unlockLevel: 8,
    effectLabel: "+6 por click",
    apply: { click: 6 }
  },
  {
    id: "ducklings",
    name: "Patitos mini",
    description: "Una patrulla mini que suma puntos sin descanso.",
    baseCost: 1200,
    growth: 1.22,
    unlockLevel: 10,
    effectLabel: "+8 por segundo",
    apply: { auto: 8 }
  },
  {
    id: "crown",
    name: "Corona de pato",
    description: "Prestigio real para multiplicar todo lo producido.",
    baseCost: 7500,
    growth: 1.24,
    unlockLevel: 20,
    effectLabel: "+12% general",
    apply: { generalMultiplier: 0.12 }
  },
  {
    id: "golden",
    name: "Pato dorado",
    description: "Late game brillante con un multiplicador enorme.",
    baseCost: 100000,
    growth: 1.28,
    unlockLevel: 50,
    effectLabel: "+75% general",
    apply: { generalMultiplier: 0.75 }
  }
];

const skinDefinitions = [
  {
    id: "normal",
    name: "Pato normal",
    short: "N",
    className: "skin-normal",
    description: "El clasico del estanque, simple y amarillo.",
    cosmetic: "Plumas naturales",
    unlockText: "Disponible desde el inicio",
    condition: () => true
  },
  {
    id: "glasses",
    name: "Pato con lentes",
    short: "L",
    className: "skin-glasses",
    description: "Mira cada mejora con estilo impecable.",
    cosmetic: "Brillo azul",
    unlockText: "Alcanza nivel 3",
    condition: () => calculateLevel() >= 3
  },
  {
    id: "chef",
    name: "Pato chef",
    short: "C",
    className: "skin-chef",
    description: "Especialista en migas de primera calidad.",
    cosmetic: "Gorro de chef",
    unlockText: "Compra 5 panes",
    condition: () => getUpgradeCount("bread") >= 5
  },
  {
    id: "king",
    name: "Pato rey",
    short: "R",
    className: "skin-king",
    description: "Gobierna el estanque desde la orilla.",
    cosmetic: "Corona dorada",
    unlockText: "Alcanza nivel 20",
    condition: () => calculateLevel() >= 20
  },
  {
    id: "golden",
    name: "Pato dorado",
    short: "D",
    className: "skin-golden",
    description: "Una leyenda brillante para partidas avanzadas.",
    cosmetic: "Aura dorada",
    unlockText: "Alcanza nivel 50",
    condition: () => calculateLevel() >= 50 || getUpgradeCount("golden") > 0
  },
  {
    id: "space",
    name: "Pato espacial",
    short: "E",
    className: "skin-space",
    description: "Preparado para conquistar estanques lejanos.",
    cosmetic: "Casco espacial",
    unlockText: "Haz prestigio una vez",
    condition: () => gameState.prestigeCount > 0 || gameState.lifetimePoints >= 500000
  }
];

const achievementDefinitions = [
  {
    id: "first-click",
    name: "Primer click",
    description: "Haz click en el pato por primera vez.",
    rewardText: "+10 puntos",
    reward: { type: "points", amount: 10 },
    condition: () => gameState.stats.totalClicks >= 1
  },
  {
    id: "hundred-points",
    name: "100 puntos",
    description: "Genera 100 puntos totales.",
    rewardText: "+2% general",
    reward: { type: "multiplier", amount: 0.02 },
    condition: () => gameState.lifetimePoints >= 100
  },
  {
    id: "thousand-points",
    name: "1.000 puntos",
    description: "Genera 1.000 puntos totales.",
    rewardText: "+250 puntos",
    reward: { type: "points", amount: 250 },
    condition: () => gameState.lifetimePoints >= 1000
  },
  {
    id: "first-upgrade",
    name: "Primera mejora",
    description: "Compra cualquier mejora de la tienda.",
    rewardText: "+50 puntos",
    reward: { type: "points", amount: 50 },
    condition: () => gameState.stats.totalUpgrades >= 1
  },
  {
    id: "ten-upgrades",
    name: "10 mejoras",
    description: "Acumula 10 mejoras compradas.",
    rewardText: "+5% general",
    reward: { type: "multiplier", amount: 0.05 },
    condition: () => gameState.stats.totalUpgrades >= 10
  },
  {
    id: "hundred-pps",
    name: "100 por segundo",
    description: "Alcanza 100 puntos por segundo.",
    rewardText: "+10% general",
    reward: { type: "multiplier", amount: 0.1 },
    condition: () => calculatePointsPerSecond() >= 100
  },
  {
    id: "level-ten",
    name: "Nivel 10",
    description: "Sube hasta el nivel 10.",
    rewardText: "+2K puntos",
    reward: { type: "points", amount: 2000 },
    condition: () => calculateLevel() >= 10
  },
  {
    id: "level-twenty-five",
    name: "Nivel 25",
    description: "Llega al nivel 25.",
    rewardText: "+15% general",
    reward: { type: "multiplier", amount: 0.15 },
    condition: () => calculateLevel() >= 25
  },
  {
    id: "golden-duck",
    name: "Pato dorado",
    description: "Desbloquea el modo dorado.",
    rewardText: "+25K puntos",
    reward: { type: "points", amount: 25000 },
    condition: () => calculateLevel() >= 50 || gameState.unlockedSkins.includes("golden")
  }
];

let gameState = createDefaultState();
let lastTick = Date.now();
let audioContext = null;
let modalReturnFocus = null;
const renderSignatures = {};
const elements = {};

document.addEventListener("DOMContentLoaded", initGame);

function createDefaultState() {
  return {
    version: SAVE_VERSION,
    points: 0,
    runPoints: 0,
    lifetimePoints: 0,
    upgrades: Object.fromEntries(upgradeDefinitions.map((upgrade) => [upgrade.id, 0])),
    achievements: {},
    unlockedSkins: ["normal"],
    selectedSkin: "normal",
    settings: {
      sound: true,
      animations: true
    },
    stats: {
      totalClicks: 0,
      totalUpgrades: 0,
      totalManualPoints: 0,
      totalAutoPoints: 0,
      totalOfflinePoints: 0,
      playedSeconds: 0,
      bestPps: 0
    },
    runStats: {
      clicks: 0,
      upgrades: 0,
      manualPoints: 0,
      autoPoints: 0,
      startedAt: Date.now()
    },
    daily: {
      date: getLocalDateKey(),
      clicks: 0,
      completed: false,
      bonusUntil: 0
    },
    streak: {
      count: 0,
      lastClickAt: 0
    },
    goldenFeathers: 0,
    prestigeCount: 0,
    lastSavedAt: null
  };
}

function initGame() {
  cacheElements();
  loadGame();
  bindEvents();
  handleOfflineProgress();
  updateUnlocks(false);
  checkAchievements(false);
  updateUI();
  lastTick = Date.now();
  setInterval(gameLoop, 1000);
  setInterval(saveGame, SAVE_INTERVAL_MS);
  window.addEventListener("beforeunload", saveGame);
  document.addEventListener("visibilitychange", handleVisibilityChange);
}

function cacheElements() {
  elements.pointsValue = document.querySelector("#pointsValue");
  elements.levelLabel = document.querySelector("#levelLabel");
  elements.ppcValue = document.querySelector("#ppcValue");
  elements.ppsValue = document.querySelector("#ppsValue");
  elements.levelValue = document.querySelector("#levelValue");
  elements.levelProgressText = document.querySelector("#levelProgressText");
  elements.nextUnlockText = document.querySelector("#nextUnlockText");
  elements.levelProgressBar = document.querySelector("#levelProgressBar");
  elements.duckButton = document.querySelector("#duckButton");
  elements.floatingLayer = document.querySelector("#floatingLayer");
  elements.skinBadge = document.querySelector("#skinBadge");
  elements.streakBadge = document.querySelector("#streakBadge");
  elements.saveStatus = document.querySelector("#saveStatus");
  elements.goalTitle = document.querySelector("#goalTitle");
  elements.goalProgressText = document.querySelector("#goalProgressText");
  elements.goalProgressBar = document.querySelector("#goalProgressBar");
  elements.dailyEventCard = document.querySelector("#dailyEventCard");
  elements.dailyEventTitle = document.querySelector("#dailyEventTitle");
  elements.dailyEventText = document.querySelector("#dailyEventText");
  elements.shopList = document.querySelector("#shopList");
  elements.shopHint = document.querySelector("#shopHint");
  elements.achievementsList = document.querySelector("#achievementsList");
  elements.achievementCount = document.querySelector("#achievementCount");
  elements.skinsList = document.querySelector("#skinsList");
  elements.skinCount = document.querySelector("#skinCount");
  elements.statsList = document.querySelector("#statsList");
  elements.soundToggle = document.querySelector("#soundToggle");
  elements.animationsToggle = document.querySelector("#animationsToggle");
  elements.manualSaveButton = document.querySelector("#manualSaveButton");
  elements.saveSettingsButton = document.querySelector("#saveSettingsButton");
  elements.settingsButton = document.querySelector("#settingsButton");
  elements.resetButton = document.querySelector("#resetButton");
  elements.prestigeButton = document.querySelector("#prestigeButton");
  elements.prestigeProgress = document.querySelector("#prestigeProgress");
  elements.prestigeMultiplier = document.querySelector("#prestigeMultiplier");
  elements.exportButton = document.querySelector("#exportButton");
  elements.importButton = document.querySelector("#importButton");
  elements.importInput = document.querySelector("#importInput");
  elements.modalOverlay = document.querySelector("#modalOverlay");
  elements.modalTitle = document.querySelector("#modalTitle");
  elements.modalMessage = document.querySelector("#modalMessage");
  elements.modalActions = document.querySelector("#modalActions");
  elements.modalCard = document.querySelector(".modal-card");
  elements.toastContainer = document.querySelector("#toastContainer");
  elements.tabButtons = document.querySelectorAll("[data-tab]");
  elements.tabPanels = document.querySelectorAll("[data-panel]");
}

function bindEvents() {
  elements.duckButton.addEventListener("click", clickDuck);
  elements.shopList.addEventListener("click", (event) => {
    const buyButton = event.target.closest("[data-buy]");
    if (buyButton) {
      buyUpgrade(buyButton.dataset.buy);
    }
  });
  elements.skinsList.addEventListener("click", (event) => {
    const skinButton = event.target.closest("[data-skin]");
    if (skinButton) {
      selectSkin(skinButton.dataset.skin);
    }
  });
  elements.tabButtons.forEach((button) => {
    button.addEventListener("click", () => activateTab(button.dataset.tab));
  });
  elements.settingsButton.addEventListener("click", () => activateTab("settings"));
  elements.soundToggle.addEventListener("change", () => {
    gameState.settings.sound = elements.soundToggle.checked;
    saveGame();
    updateUI();
  });
  elements.animationsToggle.addEventListener("change", () => {
    gameState.settings.animations = elements.animationsToggle.checked;
    saveGame();
    updateUI();
  });
  elements.manualSaveButton.addEventListener("click", () => {
    saveGame();
    showToast("Partida guardada.");
  });
  elements.saveSettingsButton.addEventListener("click", () => {
    saveGame();
    showToast("Ajustes guardados.");
  });
  elements.resetButton.addEventListener("click", requestReset);
  elements.prestigeButton.addEventListener("click", requestPrestige);
  elements.exportButton.addEventListener("click", exportGame);
  elements.importButton.addEventListener("click", () => elements.importInput.click());
  elements.importInput.addEventListener("change", importGame);
  elements.modalOverlay.addEventListener("click", (event) => {
    if (event.target === elements.modalOverlay) {
      closeModal();
    }
  });
  document.addEventListener("keydown", handleGlobalKeydown);
  document.addEventListener("pointerdown", resumeAudio, { once: true });
  document.addEventListener("keydown", resumeAudio, { once: true });
}

function loadGame() {
  try {
    const rawSave = localStorage.getItem(STORAGE_KEY);
    if (!rawSave) {
      gameState = createDefaultState();
      return;
    }
    const parsedSave = JSON.parse(rawSave);
    gameState = normalizeState(migrateState(parsedSave));
  } catch (error) {
    console.warn("No se pudo cargar el guardado. Se inicia una partida nueva.", error);
    gameState = createDefaultState();
  }
}

function migrateState(savedState) {
  if (!savedState || typeof savedState !== "object") {
    return createDefaultState();
  }

  const migrated = { ...savedState };
  const version = Number(migrated.version) || 1;

  if (version < 2) {
    const oldTotal = sanitizeNumber(migrated.totalPoints);
    migrated.runPoints = oldTotal;
    migrated.lifetimePoints = oldTotal;
    migrated.runStats = {
      clicks: Number(migrated.stats?.totalClicks) || 0,
      upgrades: Number(migrated.stats?.totalUpgrades) || 0,
      manualPoints: sanitizeNumber(migrated.stats?.totalManualPoints),
      autoPoints: sanitizeNumber(migrated.stats?.totalAutoPoints),
      startedAt: Date.now()
    };
  }

  migrated.version = SAVE_VERSION;
  delete migrated.totalPoints;
  return migrated;
}

function normalizeState(savedState) {
  const defaultState = createDefaultState();
  const merged = {
    ...defaultState,
    ...savedState,
    settings: { ...defaultState.settings, ...(savedState.settings || {}) },
    stats: { ...defaultState.stats, ...(savedState.stats || {}) },
    runStats: { ...defaultState.runStats, ...(savedState.runStats || {}) },
    daily: { ...defaultState.daily, ...(savedState.daily || {}) },
    streak: { ...defaultState.streak, ...(savedState.streak || {}) },
    upgrades: { ...defaultState.upgrades, ...(savedState.upgrades || {}) },
    achievements: { ...defaultState.achievements, ...(savedState.achievements || {}) }
  };

  merged.points = sanitizeNumber(merged.points);
  merged.runPoints = sanitizeNumber(merged.runPoints);
  merged.lifetimePoints = Math.max(merged.runPoints, sanitizeNumber(merged.lifetimePoints));
  merged.goldenFeathers = Math.max(0, Number(merged.goldenFeathers) || 0);
  merged.prestigeCount = Math.max(0, Number(merged.prestigeCount) || 0);
  merged.unlockedSkins = Array.isArray(merged.unlockedSkins) ? [...new Set(["normal", ...merged.unlockedSkins])] : ["normal"];
  merged.selectedSkin = merged.unlockedSkins.includes(merged.selectedSkin) ? merged.selectedSkin : "normal";
  merged.stats.totalClicks = Math.max(0, Number(merged.stats.totalClicks) || 0);
  merged.stats.totalUpgrades = Math.max(0, Number(merged.stats.totalUpgrades) || 0);
  merged.runStats.clicks = Math.max(0, Number(merged.runStats.clicks) || 0);
  merged.runStats.upgrades = Math.max(0, Number(merged.runStats.upgrades) || 0);
  merged.daily.clicks = Math.max(0, Number(merged.daily.clicks) || 0);
  merged.daily.bonusUntil = Math.max(0, Number(merged.daily.bonusUntil) || 0);
  merged.streak.count = Math.max(0, Number(merged.streak.count) || 0);
  merged.streak.lastClickAt = Math.max(0, Number(merged.streak.lastClickAt) || 0);

  if (merged.daily.date !== getLocalDateKey()) {
    merged.daily = { ...defaultState.daily };
  }

  upgradeDefinitions.forEach((upgrade) => {
    merged.upgrades[upgrade.id] = Math.max(0, Math.floor(Number(merged.upgrades[upgrade.id]) || 0));
  });

  return merged;
}

function saveGame() {
  try {
    gameState.lastSavedAt = Date.now();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(gameState));
    elements.saveStatus.textContent = `Guardado ${new Date(gameState.lastSavedAt).toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit" })}`;
  } catch (error) {
    elements.saveStatus.textContent = "No se pudo guardar";
    console.error("Error al guardar la partida.", error);
  }
}

function resetGame() {
  const settings = { ...gameState.settings };
  gameState = createDefaultState();
  gameState.settings = settings;
  lastTick = Date.now();
  saveGame();
  closeModal();
  showToast("Progreso reiniciado.");
  updateUI();
}

function clickDuck(event) {
  checkDailyRollover();
  updateClickStreak();
  const streakMultiplier = 1 + Math.min(gameState.streak.count, 20) * 0.01;
  const pointsGained = sanitizeNumber(calculatePointsPerClick() * streakMultiplier);
  addPoints(pointsGained, "click");
  gameState.stats.totalClicks += 1;
  gameState.runStats.clicks += 1;
  gameState.daily.clicks += 1;
  checkDailyEvent();
  animateDuck();
  createFloatingText(pointsGained, event);
  playQuack();
  updateUnlocks();
  checkAchievements();
  updateUI();
}

function buyUpgrade(id) {
  const upgrade = upgradeDefinitions.find((item) => item.id === id);
  if (!upgrade) {
    return;
  }

  if (calculateLevel() < upgrade.unlockLevel) {
    showToast(`Se desbloquea en nivel ${upgrade.unlockLevel}.`);
    return;
  }

  const cost = getUpgradeCost(upgrade);
  if (gameState.points < cost) {
    return;
  }

  gameState.points = sanitizeNumber(gameState.points - cost);
  gameState.upgrades[id] += 1;
  gameState.stats.totalUpgrades += 1;
  gameState.runStats.upgrades += 1;
  gameState.stats.bestPps = Math.max(gameState.stats.bestPps, calculatePointsPerSecond());
  showToast(`${upgrade.name} comprado.`);
  updateUnlocks();
  checkAchievements();
  updateUI();
  saveGame();
}

function calculatePointsPerClick() {
  const breadBonus = getUpgradeCount("bread") * 1;
  const glovesBonus = getUpgradeCount("gloves") * 6;
  const baseClick = 1 + breadBonus + glovesBonus;
  return sanitizeNumber(baseClick * calculateGeneralMultiplier());
}

function calculatePointsPerSecond() {
  const helpers = getUpgradeCount("helper") * 1;
  const ducklings = getUpgradeCount("ducklings") * 8;
  const autoBase = helpers + ducklings;
  const pondMultiplier = 1 + getUpgradeCount("pond") * 0.25;
  return sanitizeNumber(autoBase * pondMultiplier * calculateGeneralMultiplier());
}

function calculateGeneralMultiplier() {
  const crownBonus = getUpgradeCount("crown") * 0.12;
  const goldenBonus = getUpgradeCount("golden") * 0.75;
  const featherBonus = gameState.goldenFeathers * 0.05;
  const achievementBonus = achievementDefinitions.reduce((total, achievement) => {
    if (gameState.achievements[achievement.id] && achievement.reward.type === "multiplier") {
      return total + achievement.reward.amount;
    }
    return total;
  }, 0);
  const dailyBonus = gameState.daily.bonusUntil > Date.now() ? 0.5 : 0;
  return sanitizeNumber(1 + crownBonus + goldenBonus + featherBonus + achievementBonus + dailyBonus);
}

function gameLoop() {
  const now = Date.now();
  const deltaSeconds = Math.min(Math.max(0, (now - lastTick) / 1000), MAX_OFFLINE_SECONDS);
  lastTick = now;

  if (deltaSeconds <= 0) {
    return;
  }

  const pointsPerSecond = calculatePointsPerSecond();
  if (pointsPerSecond > 0) {
    addPoints(pointsPerSecond * deltaSeconds, "auto");
  }
  gameState.stats.playedSeconds += deltaSeconds;
  gameState.stats.bestPps = Math.max(gameState.stats.bestPps, pointsPerSecond);
  updateUnlocks();
  checkAchievements();
  updateUI();
}

function addPoints(amount, source) {
  const safeAmount = sanitizeNumber(amount);
  if (safeAmount <= 0) {
    return;
  }

  gameState.points = sanitizeNumber(gameState.points + safeAmount);
  gameState.runPoints = sanitizeNumber(gameState.runPoints + safeAmount);
  gameState.lifetimePoints = sanitizeNumber(gameState.lifetimePoints + safeAmount);

  if (source === "click") {
    gameState.stats.totalManualPoints = sanitizeNumber(gameState.stats.totalManualPoints + safeAmount);
    gameState.runStats.manualPoints = sanitizeNumber(gameState.runStats.manualPoints + safeAmount);
  }

  if (source === "auto") {
    gameState.stats.totalAutoPoints = sanitizeNumber(gameState.stats.totalAutoPoints + safeAmount);
    gameState.runStats.autoPoints = sanitizeNumber(gameState.runStats.autoPoints + safeAmount);
  }

  if (source === "offline") {
    gameState.stats.totalOfflinePoints = sanitizeNumber(gameState.stats.totalOfflinePoints + safeAmount);
  }
}

function checkAchievements(showNotifications = true) {
  let unlockedAny = false;
  achievementDefinitions.forEach((achievement) => {
    if (!gameState.achievements[achievement.id] && achievement.condition()) {
      unlockAchievement(achievement.id, showNotifications);
      unlockedAny = true;
    }
  });

  if (unlockedAny) {
    updateUnlocks(showNotifications);
    saveGame();
  }
}

function unlockAchievement(id, showNotification = true) {
  const achievement = achievementDefinitions.find((item) => item.id === id);
  if (!achievement || gameState.achievements[id]) {
    return;
  }

  gameState.achievements[id] = true;

  if (achievement.reward.type === "points") {
    addPoints(achievement.reward.amount, "reward");
  }

  if (showNotification) {
    showToast(`Logro desbloqueado: ${achievement.name}`);
  }
}

function unlockSkin(id, showNotification = true) {
  const skin = skinDefinitions.find((item) => item.id === id);
  if (!skin || gameState.unlockedSkins.includes(id)) {
    return;
  }

  gameState.unlockedSkins.push(id);
  if (showNotification) {
    showToast(`Skin desbloqueada: ${skin.name}`);
  }
}

function updateUnlocks(showNotifications = true) {
  skinDefinitions.forEach((skin) => {
    if (skin.condition()) {
      unlockSkin(skin.id, showNotifications);
    }
  });
}

function selectSkin(id) {
  if (!gameState.unlockedSkins.includes(id)) {
    return;
  }

  gameState.selectedSkin = id;
  updateUI();
  saveGame();
}

function handleOfflineProgress() {
  if (!gameState.lastSavedAt) {
    saveGame();
    return;
  }

  const awaySeconds = Math.floor((Date.now() - gameState.lastSavedAt) / 1000);
  const countedSeconds = Math.min(Math.max(0, awaySeconds), MAX_OFFLINE_SECONDS);
  const offlinePoints = calculatePointsPerSecond() * countedSeconds;

  if (countedSeconds >= 60 && offlinePoints > 0) {
    addPoints(offlinePoints, "offline");
    const timeAway = formatDuration(countedSeconds);
    showModal(
      "Progreso offline",
      `Estuviste fuera ${timeAway} y ganaste ${formatNumber(offlinePoints)} puntos.`,
      [{ label: "Recibido", variant: "primary", action: closeModal }]
    );
    saveGame();
  }
}

function handleVisibilityChange() {
  if (document.hidden) {
    saveGame();
    return;
  }

  gameLoop();
  checkDailyRollover();
}

function updateClickStreak() {
  const now = Date.now();
  gameState.streak.count = now - gameState.streak.lastClickAt <= STREAK_WINDOW_MS
    ? Math.min(999, gameState.streak.count + 1)
    : 1;
  gameState.streak.lastClickAt = now;
}

function checkDailyRollover() {
  if (gameState.daily.date === getLocalDateKey()) {
    return;
  }

  gameState.daily = {
    date: getLocalDateKey(),
    clicks: 0,
    completed: false,
    bonusUntil: 0
  };
  showToast("Nuevo evento diario disponible.");
  saveGame();
}

function checkDailyEvent() {
  checkDailyRollover();
  if (gameState.daily.completed || gameState.daily.clicks < DAILY_CLICK_TARGET) {
    return;
  }

  gameState.daily.completed = true;
  gameState.daily.bonusUntil = Date.now() + DAILY_BONUS_MS;
  addPoints(DAILY_REWARD, "reward");
  showToast(`Evento completado: +${DAILY_REWARD} puntos y +50% durante 5 minutos.`);
  saveGame();
}

function getLocalDateKey() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function updateUI() {
  const level = calculateLevel();
  const ppc = calculatePointsPerClick();
  const pps = calculatePointsPerSecond();
  const progress = getLevelProgress();
  const currentSkin = getSelectedSkin();

  elements.pointsValue.textContent = formatNumber(gameState.points);
  elements.levelLabel.textContent = `Nivel ${level}`;
  elements.ppcValue.textContent = formatNumber(ppc);
  elements.ppsValue.textContent = `${formatNumber(pps)}/s`;
  elements.levelValue.textContent = String(level);
  elements.levelProgressText.textContent = `${formatNumber(progress.current)} / ${formatNumber(progress.required)}`;
  elements.levelProgressBar.style.width = `${progress.percent}%`;
  elements.nextUnlockText.textContent = getNextUnlockText(level);
  elements.skinBadge.textContent = `Skin: ${currentSkin.name}`;
  const activeStreak = Date.now() - gameState.streak.lastClickAt <= STREAK_WINDOW_MS ? gameState.streak.count : 0;
  elements.streakBadge.textContent = `Racha: ${activeStreak}${activeStreak ? ` (+${Math.min(activeStreak, 20)}%)` : ""}`;
  elements.soundToggle.checked = gameState.settings.sound;
  elements.animationsToggle.checked = gameState.settings.animations;
  elements.prestigeButton.disabled = !canPrestige();
  elements.prestigeButton.textContent = canPrestige() ? `Prestigio (+${calculatePrestigeGain()} plumas)` : `Prestigio en ${formatNumber(PRESTIGE_REQUIREMENT)}`;
  elements.prestigeProgress.textContent = `${Math.min(100, Math.floor((gameState.runPoints / PRESTIGE_REQUIREMENT) * 100))}%`;
  elements.prestigeMultiplier.textContent = `+${Math.round(gameState.goldenFeathers * 5)}%`;
  document.body.classList.toggle("animations-off", !gameState.settings.animations);
  updateDuckSkin();
  renderSessionGoal();
  renderDailyEvent();
  renderShop();
  renderAchievements();
  renderSkins();
  renderStats();
}

function getSessionGoal() {
  const level = calculateLevel();
  const goals = [
    { title: "Primer punado de migas", current: gameState.runPoints, target: 25, unit: "puntos" },
    { title: "Compra Pan para pato", current: getUpgradeCount("bread"), target: 1, unit: "pan" },
    { title: "Contrata un Pato ayudante", current: getUpgradeCount("helper"), target: 1, unit: "ayudante" },
    { title: "Alcanza el nivel 5", current: level, target: 5, unit: "nivel" },
    { title: "Reune 10 mejoras", current: gameState.runStats.upgrades, target: 10, unit: "mejoras" },
    { title: "Preparate para el prestigio", current: gameState.runPoints, target: PRESTIGE_REQUIREMENT, unit: "puntos" }
  ];

  return goals.find((goal) => goal.current < goal.target) || {
    title: "Prestigio listo",
    current: 1,
    target: 1,
    unit: "completado"
  };
}

function renderSessionGoal() {
  const goal = getSessionGoal();
  const current = Math.min(goal.current, goal.target);
  elements.goalTitle.textContent = goal.title;
  elements.goalProgressText.textContent = `${formatNumber(current)} / ${formatNumber(goal.target)} ${goal.unit}`;
  elements.goalProgressBar.style.width = `${Math.min(100, (current / Math.max(1, goal.target)) * 100)}%`;
}

function renderDailyEvent() {
  const remaining = Math.max(0, gameState.daily.bonusUntil - Date.now());
  elements.dailyEventCard.classList.toggle("complete", gameState.daily.completed);
  elements.dailyEventTitle.textContent = gameState.daily.completed ? "Bonus del estanque activo" : "Hora del pan";
  elements.dailyEventText.textContent = gameState.daily.completed
    ? (remaining > 0 ? `+50% general por ${formatDuration(Math.ceil(remaining / 1000))}.` : "Premio diario recibido. Vuelve manana.")
    : `${Math.min(gameState.daily.clicks, DAILY_CLICK_TARGET)} / ${DAILY_CLICK_TARGET} clicks. Premio: ${DAILY_REWARD} puntos y bonus temporal.`;
}

function renderShop() {
  const level = calculateLevel();
  const signature = upgradeDefinitions.map((upgrade) => {
    const cost = getUpgradeCost(upgrade);
    return `${getUpgradeCount(upgrade.id)}:${level >= upgrade.unlockLevel}:${gameState.points >= cost}`;
  }).join("|");
  if (renderSignatures.shop === signature) {
    return;
  }
  renderSignatures.shop = signature;
  const focusedBuyId = document.activeElement?.dataset?.buy || null;
  const availableCount = upgradeDefinitions.filter((upgrade) => level >= upgrade.unlockLevel).length;
  elements.shopHint.textContent = `${availableCount} / ${upgradeDefinitions.length} disponibles`;
  elements.shopList.innerHTML = upgradeDefinitions.map((upgrade) => {
    const count = getUpgradeCount(upgrade.id);
    const cost = getUpgradeCost(upgrade);
    const locked = level < upgrade.unlockLevel;
    const affordable = gameState.points >= cost;
    const buttonText = locked ? `Nivel ${upgrade.unlockLevel}` : formatNumber(cost);
    return `
      <article class="item-card ${locked ? "locked" : ""}">
        <div>
          <h3>${upgrade.name}</h3>
          <p>${upgrade.description}</p>
          <div class="item-meta">
            <span class="chip">Cantidad: ${count}</span>
            <span class="chip">${upgrade.effectLabel}</span>
          </div>
        </div>
        <button type="button" data-buy="${upgrade.id}" ${locked || !affordable ? "disabled" : ""}>${buttonText}</button>
      </article>
    `;
  }).join("");
  if (focusedBuyId) {
    elements.shopList.querySelector(`[data-buy="${focusedBuyId}"]`)?.focus();
  }
}

function renderAchievements() {
  const unlockedCount = achievementDefinitions.filter((achievement) => gameState.achievements[achievement.id]).length;
  const signature = achievementDefinitions.map((achievement) => Boolean(gameState.achievements[achievement.id])).join("");
  if (renderSignatures.achievements === signature) {
    return;
  }
  renderSignatures.achievements = signature;
  elements.achievementCount.textContent = `${unlockedCount} / ${achievementDefinitions.length}`;
  elements.achievementsList.innerHTML = achievementDefinitions.map((achievement) => {
    const unlocked = Boolean(gameState.achievements[achievement.id]);
    return `
      <article class="item-card ${unlocked ? "unlocked" : "locked"}">
        <div>
          <h3>${unlocked ? achievement.name : "Logro bloqueado"}</h3>
          <p>${unlocked ? achievement.description : achievement.description}</p>
          <div class="item-meta">
            <span class="chip">${unlocked ? "Desbloqueado" : "Pendiente"}</span>
            <span class="chip">${achievement.rewardText}</span>
          </div>
        </div>
      </article>
    `;
  }).join("");
}

function renderSkins() {
  const unlockedCount = skinDefinitions.filter((skin) => gameState.unlockedSkins.includes(skin.id)).length;
  const signature = `${gameState.selectedSkin}|${gameState.unlockedSkins.slice().sort().join(",")}`;
  if (renderSignatures.skins === signature) {
    return;
  }
  renderSignatures.skins = signature;
  const focusedSkinId = document.activeElement?.dataset?.skin || null;
  elements.skinCount.textContent = `${unlockedCount} / ${skinDefinitions.length}`;
  elements.skinsList.innerHTML = skinDefinitions.map((skin) => {
    const unlocked = gameState.unlockedSkins.includes(skin.id);
    const selected = gameState.selectedSkin === skin.id;
    return `
      <article class="skin-card ${selected ? "selected" : ""}">
        <span class="skin-preview">${skin.short}</span>
        <strong>${skin.name}</strong>
        <small>${skin.description}</small>
        <small>${unlocked ? "Desbloqueada" : skin.unlockText}</small>
        <span class="chip">${skin.cosmetic}</span>
        <button type="button" data-skin="${skin.id}" ${!unlocked || selected ? "disabled" : ""}>${selected ? "Activa" : "Seleccionar"}</button>
      </article>
    `;
  }).join("");
  if (focusedSkinId) {
    elements.skinsList.querySelector(`[data-skin="${focusedSkinId}"]`)?.focus();
  }
}

function renderStats() {
  const stats = [
    ["Clicks totales", formatNumber(gameState.stats.totalClicks)],
    ["Puntos de esta partida", formatNumber(gameState.runPoints)],
    ["Puntos historicos", formatNumber(gameState.lifetimePoints)],
    ["Clicks de esta partida", formatNumber(gameState.runStats.clicks)],
    ["Mejoras compradas", formatNumber(gameState.stats.totalUpgrades)],
    ["Tiempo jugado", formatDuration(gameState.stats.playedSeconds)],
    ["Mejor produccion/s", `${formatNumber(gameState.stats.bestPps)}/s`],
    ["Skin actual", getSelectedSkin().name],
    ["Plumas doradas", formatNumber(gameState.goldenFeathers)],
    ["Prestigios", formatNumber(gameState.prestigeCount)]
  ];

  elements.statsList.innerHTML = stats.map(([label, value]) => `
    <div>
      <dt>${label}</dt>
      <dd>${value}</dd>
    </div>
  `).join("");
}

function updateDuckSkin() {
  const selectedSkin = getSelectedSkin();
  const skinClasses = skinDefinitions.map((skin) => skin.className);
  elements.duckButton.classList.remove(...skinClasses);
  elements.duckButton.classList.add(selectedSkin.className);
}

function activateTab(tabName) {
  elements.tabButtons.forEach((button) => {
    button.classList.toggle("active", button.dataset.tab === tabName);
  });
  elements.tabPanels.forEach((panel) => {
    panel.classList.toggle("active", panel.dataset.panel === tabName);
  });
}

function requestReset() {
  showModal(
    "Reiniciar progreso",
    "Esto borra puntos, mejoras, logros, skins desbloqueadas, plumas doradas y prestigios. La configuracion de sonido y animaciones se conserva.",
    [
      { label: "Cancelar", variant: "secondary", action: closeModal },
      { label: "Reiniciar", variant: "danger", action: resetGame }
    ]
  );
}

function requestPrestige() {
  if (!canPrestige()) {
    showToast(`Necesitas ${formatNumber(PRESTIGE_REQUIREMENT)} puntos totales.`);
    return;
  }

  const featherGain = calculatePrestigeGain();
  showModal(
    "Prestigio",
    `Vas a reiniciar los puntos y las mejoras de esta partida a cambio de ${featherGain} plumas doradas permanentes. Los logros, skins y estadisticas historicas se conservan. Cada pluma suma +5% general.`,
    [
      { label: "Cancelar", variant: "secondary", action: closeModal },
      { label: "Hacer prestigio", variant: "primary", action: () => doPrestige(featherGain) }
    ]
  );
}

function doPrestige(featherGain) {
  const settings = { ...gameState.settings };
  const stats = { ...gameState.stats };
  const achievements = { ...gameState.achievements };
  const unlockedSkins = [...gameState.unlockedSkins];
  const lifetimePoints = gameState.lifetimePoints;
  const daily = { ...gameState.daily };
  const goldenFeathers = gameState.goldenFeathers + featherGain;
  const prestigeCount = gameState.prestigeCount + 1;
  gameState = createDefaultState();
  gameState.settings = settings;
  gameState.stats = stats;
  gameState.achievements = achievements;
  gameState.unlockedSkins = [...new Set(["normal", "space", ...unlockedSkins])];
  gameState.lifetimePoints = lifetimePoints;
  gameState.daily = daily;
  gameState.goldenFeathers = goldenFeathers;
  gameState.prestigeCount = prestigeCount;
  gameState.selectedSkin = "space";
  Object.keys(renderSignatures).forEach((key) => delete renderSignatures[key]);
  lastTick = Date.now();
  saveGame();
  closeModal();
  showToast(`Prestigio completado: +${featherGain} plumas doradas.`);
  updateUI();
}

function canPrestige() {
  return gameState.runPoints >= PRESTIGE_REQUIREMENT;
}

function calculatePrestigeGain() {
  if (!canPrestige()) {
    return 0;
  }
  return Math.max(1, Math.floor(Math.sqrt(gameState.runPoints / PRESTIGE_REQUIREMENT)));
}

function calculateLevel() {
  return Math.max(1, Math.floor(Math.sqrt(gameState.runPoints / 75)) + 1);
}

function getLevelProgress() {
  const level = calculateLevel();
  const currentLevelStart = Math.pow(level - 1, 2) * 75;
  const nextLevelStart = Math.pow(level, 2) * 75;
  const current = Math.max(0, gameState.runPoints - currentLevelStart);
  const required = Math.max(1, nextLevelStart - currentLevelStart);
  return {
    current,
    required,
    percent: Math.max(0, Math.min(100, (current / required) * 100))
  };
}

function getNextUnlockText(level) {
  const lockedUpgrade = upgradeDefinitions.find((upgrade) => upgrade.unlockLevel > level);
  const lockedSkin = skinDefinitions.find((skin) => !gameState.unlockedSkins.includes(skin.id));
  const unlocks = [];

  if (lockedUpgrade) {
    unlocks.push(`${lockedUpgrade.name} en nivel ${lockedUpgrade.unlockLevel}`);
  }

  if (lockedSkin) {
    unlocks.push(lockedSkin.name);
  }

  return unlocks.length ? `Proximo: ${unlocks[0]}` : "Todo desbloqueado";
}

function getUpgradeCount(id) {
  return Number(gameState.upgrades[id]) || 0;
}

function getUpgradeCost(upgrade) {
  return Math.floor(sanitizeNumber(upgrade.baseCost * Math.pow(upgrade.growth, getUpgradeCount(upgrade.id))));
}

function getSelectedSkin() {
  return skinDefinitions.find((skin) => skin.id === gameState.selectedSkin) || skinDefinitions[0];
}

function sanitizeNumber(value) {
  const number = Number(value);
  if (!Number.isFinite(number) || number < 0) {
    return 0;
  }
  const limited = Math.min(number, MAX_VALUE);
  return limited < 1e15 ? Math.round(limited * 1e6) / 1e6 : limited;
}

function formatNumber(value) {
  const number = sanitizeNumber(value);
  if (number < 1000) {
    return number % 1 === 0 ? String(Math.floor(number)) : number.toFixed(1);
  }

  if (number >= 1e27) {
    return number.toExponential(2).replace("+", "");
  }

  const units = ["K", "M", "B", "T", "Qa", "Qi", "Sx", "Sp"];
  let scaled = number;
  let unitIndex = -1;

  while (scaled >= 1000 && unitIndex < units.length - 1) {
    scaled /= 1000;
    unitIndex += 1;
  }

  return `${scaled >= 100 ? scaled.toFixed(0) : scaled.toFixed(1)}${units[unitIndex]}`;
}

function formatDuration(seconds) {
  const totalSeconds = Math.max(0, Math.floor(seconds));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const remainingSeconds = totalSeconds % 60;

  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }

  if (minutes > 0) {
    return `${minutes}m ${remainingSeconds}s`;
  }

  return `${remainingSeconds}s`;
}

function animateDuck() {
  if (!gameState.settings.animations) {
    return;
  }

  elements.duckButton.classList.remove("is-clicked");
  void elements.duckButton.offsetWidth;
  elements.duckButton.classList.add("is-clicked");
}

function createFloatingText(amount, event) {
  if (!gameState.settings.animations) {
    return;
  }

  const stageRect = elements.floatingLayer.getBoundingClientRect();
  const floatText = document.createElement("span");
  const x = event.clientX ? event.clientX - stageRect.left : stageRect.width / 2;
  const y = event.clientY ? event.clientY - stageRect.top : stageRect.height / 2;

  floatText.className = "float-text";
  floatText.textContent = `+${formatNumber(amount)}`;
  floatText.style.left = `${Math.max(32, Math.min(stageRect.width - 32, x))}px`;
  floatText.style.top = `${Math.max(48, Math.min(stageRect.height - 48, y))}px`;
  elements.floatingLayer.appendChild(floatText);
  setTimeout(() => floatText.remove(), 950);
}

function playQuack() {
  if (!gameState.settings.sound) {
    return;
  }

  try {
    audioContext = audioContext || new (window.AudioContext || window.webkitAudioContext)();
    if (audioContext.state === "suspended") {
      audioContext.resume();
    }
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = "square";
    oscillator.frequency.setValueAtTime(340, audioContext.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(180, audioContext.currentTime + 0.08);
    gain.gain.setValueAtTime(0.035, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 0.1);
    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    oscillator.start();
    oscillator.stop(audioContext.currentTime + 0.1);
  } catch (error) {
    gameState.settings.sound = false;
    elements.soundToggle.checked = false;
    showToast("El navegador bloqueo el sonido. Puedes reactivarlo en Ajustes.");
  }
}

function resumeAudio() {
  if (!gameState.settings.sound) {
    return;
  }

  try {
    audioContext = audioContext || new (window.AudioContext || window.webkitAudioContext)();
    if (audioContext.state === "suspended") {
      audioContext.resume();
    }
  } catch (error) {
    console.warn("El audio no esta disponible en este navegador.", error);
  }
}

function showToast(message) {
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = message;
  elements.toastContainer.appendChild(toast);
  setTimeout(() => {
    toast.remove();
  }, 3200);
}

function exportGame() {
  saveGame();
  const blob = new Blob([JSON.stringify(gameState, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `pato-clicker-${getLocalDateKey()}.json`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
  showToast("Partida exportada.");
}

function importGame(event) {
  const file = event.target.files?.[0];
  event.target.value = "";
  if (!file) {
    return;
  }

  const reader = new FileReader();
  reader.addEventListener("load", () => {
    try {
      const importedState = normalizeState(migrateState(JSON.parse(String(reader.result))));
      showModal(
        "Importar partida",
        "La partida importada reemplazara el progreso guardado en este navegador.",
        [
          { label: "Cancelar", variant: "secondary", action: closeModal },
          {
            label: "Importar",
            variant: "primary",
            action: () => {
              gameState = importedState;
              lastTick = Date.now();
              Object.keys(renderSignatures).forEach((key) => delete renderSignatures[key]);
              saveGame();
              closeModal();
              updateUI();
              showToast("Partida importada correctamente.");
            }
          }
        ]
      );
    } catch (error) {
      showToast("El archivo no contiene una partida valida.");
      console.warn("No se pudo importar la partida.", error);
    }
  });
  reader.readAsText(file);
}

function handleGlobalKeydown(event) {
  if (elements.modalOverlay.hidden) {
    return;
  }

  if (event.key === "Escape") {
    event.preventDefault();
    closeModal();
    return;
  }

  if (event.key !== "Tab") {
    return;
  }

  const focusable = [...elements.modalCard.querySelectorAll("button:not(:disabled)")];
  if (!focusable.length) {
    event.preventDefault();
    elements.modalCard.focus();
    return;
  }

  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}

function showModal(title, message, actions) {
  modalReturnFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  elements.modalTitle.textContent = title;
  elements.modalMessage.textContent = message;
  elements.modalActions.innerHTML = "";
  actions.forEach((action) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = action.label;
    if (action.variant === "secondary") {
      button.classList.add("secondary-action");
    }
    if (action.variant === "danger") {
      button.classList.add("danger-action");
    }
    button.addEventListener("click", action.action);
    elements.modalActions.appendChild(button);
  });
  elements.modalOverlay.hidden = false;
  requestAnimationFrame(() => {
    const firstAction = elements.modalActions.querySelector("button");
    if (firstAction) {
      firstAction.focus();
    } else {
      elements.modalCard.focus();
    }
  });
}

function closeModal() {
  elements.modalOverlay.hidden = true;
  if (modalReturnFocus?.isConnected) {
    modalReturnFocus.focus();
  }
  modalReturnFocus = null;
}
