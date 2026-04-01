/* ============================================================
   GAUSS ELIMINATION CALCULATOR
   ============================================================ */

let matrixSize = 3;

document.addEventListener('DOMContentLoaded', () => {
  createParticles();
  setupNavigation();
  buildMatrix(matrixSize);
  setupSizeSelector();
  setupButtons();
});

function createParticles() {
  const container = document.getElementById('particles');
  if (!container) return;
  const count = 30;
  for (let i = 0; i < count; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    const size = Math.random() * 3 + 1;
    p.style.width = size + 'px';
    p.style.height = size + 'px';
    p.style.left = Math.random() * 100 + '%';
    p.style.animationDuration = (Math.random() * 15 + 8) + 's';
    p.style.animationDelay = (Math.random() * 10) + 's';
    container.appendChild(p);
  }
}

function setupNavigation() {
  const toggle = document.getElementById('navToggle');
  const links = document.getElementById('navLinks');
  if (toggle && links) {
    toggle.addEventListener('click', () => {
      links.classList.toggle('open');
    });
    links.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        links.classList.remove('open');
      });
    });
  }
}

function buildMatrix(n) {
  const container = document.getElementById('matrixContainer');
  if (!container) return;

  let html = '<div style="display: flex; align-items: center; gap: 8px;">';
  html += '<span class="matrix-bracket-left">[</span>';
  html += '<div class="matrix-grid">';

  for (let i = 0; i < n; i++) {
    html += '<div class="matrix-row">';
    for (let j = 0; j < n; j++) {
      html += `<input type="number" class="matrix-cell" id="a_${i}_${j}" placeholder="0" step="any">`;
    }
    html += '<span class="matrix-separator">|</span>';
    html += `<input type="number" class="matrix-cell" id="b_${i}" placeholder="0" step="any" style="width: 80px;">`;
    html += '</div>';
  }

  html += '</div>';
  html += '<span class="matrix-bracket-right">]</span>';
  html += '</div>';

  container.innerHTML = html;
}

function setupSizeSelector() {
  document.querySelectorAll('.size-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.size-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      matrixSize = parseInt(btn.dataset.size);
      buildMatrix(matrixSize);
    });
  });
}

function setupButtons() {
  document.getElementById('loadExample').addEventListener('click', loadExample);
  document.getElementById('clearMatrix').addEventListener('click', clearMatrix);
  document.getElementById('calculateBtn').addEventListener('click', calculate);
}

function loadExample() {
  matrixSize = 3;
  // Set active size button
  document.querySelectorAll('.size-btn').forEach(b => {
    b.classList.toggle('active', parseInt(b.dataset.size) === 3);
  });
  buildMatrix(3);

  // Example: 2x1-1=8, -3x-1+2=-11, -2x1+2=-3
  const vals = {
    'a_0_0': '2', 'a_0_1': '1', 'a_0_2': '-1',
    'a_1_0': '-3', 'a_1_1': '-1', 'a_1_2': '2',
    'a_2_0': '-2', 'a_2_1': '1', 'a_2_2': '2',
    'b_0': '8', 'b_1': '-11', 'b_2': '-3'
  };

  Object.entries(vals).forEach(([id, val]) => {
    const el = document.getElementById(id);
    if (el) el.value = val;
  });

  hideError();
  hideResults();
}

function clearMatrix() {
  document.querySelectorAll('.matrix-cell').forEach(cell => {
    cell.value = '';
  });
  hideError();
  hideResults();
}

function getMatrixData() {
  const matrix = [];
  const b = [];

  for (let i = 0; i < matrixSize; i++) {
    const row = [];
    for (let j = 0; j < matrixSize; j++) {
      const val = parseFloat(document.getElementById(`a_${i}_${j}`).value);
      if (isNaN(val)) return null;
      row.push(val);
    }
    matrix.push(row);

    const bVal = parseFloat(document.getElementById(`b_${i}`).value);
    if (isNaN(bVal)) return null;
    b.push(bVal);
  }

  return { matrix, b };
}

