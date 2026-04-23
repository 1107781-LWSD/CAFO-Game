const app = document.getElementById("app");
const muteToggle = document.getElementById("muteToggle");
const muteIcon = document.getElementById("muteIcon");
const bgMusic = document.getElementById("bgMusic");
const soundEffectPaths = {
  success: "assets/sounds/success.mp3",
  fail: "assets/sounds/fail.mp3",
  money: "assets/sounds/money.mp3",
};
const globalGameTitle = document.getElementById("globalGameTitle");
const globalScenarioLabel = document.getElementById("globalScenarioLabel");
const globalSavingsHud = document.getElementById("globalSavingsHud");
const savingsProgressPercentEl = document.getElementById("savingsProgressPercent");
const savingsProgressFillEl = document.getElementById("savingsProgressFill");
const savingsProgressLabelEl = document.getElementById("savingsProgressLabel");
const animalWelfarePercentEl = document.getElementById("animalWelfarePercent");
const animalWelfareFillEl = document.getElementById("animalWelfareFill");
const communityTrustPercentEl = document.getElementById("communityTrustPercent");
const communityTrustFillEl = document.getElementById("communityTrustFill");
const environmentPercentEl = document.getElementById("environmentPercent");
const environmentFillEl = document.getElementById("environmentFill");

const SUPPORTED_IMAGE_EXTENSIONS = ["webp", "png", "jpg", "jpeg", "gif", "svg"];
const imagePathCache = new Map();
const resolvedAssets = {
  frame: "assets/images/frame-placeholder.png",
  muteIcon: "assets/images/mute-placeholder.svg",
  unmuteIcon: "assets/images/unmute-placeholder.svg",
  scenario: "assets/images/scenario-placeholder.png",
  resultImpact: "assets/images/result-impact-placeholder.png",
  resultProfit: "assets/images/result-profit-placeholder.png",
  endingSuccess: "assets/images/end-ok.png",
  endingBroke: "assets/images/end-broke.png",
  endingPollution: "assets/images/end-pollute.png",
  endingAnimals: "assets/images/end-animals.png",
  endingAcra: "assets/images/end-acra.png",
  endingShort: "assets/images/end-short.png",
  npcHi: "assets/images/npc-hi.png",
  npcHappy: "assets/images/npc-happy.png",
  npcHesitant: "assets/images/npc-hesitant.png",
  npcSerious: "assets/images/npc-serious.png",
  npcSad: "assets/images/npc-sad.png",
  npcCry1: "assets/images/npc-cry1.png",
  npcCry2: "assets/images/npc-cry2.png",
  npcCry3: "assets/images/npc-cry3.png",
  npcMad1: "assets/images/npc-mad1.png",
  npcMad2: "assets/images/npc-mad2.png",
};

const STARTING_SAVINGS = 0;

const instructionPages = [
  ["You are the owner of a large-scale farm."],
  ["Your goal is to make enough money to afford your chosen dream item."],
  ["Farm expenses and personal life expenses reduce how much money you actually keep."],
  ["In each scenario, choose the option that you think helps you earn the most."],
  ["Only your SAVED money counts toward buying the item."],
];

const dreamItems = [
  {
    id: "v-bucks",
    name: "742,500 V-Bucks",
    article: "a",
    price: 4950,
    imageBase: "https://www.cnet.com/a/img/resize/1de81ea03d63e7674af735c930b1e62e59a7e09b/hub/2020/02/14/676146ec-f899-4c73-a132-99f7bff87827/vbucks.png?auto=webp&fit=crop&height=675&width=1200",
  },
  {
    id: "robux",
    name: "600,000 Robux",
    article: "a",
    price: 4999,
    imageBase: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c7/Robux_2019_Logo_gold.svg/500px-Robux_2019_Logo_gold.svg.png",
  },
  {
    id: "meeting-mrbeast",
    name: "Meeting with MrBeast",
    article: "a",
    price: 5000,
    imageBase: "https://www.famousbirthdays.com/faces/mrbeast-image.jpg",
  },
  {
    id: "rare-ps5",
    name: "Rare PS5",
    article: "a",
    price: 1000,
    imageBase: "https://cdn.wccftech.com/wp-content/uploads/2020/12/caviar-golden-rock-ps5-2-647x740.png",
  },
  {
    id: "iphone-fold",
    name: "iPhone Fold",
    article: "an",
    price: 2499,
    imageBase: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSjuoPaIiK4BDHJNPnc4Y6-7CL5f-W0swVktw&s",
  },
  {
    id: "rare-jordans",
    name: "Rare Jordans",
    article: "a",
    price: 1000,
    imageBase: "https://static.nike.com/a/images/w_1280,q_auto,f_auto/ddd67aa7-3e84-420c-8073-e732caaac532/air-jordan-1-high-og-x-v-a-a-white-white-aa3834-100-release-date.jpg",
  },
];

const state = {
  muted: false,
  musicStarted: false,
  hasSeenInstructions: false,
  savings: STARTING_SAVINGS,
  selectedDreamItem: null,
  scenarioIndex: 0,
  pollution: 0,
  animalWelfare: 100,
  communityHealth: 100,
  lossReason: null,
  gameOver: false,
  decisionsMade: 0,
  npc: {
    mood: "hi",
    dialogue: "Hey, we can do this. Pick what kind of farm owner you want to be.",
    cryStage: 0,
    madStage: 0,
  },
};

const musicStartEvents = ["pointerdown", "keydown", "touchstart"];
let titleMoveAnimationActive = false;
let globalScenarioLabelHideTimerId = null;

function formatMoney(amount) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);
}

function cloneTemplate(templateId) {
  const template = document.getElementById(templateId);
  return template.content.cloneNode(true);
}

