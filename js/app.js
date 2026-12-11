/**
 * Pulso Comercial - Lógica Front-End (HTML5, CSS3, JS puro)
 * Principios HCI aplicados:
 * - Prevención de errores (confirmaciones antes de cambios críticos + deshacer).
 * - Diseño inclusivo (persistencia de accesibilidad en localStorage + síntesis de voz).
 * - Revelación progresiva y control del usuario sobre sugerencias de IA.
 */

document.addEventListener('DOMContentLoaded', () => {
  // =========================================================================
  // 1. DATOS FICTICIOS INICIALES (SIN SERVIDOR)
  // =========================================================================
  const DATOS_INICIALES = {
    clientes: [
      {
        id: 'c1',
        nombre: 'Luisa',
        nombreCompleto: 'Luisa Fernanda Mendoza',
        telefono: '+51 984 321 110',
        estado: 'Activo',
        ultimoContacto: 'Hace 2 días',
        ultimoPedido: 'PED-104 (Cajas de embalaje x 50)',
        historialCotizaciones: [
          'COT-089: $450.00 - Pendiente de envío',
          'COT-074: $320.00 - Aprobada el 12/10/2026',
          'COT-061: $210.00 - Entregada el 25/09/2026'
        ]
      },
      {
        id: 'c2',
        nombre: 'Juan',
        nombreCompleto: 'Juan Carlos Paredes',
        telefono: '+51 912 445 890',
        estado: 'Activo',
        ultimoContacto: 'Hace 4 días',
        ultimoPedido: 'PED-102 (Etiquetas adhesivas)',
        historialCotizaciones: [
          'COT-085: $180.00 - Cotización enviada'
        ]
      },
      {
        id: 'c3',
        nombre: 'Ana',
        nombreCompleto: 'Ana Sofía Quispe',
        telefono: '+51 955 778 234',
        estado: 'Inactivo',
        ultimoContacto: 'Hace 48 días',
        ultimoPedido: 'PED-078 (Bolsas ecológicas)',
        historialCotizaciones: [
          'COT-052: $290.00 - Completada hace más de un mes'
        ]
      },
      {
        id: 'c4',
        nombre: 'María',
        nombreCompleto: 'María Elena Torres',
        telefono: '+51 963 110 492',
        estado: 'Activo',
        ultimoContacto: 'Ayer',
        ultimoPedido: 'PED-105 (Cinta industrial)',
        historialCotizaciones: [
          'COT-090: $145.00 - Cotización enviada'
        ]
      },
      {
        id: 'c5',
        nombre: 'Sebastián',
        nombreCompleto: 'Sebastián Ríos Huamán',
        telefono: '+51 944 882 019',
        estado: 'Inactivo',
        ultimoContacto: 'Hace 62 días',
        ultimoPedido: 'PED-069 (Rollos térmicos)',
        historialCotizaciones: [
          'COT-044: $310.00 - Sin compras recientes'
        ]
      }
    ],
    productos: [
      {
        id: 'p1',
        nombre: 'Cajas de embalaje kraft (Pack x50)',
        precio: 450.00,
        estado: 'Disponible',
        actualizacion: '10/12/2026'
      },
      {
        id: 'p2',
        nombre: 'Etiquetas térmicas adhesivas',
        precio: 95.00,
        estado: 'Stock bajo',
        actualizacion: '08/12/2026'
      },
      {
        id: 'p3',
        nombre: 'Cinta de seguridad transparente',
        precio: 60.00,
        estado: 'Disponible',
        actualizacion: '01/12/2026'
      }
    ],
    pedidos: [
      {
        id: 'PED-104',
        cliente: 'Luisa Fernanda Mendoza',
        producto: 'Cajas de embalaje kraft (Pack x50)',
        total: 450.00,
        estado: 'Pendiente de envío'
      },
      {
        id: 'PED-105',
        cliente: 'María Elena Torres',
        producto: 'Cinta de seguridad transparente (x3)',
        total: 180.00,
        estado: 'Cotización enviada'
      }
    ],
    iaCatalogo: [
      {
        id: 'ia-cat-1',
        titulo: 'Ajustar precio de «Etiquetas térmicas adhesivas» a $89.00',
        explicacion: 'Este producto tiene baja rotación esta semana; un ajuste del 6% mejora su competitividad.',
        tipo: 'precio',
        productoId: 'p2',
        nuevoPrecio: 89.00,
        resuelta: false
      },
      {
        id: 'ia-cat-2',
        titulo: 'Reemplazar «Cinta de seguridad» por «Pack Cinta Reforzada»',
        explicacion: 'Tus clientes frecuentes suelen pedir cintas de mayor resistencia junto con cajas.',
        tipo: 'reemplazo',
        productoId: 'p3',
        nuevoNombre: 'Pack Cinta Reforzada x6',
        resuelta: false
      },
      {
        id: 'ia-cat-3',
        titulo: 'Actualizar fecha de revisión en «Cajas de embalaje kraft»',
        explicacion: 'Confirmar la vigencia del catálogo aumenta la confianza antes de enviar cotizaciones.',
        tipo: 'fecha',
        productoId: 'p1',
        resuelta: false
      }
    ],
    iaInactivos: [
      {
        id: 'ia-ina-1',
        clienteId: 'c3',
        nombre: 'Ana',
        estado: 'Inactiva',
        ultimoContacto: 'Hace 48 días',
        razon: 'Ana compraba mensualmente y lleva 48 días sin registrar pedidos nuevos.',
        resuelta: false
      },
      {
        id: 'ia-ina-2',
        clienteId: 'c5',
        nombre: 'Sebastián',
        estado: 'Inactivo',
        ultimoContacto: 'Hace 62 días',
        razon: 'Sebastián tiene historial positivo, pero no recibe una cotización desde hace 2 meses.',
        resuelta: false
      }
    ]
  };

  // Cargar estado desde localStorage o clonar datos iniciales
  let estadoApp = JSON.parse(localStorage.getItem('pulso_comercial_data')) || JSON.parse(JSON.stringify(DATOS_INICIALES));
  let ultimaAccionDeshacer = null;

  function guardarEstado() {
    localStorage.setItem('pulso_comercial_data', JSON.stringify(estadoApp));
  }

  // =========================================================================
  // 2. PREFERENCIAS DE ACCESIBILIDAD PERSISTENTES (TODAS LAS PÁGINAS)
  // =========================================================================
  const prefsPorDefecto = { fontScale: 1, contrast: 'default' };
  let prefsAccesibilidad = JSON.parse(localStorage.getItem('pulso_comercial_a11y')) || { ...prefsPorDefecto };

  function aplicarPreferenciasAccesibilidad() {
    document.documentElement.style.setProperty('--font-scale', prefsAccesibilidad.fontScale);
    if (prefsAccesibilidad.contrast === 'default') {
      document.documentElement.removeAttribute('data-contrast');
    } else {
      document.documentElement.setAttribute('data-contrast', prefsAccesibilidad.contrast);
    }
    localStorage.setItem('pulso_comercial_a11y', JSON.stringify(prefsAccesibilidad));

    // Actualizar indicadores visuales si estamos en movilidad.html
    const indLetra = document.getElementById('indicador-tamano-letra');
    if (indLetra) {
      const porcentaje = Math.round(prefsAccesibilidad.fontScale * 100);
      const px = Math.round(18 * prefsAccesibilidad.fontScale);
      indLetra.textContent = `Tamaño actual: ${porcentaje}% (${px}px)`;
    }

    const indContraste = document.getElementById('indicador-contraste');
    const btnBajo = document.getElementById('btn-contraste-bajo');
    const btnAlto = document.getElementById('btn-contraste-alto');
    if (indContraste && btnBajo && btnAlto) {
      const nombres = { default: 'Estándar', low: 'Contraste bajo', high: 'Contraste alto' };
      indContraste.textContent = `Modo: ${nombres[prefsAccesibilidad.contrast]}`;
      btnBajo.setAttribute('aria-pressed', prefsAccesibilidad.contrast === 'low');
      btnAlto.setAttribute('aria-pressed', prefsAccesibilidad.contrast === 'high');
    }
  }

  aplicarPreferenciasAccesibilidad();

  // =========================================================================
  // 3. UTILIDADES COMUNES: FEEDBACK CON DESHACER Y MODAL DE CONFIRMACIÓN
  // =========================================================================
  const bannerFeedback = document.getElementById('live-feedback');

  function mostrarMensaje(texto, callbackDeshacer = null) {
    if (!bannerFeedback) return;
    ultimaAccionDeshacer = callbackDeshacer;
    bannerFeedback.innerHTML = '';

    const span = document.createElement('span');
    span.textContent = texto;
    bannerFeedback.appendChild(span);

    if (callbackDeshacer) {
      const btnUndo = document.createElement('button');
      btnUndo.type = 'button';
      btnUndo.className = 'btn btn-outline';
      btnUndo.textContent = 'Deshacer acción';
      btnUndo.addEventListener('click', () => {
        ultimaAccionDeshacer();
        bannerFeedback.classList.add('hidden');
      });
      bannerFeedback.appendChild(btnUndo);
    }

    bannerFeedback.classList.remove('hidden');
  }

  // Modal accesible de prevención de errores
  const modal = document.getElementById('modal-confirmacion');
  const modalTitulo = document.getElementById('modal-titulo');
  const modalDesc = document.getElementById('modal-descripcion');
  const modalBtnConfirmar = document.getElementById('modal-btn-confirmar');
  const modalBtnCancelar = document.getElementById('modal-btn-cancelar');
  let accionPendienteModal = null;
  let elementoPrevioFoco = null;

  function abrirConfirmacion(titulo, descripcion, onConfirm) {
    if (!modal) {
      onConfirm();
      return;
    }
    elementoPrevioFoco = document.activeElement;
    modalTitulo.textContent = titulo;
    modalDesc.textContent = descripcion;
    accionPendienteModal = onConfirm;
    modal.classList.remove('hidden');
    modalBtnConfirmar.focus();
  }

  function cerrarModal() {
    if (!modal) return;
    modal.classList.add('hidden');
    accionPendienteModal = null;
    if (elementoPrevioFoco) elementoPrevioFoco.focus();
  }

  if (modalBtnConfirmar && modalBtnCancelar) {
    modalBtnConfirmar.addEventListener('click', () => {
      if (accionPendienteModal) accionPendienteModal();
      cerrarModal();
    });
    modalBtnCancelar.addEventListener('click', cerrarModal);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal && !modal.classList.contains('hidden')) {
        cerrarModal();
      }
    });
  }

  // Activar estado visual de los chips de navegación secundaria
  document.querySelectorAll('.chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      document.querySelectorAll('.chip').forEach((c) => c.classList.remove('active'));
      chip.classList.add('active');
    });
  });

  // =========================================================================
  // 4. LÓGICA PANTALLA 1: GESTOR DE VENTAS (index.html)
  // =========================================================================
  const paginaActual = document.body.getAttribute('data-page');

  if (paginaActual === 'ventas') {
    let clienteSeleccionadoId = 'c1'; // Por defecto Luisa

    const selectorCliente = document.getElementById('selector-cliente');
    const buscarClienteInput = document.getElementById('buscar-cliente');
    const detalleClienteBox = document.getElementById('detalle-cliente-activo');
    const listaHistorial = document.getElementById('lista-historial-cotizaciones');

    function renderizarSelectorClientes(filtroTexto = '') {
      const texto = filtroTexto.toLowerCase().trim();
      const filtrados = estadoApp.clientes.filter((c) =>
        c.nombre.toLowerCase().includes(texto) ||
        c.nombreCompleto.toLowerCase().includes(texto)
      );

      selectorCliente.innerHTML = '';
      if (filtrados.length === 0) {
        const opt = document.createElement('option');
        opt.textContent = 'Sin coincidencias';
        selectorCliente.appendChild(opt);
        return;
      }

      filtrados.forEach((cliente) => {
        const opt = document.createElement('option');
        opt.value = cliente.id;
        opt.textContent = `${cliente.nombre} (${cliente.estado})`;
        if (cliente.id === clienteSeleccionadoId) opt.selected = true;
        selectorCliente.appendChild(opt);
      });

      if (!filtrados.some((c) => c.id === clienteSeleccionadoId)) {
        clienteSeleccionadoId = filtrados[0].id;
      }
      renderizarDetalleCliente();
    }

    function renderizarDetalleCliente() {
      const cliente = estadoApp.clientes.find((c) => c.id === clienteSeleccionadoId) || estadoApp.clientes[0];
      detalleClienteBox.innerHTML = `
        <p><strong>Nombre:</strong> ${cliente.nombre}</p>
        <p><strong>Nombre completo:</strong> ${cliente.nombreCompleto}</p>
        <p><strong>Número de contacto:</strong> ${cliente.telefono}</p>
        <p><strong>Último pedido:</strong> ${cliente.ultimoPedido}</p>
        <p><strong>Historial de cotizaciones:</strong> ${cliente.historialCotizaciones[0] || 'Sin cotizaciones previas'}</p>
      `;

      listaHistorial.innerHTML = cliente.historialCotizaciones
        .map((item) => `<li>${item}</li>`)
        .join('');
    }

    buscarClienteInput.addEventListener('input', (e) => {
      renderizarSelectorClientes(e.target.value);
    });

    selectorCliente.addEventListener('change', (e) => {
      clienteSeleccionadoId = e.target.value;
      renderizarDetalleCliente();
    });

    // Revelación progresiva: perfil completo y nuevo cliente
    const btnTogglePerfil = document.getElementById('btn-toggle-perfil-completo');
    const panelPerfil = document.getElementById('panel-perfil-completo');
    btnTogglePerfil.addEventListener('click', () => {
      const abierto = !panelPerfil.classList.contains('hidden');
      panelPerfil.classList.toggle('hidden');
      btnTogglePerfil.setAttribute('aria-expanded', String(!abierto));
      btnTogglePerfil.textContent = abierto ? 'Visualizar perfil completo' : 'Ocultar perfil completo';
    });

    const btnAbrirNuevoCliente = document.getElementById('btn-abrir-nuevo-cliente');
    const formNuevoCliente = document.getElementById('form-nuevo-cliente');
    const btnCancelarCliente = document.getElementById('btn-cancelar-cliente');

    btnAbrirNuevoCliente.addEventListener('click', () => {
      const oculto = formNuevoCliente.classList.contains('hidden');
      formNuevoCliente.classList.toggle('hidden');
      btnAbrirNuevoCliente.setAttribute('aria-expanded', String(oculto));
    });

    btnCancelarCliente.addEventListener('click', () => {
      formNuevoCliente.classList.add('hidden');
      btnAbrirNuevoCliente.setAttribute('aria-expanded', 'false');
    });

    formNuevoCliente.addEventListener('submit', (e) => {
      e.preventDefault();
      const nombre = document.getElementById('nuevo-cliente-nombre').value.trim();
      const nombreCompleto = document.getElementById('nuevo-cliente-completo').value.trim();
      const telefono = document.getElementById('nuevo-cliente-telefono').value.trim();

      if (!nombre || !nombreCompleto || !telefono) {
        mostrarMensaje('Por favor completa todos los campos para registrar al cliente.');
        return;
      }

      const nuevo = {
        id: 'c' + Date.now(),
        nombre,
        nombreCompleto,
        telefono,
        estado: 'Activo',
        ultimoContacto: 'Hoy',
        ultimoPedido: 'Sin pedidos aún',
        historialCotizaciones: ['COT-NUEVA: Pendiente de primera cotización']
      };

      estadoApp.clientes.unshift(nuevo);
      clienteSeleccionadoId = nuevo.id;
      guardarEstado();
      renderizarSelectorClientes();
      formNuevoCliente.reset();
      formNuevoCliente.classList.add('hidden');
      btnAbrirNuevoCliente.setAttribute('aria-expanded', 'false');

      mostrarMensaje(`Cliente «${nombre}» registrado correctamente.`, () => {
        estadoApp.clientes = estadoApp.clientes.filter((c) => c.id !== nuevo.id);
        clienteSeleccionadoId = estadoApp.clientes[0].id;
        guardarEstado();
        renderizarSelectorClientes();
      });
    });

    // Bloque B: Catálogo y edición de productos
    const tbodyCatalogo = document.getElementById('tabla-catalogo-body');
    const filtroCatalogo = document.getElementById('filtro-catalogo');
    const formEditarProd = document.getElementById('form-editar-producto');

    function renderizarCatalogo() {
      const filtro = filtroCatalogo.value;
      const lista = estadoApp.productos.filter((p) => filtro === 'todos' || p.estado === filtro);

      tbodyCatalogo.innerHTML = lista.map((prod) => `
        <tr>
          <td><strong>${prod.nombre}</strong></td>
          <td>$${prod.precio.toFixed(2)}</td>
          <td><span class="status-pill">${prod.estado}</span></td>
          <td>${prod.actualizacion}</td>
          <td>
            <button type="button" class="btn btn-outline btn-editar-prod" data-id="${prod.id}">
              Editar
            </button>
          </td>
        </tr>
      `).join('');

      document.querySelectorAll('.btn-editar-prod').forEach((btn) => {
        btn.addEventListener('click', () => {
          const prod = estadoApp.productos.find((p) => p.id === btn.dataset.id);
          if (!prod) return;
          document.getElementById('edit-prod-id').value = prod.id;
          document.getElementById('edit-prod-nombre').value = prod.nombre;
          document.getElementById('edit-prod-precio').value = prod.precio;
          formEditarProd.classList.remove('hidden');
          document.getElementById('edit-prod-nombre').focus();
        });
      });
    }

    filtroCatalogo.addEventListener('change', renderizarCatalogo);

    document.getElementById('btn-cancelar-producto').addEventListener('click', () => {
      formEditarProd.classList.add('hidden');
    });

    formEditarProd.addEventListener('submit', (e) => {
      e.preventDefault();
      const id = document.getElementById('edit-prod-id').value;
      const nuevoNombre = document.getElementById('edit-prod-nombre').value.trim();
      const nuevoPrecio = parseFloat(document.getElementById('edit-prod-precio').value);
      const prod = estadoApp.productos.find((p) => p.id === id);

      if (!prod || !nuevoNombre || isNaN(nuevoPrecio) || nuevoPrecio <= 0) return;

      const respaldo = { ...prod };
      prod.nombre = nuevoNombre;
      prod.precio = nuevoPrecio;
      prod.actualizacion = '11/12/2026';

      guardarEstado();
      renderizarCatalogo();
      formEditarProd.classList.add('hidden');

      mostrarMensaje(`Catálogo actualizado: ${prod.nombre}.`, () => {
        Object.assign(prod, respaldo);
        guardarEstado();
        renderizarCatalogo();
      });
    });

    // Sugerencias de IA en Catálogo
    const contenedorIaCatalogo = document.getElementById('contenedor-ia-catalogo');

    function renderizarIaCatalogo() {
      const pendientes = estadoApp.iaCatalogo.filter((item) => !item.resuelta);
      if (pendientes.length === 0) {
        contenedorIaCatalogo.innerHTML = '<p>No hay recomendaciones pendientes en este momento.</p>';
        return;
      }

      contenedorIaCatalogo.innerHTML = pendientes.map((rec) => `
        <article class="ai-item">
          <p><strong>${rec.titulo}</strong></p>
          <div id="why-${rec.id}" class="ai-why-text hidden">${rec.explicacion}</div>
          <div class="button-group">
            <button type="button" class="btn btn-outline btn-ia-why" data-target="why-${rec.id}" aria-expanded="false">
              ¿Por qué?
            </button>
            <button type="button" class="btn btn-primary btn-ia-aceptar" data-id="${rec.id}">
              Aceptar
            </button>
            <button type="button" class="btn btn-outline btn-ia-descartar" data-id="${rec.id}">
              Descartar
            </button>
          </div>
        </article>
      `).join('');

      contenedorIaCatalogo.querySelectorAll('.btn-ia-why').forEach((btn) => {
        btn.addEventListener('click', () => {
          const panel = document.getElementById(btn.dataset.target);
          const oculto = panel.classList.contains('hidden');
          panel.classList.toggle('hidden');
          btn.setAttribute('aria-expanded', String(oculto));
        });
      });

      contenedorIaCatalogo.querySelectorAll('.btn-ia-aceptar').forEach((btn) => {
        btn.addEventListener('click', () => {
          const rec = estadoApp.iaCatalogo.find((r) => r.id === btn.dataset.id);
          abrirConfirmacion(
            'Aplicar sugerencia de IA',
            `¿Deseas aplicar esta recomendación al catálogo? "${rec.titulo}"`,
            () => {
              const prod = estadoApp.productos.find((p) => p.id === rec.productoId);
              const backupProd = prod ? { ...prod } : null;

              if (prod) {
                if (rec.tipo === 'precio') prod.precio = rec.nuevoPrecio;
                if (rec.tipo === 'reemplazo') prod.nombre = rec.nuevoNombre;
                prod.actualizacion = '11/12/2026';
              }
              rec.resuelta = true;
              guardarEstado();
              renderizarCatalogo();
              renderizarIaCatalogo();

              mostrarMensaje('Sugerencia de IA aplicada al catálogo.', () => {
                if (prod && backupProd) Object.assign(prod, backupProd);
                rec.resuelta = false;
                guardarEstado();
                renderizarCatalogo();
                renderizarIaCatalogo();
              });
            }
          );
        });
      });

      contenedorIaCatalogo.querySelectorAll('.btn-ia-descartar').forEach((btn) => {
        btn.addEventListener('click', () => {
          const rec = estadoApp.iaCatalogo.find((r) => r.id === btn.dataset.id);
          rec.resuelta = true;
          guardarEstado();
          renderizarIaCatalogo();
          mostrarMensaje('Recomendación descartada.', () => {
            rec.resuelta = false;
            guardarEstado();
            renderizarIaCatalogo();
          });
        });
      });
    }

    // Bloque C: Pedidos y cotizaciones
    const listaPedidosEl = document.getElementById('lista-pedidos');

    function renderizarPedidos() {
      listaPedidosEl.innerHTML = estadoApp.pedidos.map((ped) => {
        const esEnviada = ped.estado === 'Cotización enviada';
        return `
          <article class="order-card">
            <p><strong>Número de pedido:</strong> ${ped.id}</p>
            <p><strong>Cliente:</strong> ${ped.cliente}</p>
            <p><strong>Producto solicitado:</strong> ${ped.producto}</p>
            <p><strong>Precio total:</strong> $${ped.total.toFixed(2)}</p>
            <p><strong>Estado de la cotización:</strong> <span class="status-pill">${ped.estado}</span></p>
            <div class="button-group">
              <button type="button" class="btn btn-primary btn-confirmar-cotizacion" data-id="${ped.id}" ${esEnviada ? 'disabled' : ''}>
                ${esEnviada ? 'Cotización enviada ✓' : 'Confirmar envío de cotización'}
              </button>
            </div>
          </article>
        `;
      }).join('');

      document.querySelectorAll('.btn-confirmar-cotizacion').forEach((btn) => {
        btn.addEventListener('click', () => {
          const ped = estadoApp.pedidos.find((p) => p.id === btn.dataset.id);
          abrirConfirmacion(
            'Confirmar envío de cotización',
            `¿Confirmas el envío de la cotización ${ped.id} para ${ped.cliente} por $${ped.total.toFixed(2)}?`,
            () => {
              const estadoPrevio = ped.estado;
              ped.estado = 'Cotización enviada';
              guardarEstado();
              renderizarPedidos();

              mostrarMensaje(`Cotización ${ped.id} marcada como «Cotización enviada».`, () => {
                ped.estado = estadoPrevio;
                guardarEstado();
                renderizarPedidos();
              });
            }
          );
        });
      });
    }

    // Botón restaurar datos ficticios
    const btnReiniciar = document.getElementById('btn-reiniciar-demo');
    if (btnReiniciar) {
      btnReiniciar.addEventListener('click', () => {
        abrirConfirmacion(
          'Restaurar datos ficticios',
          'Se volverán a cargar los clientes, productos y sugerencias iniciales.',
          () => {
            estadoApp = JSON.parse(JSON.stringify(DATOS_INICIALES));
            guardarEstado();
            renderizarSelectorClientes();
            renderizarCatalogo();
            renderizarIaCatalogo();
            renderizarPedidos();
            mostrarMensaje('Datos iniciales restaurados.');
          }
        );
      });
    }

    renderizarSelectorClientes();
    renderizarCatalogo();
    renderizarIaCatalogo();
    renderizarPedidos();
  }

  // =========================================================================
  // 5. LÓGICA PANTALLA 2: USUARIO POCA HABILIDAD TECNOLÓGICA (tecnologica.html)
  // =========================================================================
  if (paginaActual === 'tecnologica') {
    let pasoActual = 1;
    const infoPasos = {
      1: {
        titulo: 'Paso 1 de 3: Cómo registrar un cliente',
        ejemploTitulo: 'Ejemplo del Paso 1:',
        ejemploTexto: 'Si conoces a un comprador nuevo llamado Carlos, anota «Carlos» y su celular «987 654 321». Así nunca perderás su contacto.'
      },
      2: {
        titulo: 'Paso 2 de 3: Cómo consultar la información de un cliente',
        ejemploTitulo: 'Ejemplo del Paso 2:',
        ejemploTexto: 'En la lista de abajo verás el nombre «Juan» y su estado «Activo». Presiona el botón para revisar cuándo fue su última compra.'
      },
      3: {
        titulo: 'Paso 3 de 3: Cómo identificar clientes inactivos',
        ejemploTitulo: 'Ejemplo del Paso 3:',
        ejemploTexto: 'Ana y Sebastián tienen la etiqueta «Inactivo». El asistente te los mostrará abajo para que puedas enviarles un saludo.'
      }
    };

    const btnToggleGuia = document.getElementById('btn-toggle-guia');
    const contenidoGuia = document.getElementById('contenido-guia');

    btnToggleGuia.addEventListener('click', () => {
      const visible = !contenidoGuia.classList.contains('hidden');
      contenidoGuia.classList.toggle('hidden');
      btnToggleGuia.setAttribute('aria-expanded', String(!visible));
      btnToggleGuia.textContent = visible ? 'Mostrar guía' : 'Ocultar guía';
    });

    function actualizarPasoGuia(nuevoPaso) {
      pasoActual = nuevoPaso;
      document.getElementById('texto-progreso-guia').textContent = infoPasos[pasoActual].titulo;
      const barra = document.getElementById('barra-progreso-guia');
      barra.setAttribute('aria-valuenow', String(pasoActual));
      document.getElementById('relleno-progreso-guia').style.width = `${(pasoActual / 3) * 100}%`;

      document.getElementById('titulo-ejemplo-guia').textContent = infoPasos[pasoActual].ejemploTitulo;
      document.getElementById('texto-ejemplo-guia').textContent = infoPasos[pasoActual].ejemploTexto;

      document.querySelectorAll('.step-card').forEach((card) => {
        card.classList.toggle('active-step', Number(card.dataset.step) === pasoActual);
      });

      document.getElementById('btn-paso-anterior').disabled = pasoActual === 1;
      document.getElementById('btn-paso-siguiente').disabled = pasoActual === 3;
    }

    document.querySelectorAll('.btn-ver-ejemplo').forEach((btn) => {
      btn.addEventListener('click', () => {
        actualizarPasoGuia(Number(btn.dataset.step));
      });
    });

    document.getElementById('btn-paso-anterior').addEventListener('click', () => {
      if (pasoActual > 1) actualizarPasoGuia(pasoActual - 1);
    });

    document.getElementById('btn-paso-siguiente').addEventListener('click', () => {
      if (pasoActual < 3) actualizarPasoGuia(pasoActual + 1);
    });

    // Tabla sencilla de 2 columnas (Juan, Ana, María, Sebastián)
    const tbodySimple = document.getElementById('tabla-clientes-simples');
    const fichaClienteSimple = document.getElementById('ficha-cliente-simple');
    let filtroSimple = 'todos';

    function renderizarTablaSimple() {
      const nombresObjetivo = ['Juan', 'Ana', 'María', 'Sebastián'];
      const lista = estadoApp.clientes
        .filter((c) => nombresObjetivo.includes(c.nombre))
        .filter((c) => filtroSimple === 'todos' || c.estado === filtroSimple);

      tbodySimple.innerHTML = lista.map((c) => `
        <tr>
          <td><strong>${c.nombre}</strong></td>
          <td>
            <span class="status-pill ${c.estado === 'Inactivo' ? 'status-inactive' : ''}">
              ${c.estado === 'Activo' ? '● Activo' : '○ Inactivo'}
            </span>
          </td>
        </tr>
      `).join('');
    }

    document.querySelectorAll('.btn-filtro-simple').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.btn-filtro-simple').forEach((b) => {
          b.classList.remove('btn-primary', 'active');
          b.classList.add('btn-outline');
        });
        btn.classList.remove('btn-outline');
        btn.classList.add('btn-primary', 'active');
        filtroSimple = btn.dataset.filtro;
        renderizarTablaSimple();
      });
    });

    // Bloque C: Sugerencias de IA (Clientes que podrías contactar)
    const listaSugerenciasInactivos = document.getElementById('lista-sugerencias-inactivos');

    function renderizarSugerenciasInactivos() {
      const pendientes = estadoApp.iaInactivos.filter((s) => !s.resuelta);
      if (pendientes.length === 0) {
        listaSugerenciasInactivos.innerHTML = '<p>¡Excelente! Ya revisaste todas las sugerencias de contacto.</p>';
        return;
      }

      listaSugerenciasInactivos.innerHTML = pendientes.map((sug) => `
        <article class="ai-item">
          <p><strong>${sug.nombre} – ${sug.estado}</strong></p>
          <p>Último contacto: ${sug.ultimoContacto}</p>
          <div id="razon-${sug.id}" class="ai-why-text hidden">${sug.razon}</div>
          <div class="button-group">
            <button type="button" class="btn btn-secondary btn-ver-cliente-ia" data-cliente="${sug.clienteId}">
              Ver cliente
            </button>
            <button type="button" class="btn btn-outline btn-why-simple" data-target="razon-${sug.id}" aria-expanded="false">
              ¿Por qué?
            </button>
            <button type="button" class="btn btn-primary btn-aceptar-contacto" data-id="${sug.id}">
              Aceptar
            </button>
            <button type="button" class="btn btn-outline btn-descartar-contacto" data-id="${sug.id}">
              Descartar
            </button>
          </div>
        </article>
      `).join('');

      listaSugerenciasInactivos.querySelectorAll('.btn-ver-cliente-ia').forEach((btn) => {
        btn.addEventListener('click', () => {
          const cli = estadoApp.clientes.find((c) => c.id === btn.dataset.cliente);
          if (!cli) return;
          fichaClienteSimple.innerHTML = `
            <h3>Información de ${cli.nombreCompleto}</h3>
            <p><strong>Teléfono:</strong> ${cli.telefono}</p>
            <p><strong>Estado actual:</strong> ${cli.estado}</p>
            <p><strong>Última compra:</strong> ${cli.ultimoPedido}</p>
          `;
          fichaClienteSimple.classList.remove('hidden');
          fichaClienteSimple.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        });
      });

      listaSugerenciasInactivos.querySelectorAll('.btn-why-simple').forEach((btn) => {
        btn.addEventListener('click', () => {
          const box = document.getElementById(btn.dataset.target);
          const oculto = box.classList.contains('hidden');
          box.classList.toggle('hidden');
          btn.setAttribute('aria-expanded', String(oculto));
        });
      });

      listaSugerenciasInactivos.querySelectorAll('.btn-aceptar-contacto').forEach((btn) => {
        btn.addEventListener('click', () => {
          const sug = estadoApp.iaInactivos.find((s) => s.id === btn.dataset.id);
          abrirConfirmacion(
            'Confirmar seguimiento a cliente',
            `¿Quieres marcar a ${sug.nombre} como cliente contactado hoy?`,
            () => {
              const cli = estadoApp.clientes.find((c) => c.id === sug.clienteId);
              const prevEstado = cli ? cli.estado : 'Inactivo';
              if (cli) cli.estado = 'Activo';
              sug.resuelta = true;
              guardarEstado();
              renderizarTablaSimple();
              renderizarSugerenciasInactivos();

              mostrarMensaje(`Listo: ${sug.nombre} ahora figura como cliente Activo.`, () => {
                if (cli) cli.estado = prevEstado;
                sug.resuelta = false;
                guardarEstado();
                renderizarTablaSimple();
                renderizarSugerenciasInactivos();
              });
            }
          );
        });
      });

      listaSugerenciasInactivos.querySelectorAll('.btn-descartar-contacto').forEach((btn) => {
        btn.addEventListener('click', () => {
          const sug = estadoApp.iaInactivos.find((s) => s.id === btn.dataset.id);
          sug.resuelta = true;
          guardarEstado();
          renderizarSugerenciasInactivos();
          mostrarMensaje(`Sugerencia sobre ${sug.nombre} descartada.`, () => {
            sug.resuelta = false;
            guardarEstado();
            renderizarSugerenciasInactivos();
          });
        });
      });
    }

    renderizarTablaSimple();
    renderizarSugerenciasInactivos();
  }

  // =========================================================================
  // 6. LÓGICA PANTALLA 3: ACCESIBILIDAD Y TRASLADOS (movilidad.html)
  // =========================================================================
  if (paginaActual === 'movilidad') {
    // Bloque A: Aumentar y reducir letra
    document.getElementById('btn-aumentar-letra').addEventListener('click', () => {
      if (prefsAccesibilidad.fontScale < 1.35) {
        prefsAccesibilidad.fontScale = Number((prefsAccesibilidad.fontScale + 0.1).toFixed(2));
        aplicarPreferenciasAccesibilidad();
        mostrarMensaje('Tamaño de letra aumentado.');
      } else {
        mostrarMensaje('Ya alcanzaste el tamaño máximo de letra.');
      }
    });

    document.getElementById('btn-reducir-letra').addEventListener('click', () => {
      if (prefsAccesibilidad.fontScale > 0.9) {
        prefsAccesibilidad.fontScale = Number((prefsAccesibilidad.fontScale - 0.1).toFixed(2));
        aplicarPreferenciasAccesibilidad();
        mostrarMensaje('Tamaño de letra reducido.');
      } else {
        mostrarMensaje('Ya alcanzaste el tamaño mínimo de letra.');
      }
    });

    // Bloque B: Contraste bajo y alto
    document.getElementById('btn-contraste-bajo').addEventListener('click', () => {
      prefsAccesibilidad.contrast = 'low';
      aplicarPreferenciasAccesibilidad();
      mostrarMensaje('Modo de contraste bajo activado.');
    });

    document.getElementById('btn-contraste-alto').addEventListener('click', () => {
      prefsAccesibilidad.contrast = 'high';
      aplicarPreferenciasAccesibilidad();
      mostrarMensaje('Modo de contraste alto activado para máxima visibilidad.');
    });

    // Restablecer ajustes originales
    document.getElementById('btn-restablecer-accesibilidad').addEventListener('click', () => {
      abrirConfirmacion(
        'Restablecer ajustes',
        '¿Deseas volver al tamaño de letra y contraste originales?',
        () => {
          prefsAccesibilidad = { ...prefsPorDefecto };
          aplicarPreferenciasAccesibilidad();
          if ('speechSynthesis' in window) window.speechSynthesis.cancel();
          mostrarMensaje('Ajustes de accesibilidad restablecidos.');
        }
      );
    });

    // Bloque C: Voz de guía con Web Speech API + respaldo textual
    const textoNarracion = document.getElementById('texto-narracion-voz').textContent.trim();
    const badgeVoz = document.getElementById('estado-voz-badge');

    document.getElementById('btn-voz-activar').addEventListener('click', () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const mensaje = new SpeechSynthesisUtterance(textoNarracion);
        mensaje.lang = 'es-ES';
        mensaje.rate = 0.95;

        mensaje.onstart = () => {
          badgeVoz.textContent = 'Leyendo en voz alta...';
        };
        mensaje.onend = () => {
          badgeVoz.textContent = 'Lectura finalizada';
        };
        mensaje.onerror = () => {
          badgeVoz.textContent = 'Modo texto activo';
          mostrarMensaje('No se pudo reproducir audio en este dispositivo; puedes leer el texto en pantalla.');
        };

        window.speechSynthesis.speak(mensaje);
      } else {
        badgeVoz.textContent = 'Voz no disponible (Alternativa en texto)';
        mostrarMensaje('Tu navegador no soporta lectura por voz. Lee el recuadro de texto inferior.');
      }
    });

    document.getElementById('btn-voz-pausar').addEventListener('click', () => {
      if ('speechSynthesis' in window && window.speechSynthesis.speaking) {
        window.speechSynthesis.pause();
        badgeVoz.textContent = 'Voz pausada';
      }
    });

    document.getElementById('btn-voz-reanudar').addEventListener('click', () => {
      if ('speechSynthesis' in window && window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
        badgeVoz.textContent = 'Leyendo en voz alta...';
      }
    });

    document.getElementById('btn-voz-detener').addEventListener('click', () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        badgeVoz.textContent = 'Voz detenida';
      }
    });

    // Sugerencia IA en Movilidad
    const contenedorIaMov = document.getElementById('contenedor-ia-movilidad');
    let iaMovResuelta = false;

    function renderizarIaMovilidad() {
      if (iaMovResuelta) {
        contenedorIaMov.innerHTML = '<p>Resumen revisado. Puedes activar la voz cuando lo necesites.</p>';
        return;
      }
      contenedorIaMov.innerHTML = `
        <article class="ai-item">
          <p><strong>Priorizar llamada rápida a Luisa por cotización PED-104 ($450.00)</strong></p>
          <div id="why-mov-1" class="ai-why-text hidden">Es el único pedido pendiente de envío hoy y puedes confirmarlo con un solo toque al llegar a destino.</div>
          <div class="button-group">
            <button type="button" class="btn btn-outline" id="btn-why-mov" aria-expanded="false">¿Por qué?</button>
            <button type="button" class="btn btn-primary" id="btn-aceptar-mov">Aceptar recordatorio</button>
            <button type="button" class="btn btn-outline" id="btn-descartar-mov">Descartar</button>
          </div>
        </article>
      `;

      document.getElementById('btn-why-mov').addEventListener('click', (e) => {
        const box = document.getElementById('why-mov-1');
        const oculto = box.classList.contains('hidden');
        box.classList.toggle('hidden');
        e.target.setAttribute('aria-expanded', String(oculto));
      });

      document.getElementById('btn-aceptar-mov').addEventListener('click', () => {
        abrirConfirmacion(
          'Guardar recordatorio',
          '¿Deseas fijar el recordatorio de Luisa para tu próxima parada?',
          () => {
            iaMovResuelta = true;
            renderizarIaMovilidad();
            mostrarMensaje('Recordatorio fijado para Luisa.', () => {
              iaMovResuelta = false;
              renderizarIaMovilidad();
            });
          }
        );
      });

      document.getElementById('btn-descartar-mov').addEventListener('click', () => {
        iaMovResuelta = true;
        renderizarIaMovilidad();
        mostrarMensaje('Sugerencia descartada.', () => {
          iaMovResuelta = false;
          renderizarIaMovilidad();
        });
      });
    }

    renderizarIaMovilidad();
  }
});
