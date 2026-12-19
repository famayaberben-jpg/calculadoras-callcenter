(function () {
  var $ = function (id) { return document.getElementById(id); };
  var fmt = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' });
  var nf = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 2 });
  var last = '';

  function num(id) {
    var v = String($(id).value || '').trim().replace(/\s/g, '');
    if (v.indexOf(',') > -1) v = v.replace(/\./g, '').replace(',', '.');
    var n = parseFloat(v);
    return isFinite(n) ? n : 0;
  }

  // Fórmula del cartel: (pluses + incentivos) x días de vacaciones / 330
  function calcular(pluses, incentivos, meses, dias, prorratear, divisor) {
    var total = pluses + incentivos;
    var d = prorratear ? dias * meses / 12 : dias;
    var r = divisor ? total * d / divisor : 0;
    return { total: total, dias: d, resultado: Math.round(r * 100) / 100 };
  }

  function update() {
    var pl = num('f1') + num('f2') + num('f3') + num('f4') + num('f5');
    var meses = Math.min(12, Math.max(0, num('meses')));
    var dv = num('div') || 330;
    var c = calcular(pl, num('f6'), meses, num('dias'), $('prorr').checked, dv);
    $('s1').textContent = fmt.format(pl);
    $('s2').textContent = fmt.format(c.total);
    $('s3').textContent = nf.format(c.dias) + ' días';
    $('s4').textContent = nf.format(dv);
    $('out').textContent = fmt.format(c.resultado);
    last = 'Regularización incentivos vacaciones (art. 52): ' + fmt.format(c.resultado) +
      ' = (' + fmt.format(c.total) + ' × ' + nf.format(c.dias) + ') ÷ ' + nf.format(dv);
  }

  document.addEventListener('input', update);
  document.addEventListener('change', update);
  $('copy').onclick = function () {
    var b = this;
    try {
      navigator.clipboard.writeText(last).then(function () {
        b.textContent = 'Copiado';
        setTimeout(function () { b.textContent = 'Copiar resultado'; }, 1500);
      }, function () {});
    } catch (e) {}
  };
  $('reset').onclick = function () {
    ['f1', 'f2', 'f3', 'f4', 'f5', 'f6'].forEach(function (i) { $(i).value = ''; });
    $('meses').value = '12'; $('dias').value = '32'; $('div').value = '330'; $('prorr').checked = true;
    update();
  };
  update();
})();