function applySlowWordShake(root = document) {
  const titleSelectors = [
    ".main-title",
    ".screen-title",
    ".logo-main-text",
    ".logo-sub-text",
    ".global-game-title",
  ].join(",");

  const titleElements = root.querySelectorAll(titleSelectors);
  titleElements.forEach((element, elementIndex) => {
    if (element.dataset.shakeWordsApplied === "true") {
      return;
    }

    const text = element.textContent;
    if (!text || !text.trim()) {
      return;
    }

    element.textContent = "";
    const tokens = text.split(/(\s+)/);
    let wordIndex = 0;

    tokens.forEach((token) => {
      if (!token) {
        return;
      }

      if (/^\s+$/.test(token)) {
        element.appendChild(document.createTextNode(token));
        return;
      }

      const word = document.createElement("span");
      word.className = "shaky-word";
      word.textContent = token;

      const stagger = ((wordIndex * 0.23) + (elementIndex * 0.17)) % 2.1;
      const duration = 5.2 + ((wordIndex + elementIndex) % 4) * 0.35;
      const rotate = wordIndex % 2 === 0 ? 0.72 : -0.72;

      word.style.setProperty("--shake-delay", `${stagger.toFixed(2)}s`);
      word.style.setProperty("--shake-duration", `${duration.toFixed(2)}s`);
      word.style.setProperty("--shake-rotate", `${rotate}deg`);

      element.appendChild(word);
      wordIndex += 1;
    });

    element.dataset.shakeWordsApplied = "true";
  });
}

function loadImageCandidate(path) {
  return new Promise((resolve) => {
    const image = new Image();
    image.onload = () => resolve(path);
    image.onerror = () => resolve(null);
    image.src = path;
  });
}

async function resolveImagePath(basePath, defaultExtension = "png") {
  const cacheKey = `${basePath}|${defaultExtension}`;
  if (imagePathCache.has(cacheKey)) {
    return imagePathCache.get(cacheKey);
  }

  for (const extension of SUPPORTED_IMAGE_EXTENSIONS) {
    const candidate = `${basePath}.${extension}`;
    const loaded = await loadImageCandidate(candidate);
    if (loaded) {
      imagePathCache.set(cacheKey, loaded);
      return loaded;
    }
  }

  const fallback = `${basePath}.${defaultExtension}`;
  imagePathCache.set(cacheKey, fallback);
  return fallback;
}

async function prepareImageAssets() {
  const [
    frame,
    mutePath,
    unmutePath,
    scenarioPath,
    resultImpactPath,
    resultProfitPath,
    endingSuccessPath,
    endingBrokePath,
    endingPollutionPath,
    endingAnimalsPath,
    endingAcraPath,
    endingShortPath,
    npcHiPath,
    npcHappyPath,
    npcHesitantPath,
    npcSeriousPath,
    npcSadPath,
    npcCry1Path,
    npcCry2Path,
    npcCry3Path,
    npcMad1Path,
    npcMad2Path,
  ] = await Promise.all([
    resolveImagePath("assets/images/frame-placeholder"),
    resolveImagePath("assets/images/mute-placeholder", "svg"),
    resolveImagePath("assets/images/unmute-placeholder", "svg"),
    resolveImagePath("assets/images/scenario-placeholder"),
    resolveImagePath("assets/images/result-impact-placeholder"),
    resolveImagePath("assets/images/result-profit-placeholder"),
    resolveImagePath("assets/images/end-ok"),
    resolveImagePath("assets/images/end-broke"),
    resolveImagePath("assets/images/end-pollute"),
    resolveImagePath("assets/images/end-animals"),
    resolveImagePath("assets/images/end-acra"),
    resolveImagePath("assets/images/end-short"),
    resolveImagePath("assets/images/npc-hi"),
    resolveImagePath("assets/images/npc-happy"),
    resolveImagePath("assets/images/npc-hesitant"),
    resolveImagePath("assets/images/npc-serious"),
    resolveImagePath("assets/images/npc-sad"),
    resolveImagePath("assets/images/npc-cry1"),
    resolveImagePath("assets/images/npc-cry2"),
    resolveImagePath("assets/images/npc-cry3"),
    resolveImagePath("assets/images/npc-mad1"),
    resolveImagePath("assets/images/npc-mad2"),
  ]);

  resolvedAssets.frame = frame;
  resolvedAssets.muteIcon = mutePath;
  resolvedAssets.unmuteIcon = unmutePath;
  resolvedAssets.scenario = scenarioPath;
  resolvedAssets.resultImpact = resultImpactPath;
  resolvedAssets.resultProfit = resultProfitPath;
  resolvedAssets.endingSuccess = endingSuccessPath;
  resolvedAssets.endingBroke = endingBrokePath;
  resolvedAssets.endingPollution = endingPollutionPath;
  resolvedAssets.endingAnimals = endingAnimalsPath;
  resolvedAssets.endingAcra = endingAcraPath;
  resolvedAssets.endingShort = endingShortPath;
  resolvedAssets.npcHi = npcHiPath;
  resolvedAssets.npcHappy = npcHappyPath;
  resolvedAssets.npcHesitant = npcHesitantPath;
  resolvedAssets.npcSerious = npcSeriousPath;
  resolvedAssets.npcSad = npcSadPath;
  resolvedAssets.npcCry1 = npcCry1Path;
  resolvedAssets.npcCry2 = npcCry2Path;
  resolvedAssets.npcCry3 = npcCry3Path;
  resolvedAssets.npcMad1 = npcMad1Path;
  resolvedAssets.npcMad2 = npcMad2Path;
  document.documentElement.style.setProperty(
    "--frame-image",
    `url("${resolvedAssets.frame}")`,
  );
  muteIcon.src = resolvedAssets.unmuteIcon;

  const scenarioTemplateImage = document.querySelector(
    "#gameScreenTemplate #scenarioImage",
  );
  const costTemplateImage = document.querySelector(
    "#costRevealTemplate .result-frame img",
  );
  const finalTemplateImage = document.querySelector(
    "#finalSummaryTemplate .result-frame img",
  );

  if (scenarioTemplateImage) {
    scenarioTemplateImage.src = resolvedAssets.scenario;
  }
  if (costTemplateImage) {
    costTemplateImage.src = resolvedAssets.resultImpact;
  }
  if (finalTemplateImage) {
    finalTemplateImage.src = resolvedAssets.resultProfit;
  }

  await Promise.all(
    dreamItems.map(async (item) => {
      if (/^https?:\/\//i.test(item.imageBase)) {
        item.image = item.imageBase;
        return;
      }
      item.image = await resolveImagePath(item.imageBase);
    }),
  );

  await Promise.all(
    scenarios.map(async (scenario) => {
      scenario.image = await resolveImagePath(scenario.imageBase);
    }),
  );
}

