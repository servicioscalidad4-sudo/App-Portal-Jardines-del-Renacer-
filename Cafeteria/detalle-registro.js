// ============================================================================
// DETALLE DE UN REGISTRO (clic sobre la fila en "Consultar Registros")
// Archivo aparte: cargarlo en index.html DESPUÉS de app.js
// ============================================================================
(function () {
  const tbody = document.getElementById('tabla-registros-body');
  if (!tbody) return;

  document.head.insertAdjacentHTML('beforeend', `<style>
    #tabla-registros-body tr { cursor: pointer; }
    #modal-detalle dl { display: grid; grid-template-columns: 170px 1fr; font-size: 13.5px; }
    #modal-detalle dt, #modal-detalle dd { padding: 8px 0; border-bottom: 1px solid var(--border-color); }
    #modal-detalle dt { color: var(--text-muted); }
    #modal-detalle dd { font-weight: 600; overflow-wrap: anywhere; white-space: pre-wrap; }
    @media (max-width: 640px) { #modal-detalle dl { grid-template-columns: 120px 1fr; } }
  </style>`);

  document.body.insertAdjacentHTML('beforeend', `
    <div class="modal-overlay" id="modal-detalle">
      <div class="modal-card" style="max-width: 560px;">
        <div class="modal-header">
          <h3 id="det-titulo"></h3>
          <button class="btn btn-sm btn-outline" style="color:#fff;" onclick="cerrarModal('modal-detalle')" aria-label="Cerrar">✕</button>
        </div>
        <div class="modal-body"><dl id="det-datos"></dl></div>
        <div class="modal-footer">
          <button class="btn btn-outline" id="det-corregir">✏️ Corregir</button>
          <button class="btn btn-whatsapp" id="det-wa">💬 WhatsApp</button>
        </div>
      </div>
    </div>`);

  function verDetalle(r) {
    const campos = [
      ['Estado', r.estado === 'anulado' ? 'Anulado' : 'Activo'],
      ['Motivo de anulación', r.estado === 'anulado' ? r.motivo_anulacion : ''],
      ['Fecha del servicio', r.fecha],
      ['Regional', r.regional_nombre || 'Regional Quindío'],
      ['Sede', r.sede_nombre],
      ['N° de prestación', r.prestacion],
      ['Fallecido', r.nombre_fallecido],
      ['Auxiliar', r.auxiliar_nombre],
      ['Coordinador', r.coordinador_nombre],
      ['Horario', `${r.hora_ingreso} - ${r.hora_salida}`],
      ['Total de horas', `${r.total_horas} h (${r.horas_diurnas} día / ${r.horas_nocturnas} noche)`],
      ['Turno', r.turno],
      ['Liquidación', r.detalle_liquidacion],
      ['Valor a pagar', fmtMoneda(r.valor_a_pagar)],
      ['Observaciones', r.obs_admon],
      ['Registrado por', r.usuario_creador]
    ];

    document.getElementById('det-titulo').innerText = 'Registro ' + r.consecutivo;
    document.getElementById('det-datos').innerHTML = campos
      .filter(([, valor]) => valor)
      .map(([nombre, valor]) => `<dt>${nombre}</dt><dd>${escHtml(valor)}</dd>`)
      .join('');

    const corregir = document.getElementById('det-corregir');
    corregir.style.display = r.estado === 'activo' && puedeGestionarRegistro(r) ? '' : 'none';
    corregir.onclick = () => { cerrarModal('modal-detalle'); editarRegistro(r.id); };
    document.getElementById('det-wa').onclick = () => { cerrarModal('modal-detalle'); prepararWhatsAppPorId(r.id); };

    abrirModal('modal-detalle');
  }

  tbody.addEventListener('click', (e) => {
    if (e.target.closest('button')) return; // WA, Corregir y Anular siguen igual
    const fila = e.target.closest('tr');
    if (!fila) return;
    const consecutivo = fila.cells[0].innerText.replace(/\s+/g, '');
    const registro = (window._registrosFilas || []).find(r => r.consecutivo === consecutivo);
    if (registro) verDetalle(registro);
  });
})();
