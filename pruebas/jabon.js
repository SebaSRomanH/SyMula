// Película de jabón: el alambre pasa por los puntos de control y se cierra; sobre un círculo plano la película es el
// disco plano; con ondas chicas coincide con la solución armónica A·r^n·sin(nθ); el área final del alambre de
// ejemplo coincide con la de un cálculo independiente (Python, malla más fina) y la curvatura media cae a casi cero.
"use strict";
const {read, build, check} = require("./util");
const S0 = read("jabon.html");
const M = build([S0.slice(S0.indexOf("// @fisica"), S0.indexOf("// @fin-fisica"))], "K, P, DR, DY, cr, wire, makeMesh, setBoundary, cone, weights, sweep, measure");

function relax(S, sweeps){ for (let i = 0; i < sweeps; i++){ if (i%20 === 0) M.weights(S); M.sweep(S); } M.weights(S); return M.measure(S); }
function shape(v){ Object.assign(M.P, {n:3, A:0, B:0, m:6, ph:0, eps:0, k:2}, v); M.DR.fill(0); M.DY.fill(0); }

module.exports = function(){
  // 1) los puntos de control se respetan y la curva cierra
  shape({A:.3, B:.1, eps:.1});
  M.DR[2] = .25; M.DY[5] = -.4;
  const t2 = 2*2*Math.PI/M.K, t5 = 5*2*Math.PI/M.K, p2 = M.wire(t2), p5 = M.wire(t5);
  check("Jabón", "radio en el punto de control 2", Math.hypot(p2[0], p2[2]), 1 + .1*Math.cos(2*t2) + .25, 1e-12);
  check("Jabón", "altura en el punto de control 5", p5[1], .3*Math.sin(3*t5) + .1*Math.cos(6*t5) - .4, 1e-12);
  const a = M.wire(0), b = M.wire(2*Math.PI);
  check("Jabón", "el alambre se cierra (1 + distancia entre t = 0 y t = 2π)", 1 + Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), 1, 1e-12);

  // 2) círculo plano: la película es el disco plano (área del polígono de 112 lados)
  shape({});
  let S = M.makeMesh(28, 112); M.cone(S);
  let r = relax(S, 400), ymax = 0;
  for (let v = 0; v < S.N; v++) ymax = Math.max(ymax, Math.abs(S.X[3*v + 1]));
  check("Jabón", "círculo plano: área = disco", r.area, 56*Math.sin(2*Math.PI/112), 1e-6);
  check("Jabón", "círculo plano: la película queda plana (1 + altura máxima)", 1 + ymax, 1, 1e-9);

  // 3) ondas chicas sobre un círculo: z ≈ A·r³·sin(3θ) (solución de Laplace, límite lineal de H = 0)
  shape({A:.02});
  S = M.makeMesh(28, 112); M.cone(S); relax(S, 3000);
  let worst = 0;
  for (let v = 0; v < S.N; v++){ const x = S.X[3*v], z = S.X[3*v + 2], y = S.X[3*v + 1], rr = Math.hypot(x, z);
    worst = Math.max(worst, Math.abs(y - .02*rr**3*Math.sin(3*Math.atan2(z, x)))); }
  check("Jabón", "ondas chicas: error máximo / A frente a A·r³·sin 3θ (1 + error)", 1 + worst/.02, 1, 0.01);

  // 4) alambre de ejemplo: área mínima igual a la del cálculo en Python (malla 30 × 120: 3,82994) y H casi nula
  shape({A:.35, B:.17, m:6, ph:.7, eps:.15, k:2});
  S = M.makeMesh(28, 112); M.cone(S); M.weights(S);
  const c0 = M.measure(S); r = relax(S, 3000);
  check("Jabón", "alambre de ejemplo: área mínima", r.area, 3.82994, 0.005);
  check("Jabón", "el área baja desde el cono (área final / área del cono)", r.area/c0.area, 3.82994/4.50109, 0.01);
  check("Jabón", "curvatura media RMS: final / cono (debe ser chica)", 1 + r.H/c0.H, 1, 0.1);
};
if (require.main === module){ module.exports(); process.exitCode = require("./util").summary() ? 1 : 0; }
