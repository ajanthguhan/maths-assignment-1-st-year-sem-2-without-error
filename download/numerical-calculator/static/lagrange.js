/* ============================================================
   LAGRANGE INTERPOLATION CALCULATOR
   ============================================================ */

let numPoints = 3;
let chartInstance = null;

document.addEventListener('DOMContentLoaded', () => {
  createParticles();
  setupNavigation();
  buildPointsGrid(numPoints);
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

function buildPointsGrid(n) {
  const container = document.getElementById('pointsContainer');
  if (!container) return;

  let html = '<div class="points-grid">';
  for (let i = 0; i < n; i++) {
    html += `<div class="point-row">
      <span class="point-label">P<sub>${i}</sub>:</span>
      <input type="number" id="px_${i}" placeholder="x${i}" step="any">
      <input type="number" id="py_${i}" placeholder="y${i}" step="any">
    </div>`;
  }
  html += '</div>';
  container.innerHTML = html;
}

function setupSizeSelector() {
  document.querySelectorAll('.size-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.size-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      numPoints = parseInt(btn.dataset.size);
      buildPointsGrid(numPoints);
    });
  });
}

function setupButtons() {
  document.getElementById('loadExample').addEventListener('click', loadExample);
  document.getElementById('clearPoints').addEventListener('click', clearPoints);
  document.getElementById('calculateBtn').addEventListener('click', calculate);
}

function loadExample() {
  numPoints = 3;
  document.querySelectorAll('.size-btn').forEach(b => {
    b.classList.toggle('active', parseInt(b.dataset.size) === 3);
  });
  buildPointsGrid(3);

  const vals = {
    'px_0': '1', 'py_0': '1',
    'px_1': '2', 'py_1': '4',
    'px_2': '3', 'py_2': '9'
  };

  Object.entries(vals).forEach(([id, val]) => {
    const el = document.getElementById(id);
    if (el) el.value = val;
  });

  document.getElementById('xEval').value = '2.5';
  hideError();
  hideResults();
}

function clearPoints() {
  for (let i = 0; i < 10; i++) {
    const px = document.getElementById(`px_${i}`);
    const py = document.getElementById(`py_${i}`);
    if (px) px.value = '';
    if (py) py.value = '';
  }
  document.getElementById('xEval').value = '';
  hideError();
  hideResults();
}

function getPointsData() {
  const points = [];
  for (let i = 0; i < numPoints; i++) {
    const x = parseFloat(document.getElementById(`px_${i}`).value);
    const y = parseFloat(document.getElementById(`py_${i}`).value);
    if (isNaN(x) || isNaN(y)) return null;
    points.push([x, y]);
  }
  const xEval = parseFloat(document.getElementById('xEval').value);
  if (isNaN(xEval)) return null;
  return { points, x_eval: xEval };
}