async function calculate() {
  const data = getMatrixData();
  if (!data) {
    showError('Please fill in all matrix cells with valid numbers.');
    return;
  }

  hideError();
  hideResults();

  const btn = document.getElementById('calculateBtn');
  btn.classList.add('loading');

  try {
    const response = await fetch('/api/gauss', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });

    const result = await response.json();

    if (result.error) {
      showError(result.error);
      return;
    }

    displayResults(result);
  } catch (err) {
    showError('Network error. Please try again.');
  } finally {
    btn.classList.remove('loading');
  }
}

function displayResults(result) {
  const solutionDisplay = document.getElementById('solutionDisplay');
  const stepsContainer = document.getElementById('stepsContainer');

  // Solution
  let solHtml = '<div class="final-answer">';
  solHtml += '<div class="answer-label"><i class="fas fa-star"></i> Solution Vector</div>';
  solHtml += '<div class="solution-display" style="margin-bottom: 0;">';
  result.solution.forEach((val, i) => {
    const varName = result.variables[i];
    solHtml += `<div class="solution-item">
      <span class="solution-var">${varName}</span>
      <span class="solution-eq">=</span>
      <span class="solution-val">${formatNumber(val)}</span>
    </div>`;
  });
  solHtml += '</div>';
  solHtml += '</div>';

  solutionDisplay.innerHTML = solHtml;

  // Steps
  let stepsHtml = '';

  // Forward elimination steps
  result.steps.forEach((step, idx) => {
    stepsHtml += createStepItem(idx + 1, step.title, step.description, step.matrix);
  });

  // Back substitution steps
  result.back_substitution.forEach((step, idx) => {
    stepsHtml += createBackSubStep(idx + 1, step.title, step.value, step.description);
  });

  stepsContainer.innerHTML = stepsHtml;

  // Setup expand/collapse for step headers
  stepsContainer.querySelectorAll('.step-header').forEach(header => {
    header.addEventListener('click', () => {
      header.parentElement.classList.toggle('expanded');
    });
  });

  // Show results section
  document.getElementById('resultsSection').classList.add('visible');
  document.getElementById('resultsSection').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function createStepItem(num, title, description, matrix) {
  let matrixHtml = '';
  if (matrix) {
    matrixHtml = '<div class="step-matrix"><div class="matrix-display"><table>';
    matrix.forEach((row, i) => {
      matrixHtml += '<tr>';
      matrixHtml += '<td class="bracket-left"></td>';
      row.forEach((val, j) => {
        matrixHtml += `<td>${formatNumber(val)}</td>`;
      });
      matrixHtml += '<td class="bracket-right"></td>';
      matrixHtml += '</tr>';
    });
    matrixHtml += '</table></div></div>';
  }

  return `<div class="step-item">
    <div class="step-header">
      <h4><span class="step-num">${num}</span> ${escapeHtml(title)}</h4>
      <i class="fas fa-chevron-down chevron"></i>
    </div>
    <div class="step-body">
      <div class="step-description">${escapeHtml(description)}</div>
      ${matrixHtml}
    </div>
  </div>`;
}

function createBackSubStep(num, title, value, description) {
  return `<div class="step-item">
    <div class="step-header">
      <h4><span class="step-num">${num}</span> ${escapeHtml(title)} = ${formatNumber(value)}</h4>
      <i class="fas fa-chevron-down chevron"></i>
    </div>
    <div class="step-body">
      <div class="step-description">${escapeHtml(description)}</div>
    </div>
  </div>`;
}

function showError(msg) {
  const errorEl = document.getElementById('errorDisplay');
  document.getElementById('errorText').textContent = msg;
  errorEl.classList.add('visible');
}

function hideError() {
  document.getElementById('errorDisplay').classList.remove('visible');
}

function hideResults() {
  document.getElementById('resultsSection').classList.remove('visible');
}

function formatNumber(num) {
  if (Math.abs(num) < 1e-10) return '0';
  if (Number.isInteger(num)) return num.toString();
  return parseFloat(num.toFixed(6)).toString();
}

function escapeHtml(text) {
  if (!text) return '';
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function expandAll() {
  document.querySelectorAll('.step-item').forEach(item => item.classList.add('expanded'));
}

function collapseAll() {
  document.querySelectorAll('.step-item').forEach(item => item.classList.remove('expanded'));
}
