];

const state = {
  muted: false,
  musicStarted: false,
  savings: STARTING_SAVINGS,
  selectedDreamItem: null,
  scenarioIndex: 0,
  pollution: 0,
  animalWelfare: 100,
  communityHealth: 100,
  gameOver: false
};

const musicStartEvents = ["pointerdown", "keydown", "touchstart"];

function formatMoney(amount) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0
  }).format(amount);
}

function cloneTemplate(templateId) {
  const template = document.getElementById(templateId);
  return template.content.cloneNode(true);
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
  const [buttonBg, choiceButtonBg, frame, mutePath, unmutePath, scenarioPath, resultImpactPath, resultProfitPath] = await Promise.all([
    resolveImagePath("assets/images/button-bg-placeholder"),
    resolveImagePath("assets/images/choice-button-bg-placeholder"),
    resolveImagePath("assets/images/frame-placeholder"),
    resolveImagePath("assets/images/mute-placeholder", "svg"),
    resolveImagePath("assets/images/unmute-placeholder", "svg"),
    resolveImagePath("assets/images/scenario-placeholder"),
    resolveImagePath("assets/images/result-impact-placeholder"),
    resolveImagePath("assets/images/result-profit-placeholder")
  ]);

  resolvedAssets.buttonBg = buttonBg;
  resolvedAssets.choiceButtonBg = choiceButtonBg;
  resolvedAssets.frame = frame;
  resolvedAssets.muteIcon = mutePath;
  resolvedAssets.unmuteIcon = unmutePath;
  resolvedAssets.scenario = scenarioPath;
  resolvedAssets.resultImpact = resultImpactPath;
  resolvedAssets.resultProfit = resultProfitPath;

  document.documentElement.style.setProperty("--button-bg-image", `url("${resolvedAssets.buttonBg}")`);
  document.documentElement.style.setProperty("--choice-button-bg-image", `url("${resolvedAssets.choiceButtonBg}")`);
  document.documentElement.style.setProperty("--frame-image", `url("${resolvedAssets.frame}")`);
  muteIcon.src = resolvedAssets.unmuteIcon;

  const scenarioTemplateImage = document.querySelector("#gameScreenTemplate #scenarioImage");
  const costTemplateImage = document.querySelector("#costRevealTemplate .result-frame img");
  const finalTemplateImage = document.querySelector("#finalSummaryTemplate .result-frame img");

  if (scenarioTemplateImage) {
    scenarioTemplateImage.src = resolvedAssets.scenario;
  }
  if (costTemplateImage) {
    costTemplateImage.src = resolvedAssets.resultImpact;
  }
  if (finalTemplateImage) {
    finalTemplateImage.src = resolvedAssets.resultProfit;
  }

  await Promise.all(dreamItems.map(async (item) => {
    item.image = await resolveImagePath(item.imageBase);
  }));

  await Promise.all(scenarios.map(async (scenario) => {
    scenario.image = await resolveImagePath(scenario.imageBase);
  }));
}

function resetState() {
  state.savings = STARTING_SAVINGS;
  state.selectedDreamItem = null;
  state.scenarioIndex = 0;
  state.pollution = 0;
  state.animalWelfare = 100;
  state.communityHealth = 100;
  state.gameOver = false;
}

function renderStartScreen() {
  app.innerHTML = "";
  const fragment = cloneTemplate("startScreenTemplate");
  const startBtn = fragment.getElementById("startBtn");
  startBtn.addEventListener("click", () => {
    startBackgroundMusic();
    renderDreamScreen();
  });
  app.appendChild(fragment);
}

function startBackgroundMusic() {
  if (!bgMusic || state.musicStarted || state.muted) {
    return;
  }

  bgMusic.muted = state.muted;
  bgMusic.volume = 0.5;

  const playPromise = bgMusic.play();
  if (playPromise && typeof playPromise.then === "function") {
    playPromise.then(() => {
      state.musicStarted = true;
      removeMusicStartListeners();
    }).catch(() => {
      state.musicStarted = false;
    });
    return;
  }

  state.musicStarted = true;
  removeMusicStartListeners();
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

function renderDreamScreen() {
  app.innerHTML = "";
  const fragment = cloneTemplate("dreamScreenTemplate");
  const grid = fragment.getElementById("dreamItemsGrid");

  dreamItems.forEach((item) => {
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
      state.selectedDreamItem = item;
      renderInstructionsScreen();
    });

    wrapper.appendChild(frame);
    wrapper.appendChild(name);
    wrapper.appendChild(price);
    wrapper.appendChild(pickButton);
    grid.appendChild(wrapper);
  });

  app.appendChild(fragment);
}

function renderInstructionsScreen() {
  app.innerHTML = "";
  const fragment = cloneTemplate("instructionsScreenTemplate");
  const playBtn = fragment.getElementById("playBtn");
  playBtn.addEventListener("click", renderGameScreen);
  app.appendChild(fragment);
}

function getCurrentScenario() {
  return scenarios[state.scenarioIndex];
}