async function calculate() {
  const data = getPointsData();
  if (!data) {
    showError('Please fill in all data points and the evaluation point x.');
    return;
  }

  hideError();
  hideResults();

  const btn = document.getElementById('calculateBtn');
  btn.classList.add('loading');

  try {
    const response = await fetch('/api/lagrange', {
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
  solHtml += '<div class="answer-label"><i class="fas fa-star"></i> Interpolation Result</div>';
  solHtml += `<div class="answer-value">P(${formatNumber(result.x_eval)}) = ${formatNumber(result.total)}</div>`;
  solHtml += '</div>';

  // Polynomial expression
  solHtml += '<div class="polynomial-box">';
  solHtml += '<span class="poly-label"><i class="fas fa-function"></i> Polynomial Expression</span>';
  solHtml += escapeHtml(result.polynomial_expression);
  solHtml += '</div>';

  // Data points used
  solHtml += '<div style="margin-top: 16px; font-size: 0.95rem; color: var(--text-secondary);">';
  solHtml += '<strong style="color: var(--text-primary);">Data Points:</strong> ';
  result.data_xs.forEach((x, i) => {
    solHtml += `(${x}, ${result.data_ys[i]})`;
    if (i < result.data_xs.length - 1) solHtml += ', ';
  });
  solHtml += '</div>';

  solutionDisplay.innerHTML = solHtml;

  // Chart
  renderChart(result);

  // Basis polynomial steps
  let stepsHtml = '';
  result.basis_results.forEach((basis, idx) => {
    let detailHtml = '<div class="step-description">' + escapeHtml(basis.description) + '</div>';

    // Numerator/denominator detail
    detailHtml += '<div style="margin-top: 8px; font-family: JetBrains Mono, monospace; font-size: 0.85rem; color: var(--text-secondary);">';
    detailHtml += `<div>L<sub>${idx}</sub>(${formatNumber(result.x_eval)}) = <span style="color: var(--text-primary);">${formatNumber(basis.li_value)}</span></div>`;
    detailHtml += `<div>y<sub>${idx}</sub> &times; L<sub>${idx}</sub>(${formatNumber(result.x_eval)}) = ${formatNumber(basis.yi)} &times; ${formatNumber(basis.li_value)} = <span style="color: var(--text-primary); font-weight: 700;">${formatNumber(basis.contribution)}</span></div>`;
    detailHtml += '</div>';

    stepsHtml += `<div class="step-item">
      <div class="step-header">
        <h4><span class="step-num">${idx + 1}</span> ${escapeHtml(basis.title)} — Contribution: ${formatNumber(basis.contribution)}</h4>
        <i class="fas fa-chevron-down chevron"></i>
      </div>
      <div class="step-body">${detailHtml}</div>
    </div>`;
  });

  stepsContainer.innerHTML = stepsHtml;

  stepsContainer.querySelectorAll('.step-header').forEach(header => {
    header.addEventListener('click', () => {
      header.parentElement.classList.toggle('expanded');
    });
  });

  document.getElementById('resultsSection').classList.add('visible');
  document.getElementById('resultsSection').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function renderChart(result) {
  const canvas = document.getElementById('interpolationChart');
  if (!canvas) return;

  if (chartInstance) {
    chartInstance.destroy();
  }

  const plotX = result.plot_x;
  const plotY = result.plot_y;
  const dataX = result.data_xs;
  const dataY = result.data_ys;

  const datasets = [
    {
      label: 'Interpolation Curve P(x)',
      data: plotX.map((x, i) => ({ x: x, y: plotY[i] })),
      borderColor: '#ff00e5',
      backgroundColor: 'rgba(255, 0, 229, 0.1)',
      borderWidth: 2,
      pointRadius: 0,
      fill: true,
      tension: 0.3
    },
    {
      label: 'Data Points',
      data: dataX.map((x, i) => ({ x: x, y: dataY[i] })),
      borderColor: '#ff0066',
      backgroundColor: '#ff0066',
      borderWidth: 2,
      pointRadius: 7,
      pointHoverRadius: 10,
      showLine: false
    },
    {
      label: `Evaluated Point (${formatNumber(result.x_eval)}, ${formatNumber(result.total)})`,
      data: [{ x: result.x_eval, y: result.total }],
      borderColor: '#fff',
      backgroundColor: '#ff00e5',
      borderWidth: 3,
      pointRadius: 9,
      pointHoverRadius: 12,
      pointStyle: 'star',
      showLine: false
    }
  ];

  chartInstance = new Chart(canvas, {
    type: 'scatter',
    data: { datasets },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          labels: {
            color: '#e8e8ff',
            font: { family: 'Rajdhani', size: 13 },
            padding: 16,
            usePointStyle: true
          }
        },
        tooltip: {
          backgroundColor: 'rgba(10, 10, 26, 0.95)',
          titleColor: '#ff00e5',
          bodyColor: '#e8e8ff',
          borderColor: 'rgba(255, 0, 229, 0.3)',
          borderWidth: 1,
          padding: 12,
          cornerRadius: 8,
          titleFont: { family: 'Orbitron', size: 12 },
          bodyFont: { family: 'JetBrains Mono', size: 12 }
        }
      },
      scales: {
        x: {
          type: 'linear',
          title: {
            display: true,
            text: 'x',
            color: '#a0a0cc',
            font: { family: 'Orbitron', size: 13 }
          },
          ticks: { color: '#666688', font: { family: 'JetBrains Mono', size: 11 } },
          grid: { color: 'rgba(255, 255, 255, 0.04)' }
        },
        y: {
          type: 'linear',
          title: {
            display: true,
            text: 'y',
            color: '#a0a0cc',
            font: { family: 'Orbitron', size: 13 }
          },
          ticks: { color: '#666688', font: { family: 'JetBrains Mono', size: 11 } },
          grid: { color: 'rgba(255, 255, 255, 0.04)' }
        }
      }
    }
  });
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
