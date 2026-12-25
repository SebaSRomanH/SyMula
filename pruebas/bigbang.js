// Big Bang: la gravedad por malla (FFT) debe dar la fuerza de Poisson, un universo sin granitos debe quedar parejo
// y uno con granitos pequeños debe crecer como dice la teoría lineal, δ ∝ e^{s t} con s = (−H + √(H² + 4C))/2.
"use strict";
const {read, build, check} = require("./util");
const S = read("bigbang.html");
const M = build([S.slice(S.indexOf("// @fisica"), S.indexOf("// @fin-fisica"))],
  "G, NP, C, H, GROW, initial, deposit, field, step, rmsDelta, wrap, paint");

module.exports = function(){
  // 1) Poisson: para δ = cos(2π x), ∇²φ = C δ da a_x = −(C/k) sin(k x), con k = 2π
  {
    const d = new Float64Array(M.NP), ax = new Float64Array(M.NP), ay = new Float64Array(M.NP), k = 2*Math.PI;
    for (let j = 0; j < M.G; j++) for (let i = 0; i < M.G; i++) d[j*M.G + i] = Math.cos(k*i/M.G);
    M.field(d, ax, ay);
    const i = 5, want = -(M.C/k)*Math.sin(k*i/M.G);
    check("Big Bang", "Poisson por FFT: a_x en una onda de densidad", ax[3*M.G + i], want, 1e-9);
    let my = 0; for (const v of ay) my = Math.max(my, Math.abs(v));
    check("Big Bang", "Poisson por FFT: sin fuerza en y", 1 + my, 1, 1e-9);
  }
  // 2) el reparto CIC conserva la masa
  {
    const st = M.initial(7, 0.15), rho = new Float64Array(M.NP); M.deposit(st, rho);
    let s = 0; for (const v of rho) s += v;
    check("Big Bang", "la masa total se conserva al repartirla en la malla", s, M.NP, 1e-9);
  }
  // 3) sin granitos el universo queda parejo: δ = 0 después de 200 pasos
  {
    const st = M.initial(7, 0); for (let n = 0; n < 200; n++) M.step(st, 0.025);
    check("Big Bang", "sin granitos no se forma nada (rms δ)", 1 + M.rmsDelta(st), 1, 1e-9);
  }
  // 4) crecimiento lineal: la onda más larga, chica, crece como e^{s t} entre t = 0 y t = 2
  //    (la malla agrega ~2 % en esta onda y algo más en las cortas: efecto conocido de partícula-malla)
  {
    const st = M.initial(1, 0), k = 2*Math.PI*1, eps = 0.001/k;
    for (let p = 0; p < M.NP; p++){ const q = ((p % M.G) + 0.5)/M.G, psi = eps*Math.sin(k*q); st.px[p] = M.wrap(q + psi); st.vx[p] = M.GROW*psi; }
    const d0 = M.rmsDelta(st);
    for (let n = 0; n < 80; n++) M.step(st, 0.025);
    const g = M.rmsDelta(st)/d0;
    console.log(`      crecimiento medido ${g.toFixed(3)}, teoría ${Math.exp(M.GROW*2).toFixed(3)}`);
    check("Big Bang", "crecimiento lineal de una onda de densidad (e^{s t})", g, Math.exp(M.GROW*2), 0.05);
  }
  // 6) el dedo pinta un granito: en un universo parejo queda más materia justo donde pasó
  {
    const st = M.initial(1, 0), rho = new Float64Array(M.NP); M.paint(st, 0.5, 0.5);
    M.deposit(st, rho); const c = (M.G/2)*M.G + M.G/2;
    let far = 0; for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) far += rho[j*M.G + i]/16;
    console.log(`      densidad donde pasó el dedo ${((rho[c] + rho[c-1] + rho[c-M.G] + rho[c-M.G-1])/4).toFixed(2)}, lejos ${far.toFixed(2)}`);
    check("Big Bang", "el dedo deja más materia donde pasa (más de 1,2 veces)", Math.min(1.2, (rho[c] + rho[c-1] + rho[c-M.G] + rho[c-M.G-1])/4), 1.2, 1e-9);
    check("Big Bang", "lejos del dedo todo sigue parejo", far, 1, 1e-6);
  }
  // 7) el dedo como masa atrae el gas: un universo parejo se junta alrededor del dedo
  {
    const st = M.initial(1, 0), pull = {x:0.25, y:0.75}, rho = new Float64Array(M.NP);
    for (let n = 0; n < 60; n++) M.step(st, 0.025, pull);
    M.deposit(st, rho); const i = Math.floor(0.25*M.G), j = Math.floor(0.75*M.G);
    const v = (rho[j*M.G + i] + rho[j*M.G + i - 1] + rho[(j-1)*M.G + i] + rho[(j-1)*M.G + i - 1])/4;
    console.log(`      densidad junto al dedo tras 1,5 unidades de tiempo: ${v.toFixed(1)} veces el promedio`);
    check("Big Bang", "el dedo atrae el gas (más de 3 veces la densidad media)", Math.min(3, v), 3, 1e-9);
  }
  // 5) con los granitos de la página se forman grumos (δ máximo > 7) hacia la etapa de galaxias
  {
    const st = M.initial(3, 0.15); for (let n = 0; n < 320; n++) M.step(st, 0.025);
    const rho = new Float64Array(M.NP); M.deposit(st, rho); let mx = 0; for (const v of rho) mx = Math.max(mx, v);
    console.log(`      densidad máxima en t = 8: ${mx.toFixed(1)} veces el promedio`);
    check("Big Bang", "con granitos se forman grumos densos (más de 7 veces el promedio)", Math.min(mx, 7), 7, 1e-9);
  }
};
