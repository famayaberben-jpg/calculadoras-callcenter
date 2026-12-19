/* Cálculo de IT en contact center. Réplica de la hoja "Calculadora_IT_Contact_Center.xlsx"
   (RDL 31/2026, art. 70 del Convenio). Funciones puras, sin DOM. */
(function (root) {
  'use strict';

  var MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto',
    'septiembre', 'octubre', 'noviembre', 'diciembre'];
  var MAX_DIAS_DETALLE = 545; // la hoja de Excel detalla hasta 545 días

  function round2(x) {
    var s = x < 0 ? -1 : 1;
    return s * Math.round((Math.abs(x) + 1e-9) * 100) / 100;
  }

  // 'AAAA-MM-DD' -> {y, m (1-12), d, t (ms UTC)} o null
  function parseFecha(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || '');
    if (!m) return null;
    var y = +m[1], mo = +m[2], d = +m[3];
    return { y: y, m: mo, d: d, t: Date.UTC(y, mo - 1, d) };
  }

  function esAT(contingencia) {
    return contingencia === 'Accidente de trabajo' || contingencia === 'Enfermedad profesional';
  }
  function esEspecial(contingencia) {
    return contingencia === 'Menopausia o violencia de género';
  }

  // Mes de la base de cotización: desplazamiento hacia atrás desde el mes de la baja
  function desplazamientoBase(baja, ingreso, jornada) {
    if (jornada === 'Parcial') return 2;
    if (ingreso && ingreso.y === baja.y && ingreso.m === baja.m) return 0;
    var ant = baja.m === 1 ? { y: baja.y - 1, m: 12 } : { y: baja.y, m: baja.m - 1 };
    if (ingreso && ingreso.y === ant.y && ingreso.m === ant.m) return 1;
    return 2;
  }

  function textoBase(baja, ingreso, jornada) {
    if (!baja) return '';
    var k = desplazamientoBase(baja, ingreso, jornada);
    if (k === 0 && jornada !== 'Parcial') {
      // Art. 171.3 LGSS: ingreso en el mismo mes de la baja
      var n = Math.round((baja.t - ingreso.t) / 86400000);
      return 'Cotización de los ' + n + ' días desde el alta en la empresa hasta el día anterior a la baja (art. 171.3 LGSS)';
    }
    var idx = (baja.y * 12 + (baja.m - 1)) - k;
    var y = Math.floor(idx / 12), m = idx % 12;
    return (jornada === 'Parcial' ? 'Hasta 3 meses, el último: ' : 'Mes de ') + MESES[m] + ' de ' + y;
  }

  /* in: { fechaBaja, fechaAlta, contingencia, jornada, hospitalizacion ('Sí'|'No'),
           diasConsumidos, fechaIngreso, baseCotizacion, diasCotizacion,
           horasExtra, salarioConvenio } */
  function calcularIT(inp) {
    var baja = parseFecha(inp.fechaBaja), alta = parseFecha(inp.fechaAlta);
    var ingreso = parseFecha(inp.fechaIngreso);
    var at = esAT(inp.contingencia), esp = esEspecial(inp.contingencia);
    var hosp = inp.hospitalizacion === 'Sí';
    var cons = +inp.diasConsumidos || 0;
    var baseCot = +inp.baseCotizacion || 0, diasCot = +inp.diasCotizacion || 0;
    var horasExtra = +inp.horasExtra || 0, salario = +inp.salarioConvenio || 0;

    var baseReg = diasCot ? baseCot / diasCot + (at ? horasExtra / 365 : 0) : 0;
    var salDia = salario / 30;
    var nDias = (!baja || !alta || alta.t < baja.t) ? 0 : Math.round((alta.t - baja.t) / 86400000) + 1;
    var nDet = Math.min(nDias, MAX_DIAS_DETALLE);

    var detalle = [], tE = 0, tEmpresa = 0, tGestora = 0, tH = 0;
    for (var n = 1; n <= nDet; n++) {
      var pct;
      if (at) pct = n === 1 ? 0 : 0.75;
      else if (esp) pct = n === 1 ? 0 : (n <= 20 ? 0.6 : 0.75);
      else pct = n <= 3 ? 0 : (n <= 20 ? 0.6 : 0.75);

      var paga;
      if (pct === 0) paga = '-';
      else if (!at && !esp && n <= 15) paga = 'Empresa';
      else paga = 'Gestora/Mutua';

      var sal = (n === 1 && (at || esp)) ? salDia : 0;
      var sub = round2(pct * baseReg);

      var conv;
      if (at) conv = 1;
      else if (n > 365) conv = 0;
      else if (hosp) conv = 1;
      else if (n <= 3) conv = n <= 9 - cons ? 0.7 : 0;
      else if (n <= 20) conv = 0.75;
      else conv = 1;

      var comp = sal > 0 ? 0 : round2(Math.max(0, conv * salDia - sub));

      var fecha = new Date(baja.t + (n - 1) * 86400000);
      detalle.push({ dia: n, fecha: fecha.toISOString().slice(0, 10), pct: pct, paga: paga,
        salario: sal, subsidio: sub, conv: conv, complemento: comp, total: sal + sub + comp });
      tE += sal;
      if (paga === 'Empresa') tEmpresa += sub;
      if (paga === 'Gestora/Mutua') tGestora += sub;
      tH += comp;
    }

    var total = tE + tEmpresa + tGestora + tH;
    var aviso;
    if (nDias === 0) aviso = 'Revisa las fechas';
    else if (baja.t < Date.UTC(2026, 11, 1)) aviso = 'Baja anterior al 1/12/2026: la hoja no sirve';
    else if (!baseCot || !diasCot) aviso = 'Indica la base de cotización y sus días';
    else if (nDias > 365) aviso = 'Más de 365 días: revisar prórroga';
    else aviso = 'Sin avisos';

    return {
      baseTexto: textoBase(baja, ingreso, inp.jornada),
      baseReguladora: baseReg, salarioDia: salDia, diasBaja: nDias,
      salarioDiaBaja: tE, subsidioEmpresa: tEmpresa, subsidioGestora: tGestora,
      complemento: tH, total: total, diferencia: total - salDia * nDias,
      aviso: aviso, detalle: detalle
    };
  }

  var api = { calcularIT: calcularIT, round2: round2 };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.CalculoIT = api;
})(typeof self !== 'undefined' ? self : this);
