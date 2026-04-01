/* ============================================================
   TAYLOR METHOD ODE CALCULATOR
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
  createParticles();
  setupNavigation();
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

function setupButtons() {
  document.getElementById('loadExample').addEventListener('click', loadExample);
  document.getElementById('clearFields').addEventListener('click', clearFields);
  document.getElementById('calculateBtn').addEventListener('click', calculate);
}

function loadExample() {
  document.getElementById('funcExpr').value = 'x+y';
  document.getElementById('x0').value = '0';
  document.getElementById('y0').value = '1';
  document.getElementById('stepH').value = '0.1';
  document.getElementById('xTarget').value = '0.5';
  hideError();
  hideResults();
}

function clearFields() {
  document.getElementById('funcExpr').value = '';
  document.getElementById('x0').value = '';
  document.getElementById('y0').value = '';
  document.getElementById('stepH').value = '';
  document.getElementById('xTarget').value = '';
  hideError();
  hideResults();
}

function getInputData() {
  const f = document.getElementById('funcExpr').value.trim();
  const x0 = parseFloat(document.getElementById('x0').value);
  const y0 = parseFloat(document.getElementById('y0').value);
  const h = parseFloat(document.getElementById('stepH').value);
  const x_target = parseFloat(document.getElementById('xTarget').value);

  if (!f || isNaN(x0) || isNaN(y0) || isNaN(h) || isNaN(x_target)) return null;
  return { f, x0, y0, h, x_target };
}

async function calculate() {
  const data = getInputData();
  if (!data) {
    showError('Please fill in all fields with valid values.');
    return;
  }

  hideError();
  hideResults();

  const btn = document.getElementById('calculateBtn');
  btn.classList.add('loading');

  try {
    const response = await fetch('/api/taylor', {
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
  const iterationTable = document.getElementById('iterationTable');
  const stepsContainer = document.getElementById('stepsContainer');

  // Solution
  let solHtml = '<div class="final-answer">';
  solHtml += '<div class="answer-label"><i class="fas fa-star"></i> Final Result</div>';
  solHtml += `<div class="answer-value">y(${formatNumber(result.final_x)}) ≈ ${formatNumber(result.final_y)}</div>`;
  solHtml += '</div>';

  solHtml += '<div style="display: flex; gap: 32px; flex-wrap: wrap; margin-top: 16px; font-size: 0.95rem;">';
  solHtml += `<div><span style="color: var(--text-muted);">Initial:</span> <span class="text-mono">x₀ = ${formatNumber(result.x0)}, y₀ = ${formatNumber(result.y0)}</span></div>`;
  solHtml += `<div><span style="color: var(--text-muted);">Step size:</span> <span class="text-mono">h = ${formatNumber(result.h)}</span></div>`;
  solHtml += `<div><span style="color: var(--text-muted);">Iterations:</span> <span class="text-mono">${result.iterations}</span></div>`;
  solHtml += '</div>';

  solutionDisplay.innerHTML = solHtml;

  // Iteration Table
  if (result.table && result.table.length > 0) {
    let tableHtml = '<div style="overflow-x: auto;"><table class="iteration-table">';
    tableHtml += '<thead><tr>';
    tableHtml += '<th>Step</th><th>x</th><th>y</th><th>y\'</th><th>y\'\'</th><th>y\'\'\'</th>';
    tableHtml += '</tr></thead><tbody>';

    result.table.forEach((row, idx) => {
      const isLast = idx === result.table.length - 1;
      tableHtml += `<tr class="${isLast ? 'final-row' : ''}">`;
      tableHtml += `<td>${row.step}</td>`;
      tableHtml += `<td>${formatNumber(row.x)}</td>`;
      tableHtml += `<td>${formatNumber(row.y)}</td>`;
      tableHtml += `<td>${formatNumber(row.y_prime)}</td>`;
      tableHtml += `<td>${formatNumber(row.y_double_prime)}</td>`;
      tableHtml += `<td>${formatNumber(row.y_triple_prime)}</td>`;
      tableHtml += '</tr>';
    });

    tableHtml += '</tbody></table></div>';
    iterationTable.innerHTML = tableHtml;
  }

  // Step-by-step details
  let stepsHtml = '';
  result.steps.forEach((step, idx) => {
    let detailHtml = '<div class="step-description">' + escapeHtml(step.description) + '</div>';

    // Show terms breakdown if available
    if (step.terms) {
      const t = step.terms;
      detailHtml += `<div style="margin-top: 12px; background: rgba(0,0,0,0.2); border-radius: 8px; padding: 12px 16px; font-family: JetBrains Mono, monospace; font-size: 0.85rem;">`;
      detailHtml += `<div style="color: var(--text-muted); margin-bottom: 8px;">Terms Breakdown:</div>`;
      detailHtml += `<div>y' = ${formatNumber(t.y_prime)}</div>`;
      detailHtml += `<div>y'' = ${formatNumber(t.y_double_prime)}</div>`;
      detailHtml += `<div>y''' = ${formatNumber(t.y_triple_prime)}</div>`;
      detailHtml += `<div>y'''' = ${formatNumber(t.y_fourth_prime)}</div>`;
      detailHtml += `<div style="margin-top: 8px; border-top: 1px solid rgba(255,255,255,0.06); padding-top: 8px;">`;
      detailHtml += `<div style="color: var(--text-muted);">Taylor terms:</div>`;
      detailHtml += `<div>h&middot;y' = ${formatNumber(t.term1)}</div>`;
      detailHtml += `<div>(h&sup2;/2)&middot;y'' = ${formatNumber(t.term2)}</div>`;
      detailHtml += `<div>(h&sup3;/6)&middot;y''' = ${formatNumber(t.term3)}</div>`;
      detailHtml += `<div>(h&#8308;/24)&middot;y'''' = ${formatNumber(t.term4)}</div>`;
      detailHtml += `<div style="color: var(--text-primary); font-weight: 700; margin-top: 4px;">&Delta;y = ${formatNumber(t.delta_y)}</div>`;
      detailHtml += `</div></div>`;
    }

    stepsHtml += `<div class="step-item">
      <div class="step-header">
        <h4><span class="step-num">${idx + 1}</span> ${escapeHtml(step.title)}</h4>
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
  if (num === undefined || num === null || isNaN(num)) return '0';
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