function resetState() {
  state.savings = STARTING_SAVINGS;
  state.selectedDreamItem = null;
  state.scenarioIndex = 0;
  state.pollution = 0;
  state.animalWelfare = 100;
  state.communityHealth = 100;
  state.lossReason = null;
  state.gameOver = false;
  state.decisionsMade = 0;
  state.npc = {
    mood: "hi",
    dialogue: "Hey, we can do this. Pick what kind of farm owner you want to be.",
    cryStage: 0,
    madStage: 0,
  };
}

function getNpcImageByMood(mood) {
  const moodMap = {
    hi: resolvedAssets.npcHi,
    happy: resolvedAssets.npcHappy,
    hesitant: resolvedAssets.npcHesitant,
    serious: resolvedAssets.npcSerious,
    sad: resolvedAssets.npcSad,
    cry1: resolvedAssets.npcCry1,
    cry2: resolvedAssets.npcCry2,
    cry3: resolvedAssets.npcCry3,
    mad1: resolvedAssets.npcMad1,
    mad2: resolvedAssets.npcMad2,
  };

  return moodMap[mood] || resolvedAssets.npcHi;
}

function updateNpcVisuals(dialogElement, imageElement) {
  if (dialogElement) {
    dialogElement.textContent = state.npc.dialogue;
  }

  if (imageElement) {
    imageElement.src = getNpcImageByMood(state.npc.mood);
    imageElement.alt = `NPC looks ${state.npc.mood}`;
  }
}

function getNpcDialogueForMood(mood, choice) {
  if (mood === "hi") {
    return "Hey, we can do this. Pick what kind of farm owner you want to be.";
  }

  if (mood === "happy") {
    if (choice) {
      return "That helped. We're proving you can make money without wrecking everything.";
    }
    return "We're in a good spot. Let's keep making smart choices.";
  }

  if (mood === "hesitant") {
    if (choice) {
      return "Hmm... not great, not terrible. The next choice matters a lot.";
    }
    return "I'm not sure where this is headed. Be careful with this one.";
  }

  if (mood === "serious") {
    if (choice) {
      return "We're balancing on a knife edge. One bad call can spiral quickly.";
    }
    return "We're under pressure now. Think long-term, not quick cash.";
  }

  if (mood === "sad") {
    return "This is starting to hurt the farm and everyone around it.";
  }
  if (mood === "cry1") {
    return "I can feel things getting worse. Please slow down and fix this.";
  }
  if (mood === "cry2") {
    return "This is bad. Animals and people are paying for these decisions.";
  }
  if (mood === "cry3") {
    return "I can't take much more of this. We need a better choice right now.";
  }
  if (mood === "mad1") {
    return "No. This is crossing a line. The damage is piling up.";
  }

  return "Enough. One more move like this and everything collapses.";
}

function updateNpcFromState(choice = null) {
  const severeCommunityOrPollution =
    state.pollution >= 70
    || state.communityHealth <= 35
    || (choice && (choice.effects.pollution >= 20 || choice.effects.communityHealth <= -20));
  const severeWelfareOrMoney =
    state.animalWelfare <= 50
    || state.savings < 0
    || (choice && (choice.effects.animalWelfare <= -15 || choice.effects.savings <= -700));

  if (state.decisionsMade === 0 && !choice) {
    state.npc.mood = "hi";
    state.npc.dialogue = getNpcDialogueForMood("hi");
    return;
  }

  if (severeCommunityOrPollution) {
    state.npc.madStage = Math.min(2, state.npc.madStage + 1);
    state.npc.cryStage = 0;
    state.npc.mood = state.npc.madStage === 1 ? "mad1" : "mad2";
    state.npc.dialogue = getNpcDialogueForMood(state.npc.mood, choice);
    return;
  }

  if (severeWelfareOrMoney) {
    state.npc.cryStage = Math.min(4, state.npc.cryStage + 1);
    state.npc.madStage = 0;

    const cryMoods = ["sad", "cry1", "cry2", "cry3"];
    state.npc.mood = cryMoods[state.npc.cryStage - 1] || "cry3";
    state.npc.dialogue = getNpcDialogueForMood(state.npc.mood, choice);
    return;
  }

  if (
    state.savings > 0
    && state.pollution < 35
    && state.animalWelfare >= 70
    && state.communityHealth >= 70
  ) {
    state.npc.cryStage = Math.max(0, state.npc.cryStage - 1);
    state.npc.madStage = Math.max(0, state.npc.madStage - 1);
    state.npc.mood = "happy";
    state.npc.dialogue = getNpcDialogueForMood("happy", choice);
    return;
  }

  state.npc.cryStage = Math.max(0, state.npc.cryStage - 1);
  state.npc.madStage = Math.max(0, state.npc.madStage - 1);
  state.npc.mood = state.pollution >= 45 || state.communityHealth < 55 ? "serious" : "hesitant";
  state.npc.dialogue = getNpcDialogueForMood(state.npc.mood, choice);
}

function getSavingsProgressPercent(savings, targetSavings) {
  if (!targetSavings || targetSavings <= 0) {
    return 0;
  }

  return Math.max(0, Math.min(100, (savings / targetSavings) * 100));
}

function getEnvironmentPercent(pollution) {
  return Math.max(0, Math.min(100, 100 - pollution));
}

