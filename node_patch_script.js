const fs = require('fs');

class Patcher {
  static patch() {
    const s = fs.readFileSync('script.js', 'utf8');

    const s1 = s.indexOf('function renderGameScreen() {');
    const s2 = s.indexOf('function pollutionCategory(');

    const correctCode = `function renderGameScreen() {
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

  fragment.getElementById("statusItem").textContent = \`Dream item: \${state.selectedDreamItem.name}\`;
  fragment.getElementById("statusTarget").textContent = \`Target price: $\${formatMoney(state.selectedDreamItem.price)}\`;
  fragment.getElementById("statusSavings").textContent = \`Current savings: $\${formatMoney(state.savings)}\`;
  fragment.getElementById("statusRound").textContent = \`Round \${state.scenarioIndex + 1} of \${scenarios.length}\`;

  fragment.getElementById("scenarioTitle").textContent = scenario.title;
  fragment.getElementById("scenarioSubtitle").textContent = scenario.subtitle;

  const scenarioImage = fragment.getElementById("scenarioImage");
  scenarioImage.src = scenario.image;
  scenarioImage.alt = \`\${scenario.title} image\`;

  fragment.getElementById("scenarioDescription").textContent = scenario.description;

  const feedbackEl = fragment.getElementById("choiceFeedback");

  const choiceAButton = fragment.getElementById("choiceA");
  const choiceBButton = fragment.getElementById("choiceB");

  const choiceIndices = Math.random() > 0.5 ? [0, 1] : [1, 0];

  choiceAButton.textContent = buildChoiceLabel(scenario.choices[choiceIndices[0]]);
  choiceBButton.textContent = buildChoiceLabel(scenario.choices[choiceIndices[1]]);

  choiceAButton.onclick = () => applyChoice(scenario.choices[choiceIndices[0]], feedbackEl, choiceAButton, choiceBButton);
  choiceBButton.onclick = () => applyChoice(scenario.choices[choiceIndices[1]], feedbackEl, choiceAButton, choiceBButton);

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
    state.gameOver = false;
    state.scenarioIndex++;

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

`;

    const finalScript = s.substring(0, s1) + correctCode + s.substring(s2);
    fs.writeFileSync('script.js', finalScript, 'utf8');
    console.log("Done");
  }
}

Patcher.patch();
