// ═══════════════════════════════════════
// UTILITIES
// ═══════════════════════════════════════
const $ = s => document.querySelector(s);
const $$ = s => document.querySelectorAll(s);
const fmtN = (n, d=6) => parseFloat(Number(n).toFixed(d));
const fmtS = (n, d=6) => fmtN(n, d).toString();
function show(el) { el.style.display = ''; }
function hide(el) { el.style.display = 'none'; }

// ═══════════════════════════════════════
// PARTICLES
// ═══════════════════════════════════════
(function() {
  const c = $('#particles');
  for (let i = 0; i < 50; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    p.style.left = Math.random()*100+'%';
    p.style.top = Math.random()*100+'%';
    p.style.animationDelay = Math.random()*6+'s';
    p.style.animationDuration = (4+Math.random()*4)+'s';
    c.appendChild(p);
  }
})();

// ═══════════════════════════════════════
// THEME
// ═══════════════════════════════════════
$('#themeBtn').onclick = () => {
  const isDark = document.body.dataset.theme !== 'light';
  document.body.dataset.theme = isDark ? 'light' : 'dark';
  $('#themeIcon').innerHTML = isDark
    ? '<path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/>'
    : '<circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/>';
};

// ═══════════════════════════════════════
// TABS
// ═══════════════════════════════════════
$$('.tab-btn').forEach(btn => {
  btn.onclick = () => {
    $$('.tab-btn').forEach(b => b.className = 'tab-btn');
    $$('.tab-content').forEach(c => c.classList.remove('active'));
    const t = btn.dataset.tab;
    btn.classList.add('active-' + (t==='gauss'?'cyan':t==='lagrange'?'magenta':'green'));
    $('#tab-'+t).classList.add('active');
  };
});

// ═══════════════════════════════════════
// CONFETTI
// ═══════════════════════════════════════
function fireConfetti(color) {
  const canvas = $('#confetti-canvas');
  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth; canvas.height = window.innerHeight;
  const colors = color==='cyan' ? ['#00f0ff','#00d4e6','#00ff88','#fff'] :
                 color==='magenta' ? ['#ff00e5','#c026d3','#ff44cc','#fff'] :
                 ['#00ff88','#059669','#00cc6a','#fff'];
  const particles = [];
  for (let i=0;i<120;i++) particles.push({
    x:canvas.width/2, y:canvas.height/2,
    vx:(Math.random()-.5)*15, vy:(Math.random()-.5)*15-5,
    size:Math.random()*6+2, color:colors[Math.floor(Math.random()*colors.length)],
    life:1, decay:Math.random()*.02+.01, rot:Math.random()*360, rotS:(Math.random()-.5)*10
  });
  let frame=0;
  function anim() {
    ctx.clearRect(0,0,canvas.width,canvas.height);
    let alive=false;
    particles.forEach(p=>{
      if(p.life<=0)return; alive=true;
      p.x+=p.vx; p.y+=p.vy; p.vy+=.3; p.life-=p.decay; p.rot+=p.rotS;
      ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(p.rot*Math.PI/180);
      ctx.globalAlpha=p.life; ctx.fillStyle=p.color;
      ctx.fillRect(-p.size/2,-p.size/2,p.size,p.size*.6); ctx.restore();
    });
    frame++;
    if(alive&&frame<200) requestAnimationFrame(anim);
    else ctx.clearRect(0,0,canvas.width,canvas.height);
  }
  anim();
}

// ═══════════════════════════════════════
// SCIENTIFIC CALCULATOR
// ═══════════════════════════════════════
let calcVisible=false, calcDisplay='0', calcHistory='', calcMode='deg', calcShift=false, calcJustEval=false;

$('#logoBtn').onclick = () => { calcVisible=!calcVisible; $('#sciCalc').style.display=calcVisible?'':'none'; };
document.addEventListener('pointerdown', e => {
  if(!calcVisible) return;
  if($('#sciCalc').contains(e.target)) return;
  if($('#logoBtn').contains(e.target)) return;
  calcVisible=false; $('#sciCalc').style.display='none';
});