function detectLossReason(previousMetrics, targetSavings) {
  const savingsPercentBefore = getSavingsProgressPercent(
    previousMetrics.savings,
    targetSavings,
  );
  const savingsPercentAfter = getSavingsProgressPercent(
    state.savings,
    targetSavings,
  );
  const environmentPercentBefore = getEnvironmentPercent(
    previousMetrics.pollution,
  );
  const environmentPercentAfter = getEnvironmentPercent(state.pollution);
  const animalWelfareBefore = Math.max(
    0,
    Math.min(100, previousMetrics.animalWelfare),
  );
  const animalWelfareAfter = Math.max(0, Math.min(100, state.animalWelfare));
  const communityHealthBefore = Math.max(
    0,
    Math.min(100, previousMetrics.communityHealth),
  );
  const communityHealthAfter = Math.max(0, Math.min(100, state.communityHealth));

  if (
    (savingsPercentBefore > 0 && savingsPercentAfter <= 0)
    || (previousMetrics.savings >= 0 && state.savings < 0)
  ) {
    return "went-broke";
  }
  if (environmentPercentBefore > 0 && environmentPercentAfter <= 0) {
    return "pollution-shutdown";
  }
  if (animalWelfareBefore > 0 && animalWelfareAfter <= 0) {
    return "animal-collapse";
  }
  if (communityHealthBefore > 0 && communityHealthAfter <= 0) {
    return "acra-shutdown";
  }

  return null;
}

function renderStartScreen() {
  app.innerHTML = "";
  const fragment = cloneTemplate("startScreenTemplate");
  const startBtn = fragment.getElementById("startBtn");
  startBtn.addEventListener("click", () => {
    startBtn.disabled = true;
    const startScreen = startBtn.closest(".start-screen");
    if (startScreen) {
      startScreen.classList.add("is-exiting");
    }

    window.setTimeout(() => {
      animateGlobalGameTitleToTop(() => {
        startBackgroundMusic();
        renderDreamScreen();
      });
    }, 360);
  });
  app.appendChild(fragment);
  applySlowWordShake(app);
}

function startBackgroundMusic() {
  if (!bgMusic || state.musicStarted || state.muted) {
    return;
  }

  bgMusic.muted = state.muted;
  bgMusic.volume = 0.5;

  const playPromise = bgMusic.play();
  if (playPromise && typeof playPromise.then === "function") {
    playPromise
      .then(() => {
        state.musicStarted = true;
        removeMusicStartListeners();
      })
      .catch(() => {
        state.musicStarted = false;
      });
    return;
  }

  state.musicStarted = true;
  removeMusicStartListeners();
}

function playSoundEffect(path) {
  if (!path || state.muted) {
    return;
  }

  const sound = new Audio(path);
  sound.volume = 0.75;
  const playPromise = sound.play();
  if (playPromise && typeof playPromise.catch === "function") {
    playPromise.catch(() => {});
  }
}

function addMusicStartListeners() {
  musicStartEvents.forEach((eventName) => {
    document.addEventListener(eventName, startBackgroundMusic);
  });
}

function removeMusicStartListeners() {
  musicStartEvents.forEach((eventName) => {
    document.removeEventListener(eventName, startBackgroundMusic);
  });
}

function resetGlobalGameTitle() {
  if (!globalGameTitle) {
    return;
  }

  titleMoveAnimationActive = false;
  globalGameTitle.classList.remove("is-visible", "from-center", "is-anchored");
  globalGameTitle.dataset.atTop = "false";
  globalGameTitle.setAttribute("aria-hidden", "true");

  setGlobalScenarioLabel("");
}

function setGlobalScenarioLabel(text) {
  if (!globalScenarioLabel) {
    return;
  }

  if (globalScenarioLabelHideTimerId) {
    window.clearTimeout(globalScenarioLabelHideTimerId);
    globalScenarioLabelHideTimerId = null;
  }

  if (!text) {
    if (!globalScenarioLabel.classList.contains("is-visible")) {
      globalScenarioLabel.textContent = "";
      globalScenarioLabel.setAttribute("aria-hidden", "true");
      return;
    }

    globalScenarioLabel.classList.remove("is-visible");
    globalScenarioLabelHideTimerId = window.setTimeout(() => {
      if (!globalScenarioLabel.classList.contains("is-visible")) {
        globalScenarioLabel.textContent = "";
        globalScenarioLabel.setAttribute("aria-hidden", "true");
      }
      globalScenarioLabelHideTimerId = null;
    }, 320);
    return;
  }

  globalScenarioLabel.textContent = text;
  globalScenarioLabel.classList.add("is-visible");
  globalScenarioLabel.setAttribute("aria-hidden", "false");
}

function setGlobalSavingsHud(currentSavings, targetSavings) {
  if (
    !globalSavingsHud
    || !savingsProgressPercentEl
    || !savingsProgressFillEl
    || !savingsProgressLabelEl
    || !animalWelfarePercentEl
    || !animalWelfareFillEl
    || !communityTrustPercentEl
    || !communityTrustFillEl
    || !environmentPercentEl
    || !environmentFillEl
  ) {
    return;
  }

  if (!targetSavings || targetSavings <= 0) {
    globalSavingsHud.classList.remove("is-visible");
    globalSavingsHud.setAttribute("aria-hidden", "true");
    return;
  }

  const savingsPercent = getSavingsProgressPercent(currentSavings, targetSavings);
  const animalWelfarePercent = Math.max(0, Math.min(100, state.animalWelfare));
  const communityTrustPercent = Math.max(0, Math.min(100, state.communityHealth));
  const environmentPercent = Math.max(0, Math.min(100, 100 - state.pollution));

  const syncFill = (fillElement, percent) => {
    fillElement.style.width = `${percent}%`;
    fillElement.classList.toggle("is-complete", percent >= 100);
  };

  savingsProgressPercentEl.textContent = `Money Saved: ${Math.round(savingsPercent)}%`;
  syncFill(savingsProgressFillEl, savingsPercent);
  savingsProgressLabelEl.textContent =
    `(${formatMoney(currentSavings)} / ${formatMoney(targetSavings)})`;

  animalWelfarePercentEl.textContent = `Animal Welfare: ${Math.round(animalWelfarePercent)}%`;
  syncFill(animalWelfareFillEl, animalWelfarePercent);

  communityTrustPercentEl.textContent = `Community Trust: ${Math.round(communityTrustPercent)}%`;
  syncFill(communityTrustFillEl, communityTrustPercent);

  environmentPercentEl.textContent = `Environment: ${Math.round(environmentPercent)}%`;
  syncFill(environmentFillEl, environmentPercent);

  globalSavingsHud.classList.add("is-visible");
  globalSavingsHud.setAttribute("aria-hidden", "false");
}