function buildChoiceLabel(choice) {
  return `${choice.text} (${choice.visibleSavingsLabel})`;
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

  fragment.getElementById("statusItem").textContent = `Dream item: ${state.selectedDreamItem.name}`;
  fragment.getElementById("statusTarget").textContent = `Target price: ${formatMoney(state.selectedDreamItem.price)}`;
  fragment.getElementById("statusSavings").textContent = `Current savings: ${formatMoney(state.savings)}`;
  fragment.getElementById("statusRound").textContent = `Round ${state.scenarioIndex + 1} of ${scenarios.length}`;

  fragment.getElementById("scenarioTitle").textContent = scenario.title;
  fragment.getElementById("scenarioSubtitle").textContent = scenario.subtitle;

  const scenarioImage = fragment.getElementById("scenarioImage");
  scenarioImage.src = scenario.image;
  scenarioImage.alt = `${scenario.title} image`;

  fragment.getElementById("scenarioDescription").textContent = scenario.description;

  const feedbackEl = fragment.getElementById("choiceFeedback");

  const choiceAButton = fragment.getElementById("choiceA");
  const choiceBButton = fragment.getElementById("choiceB");

  choiceAButton.textContent = buildChoiceLabel(scenario.choices[0]);
  choiceBButton.textContent = buildChoiceLabel(scenario.choices[1]);

  choiceAButton.addEventListener("click", () => applyChoice(scenario.choices[0], feedbackEl, choiceAButton, choiceBButton));
  choiceBButton.addEventListener("click", () => applyChoice(scenario.choices[1], feedbackEl, choiceAButton, choiceBButton));

  app.appendChild(fragment);
}

function applyChoice(choice, feedbackEl, choiceAButton, choiceBButton) {
  if (state.gameOver) {
    return;
  }

  state.savings += choice.effects.savings;
  state.pollution += choice.effects.pollution;
  state.animalWelfare += choice.effects.animalWelfare;
  state.communityHealth += choice.effects.communityHealth;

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

  state.gameOver = true;
  choiceAButton.disabled = true;
  choiceBButton.disabled = true;
  feedbackEl.textContent = choice.feedback;

  window.setTimeout(() => {
    state.scenarioIndex += 1;
    state.gameOver = false;

    if (state.savings >= state.selectedDreamItem.price) {
      renderSuccessScreen();
      return;
    }

    if (state.scenarioIndex >= scenarios.length) {
      renderFailureScreen();
      return;
    }

    renderGameScreen();
  }, 1200);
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

function renderSuccessScreen() {
  app.innerHTML = "";
  const fragment = cloneTemplate("successScreenTemplate");
  const heading = fragment.getElementById("successHeading");
  heading.textContent = `Congrats! You were able to buy ${state.selectedDreamItem.article} ${state.selectedDreamItem.name}!`;

  const itemImage = fragment.getElementById("successItemImage");
  itemImage.src = state.selectedDreamItem.image;
  itemImage.alt = `${state.selectedDreamItem.name} image`;

  const continueBtn = fragment.getElementById("toCostRevealBtn");
  continueBtn.addEventListener("click", renderCostRevealScreen);

  app.appendChild(fragment);
}

function renderCostRevealScreen() {
  app.innerHTML = "";
  const fragment = cloneTemplate("costRevealTemplate");

  const pollutionText = `Environmental damage: ${pollutionCategory(state.pollution)} (${state.pollution})`;
  const welfareText = `Animal welfare: ${welfareCategory(state.animalWelfare)} (${state.animalWelfare})`;
  const communityText = `Community impact: ${communityCategory(state.communityHealth)} (${state.communityHealth})`;
  const savingsText = `Total savings: ${formatMoney(state.savings)}`;

  fragment.getElementById("pollutionReveal").textContent = pollutionText;
  fragment.getElementById("welfareReveal").textContent = welfareText;
  fragment.getElementById("communityReveal").textContent = communityText;
  fragment.getElementById("savingsReveal").textContent = savingsText;

  const continueBtn = fragment.getElementById("toFinalSummaryBtn");
  continueBtn.addEventListener("click", renderFinalSummaryScreen);

  app.appendChild(fragment);
}

function renderFinalSummaryScreen() {
  app.innerHTML = "";
  const fragment = cloneTemplate("finalSummaryTemplate");

  const pollution = pollutionCategory(state.pollution);
  const welfare = welfareCategory(state.animalWelfare);
  const community = communityCategory(state.communityHealth);

  let summary = `You reached your goal and bought ${state.selectedDreamItem.article} ${state.selectedDreamItem.name}. `;
  summary += `Environmental damage ended at ${pollution}, animal welfare is ${welfare}, and community impact is ${community}.`;

  fragment.getElementById("finalSummaryText").textContent = summary;

  const replayBtn = fragment.getElementById("replayBtn");
  replayBtn.addEventListener("click", startNewGame);

  app.appendChild(fragment);
}

function renderFailureScreen() {
  app.innerHTML = "";
  const fragment = cloneTemplate("failureTemplate");
  const failureText = fragment.getElementById("failureText");
  failureText.textContent = `You ran out of opportunities before you could afford ${state.selectedDreamItem.article} ${state.selectedDreamItem.name}.`;

  const retryBtn = fragment.getElementById("retryBtn");
  retryBtn.addEventListener("click", startNewGame);

  app.appendChild(fragment);
}

function startNewGame() {
  resetState();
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
4) Replace button background image in style.css .choice-button:
  - assets/images/button-bg-placeholder.[webp/png/jpg/jpeg/gif/svg]   - assets/images/choice-button-bg-placeholder.[webp/png/jpg/jpeg/gif/svg]5) Replace frame image in style.css .frame-wrap:
  - assets/images/frame-placeholder.[webp/png/jpg/jpeg/gif/svg]
6) Replace dream item images by editing each dream item imageBase path in dreamItems array.
7) Replace title/body fonts in style.css @font-face blocks.
8) Edit dream item prices in dreamItems array price values.
9) Edit grammar article (a/an) in dreamItems array article values.
10) Edit scenario text, labels, and effects in scenarios array.
11) Edit impact thresholds in pollutionCategory, welfareCategory, and communityCategory.
12) Replace background music file in assets/sounds:
  - assets/sounds/background-music.mp3
*/