function calcSafeEval(expr, mode) {
  try {
    let e = expr.replace(/×/g,'*').replace(/÷/g,'/').replace(/−/g,'-').replace(/π/g,'('+Math.PI+')');
    e = e.replace(/asin\(/g,'Math.asin(').replace(/acos\(/g,'Math.acos(').replace(/atan\(/g,'Math.atan(');
    if(mode==='deg') { e=e.replace(/(?<![aA])sin\(/g,'__sD(').replace(/(?<![aA])cos\(/g,'__cD(').replace(/(?<![aA])tan\(/g,'__tD('); }
    else { e=e.replace(/(?<![aA])sin\(/g,'Math.sin(').replace(/(?<![aA])cos\(/g,'Math.cos(').replace(/(?<![aA])tan\(/g,'Math.tan('); }
    e=e.replace(/ln\(/g,'Math.log(').replace(/log\(/g,'Math.log10(').replace(/√\(/g,'Math.sqrt(').replace(/cbrt\(/g,'Math.cbrt(').replace(/exp\(/g,'Math.exp(');
    e=e.replace(/(\d+)!/g,'__f($1)').replace(/\^/g,'**');
    const s={Math,__sD:x=>Math.sin(x*Math.PI/180),__cD:x=>Math.cos(x*Math.PI/180),__tD:x=>Math.tan(x*Math.PI/180),__f:n=>{if(n<0||n>170)return NaN;let r=1;for(let i=2;i<=n;i++)r*=i;return r;}};
    const k=Object.keys(s),v=Object.values(s);
    const r=new Function(...k,`"use strict";return(${e});`)(...v);
    if(typeof r!=='number'||!Number.isFinite(r)) return 'Error';
    const str=parseFloat(r.toPrecision(12)).toString();
    return str.length>20?r.toExponential(8):str;
  } catch { return 'Error'; }
}
function calcDigit(v){if(calcJustEval&&/[0-9]/.test(v)){calcHistory=calcDisplay+' =';calcDisplay=v;calcJustEval=false;calcShift=false;}else if(calcJustEval&&v==='.'){calcHistory=calcDisplay+' =';calcDisplay='0.';calcJustEval=false;}else if(calcDisplay==='0'&&/[0-9]/.test(v))calcDisplay=v;else if(calcDisplay==='Error'){calcDisplay=v;calcHistory='';calcJustEval=false;}else calcDisplay+=v;calcShift=false;calcUI();}
function calcFunc(n){calcDisplay=(calcJustEval?n+'('+calcDisplay:(calcDisplay==='0'||calcDisplay==='Error')?n+'(':calcDisplay+n+'(');calcJustEval=false;calcShift=false;calcUI();}
function calcOper(o){if(calcJustEval){calcDisplay=calcDisplay+o;calcJustEval=false;}else{const l=calcDisplay.slice(-1);if(/[+\-×÷^(]/.test(l))calcDisplay=calcDisplay.slice(0,-1)+o;else calcDisplay+=o;}calcShift=false;calcUI();}
function calcEval(){if(!calcDisplay||calcDisplay==='0')return;const r=calcSafeEval(calcDisplay,calcMode);calcHistory=calcDisplay+' =';calcDisplay=r;calcJustEval=true;calcShift=false;calcUI();}
function calcBackspace(){if(calcJustEval||calcDisplay==='Error'){calcDisplay='0';calcJustEval=false;}else calcDisplay=calcDisplay.slice(0,-1)||'0';calcUI();}
function calcClearAll(){calcDisplay='0';calcHistory='';calcJustEval=false;calcShift=false;calcMode='deg';calcUI();}
function calcToggleMode(){calcMode=calcMode==='deg'?'rad':'deg';calcUI();}
function calcToggleShift(){calcShift=!calcShift;calcUI();}
function calcParen(c){calcDisplay=(calcJustEval||calcDisplay==='0'||calcDisplay==='Error')?c:calcDisplay+c;calcJustEval=false;calcUI();}
function calcConst(v){calcDisplay=(calcJustEval||calcDisplay==='0'||calcDisplay==='Error')?v:calcDisplay+v;calcJustEval=false;calcShift=false;calcUI();}
function calcSquare(){const v=parseFloat(calcDisplay);if(isNaN(v))return;calcDisplay=fmtS(v*v,12);calcHistory=fmtS(v)+'^2 = '+calcDisplay;calcJustEval=true;calcUI();}
function calcFact(){const n=parseInt(calcDisplay);if(n<0||n>170||isNaN(n)){calcDisplay='Error';calcUI();return;}let r=1;for(let i=2;i<=n;i++)r*=i;calcDisplay=fmtS(r,12);calcHistory=n+'! = '+calcDisplay;calcJustEval=true;calcUI();}
function calcRecip(){const v=parseFloat(calcDisplay);if(isNaN(v)||v===0){calcDisplay='Error';calcUI();return;}calcDisplay=fmtS(1/v,12);calcHistory='1/('+v+') = '+calcDisplay;calcJustEval=true;calcUI();}
function calcPct(){const v=parseFloat(calcDisplay);if(isNaN(v))return;calcDisplay=fmtS(v/100,12);calcJustEval=true;calcUI();}
function calcSign(){if(calcDisplay==='0'||calcDisplay==='Error')return;calcDisplay=calcDisplay.startsWith('−')?calcDisplay.slice(1):'−'+calcDisplay;calcUI();}
function calcUI(){$('#calcDisplay').textContent=calcDisplay.length>20?'…'+calcDisplay.slice(-16):calcDisplay;$('#calcHistory').textContent=calcHistory;}

function buildCalcGrid(){
  const sh=calcShift;
  const btns=[
    [sh?'2nd':'Shift','calc-fn',calcToggleShift],[calcMode.toUpperCase(),'calc-mode',calcToggleMode],
    [sh?'sin-1':'sin','calc-fn',()=>calcFunc(sh?'asin':'sin')],[sh?'cos-1':'cos','calc-fn',()=>calcFunc(sh?'acos':'cos')],
    [sh?'tan-1':'tan','calc-fn',()=>calcFunc(sh?'atan':'tan')],[sh?'10^x':'log','calc-fn',()=>calcFunc(sh?'10^(':'log')],
    [sh?'e^x':'ln','calc-fn',()=>calcFunc(sh?'exp':'ln')],['sqrt','calc-fn',()=>calcFunc('sqrt')],
    ['x^2','calc-fn',calcSquare],[sh?'x^3':'x^y','calc-fn',()=>{if(sh)calcFunc('cbrt');else calcOper('^');}],
    ['n!','calc-fn',calcFact],['1/x','calc-fn',calcRecip],
    ['pi','calc-const',()=>calcConst('pi')],['e','calc-const',()=>calcConst('e')],
    ['(','',()=>calcParen('(')],[')','',()=>calcParen(')')],
    ['7','calc-num',()=>calcDigit('7')],['8','calc-num',()=>calcDigit('8')],['9','calc-num',()=>calcDigit('9')],['÷','calc-op',()=>calcOper('÷')],
    ['4','calc-num',()=>calcDigit('4')],['5','calc-num',()=>calcDigit('5')],['6','calc-num',()=>calcDigit('6')],['x','calc-op',()=>calcOper('x')],
    ['1','calc-num',()=>calcDigit('1')],['2','calc-num',()=>calcDigit('2')],['3','calc-num',()=>calcDigit('3')],['-','calc-op',()=>calcOper('-')],
    ['.','calc-num',()=>calcDigit('.')],['0','calc-num',()=>calcDigit('0')],['%','calc-fn',calcPct],['+','calc-op',()=>calcOper('+')],
    ['+/-','calc-num',calcSign],['C','calc-clear',calcClearAll],['del','calc-clear',calcBackspace],['=','calc-eq',calcEval],
  ];
  const g=$('#calcGrid'); g.innerHTML='';
  btns.forEach(([label,cls,fn])=>{
    const b=document.createElement('button'); b.className='calc-btn '+cls; b.textContent=label;
    b.onclick=()=>{fn();buildCalcGrid();}; g.appendChild(b);
  });
}
buildCalcGrid();

document.addEventListener('keydown',e=>{
  if(!calcVisible)return;
  if(/^[0-9]$/.test(e.key)){calcDigit(e.key);buildCalcGrid();}
  else if(e.key==='.'){calcDigit('.');buildCalcGrid();}
  else if(e.key==='+'){calcOper('+');buildCalcGrid();}
  else if(e.key==='-'){calcOper('-');buildCalcGrid();}
  else if(e.key==='*'){calcOper('x');buildCalcGrid();}
  else if(e.key==='/'){e.preventDefault();calcOper('÷');buildCalcGrid();}
  else if(e.key==='Enter'||e.key==='='){e.preventDefault();calcEval();buildCalcGrid();}
  else if(e.key==='Backspace'){calcBackspace();buildCalcGrid();}
  else if(e.key==='Escape'){calcClearAll();buildCalcGrid();}
});

// ═══════════════════════════════════════
// GAUSS ELIMINATION
// ═══════════════════════════════════════
let gaussN=3, gaussMatrix=[[0,0,0],[0,0,0],[0,0,0]], gaussB=[0,0,0];
const gaussEx=[
  {l:'2x2 Linear',n:2,m:[[1,2],[3,1]],b:[5,10]},
  {l:'3x3 Mixed',n:3,m:[[2,1,-1],[-3,-1,2],[-2,1,2]],b:[8,-11,-3]},
  {l:'3x3 Diagonal',n:3,m:[[1,0,0],[2,1,0],[0,1,3]],b:[6,11,15]},
  {l:'4x4 Mixed',n:4,m:[[2,1,1,1],[4,-6,0,0],[-2,7,2,0],[4,-3,-1,-1]],b:[5,-2,9,3]},
  {l:'5x5 Diag Dom',n:5,m:Array.from({length:5},(_,i)=>Array.from({length:5},(__,j)=>i===j?10:1)),b:[15,15,15,15,15]},
];
(function(){
  const el=$('#gaussExamples');
  gaussEx.forEach(ex=>{
    const b=document.createElement('button'); b.className='btn btn-sm btn-cyan'; b.textContent='⚡ '+ex.l;
    b.onclick=()=>{gaussN=ex.n;gaussMatrix=ex.m.map(r=>[...r]);gaussB=[...ex.b];buildGaussMatrix();updateGaussSel();};
    el.appendChild(b);
  });
})();
function updateGaussSel(){$$('#gaussSizeSelector .size-btn').forEach(b=>b.classList.toggle('active',parseInt(b.dataset.size)===gaussN));}
$$('#gaussSizeSelector .size-btn').forEach(btn=>{btn.onclick=()=>{gaussN=parseInt(btn.dataset.size);gaussMatrix=Array.from({length:gaussN},()=>Array(gaussN).fill(0));gaussB=Array(gaussN).fill(0);updateGaussSel();buildGaussMatrix();$('#gaussResults').innerHTML='';};});

function buildGaussMatrix(){
  const el=$('#gaussMatrix');
  el.style.gridTemplateColumns=`repeat(${gaussN},70px) 4px repeat(1,70px)`;
  el.innerHTML='';
  for(let i=0;i<gaussN;i++) for(let j=0;j<=gaussN;j++){
    const w=document.createElement('div'); if(j===gaussN)w.className='divider-col';
    const inp=document.createElement('input');inp.type='number';inp.step='any';inp.className='matrix-input';
    inp.value=j===gaussN?(gaussB[i]||''):(gaussMatrix[i]?.[j]||'');inp.placeholder='0';
    const row=i,col=j;
    inp.oninput=()=>{const v=parseFloat(inp.value)||0;if(col===gaussN)gaussB[row]=v;else gaussMatrix[row][col]=v;};
    w.appendChild(inp);el.appendChild(w);
  }
}
buildGaussMatrix();

function gaussClear(){gaussMatrix=Array.from({length:gaussN},()=>Array(gaussN).fill(0));gaussB=Array(gaussN).fill(0);buildGaussMatrix();$('#gaussResults').innerHTML='';hide($('#gaussError'));}
async function gaussCalculate(){
  const btn=$('#gaussCalcBtn');btn.textContent='Computing...';btn.disabled=true;hide($('#gaussError'));
  try{
    const res=await fetch('/api/gauss',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({matrix:gaussMatrix,b:gaussB})});
    const data=await res.json();
    if(!res.ok){show($('#gaussError'));$('#gaussError').innerHTML='&#9888; '+data.error;}
    else{fireConfetti('cyan');renderGauss(data);}
  }catch(e){show($('#gaussError'));$('#gaussError').innerHTML='&#9888; Network error';}
  btn.innerHTML='&#9654; Calculate';btn.disabled=false;
}

function renderGauss(r){
  const cl=r.conditionNumber===Infinity?'Singular':r.conditionNumber>1e10?'Extremely Ill-Conditioned':r.conditionNumber>1e4?'Ill-Conditioned':r.conditionNumber>100?'Moderately Conditioned':'Well-Conditioned';
  let h=`<div class="glass-card glow-cyan" style="margin-bottom:16px;animation:fadeIn .4s"><div class="section-title cyan">&#10003; Solution</div>
  <div style="display:flex;flex-wrap:wrap;gap:12px">${r.solution.map((v,i)=>`<div class="info-card" style="flex:1;min-width:100px;text-align:center;border-color:rgba(0,240,255,.3)"><div class="info-label">${r.variables[i]}</div><div class="result-value cyan">${fmtS(v,6)}</div></div>`).join('')}</div></div>
  <div class="glass-card" style="margin-bottom:16px"><div class="section-title cyan">&#128737; Analysis</div><div class="info-grid">
  <div class="info-card"><div class="info-label">Condition Number</div><div class="info-value">${r.conditionNumber===Infinity?'∞':fmtS(r.conditionNumber,6)}</div><div class="info-sub">${cl}</div></div>
  <div class="info-card"><div class="info-label">Matrix Norm ||A||_F</div><div class="info-value">${fmtS(r.matrixNorm,6)}</div></div>
  <div class="info-card"><div class="info-label">Residual ||Ax-b||_2</div><div class="info-value">${fmtS(r.residualNorm,6)}</div></div></div></div>
  <div class="glass-card" style="margin-bottom:16px"><div class="section-title cyan">&#128202; Properties</div><div class="info-grid">
  <div class="info-card"><div class="info-label">Determinant</div><div class="info-value">${fmtS(r.determinant,6)}</div></div>
  <div class="info-card"><div class="info-label">Trace</div><div class="info-value">${fmtS(r.trace,6)}</div></div>
  <div class="info-card"><div class="info-label">Symmetric</div><div class="info-value">${r.isSymmetric?'Yes':'No'}</div></div></div></div>
  <div class="glass-card" style="margin-bottom:16px"><div class="section-title" style="color:var(--green)">&#127919; Verification</div>
  ${r.solution.map((_,i)=>{const lhs=gaussMatrix[i].reduce((s,c,j)=>s+c*r.solution[j],0);const err=Math.abs(lhs-gaussB[i]);const ok=err<1e-8;return`<div class="verify-row ${ok?'ok':'err'}"><span>${ok?'&#10003;':'&#10007;'}</span><span>Eq${i+1}: ${fmtS(lhs,6)} ${ok?'≈':'≠'} ${fmtS(gaussB[i],6)} (err: ${err.toExponential(2)})</span></div>`;}).join('')}</div>
  <div class="glass-card"><div class="section-title cyan">&#128220; Steps (${r.steps.length+r.backSubstitution.length})</div>
  ${r.steps.map((s,i)=>`<div class="accordion-item"><button class="accordion-trigger" onclick="this.parentElement.classList.toggle('open')"><span class="acc-badge cyan">${i+1}</span><span style="color:var(--cyan)">${s.title}</span><span class="acc-arrow">▼</span></button><div class="accordion-body"><p style="font-size:13px;color:var(--text-dim);margin-bottom:8px">${s.description}</p><div style="overflow-x:auto"><table class="data-table"><tr>${s.matrix[0].map((_,c)=>`<th>${c<r.solution.length?'x'+(c+1):'b'}</th>`).join('')}</tr>${s.matrix.map((row,ri)=>`<tr>${row.map((v,ci)=>`<td style="${ri===ci&&ci<r.solution.length?'color:var(--cyan);font-weight:700':''}">${fmtS(v,4)}</td>`).join('')}</tr>`).join('')}</table></div></div></div>`).join('')}
  ${r.backSubstitution.map((s,i)=>`<div class="accordion-item"><button class="accordion-trigger" onclick="this.parentElement.classList.toggle('open')"><span class="acc-badge green">${r.steps.length+i+1}</span><span style="color:var(--green)">${s.title}</span><span class="acc-arrow">▼</span></button><div class="accordion-body"><p style="font-size:13px;color:var(--text-dim)">${s.description}</p><div class="info-card" style="text-align:center;margin-top:8px;border-color:rgba(0,255,136,.2)"><div class="result-value green">${fmtS(s.value,6)}</div></div></div></div>`).join('')}</div>`;
  $('#gaussResults').innerHTML=h;
}

// ═══════════════════════════════════════
// LAGRANGE INTERPOLATION
// ═══════════════════════════════════════
let lagN=3, lagPts=[[0,0],[0,0],[0,0]], lagChart=null;
const lagEx=[
  {l:'2pt Linear',n:2,p:[[1,2],[3,8]],x:2},
  {l:'3pt e^x',n:3,p:[[0,1],[1,2.718],[2,7.389]],x:1.5},
  {l:'3pt x^2',n:3,p:[[1,1],[2,4],[3,9]],x:2.5},
  {l:'4pt x^3',n:4,p:[[1,1],[2,8],[3,27],[4,64]],x:2.5},
  {l:'5pt sin',n:5,p:[[0,0],[0.524,0.5],[1.047,0.866],[1.571,1],[2.094,0.866]],x:0.785},
  {l:'6pt Runge',n:6,p:[[-1,0.038],[-0.6,0.1],[-0.2,0.5],[0.2,0.5],[0.6,0.1],[1,0.038]],x:0},
];
(function(){const el=$('#lagrangeExamples');lagEx.forEach(ex=>{const b=document.createElement('button');b.className='btn btn-sm btn-magenta';b.textContent='⚡ '+ex.l;b.onclick=()=>{lagN=ex.n;lagPts=ex.p.map(p=>[...p]);$('#lagrangeX').value=ex.x;buildLagPts();updateLagSel();};el.appendChild(b);});})();
function updateLagSel(){$$('#lagrangeSizeSelector .size-btn').forEach(b=>b.classList.toggle('active',parseInt(b.dataset.size)===lagN));}
$$('#lagrangeSizeSelector .size-btn').forEach(btn=>{btn.onclick=()=>{lagN=parseInt(btn.dataset.size);lagPts=Array.from({length:lagN},()=>[0,0]);updateLagSel();buildLagPts();$('#lagrangeResults').innerHTML='';};});

function buildLagPts(){
  const el=$('#lagrangePoints');el.innerHTML='';
  for(let i=0;i<lagN;i++){
    const row=document.createElement('div');row.style.cssText='display:flex;align-items:center;gap:8px;margin-bottom:6px';
    row.innerHTML=`<span style="color:var(--magenta);font-size:11px;font-weight:700;padding:2px 8px;border:1px solid rgba(255,0,229,.2);border-radius:6px">P${i+1}</span>(<span style="color:var(--text-dim);font-size:12px">x:</span><input type="number" step="any" class="matrix-input" style="width:90px" value="${lagPts[i][0]||''}">,<span style="color:var(--text-dim);font-size:12px">y:</span><input type="number" step="any" class="matrix-input" style="width:90px" value="${lagPts[i][1]||''}">)`;
    const inputs=row.querySelectorAll('input');const idx=i;
    inputs[0].oninput=()=>lagPts[idx][0]=parseFloat(inputs[0].value)||0;
    inputs[1].oninput=()=>lagPts[idx][1]=parseFloat(inputs[1].value)||0;
    el.appendChild(row);
  }
}
buildLagPts();

function lagrangeClear(){lagPts=Array.from({length:lagN},()=>[0,0]);buildLagPts();$('#lagrangeX').value='';$('#lagrangeResults').innerHTML='';hide($('#lagrangeError'));}
async function lagrangeCalculate(){
  const xEval=parseFloat($('#lagrangeX').value);
  if(isNaN(xEval)){show($('#lagrangeError'));$('#lagrangeError').innerHTML='&#9888; Enter x value.';return;}
  const btn=$('#lagrangeCalcBtn');btn.textContent='Computing...';btn.disabled=true;hide($('#lagrangeError'));
  try{
    const res=await fetch('/api/lagrange',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({points:lagPts,x_eval:xEval})});
    const data=await res.json();
    if(!res.ok){show($('#lagrangeError'));$('#lagrangeError').innerHTML='&#9888; '+data.error;}
    else{fireConfetti('magenta');renderLagrange(data);}
  }catch(e){show($('#lagrangeError'));$('#lagrangeError').innerHTML='&#9888; Network error';}
  btn.innerHTML='&#9654; Calculate';btn.disabled=false;
}
function renderLagrange(r){
  const isI=r.xEval>=r.interpolationRange[0]&&r.xEval<=r.interpolationRange[1];
  let h=`<div class="glass-card glow-magenta" style="margin-bottom:16px;animation:fadeIn .4s"><div class="section-title magenta">&#10003; Result</div>
  <div class="info-card" style="text-align:center;border-color:rgba(255,0,229,.3);padding:20px"><div class="info-label">P(${fmtS(r.xEval,4)}) =</div><div class="result-value magenta">${fmtS(r.total,10)}</div><span class="badge ${isI?'green':'cyan'}" style="margin-top:8px">${isI?'&#10003; Interpolation':'&#9888; Extrapolation'}</span></div></div>
  <div class="glass-card" style="margin-bottom:16px"><div class="section-title magenta">&#128200; Curve</div><div class="chart-container"><canvas id="lagChart"></canvas></div></div>
  <div class="glass-card" style="margin-bottom:16px"><div class="section-title magenta">&#128202; Basis Summary</div><div style="overflow-x:auto;border-radius:8px;border:1px solid var(--glass-border)"><table class="data-table"><tr><th>i</th><th>x_i</th><th>y_i</th><th>L_i(x)</th><th>Contrib</th><th>Cumulative</th></tr>
  ${r.basisTable.map(row=>`<tr><td>${row.i}</td><td>${fmtS(row.xi,4)}</td><td>${fmtS(row.yi,4)}</td><td style="color:var(--magenta)">${fmtS(row.liValue,8)}</td><td style="color:var(--cyan)">${fmtS(row.contribution,8)}</td><td style="color:var(--green);font-weight:700">${fmtS(row.cumulativeSum,8)}</td></tr>`).join('')}</table></div></div>
  <div class="glass-card"><div class="section-title magenta">&#128220; Basis Details</div>
  ${r.basisResults.map((b,i)=>`<div class="accordion-item"><button class="accordion-trigger" onclick="this.parentElement.classList.toggle('open')"><span class="acc-badge" style="color:var(--magenta);border-color:rgba(255,0,229,.3)">${i+1}</span><span style="color:var(--magenta)">${b.title}</span><span class="acc-arrow">▼</span></button><div class="accordion-body"><pre style="font-size:13px;color:var(--text-dim);white-space:pre-wrap;font-family:monospace;line-height:1.6">${b.description}</pre><div class="info-grid" style="margin-top:10px"><div class="info-card" style="text-align:center"><div class="info-label">L_${b.i}(${fmtS(r.xEval,4)})</div><div class="info-value" style="color:var(--magenta)">${fmtS(b.liValue,8)}</div></div><div class="info-card" style="text-align:center"><div class="info-label">Contribution</div><div class="info-value" style="color:var(--cyan)">${fmtS(b.contribution,8)}</div></div></div></div></div>`).join('')}</div>`;
  $('#lagrangeResults').innerHTML=h;
  const ctx=document.getElementById('lagChart');if(lagChart)lagChart.destroy();
  lagChart=new Chart(ctx,{type:'scatter',data:{datasets:[
    {label:'Curve',data:r.plotX.map((x,i)=>({x,y:r.plotY[i]})),showLine:true,borderColor:'#ff00e5',borderWidth:2,pointRadius:0,tension:.2},
    {label:'Points',data:r.dataXs.map((x,i)=>({x,y:r.dataYs[i]})),backgroundColor:'#00f0ff',pointRadius:6},
    {label:'Eval',data:[{x:r.xEval,y:r.total}],backgroundColor:'#ffd700',pointRadius:8,pointStyle:'triangle'},
  ]},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{labels:{color:'#8888aa',font:{size:11}}}},scales:{x:{grid:{color:'rgba(255,255,255,.06)'},ticks:{color:'#666688',font:{size:10}}},y:{grid:{color:'rgba(255,255,255,.06)'},ticks:{color:'#666688',font:{size:10}}}}}});
}

// ═══════════════════════════════════════
// TAYLOR METHOD
// ═══════════════════════════════════════
let tChart=null;
const tEx=[
  {l:"f=y",f:'y',x0:'0',y0:'1',h:'0.1',t:'1'},{l:"f=x+y",f:'x+y',x0:'0',y0:'1',h:'0.1',t:'0.5'},
  {l:"f=x*y",f:'x*y',x0:'0',y0:'2',h:'0.1',t:'1'},{l:"f=sin(x)+y",f:'sin(x)+y',x0:'0',y0:'1',h:'0.1',t:'1'},
  {l:"f=x^2+y",f:'x^2+y',x0:'0',y0:'0',h:'0.1',t:'1'},{l:"f=-y",f:'-y',x0:'0',y0:'1',h:'0.1',t:'2'},
  {l:"f=x-y",f:'x-y',x0:'0',y0:'1',h:'0.1',t:'1'},{l:"f=exp(x)+y",f:'exp(x)+y',x0:'0',y0:'0',h:'0.1',t:'1'},
];
(function(){const el=$('#taylorExamples');tEx.forEach(ex=>{const b=document.createElement('button');b.className='btn btn-sm btn-green';b.textContent='⚡ '+ex.l;b.onclick=()=>{$('#taylorF').value=ex.f;$('#taylorX0').value=ex.x0;$('#taylorY0').value=ex.y0;$('#taylorH').value=ex.h;$('#taylorTarget').value=ex.t;};el.appendChild(b);});})();

function taylorClear(){$('#taylorF').value='';['taylorX0','taylorY0','taylorH','taylorTarget'].forEach(id=>$('#'+id).value='');$('#taylorResults').innerHTML='';hide($('#taylorError'));}
function seClient(expr,x,y){try{let e=expr.replace(/\^/g,'**').replace(/sqrt/g,'Math.sqrt').replace(/exp/g,'Math.exp').replace(/sin/g,'Math.sin').replace(/cos/g,'Math.cos').replace(/tan/g,'Math.tan').replace(/log/g,'Math.log');const ns={x,y,Math};const f=new Function(...Object.keys(ns),`return(${e});`);const r=f(...Object.values(ns));return(typeof r==='number'&&Number.isFinite(r))?r:0;}catch{return 0;}}

async function taylorCalculate(){
  const fExpr=$('#taylorF').value.trim();const x0=parseFloat($('#taylorX0').value);const y0=parseFloat($('#taylorY0').value);const h=parseFloat($('#taylorH').value);const target=parseFloat($('#taylorTarget').value);
  if(!fExpr){show($('#taylorError'));$('#taylorError').innerHTML='&#9888; Enter f(x,y).';return;}
  if([x0,y0,h,target].some(isNaN)){show($('#taylorError'));$('#taylorError').innerHTML='&#9888; Fill all fields.';return;}
  const btn=$('#taylorCalcBtn');btn.textContent='Computing...';btn.disabled=true;hide($('#taylorError'));
  try{
    const res=await fetch('/api/taylor',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({f:fExpr,x0,y0,h,x_target:target})});
    const data=await res.json();
    if(!res.ok){show($('#taylorError'));$('#taylorError').innerHTML='&#9888; '+data.error;}
    else{fireConfetti('green');renderTaylor(data,fExpr);}
  }catch(e){show($('#taylorError'));$('#taylorError').innerHTML='&#9888; Network error';}
  btn.innerHTML='&#9654; Calculate';btn.disabled=false;
}

function renderTaylor(r,fExpr){
  let ex=r.x0,ey=r.y0;const absH=r.h;const dir=r.target>r.x0?1:-1;const stepH=absH*dir;
  const euler=[];euler.push({s:0,x:ex,ty:r.table[0]?.y??ey,ey});
  let it=0;
  while((dir===1&&ex<r.target-absH*.001)||(dir===-1&&ex>r.target+absH*.001)){it++;if(it>10000)break;ey+=stepH*seClient(fExpr,ex,ey);ex+=stepH;if(!Number.isFinite(ey))break;const tr=r.table.find(row=>Math.abs(row.x-ex)<absH*.01);euler.push({s:it,x:+ex.toFixed(10),ty:+(tr?.y??NaN).toFixed(10),ey:+ey.toFixed(10)});}

  let h=`<div class="glass-card glow-green" style="margin-bottom:16px;animation:fadeIn .4s"><div class="section-title green">&#10003; Result</div>
  <div class="info-card" style="text-align:center;border-color:rgba(0,255,136,.3);padding:20px"><div class="info-label">y(${fmtS(r.finalX,4)}) =</div><div class="result-value green">${fmtS(r.finalY,10)}</div><div style="font-size:12px;color:var(--text-dim);margin-top:8px">Iterations: ${r.iterations} | h = ${fmtS(r.h,6)}</div></div></div>
  <div class="glass-card" style="margin-bottom:16px"><div class="section-title green">&#128202; Iteration Table</div><div style="overflow-x:auto;max-height:400px;overflow-y:auto;border-radius:8px;border:1px solid var(--glass-border)"><table class="data-table"><tr><th>Step</th><th>x</th><th>y</th><th>y'</th><th>y''</th><th>y'''</th><th>y''''</th></tr>
  ${r.table.map(row=>`<tr><td>${row.step}</td><td>${fmtS(row.x,6)}</td><td style="color:var(--green);font-weight:700">${fmtS(row.y,8)}</td><td>${fmtS(row.yPrime,6)}</td><td>${fmtS(row.yDoublePrime,6)}</td><td>${fmtS(row.yTriplePrime,6)}</td><td>${fmtS(row.yFourthPrime,6)}</td></tr>`).join('')}</table></div></div>`;

  if(euler.length>1){
    h+=`<div class="glass-card" style="margin-bottom:16px"><div class="section-title" style="color:var(--gold)">&#128260; Euler Comparison</div><div style="overflow-x:auto;max-height:300px;overflow-y:auto;border-radius:8px;border:1px solid var(--glass-border)"><table class="data-table"><tr><th>Step</th><th>x</th><th style="color:var(--green)">Taylor</th><th style="color:var(--magenta)">Euler</th><th>|Diff|</th></tr>
    ${euler.slice(0,50).map(row=>`<tr><td>${row.s}</td><td>${fmtS(row.x,6)}</td><td style="color:var(--green)">${Number.isFinite(row.ty)?fmtS(row.ty,8):'—'}</td><td style="color:var(--magenta)">${fmtS(row.ey,8)}</td><td>${Number.isFinite(row.ty)?fmtS(Math.abs(row.ty-row.ey),8):'—'}</td></tr>`).join('')}</table></div><div class="chart-container" style="margin-top:16px;height:280px"><canvas id="tChart"></canvas></div></div>`;
  }

  h+=`<div class="glass-card"><div class="section-title green">&#128220; Steps (${r.steps.length})</div>
  ${r.steps.map((s,i)=>`<div class="accordion-item"><button class="accordion-trigger" onclick="this.parentElement.classList.toggle('open')"><span class="acc-badge green">${i+1}</span><span style="color:var(--green)">${s.title}</span><span class="acc-arrow">▼</span></button><div class="accordion-body"><pre style="font-size:13px;color:var(--text-dim);white-space:pre-wrap;font-family:monospace;line-height:1.6">${s.description}</pre>
  ${s.terms?`<div class="info-grid" style="margin-top:10px"><div class="info-card"><div class="info-label">h*y'</div><div class="info-value" style="color:var(--green)">${fmtS(s.terms.term1,8)}</div></div><div class="info-card"><div class="info-label">h^2/2*y''</div><div class="info-value" style="color:var(--green)">${fmtS(s.terms.term2,8)}</div></div><div class="info-card"><div class="info-label">h^3/6*y'''</div><div class="info-value" style="color:var(--green)">${fmtS(s.terms.term3,8)}</div></div><div class="info-card"><div class="info-label">h^4/24*y''''</div><div class="info-value" style="color:var(--green)">${fmtS(s.terms.term4,8)}</div></div><div class="info-card" style="border-color:rgba(0,255,136,.2);grid-column:span 2"><div class="info-label">Delta y</div><div class="info-value" style="color:var(--green);font-size:18px">${fmtS(s.terms.deltaY,8)}</div></div></div>`:''}</div></div>`).join('')}</div>`;

  $('#taylorResults').innerHTML=h;
  if(euler.length>1){const ctx2=document.getElementById('tChart');if(!ctx2)return;if(tChart)tChart.destroy();const cd=euler.filter(s=>Number.isFinite(s.ty));
  tChart=new Chart(ctx2,{type:'line',data:{labels:cd.map(s=>s.s),datasets:[{label:'Taylor',data:cd.map(s=>s.ty),borderColor:'#00ff88',borderWidth:2,pointRadius:2,tension:.1},{label:'Euler',data:cd.map(s=>s.ey),borderColor:'#ff00e5',borderWidth:2,pointRadius:2,tension:.1,borderDash:[5,5]}]},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{labels:{color:'#8888aa',font:{size:11}}}},scales:{x:{grid:{color:'rgba(255,255,255,.06)'},ticks:{color:'#666688'}},y:{grid:{color:'rgba(255,255,255,.06)'},ticks:{color:'#666688'}}}}});}
}