function animateGameScreenOut(onComplete) {
  const gameScreen = app.querySelector(".game-screen");
  if (!gameScreen) {
    onComplete();
    return;
  }

  gameScreen.classList.add("is-exiting");

  const fallbackId = window.setTimeout(onComplete, 980);
  gameScreen.addEventListener(
    "transitionend",
    (event) => {
      if (event.propertyName !== "opacity") {
        return;
      }
      window.clearTimeout(fallbackId);
      onComplete();
    },
    { once: true },
  );
}

function animateGlobalGameTitleToTop(onComplete) {
  if (!globalGameTitle || globalGameTitle.dataset.atTop === "true") {
    onComplete();
    return;
  }

  if (titleMoveAnimationActive) {
    return;
  }

  titleMoveAnimationActive = true;
  globalGameTitle.setAttribute("aria-hidden", "false");
  globalGameTitle.classList.add("is-visible", "from-center");

  const finishAnimation = () => {
    if (!titleMoveAnimationActive) {
      return;
    }

    titleMoveAnimationActive = false;
    globalGameTitle.classList.remove("from-center");
    globalGameTitle.classList.add("is-anchored");
    globalGameTitle.dataset.atTop = "true";
    onComplete();
  };

  const fallbackId = window.setTimeout(finishAnimation, 1050);
  globalGameTitle.addEventListener(
    "transitionend",
    (event) => {
      if (event.propertyName !== "transform") {
        return;
      }
      window.clearTimeout(fallbackId);
      finishAnimation();
    },
    { once: true },
  );

  window.requestAnimationFrame(() => {
    window.requestAnimationFrame(() => {
      globalGameTitle.classList.remove("from-center");
      globalGameTitle.classList.add("is-anchored");
    });
  });
}

function renderDreamScreen() {
  setGlobalScenarioLabel("");
  setGlobalSavingsHud(0, 0);
  app.innerHTML = "";
  const fragment = cloneTemplate("dreamScreenTemplate");
  const grid = fragment.getElementById("dreamItemsGrid");
  const sortedDreamItems = [...dreamItems].sort((a, b) => a.price - b.price);

  sortedDreamItems.forEach((item) => {
    const wrapper = document.createElement("article");
    wrapper.className = "dream-item";

    const frame = document.createElement("div");
    frame.className = "frame-wrap";

    const image = document.createElement("img");
    image.className = "frame-inner-image";
    image.src = item.image;
    image.alt = `${item.name} image`;

    frame.appendChild(image);

    const name = document.createElement("h3");
    name.className = "dream-name";
    name.textContent = item.name;

    const price = document.createElement("p");
    price.className = "dream-price";
    price.textContent = formatMoney(item.price);

    const pickButton = document.createElement("button");
    pickButton.type = "button";
    pickButton.className = "dream-pick-button";
    pickButton.textContent = "Choose";
    pickButton.addEventListener("click", () => {
      const dreamScreen = grid.closest(".dream-screen");
      state.selectedDreamItem = item;

      const finishDreamSelection = () => {
        if (state.hasSeenInstructions) {
          renderGameScreen();
          return;
        }
        renderInstructionsScreen();
      };

      if (!dreamScreen) {
        finishDreamSelection();
        return;
      }

      const pickButtons = dreamScreen.querySelectorAll(".dream-pick-button");
      pickButtons.forEach((button) => {
        button.disabled = true;
      });

      dreamScreen.classList.add("is-exiting");

      const fallbackId = window.setTimeout(finishDreamSelection, 980);
      dreamScreen.addEventListener(
        "transitionend",
        (event) => {
          if (event.propertyName !== "opacity") {
            return;
          }
          window.clearTimeout(fallbackId);
          finishDreamSelection();
        },
        { once: true },
      );
    });

    wrapper.appendChild(frame);
    wrapper.appendChild(name);
    wrapper.appendChild(price);
    wrapper.appendChild(pickButton);
    grid.appendChild(wrapper);
  });

  app.appendChild(fragment);
  const dreamScreen = app.querySelector(".dream-screen");
  if (dreamScreen) {
    dreamScreen.classList.add("is-entering");
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        dreamScreen.classList.remove("is-entering");
      });
    });
  }
  applySlowWordShake(app);
}

function renderInstructionsScreen(pageIndex = 0) {
  setGlobalScenarioLabel("");
  setGlobalSavingsHud(0, 0);
  app.innerHTML = "";
  const fragment = cloneTemplate("instructionsScreenTemplate");
  const instructionsPageLines = fragment.getElementById("instructionsPageLines");
  const playBtn = fragment.getElementById("playBtn");

  const pageLines = instructionPages[pageIndex] || [];
  pageLines.forEach((line) => {
    const lineElement = document.createElement("p");
    lineElement.className = "body-text";
    lineElement.textContent = line;
    instructionsPageLines.appendChild(lineElement);
  });

  playBtn.addEventListener("click", () => {
    const instructionsScreen = playBtn.closest(".instructions-screen");
    const nextPageIndex = pageIndex + 1;

    const finishInstructions = () => {
      if (nextPageIndex < instructionPages.length) {
        renderInstructionsScreen(nextPageIndex);
      } else {
        state.hasSeenInstructions = true;
        renderGameScreen();
      }
    };

    if (!instructionsScreen) {
      finishInstructions();
      return;
    }

    playBtn.disabled = true;
    instructionsScreen.classList.add("is-exiting");

    const fallbackId = window.setTimeout(finishInstructions, 980);
    instructionsScreen.addEventListener(
      "transitionend",
      (event) => {
        if (event.propertyName !== "opacity") {
          return;
        }
        window.clearTimeout(fallbackId);
        finishInstructions();
      },
      { once: true },
    );
  });
  app.appendChild(fragment);
  const instructionsScreen = app.querySelector(".instructions-screen");
  if (instructionsScreen) {
    instructionsScreen.classList.add("is-entering");
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        instructionsScreen.classList.remove("is-entering");
      });
    });
  }
  applySlowWordShake(app);
}

