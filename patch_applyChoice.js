const fs = require('fs');

let s = fs.readFileSync('script.js', 'utf8');

const lines = s.split('\n');
for (let i = 0; i < lines.length; i++) {
  if (lines[i].includes('onst choiceIndices = Math.random()')) {
    // Found the corruption, let's splice it out
    lines.splice(i, 8, 
      '      state.gameOver = false;',
      '      state.scenarioIndex++;',
      '',
      '      if (state.savings >= state.selectedDreamItem.price) {',
      '        renderSuccessScreen();'
    );
    s = lines.join('\n');
    break;
  }
}

fs.writeFileSync('script.js', s);
