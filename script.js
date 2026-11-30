
(function(){
  const f = document.getElementById('solicitud-form');
  if (!f) return;
  f.addEventListener('submit', function(e){
    e.preventDefault();
    const req = [];
    f.querySelectorAll('input[type=checkbox]:not(:checked), input[type=radio]:not(:checked)').forEach((el) => req.push(el));
    f.querySelectorAll('select[required]').forEach((sel) => { if (!sel.value) req.push(sel); });
    f.querySelectorAll('input:not([type=checkbox]):not([type=radio]):not([type=submit]):not([type=button]):not([type=reset]):not([type=file]):not([type=image])[required]')
      .forEach((el) => { if (!el.value.trim()) req.push(el); });
    if (req.length) {
      const msg = document.createElement('p');
      msg.className = 'estado-mensaje';
      msg.style.color = 'var(--magenta)';
      msg.style.marginTop = '1rem';
      const requeridos = req.map((r) => r.tagName === 'SELECT' ? r.name + ' sin opción' : r.name + ' sin completar');
      msg.innerHTML = 'Completá los campos requeridos: ' + requeridos.join(', ') + '.';
      f.appendChild(msg);
      req[0].focus();
      return;
    }
    const datos = {
      apellido: f.apellido.value.trim(),
      dn: f.dn.value.trim(),
      fech: f.fech.value,
      sex: f.sex.value,
      nat: f.nat.value.trim(),
      est: f.est.value,
      tel: f.tel.value.trim(),
      calle: f.calle.value.trim(),
      n2: f.n2.value.trim(),
      piso: f.piso.value.trim(),
      dto: f.dto.value.trim(),
      ent: f.ent.value.trim(),
      locd: f.locd.value.trim(),
      partd: f.partd.value.trim(),
      cpd: f.cpd.value.trim(),
      provd: f.provd.value.trim(),
      emp: f.emp.value.trim(),
      cuit: f.cuit.value.trim(),
      muni: f.muni.value.trim(),
      locw: f.locw.value.trim(),
      cpw: f.cpw.value.trim(),
      partw: f.partw.value.trim(),
      provw: f.provw.value.trim(),
      telw: f.telw.value.trim(),
      pad_ap: f.pad_ap.value.trim(),
      edad: f.edad.value.trim(),
      cuil: f.cuil.value.trim(),
      fechpad: f.fechpad.value
    };
    const ok = Object.entries(datos).filter(([k,v]) => v);
    const estado = 'Enviado · ' + new Date().toLocaleString('es-AR');
    const msg = document.getElementById('estado-mensaje');
    msg.innerHTML = '<span class="verde">✅ Solicitud guardada correctamente.</span>' +
      '<p><b>Datos capturados:</b></p><ul>' +
      ok.map(([k,v]) => '<li><b>'+k+':</b> '+v+'</li>').join('') +
      '<li><b>Estado:</b> '+estado+'</li></ul>';
    msg.className = 'estado-mensaje';
    f.reset();
  });
})();