function getCurrentScenario() {
  return scenarios[state.scenarioIndex];
}

function buildChoiceLabel(choice) {
  return `${choice.text} (${choice.visibleSavingsLabel})`;
}

function animateTypewriterText(element, text) {
  if (!element) {
    return;
  }

  if (element._typewriterTimerId) {
    window.clearInterval(element._typewriterTimerId);
  }

  element.textContent = "";
  element.setAttribute("aria-label", text);

  const characters = Array.from(text);
  let index = 0;

  const revealNextCharacter = () => {
    if (index >= characters.length) {
      if (element._typewriterTimerId) {
        window.clearInterval(element._typewriterTimerId);
        element._typewriterTimerId = null;
      }
      return;
    }

    const characterSpan = document.createElement("span");
    characterSpan.className = "typewriter-char";
    characterSpan.textContent = characters[index];
    element.appendChild(characterSpan);
    index += 1;
  };

  revealNextCharacter();
  element._typewriterTimerId = window.setInterval(revealNextCharacter, 22);
}

function renderGameScreen() {
  if (!state.selectedDreamItem) {
    renderDreamScreen();
    return;
  }

  if (state.savings >= state.selectedDreamItem.price) {
    renderSuccessScreen();
    return;
  }

  if (state.scenarioIndex >= scenarios.length) {
    renderFailureScreen();
    return;
  }

  app.innerHTML = "";
  const fragment = cloneTemplate("gameScreenTemplate");
  const scenario = getCurrentScenario();

  const targetSavings = state.selectedDreamItem.price;
  setGlobalSavingsHud(state.savings, targetSavings);

  setGlobalScenarioLabel(`Scenario ${state.scenarioIndex + 1}: ${scenario.title}`);

  const scenarioImage = fragment.getElementById("scenarioImage");
  scenarioImage.src = scenario.image;
  scenarioImage.alt = `${scenario.title} image`;

  animateTypewriterText(
    fragment.getElementById("scenarioDescription"),
    scenario.subtitle,
  );

  const feedbackEl = fragment.getElementById("choiceFeedback");
  const feedbackPanel = fragment.getElementById("choiceFeedbackPanel");
  const choiceNextBtn = fragment.getElementById("choiceNextBtn");
  const npcDialogEl = fragment.getElementById("npcDialog");
  const npcImageEl = fragment.getElementById("npcImage");

  updateNpcVisuals(npcDialogEl, npcImageEl);

  const choiceAButton = fragment.getElementById("choiceA");
  const choiceBButton = fragment.getElementById("choiceB");

  const choiceIndices = Math.random() > 0.5 ? [0, 1] : [1, 0];

  choiceAButton.textContent = buildChoiceLabel(
    scenario.choices[choiceIndices[0]],
  );
  choiceBButton.textContent = buildChoiceLabel(
    scenario.choices[choiceIndices[1]],
  );

  choiceAButton.onclick = () =>
    applyChoice(
      scenario.choices[choiceIndices[0]],
      feedbackEl,
      feedbackPanel,
      choiceNextBtn,
      choiceAButton,
      choiceAButton,
      choiceBButton,
      npcDialogEl,
      npcImageEl,
    );
  choiceBButton.onclick = () =>
    applyChoice(
      scenario.choices[choiceIndices[1]],
      feedbackEl,
      feedbackPanel,
      choiceNextBtn,
      choiceBButton,
      choiceAButton,
      choiceBButton,
      npcDialogEl,
      npcImageEl,
    );

  choiceNextBtn.disabled = true;
  choiceNextBtn.onclick = () => {
    if (choiceNextBtn.disabled) {
      return;
    }

    choiceNextBtn.disabled = true;
    feedbackPanel.classList.remove("is-visible");

    window.setTimeout(() => {
      animateGameScreenOut(() => {
        state.gameOver = false;
        state.scenarioIndex++;

        if (state.lossReason) {
          renderFailureScreen(state.lossReason);
          return;
        }

        if (state.savings >= state.selectedDreamItem.price) {
          renderSuccessScreen();
          return;
        }

        if (state.scenarioIndex >= scenarios.length) {
          renderFailureScreen("out-of-opportunities");
          return;
        }

        renderGameScreen();
      });
    }, 360);
  };

  app.appendChild(fragment);
  const gameScreen = app.querySelector(".game-screen");
  if (gameScreen) {
    gameScreen.classList.add("is-entering");
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        gameScreen.classList.remove("is-entering");
      });
    });
  }
  applySlowWordShake(app);
}

