(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var eur = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' });
  var pct = new Intl.NumberFormat('es-ES', { style: 'percent', maximumFractionDigits: 0 });
  var IDS = ['fechaBaja', 'fechaAlta', 'contingencia', 'jornada', 'hospitalizacion', 'diasConsumidos',
    'fechaIngreso', 'baseCotizacion', 'diasCotizacion', 'horasExtra', 'salarioConvenio'];

  function num(v) {
    v = String(v || '').trim().replace(/\s/g, '');
    if (v.indexOf(',') > -1) v = v.replace(/\./g, '').replace(',', '.');
    var n = parseFloat(v);
    return isFinite(n) ? n : 0;
  }

  function leer() {
    var o = {};
    IDS.forEach(function (id) { o[id] = $(id).value; });
    ['diasConsumidos', 'baseCotizacion', 'diasCotizacion', 'horasExtra', 'salarioConvenio']
      .forEach(function (id) { o[id] = num(o[id]); });
    return o;
  }

  function cel(t) { var td = document.createElement('td'); td.textContent = t; return td; }

  function pintar() {
    var r = CalculoIT.calcularIT(leer());
    $('baseTexto').textContent = r.baseTexto ? (/^Cotización de/.test(r.baseTexto) ? r.baseTexto : 'Base de cotización a usar: ' + r.baseTexto) : '';
    $('nDias').textContent = r.diasBaja;
    $('total').textContent = eur.format(r.total);
    $('total2').textContent = eur.format(r.total);
    $('aviso').textContent = r.aviso;
    $('baseReg').textContent = eur.format(r.baseReguladora);
    $('salDia').textContent = eur.format(r.salarioDia);
    $('sal').textContent = eur.format(r.salarioDiaBaja);
    $('subEmp').textContent = eur.format(r.subsidioEmpresa);
    $('subGes').textContent = eur.format(r.subsidioGestora);
    $('comp').textContent = eur.format(r.complemento);
    $('dif').textContent = eur.format(r.diferencia);
    var tb = $('detalle'); tb.textContent = '';
    r.detalle.forEach(function (d) {
      var tr = document.createElement('tr');
      [d.dia, d.fecha.split('-').reverse().join('/'), pct.format(d.pct), d.paga, eur.format(d.salario),
        eur.format(d.subsidio), pct.format(d.conv), eur.format(d.complemento), eur.format(d.total)]
        .forEach(function (v) { tr.appendChild(cel(v)); });
      tb.appendChild(tr);
    });
  }

  document.addEventListener('input', pintar);
  document.addEventListener('change', pintar);
  pintar();
})();