function applyChoice(
  choice,
  feedbackEl,
  feedbackPanel,
  choiceNextBtn,
  clickedButton,
  choiceAButton,
  choiceBButton,
  npcDialogEl,
  npcImageEl,
) {
  if (state.gameOver) {
    return;
  }

  const previousMetrics = {
    savings: state.savings,
    pollution: state.pollution,
    animalWelfare: state.animalWelfare,
    communityHealth: state.communityHealth,
  };

  const negativeImpactTargets = [];
  if (choice.effects.savings < 0 && savingsProgressFillEl) {
    negativeImpactTargets.push(savingsProgressFillEl);
  }
  if (choice.effects.pollution > 0 && environmentFillEl) {
    negativeImpactTargets.push(environmentFillEl);
  }
  if (choice.effects.animalWelfare < 0 && animalWelfareFillEl) {
    negativeImpactTargets.push(animalWelfareFillEl);
  }
  if (choice.effects.communityHealth < 0 && communityTrustFillEl) {
    negativeImpactTargets.push(communityTrustFillEl);
  }

  const hasNegativeImpact = negativeImpactTargets.length > 0;

  if (hasNegativeImpact && clickedButton) {
    triggerImpactFlash(clickedButton, "negative-impact-flash--button");
  }

  if (hasNegativeImpact) {
    negativeImpactTargets.forEach((target) => {
      triggerImpactFlash(target, "negative-impact-flash--fill");
    });
  }

  state.savings += choice.effects.savings;
  state.pollution += choice.effects.pollution;
  state.animalWelfare += choice.effects.animalWelfare;
  state.communityHealth += choice.effects.communityHealth;
  state.decisionsMade += 1;

  if (choice.effects.savings > 0) {
    playSoundEffect(soundEffectPaths.money);
  }

  if (state.animalWelfare > 100) {
    state.animalWelfare = 100;
  }
  if (state.communityHealth > 100) {
    state.communityHealth = 100;
  }
  if (state.animalWelfare < 0) {
    state.animalWelfare = 0;
  }
  if (state.communityHealth < 0) {
    state.communityHealth = 0;
  }
  if (state.pollution < 0) {
    state.pollution = 0;
  }

  if (!state.lossReason && state.selectedDreamItem) {
    state.lossReason = detectLossReason(previousMetrics, state.selectedDreamItem.price);
  }

  if (state.selectedDreamItem) {
    setGlobalSavingsHud(state.savings, state.selectedDreamItem.price);
  }

  updateNpcFromState(choice);
  updateNpcVisuals(npcDialogEl, npcImageEl);

  state.gameOver = true;
  choiceAButton.disabled = true;
  choiceBButton.disabled = true;
  feedbackEl.textContent = choice.feedback;
  feedbackPanel.classList.add("is-visible");
  choiceNextBtn.disabled = false;
}

function triggerImpactFlash(element, className) {
  element.classList.remove(className);
  void element.offsetWidth;
  element.classList.add(className);
}

function pollutionCategory(value) {
  if (value <= 20) {
    return "Low";
  }
  if (value <= 50) {
    return "Moderate";
  }
  if (value <= 90) {
    return "High";
  }
  return "Severe";
}

function welfareCategory(value) {
  if (value >= 80) {
    return "Stable";
  }
  if (value >= 50) {
    return "Declining";
  }
  if (value >= 20) {
    return "Poor";
  }
  return "Critical";
}

function communityCategory(value) {
  if (value >= 80) {
    return "Stable";
  }
  if (value >= 50) {
    return "Strained";
  }
  if (value >= 20) {
    return "Harmed";
  }
  return "Critical";
}

function calculateImpactStats() {
  const pollutionLoad = Math.max(0, state.pollution);
  const communityHarm = Math.max(0, 100 - state.communityHealth);
  const animalHarm = Math.max(0, 100 - state.animalWelfare);

  const healthCases = Math.round((pollutionLoad * 8) + (communityHarm * 14));
  const healthDeaths = Math.min(
    healthCases,
    Math.round(healthCases * (0.015 + (pollutionLoad / 600))),
  );
  const animalDeaths = Math.round((animalHarm * 32) + (pollutionLoad * 6));
  const otherFarmLoss = Math.max(
    0,
    Math.round((pollutionLoad * 12500) + (communityHarm * 9000)),
  );

  return {
    healthCases,
    healthDeaths,
    animalDeaths,
    otherFarmLoss,
  };
}

function populateEndingStats(fragment) {
  const targetSavings = state.selectedDreamItem ? state.selectedDreamItem.price : 0;
  const savingsPercent = Math.round(
    getSavingsProgressPercent(state.savings, targetSavings),
  );
  const pollutionPercent = Math.round(Math.max(0, Math.min(100, state.pollution)));
  const animalWelfarePercent = Math.round(
    Math.max(0, Math.min(100, state.animalWelfare)),
  );
  const communityHealthPercent = Math.round(
    Math.max(0, Math.min(100, state.communityHealth)),
  );

  const setBar = (fillId, percentId, value) => {
    const fillEl = fragment.getElementById(fillId);
    const percentEl = fragment.getElementById(percentId);

    if (fillEl) {
      fillEl.style.width = `${value}%`;
      fillEl.classList.toggle("is-complete", value >= 100);
    }
    if (percentEl) {
      percentEl.textContent = `${Math.round(value)}%`;
    }
  };

  const moneyValue = fragment.getElementById("endingMoneyStatValue");
  if (moneyValue) {
    moneyValue.textContent = `${formatMoney(state.savings)} of ${formatMoney(targetSavings)}`;
  }

  setBar("endingMoneyStatFill", "endingMoneyStatPercent", savingsPercent);
  setBar("endingPollutionStatFill", "endingPollutionStatPercent", pollutionPercent);
  setBar("endingWelfareStatFill", "endingWelfareStatPercent", animalWelfarePercent);
  setBar(
    "endingCommunityStatFill",
    "endingCommunityStatPercent",
    communityHealthPercent,
  );
}

function renderSuccessScreen() {
  playSoundEffect(soundEffectPaths.success);
  renderCostRevealScreen();
}

function renderCostRevealScreen() {
  setGlobalScenarioLabel("");
  setGlobalSavingsHud(0, 0);
  app.innerHTML = "";
  const fragment = cloneTemplate("costRevealTemplate");
  const endingLabel = fragment.getElementById("endingLabel");
  const endingTitle = fragment.getElementById("endingTitle");
  const endingParagraph = fragment.getElementById("endingParagraph");

  if (endingLabel) {
    endingLabel.textContent = "You Did It... Or Did You?";
  }
  if (endingTitle) {
    endingTitle.textContent = "You Bought Your Dream Item";
  }
  if (endingParagraph) {
    endingParagraph.textContent =
      "You saved enough money to buy what you wanted, but look at what it cost. Animals suffered, pollution was left behind, and nearby neighbors and farmers paid the price. This is how factory farming actually works: the profits are real, but so is the damage, and most people never see the full picture.";
  }

  populateEndingStats(fragment);

  const endingImage = fragment.querySelector(".result-frame img");
  if (endingImage) {
    endingImage.src = resolvedAssets.endingSuccess;
  }

  const replayBtn = fragment.getElementById("endingReplayBtn");
  replayBtn.addEventListener("click", () => {
    const costScreen = replayBtn.closest(".cost-screen");

    const finishCostReveal = () => {
      startNewGame();
    };

    if (!costScreen) {
      finishCostReveal();
      return;
    }

    replayBtn.disabled = true;
    costScreen.classList.add("is-exiting");

    const fallbackId = window.setTimeout(finishCostReveal, 980);
    costScreen.addEventListener(
      "transitionend",
      (event) => {
        if (event.propertyName !== "opacity") {
          return;
        }
        window.clearTimeout(fallbackId);
        finishCostReveal();
      },
      { once: true },
    );
  });

  app.appendChild(fragment);
  const costScreen = app.querySelector(".cost-screen");
  if (costScreen) {
    costScreen.classList.add("is-entering");
    document.documentElement.classList.add("inverted-theme");
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        costScreen.classList.remove("is-entering");
      });
    });
  }
  applySlowWordShake(app);
}

function renderFailureScreen(reason = state.lossReason || "out-of-opportunities") {
  const failureEndingCopy = {
    "went-broke": {
      label: "You Went Broke",
      title: "You Ran Out of Money",
      description:
        "You tried to keep the farm running, but the costs were too high. Doing the right thing is expensive, and that is not an accident. Factory farming is set up so that cutting corners is the only way to stay competitive, making it nearly impossible to be ethical and profitable at the same time.",
    },
    "pollution-shutdown": {
      label: "The Government Shut You Down",
      title: "You Got Caught",
      description:
        "Pollution from your farm got so bad that investigators traced it back to you, and regulators shut the farm down. Environmental damage does not stay invisible forever. It shows up in rivers, soil, and the air, and eventually someone notices.",
    },
    "animal-collapse": {
      label: "Your Animals Didn't Make It",
      title: "Your Farm Fell Apart",
      description:
        "So many animals got sick and died that your farm could not produce enough to stay in business. When animals are treated like machines instead of living creatures, their health breaks down fast. A farm that does not take care of its animals eventually has no farm left.",
    },
    "acra-shutdown": {
      label: "The Community Shut You Down",
      title: "ACRA Won",
      description:
        "ACRA's campaign grew so big that local pressure and government regulators forced your farm to close. When a business ignores the people around it long enough, those people find a way to fight back.",
    },
    "out-of-opportunities": {
      label: "Not Enough Savings",
      title: "Not Enough Savings",
      description:
        `You ran out of opportunities before you could afford ${state.selectedDreamItem.article} ${state.selectedDreamItem.name}.`,
    },
  };

  const endingCopy = failureEndingCopy[reason] || failureEndingCopy["out-of-opportunities"];
  const failureImageByReason = {
    "went-broke": resolvedAssets.endingBroke,
    "pollution-shutdown": resolvedAssets.endingPollution,
    "animal-collapse": resolvedAssets.endingAnimals,
    "acra-shutdown": resolvedAssets.endingAcra,
    "out-of-opportunities": resolvedAssets.endingShort,
  };

  playSoundEffect(soundEffectPaths.fail);

  setGlobalScenarioLabel("");
  setGlobalSavingsHud(0, 0);
  app.innerHTML = "";
  const fragment = cloneTemplate("failureTemplate");
  const failureLabel = fragment.getElementById("failureLabel");
  const failureHeading = fragment.getElementById("failureHeading");
  const failureText = fragment.getElementById("failureText");
  if (failureLabel) {
    failureLabel.textContent = endingCopy.label || "";
  }
  if (failureHeading) {
    failureHeading.textContent = endingCopy.title;
  }
  failureText.textContent = endingCopy.description;

  const failureImage = fragment.querySelector(".result-frame img");
  if (failureImage) {
    failureImage.src =
      failureImageByReason[reason] || failureImageByReason["out-of-opportunities"];
  }

  populateEndingStats(fragment);

  const retryBtn = fragment.getElementById("retryBtn");
  retryBtn.addEventListener("click", startNewGame);

  app.appendChild(fragment);
  applySlowWordShake(app);
}

function startNewGame() {
  document.documentElement.classList.remove("inverted-theme");
  resetState();
  resetGlobalGameTitle();
  renderStartScreen();
}

function toggleMuteState() {
  state.muted = !state.muted;
  if (bgMusic) {
    bgMusic.muted = state.muted;
  }

  if (state.muted) {
    muteIcon.src = resolvedAssets.muteIcon;
    muteIcon.alt = "Muted";
    muteToggle.setAttribute("aria-pressed", "true");
  } else {
    muteIcon.src = resolvedAssets.unmuteIcon;
    muteIcon.alt = "Unmuted";
    muteToggle.setAttribute("aria-pressed", "false");
    startBackgroundMusic();
  }
}

async function bootstrap() {
  await prepareImageAssets();
  muteToggle.addEventListener("click", toggleMuteState);
  addMusicStartListeners();
  startBackgroundMusic();
  applySlowWordShake(document);
  startNewGame();
}

bootstrap();

/*
CUSTOMIZATION GUIDE
1) Edit logo text in index.html:
  - .logo-main-text
  - .logo-sub-text
2) Replace mute/unmute icon images in script.js toggleMuteState:
  - assets/images/mute-placeholder.[webp/png/jpg/jpeg/gif/svg]
  - assets/images/unmute-placeholder.[webp/png/jpg/jpeg/gif/svg]
3) Replace default scenario image by editing each scenario.image value:
  - assets/images/scenario-placeholder.[webp/png/jpg/jpeg/gif/svg]
4) Replace frame image in style.css .frame-wrap:
  - assets/images/frame-placeholder.[webp/png/jpg/jpeg/gif/svg]
5) Replace dream item images by editing each dream item imageBase path in dreamItems array.
6) Replace title/body fonts in style.css @font-face blocks.
7) Edit dream item prices in dreamItems array price values.
8) Edit grammar article (a/an) in dreamItems array article values.
9) Edit scenario text, labels, and effects in scenarios array.
10) Edit impact thresholds in pollutionCategory, welfareCategory, and communityCategory.
11) Replace background music file in assets/sounds:
  - assets/sounds/background-music.mp3
*/
