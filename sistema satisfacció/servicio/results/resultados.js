// resultados.js
// Muestra las respuestas de la encuesta, con filtros por fecha, grafica y opcion de "quitar" registros
document.addEventListener('DOMContentLoaded', function () {
    // Referencias a los elementos del HTML que se van a llenar o leer
    const listaDiv = document.getElementById('lista-participantes');
    const eliminadosDiv = document.getElementById('lista-eliminados');
    const graficasDiv = document.getElementById('graficas');
    const tituloResumen = document.getElementById('titulo-resumen');
    const rangoActivoP = document.getElementById('rango-activo');
    const selectAnio = document.getElementById('filtro-anio');
    const selectMes = document.getElementById('filtro-mes');

    // Nombres de los meses, el indice 0 = enero, igual que getMonth
    const MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
        'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];

    // Coleccion donde se guardan los registros quitados 
    const COLECCION_ELIMINADAS = COLECCION_RESPUESTAS + '_eliminadas';

    let todasLasRespuestas = []; // Todas las respuestas cargadas desde Firestore
    let rangoRapidoMeses = null; // Si vale un numero, se filtra por "ultimos N meses"

    // Escapa caracteres especiales de HTML para que lo que escribio el usuario
    // no se interprete como codigo
    function esc(valor) {
        return String(valor === undefined || valor === null ? '' : valor)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    // ---------- Carga inicial ----------
    // Lee todas las respuestas de Firestore, de la mas reciente a la mas antigua
    db.collection(COLECCION_RESPUESTAS)
        .orderBy('creado', 'desc')
        .get()
        .then(function (snapshot) {
            // Guarda cada documento junto con su id, _id para poder quitarlo despues
            snapshot.forEach(function (doc) {
                todasLasRespuestas.push(Object.assign({ _id: doc.id }, doc.data()));
            });

            poblarSelectorDeAnios();
            configurarBotones();

            // Vista inicial: el mes actual.
            const ahora = new Date();
            selectAnio.value = String(ahora.getFullYear());
            selectMes.value = String(ahora.getMonth());
            aplicarFiltro();
        })
        .catch(function (error) {
            console.error('Error al leer las respuestas:', error);
            listaDiv.textContent = 'Hubo un error al cargar los datos.';
        });

    // Carga tambien la lista de registros quitados
    cargarEliminadas();

    // ---------- Selector de años ----------
    // Llena el <select> de años solo con los años que tienen respuestas
    function poblarSelectorDeAnios() {
        const anios = new Set(); // Set evita años repetidos
        todasLasRespuestas.forEach(function (r) {
            if (r.creado) {
                // "creado" es un Timestamp de Firestore; toDate lo pasa a Date
                anios.add(r.creado.toDate().getFullYear());
            }
        });

        // Si no hay respuestas, se pone al menos el año actual
        if (anios.size === 0) {
            anios.add(new Date().getFullYear());
        }

        // Ordena de mayor a menor y crea una <option> por año
        Array.from(anios).sort(function (a, b) { return b - a; }).forEach(function (anio) {
            const opcion = document.createElement('option');
            opcion.value = String(anio);
            opcion.textContent = anio;
            selectAnio.appendChild(opcion);
        });
    }

    // ---------- Botones de acceso rapido ----------
    // Conecta los botones de filtro rapido y los selectores con aplicarFiltro
    function configurarBotones() {
        // Mes actual
        document.getElementById('btn-este-mes').addEventListener('click', function () {
            const ahora = new Date();
            rangoRapidoMeses = null;
            selectAnio.value = String(ahora.getFullYear());
            selectMes.value = String(ahora.getMonth());
            aplicarFiltro();
        });

        // Ultimos 3 meses, los selectores quedan en "todos" y se usa el rango rapido
        document.getElementById('btn-3-meses').addEventListener('click', function () {
            rangoRapidoMeses = 3;
            selectAnio.value = 'todos';
            selectMes.value = 'todos';
            aplicarFiltro();
        });

        // Todo el año actual
        document.getElementById('btn-este-anio').addEventListener('click', function () {
            rangoRapidoMeses = null;
            selectAnio.value = String(new Date().getFullYear());
            selectMes.value = 'todos';
            aplicarFiltro();
        });

        // Sin filtros: todas las respuestas
        document.getElementById('btn-todos').addEventListener('click', function () {
            rangoRapidoMeses = null;
            selectAnio.value = 'todos';
            selectMes.value = 'todos';
            aplicarFiltro();
        });

        // Si el usuario cambia manualmente un selector, se cancela el rango rapido
        selectAnio.addEventListener('change', function () {
            rangoRapidoMeses = null;
            aplicarFiltro();
        });

        selectMes.addEventListener('change', function () {
            rangoRapidoMeses = null;
            aplicarFiltro();
        });
    }

    // ---------- Logica de filtrado ----------
    // Filtra las respuestas segun el año/mes elegidos, o el rango rapido y actualiza la pantalla
    function aplicarFiltro() {
        let filtradas;
        let descripcion;

        if (rangoRapidoMeses !== null) {
            // Filtro "ultimos N meses": calcula la fecha limite hacia atras desde hoy
            const ahora = new Date();
            const limite = new Date(ahora.getFullYear(), ahora.getMonth() - rangoRapidoMeses, ahora.getDate());
            filtradas = todasLasRespuestas.filter(function (r) {
                return r.creado && r.creado.toDate() >= limite;
            });
            descripcion = 'Mostrando: últimos ' + rangoRapidoMeses + ' meses';
        } else {
            // Filtro por de año y mes
            const anio = selectAnio.value;
            const mes = selectMes.value;

            filtradas = todasLasRespuestas.filter(function (r) {
                if (!r.creado) return false; // Ignora respuestas sin fecha
                const fecha = r.creado.toDate();
                // "todos" significa que ese criterio no filtra nada
                const anioOk = anio === 'todos' || fecha.getFullYear() === parseInt(anio, 10);
                const mesOk = mes === 'todos' || fecha.getMonth() === parseInt(mes, 10);
                return anioOk && mesOk;
            });

            // Texto que describe el filtro activo
            if (anio === 'todos' && mes === 'todos') {
                descripcion = 'Mostrando: todas las encuestas';
            } else if (mes === 'todos') {
                descripcion = 'Mostrando: año ' + anio;
            } else if (anio === 'todos') {
                descripcion = 'Mostrando: ' + MESES[parseInt(mes, 10)] + ' (todos los años)';
            } else {
                descripcion = 'Mostrando: ' + MESES[parseInt(mes, 10)] + ' ' + anio;
            }
        }

        // Muestra el filtro activo y cuantas respuestas hay
        rangoActivoP.textContent = descripcion + ' — ' + filtradas.length + ' respuesta(s)';
        tituloResumen.textContent = 'Resumen';

        // Redibuja las tarjetas y la grafica con las respuestas filtradas
        mostrarParticipantes(filtradas, listaDiv);
        mostrarGraficas(filtradas, graficasDiv);
    }

    // ---------- Detalle de un registro ----------
    // Devuelve el HTML con todos los datos de una respuesta, todo pasa por esc por seguridad
    function detalleHtml(r) {
        return `
            <h3>${esc(r.nombre || '(sin nombre)')} — ${esc(r.area)}</h3>
            <p><strong>Fecha:</strong> ${esc(r.fecha)} &nbsp; <strong>Folio:</strong> ${esc(r.folio)}</p>
            <p><strong>Correo:</strong> ${esc(r.correo)} &nbsp; <strong>Teléfono:</strong> ${esc(r.telefono)}</p>
            <p><strong>Satisfacción general:</strong> ${esc(r.q1_satisfaccion)}</p>
            <p><strong>¿Por qué?:</strong> ${esc(r.porque)}</p>
            <p><strong>Entregado en tiempo y forma:</strong> ${esc(r.q2_tiempo_forma)}</p>
            <p><strong>Recomendación:</strong> ${esc(r.recomendacion)}</p>
            <p><strong>Trato del personal:</strong> ${esc(r.q3_trato_personal)}</p>
            <p><strong>Información clara y objetiva:</strong> ${esc(r.q4_informacion_clara)}</p>
            <p><strong>Aspectos a mejorar:</strong> ${esc(r.aspectos_mejorar)}</p>
        `;
    }

    // ---------- Tarjetas de participantes ----------
    // Dibuja una tarjeta por cada respuesta, con su boton "Quitar registro"
    function mostrarParticipantes(respuestas, contenedor) {
        contenedor.innerHTML = ''; // Limpia lo anterior

        if (respuestas.length === 0) {
            contenedor.textContent = 'No hay respuestas en este periodo.';
            return;
        }

        respuestas.forEach(function (r) {
            const tarjeta = document.createElement('div');
            tarjeta.className = 'tarjeta-participante';
            tarjeta.innerHTML = detalleHtml(r);

            // Boton para quitar este registro
            const botonQuitar = document.createElement('button');
            botonQuitar.type = 'button';
            botonQuitar.className = 'btn-quitar';
            botonQuitar.textContent = 'Quitar registro';
            botonQuitar.addEventListener('click', function () {
                quitarRegistro(r, botonQuitar);
            });
            tarjeta.appendChild(botonQuitar);

            contenedor.appendChild(tarjeta);
        });
    }

    // ---------- Quitar un registro, con motivo obligatorio ----------
    // No borra definitivamente: mueve el registro a la coleccion "_eliminadas" con su motivo
    function quitarRegistro(r, boton) {
        let motivo = null;

        // Insiste hasta que escriba un motivo, o cancela sin quitar nada.
        while (true) {
            motivo = window.prompt(
                'Vas a quitar la encuesta de "' + (r.nombre || 'sin nombre') + '".\n\n' +
                'Escribe el motivo (obligatorio):'
            );
            if (motivo === null) return; // Cancelo: no se hace nada
            motivo = motivo.trim();
            if (motivo) break;           // Motivo valido: sale del ciclo
            window.alert('El motivo es obligatorio para quitar un registro.');
        }

        // Prepara la copia del registro que se guardara como eliminado
        const id = r._id;
        const datos = Object.assign({}, r);
        delete datos._id; // El id no se guarda dentro del documento, es el id del documento
        datos.motivoEliminacion = motivo;
        datos.eliminadoEn = firebase.firestore.FieldValue.serverTimestamp();

        // Bloquea el boton mientras se procesa
        boton.disabled = true;
        boton.textContent = 'Quitando...';

        // se pasan a guardar los registros borrados
        // Lote, batch: las dos operaciones se hacen juntas o no se hace ninguna
        const lote = db.batch();
        lote.set(db.collection(COLECCION_ELIMINADAS).doc(id), datos);   // Copia a eliminadas
        lote.delete(db.collection(COLECCION_RESPUESTAS).doc(id));       // Borra de respuestas

        lote.commit()
            .then(function () {
                // Quita el registro de la lista local y refresca la pantalla
                todasLasRespuestas = todasLasRespuestas.filter(function (x) {
                    return x._id !== id;
                });
                aplicarFiltro();
                cargarEliminadas();
            })
            .catch(function (error) {
                // Si falla, avisa y reactiva el boton
                console.error('Error al quitar el registro:', error);
                window.alert('No se pudo quitar el registro. Intenta de nuevo.');
                boton.disabled = false;
                boton.textContent = 'Quitar registro';
            });
    }

    // ---------- Seccion de registros quitados ----------
    // Lee la coleccion de eliminados, del mas reciente al mas antiguo y los muestra
    function cargarEliminadas() {
        db.collection(COLECCION_ELIMINADAS)
            .orderBy('eliminadoEn', 'desc')
            .get()
            .then(function (snapshot) {
                eliminadosDiv.innerHTML = '';

                if (snapshot.empty) {
                    eliminadosDiv.textContent = 'No hay registros quitados.';
                    return;
                }

                snapshot.forEach(function (doc) {
                    const r = doc.data();
                    // Fecha y hora en que se quito, en formato mexicano
                    const cuando = r.eliminadoEn
                        ? r.eliminadoEn.toDate().toLocaleString('es-MX')
                        : '';

                    // Tarjeta con el detalle del registro + motivo y fecha de eliminacion
                    const tarjeta = document.createElement('div');
                    tarjeta.className = 'tarjeta-eliminada';
                    tarjeta.innerHTML = detalleHtml(r) + `
                        <p class="motivo"><strong>Motivo por el que se quitó:</strong> ${esc(r.motivoEliminacion)}</p>
                        <p><strong>Quitado el:</strong> ${esc(cuando)}</p>
                    `;
                    eliminadosDiv.appendChild(tarjeta);
                });
            })
            .catch(function (error) {
                console.error('Error al leer los registros quitados:', error);
                eliminadosDiv.textContent = 'Hubo un error al cargar los registros quitados.';
            });
    }

    // ---------- Grafica general del periodo filtrado ----------
    // Dibuja una grafica de barras horizontales con el % de satisfaccion de cada participante
    function mostrarGraficas(respuestas, contenedor) {
        contenedor.innerHTML = '';

        if (respuestas.length === 0) {
            contenedor.textContent = 'No hay respuestas en este periodo.';
            return;
        }

        // cada pregunta vale 25% del total
        // Opciones ordenadas de la mejor, indice 0 a la peor, indice 3
        const preguntas = [
            { campo: 'q1_satisfaccion', opciones: ['Completamente satisfecho', 'Satisfecho', 'Insatisfecho', 'Completamente insatisfecho'] },
            { campo: 'q2_tiempo_forma', opciones: ['Totalmente de acuerdo', 'De acuerdo', 'En desacuerdo', 'Totalmente en desacuerdo'] },
            { campo: 'q3_trato_personal', opciones: ['Totalmente de acuerdo', 'De acuerdo', 'En desacuerdo', 'Totalmente en desacuerdo'] },
            { campo: 'q4_informacion_clara', opciones: ['Totalmente de acuerdo', 'De acuerdo', 'En desacuerdo', 'Totalmente en desacuerdo'] }
        ];

        // Calcula el % de satisfaccion de una respuesta, 0 a 100
        // Mejor opcion = 25 puntos, siguiente = 16.67, siguiente = 8.33, peor = 0
        function calcularPorcentaje(respuesta) {
            let total = 0;
            preguntas.forEach(function (pregunta) {
                const indice = pregunta.opciones.indexOf(respuesta[pregunta.campo]);
                if (indice !== -1) {
                    const maxIndice = pregunta.opciones.length - 1; // 3
                    total += 25 * ((maxIndice - indice) / maxIndice);
                }
                //nada, 0%.
                // Si la pregunta no se contesto, indice -1, no suma nada
            });
            return total;
        }

        // Color segun porcentaje
        function obtenerColor(porcentaje) {
            if (porcentaje >= 91) return '#1b5e20';   // verde oscuro, excelente
            if (porcentaje >= 61) return '#a5d6a7';   // verde claro, bueno
            if (porcentaje >= 41) return '#fbc02d';   // amarillo, regular
            return '#e53935';                         // rojo, malo
        }

        // grafica por participante
        // Etiqueta de cada barra: nombre, o folio, o "Persona N" si no hay ninguno
        const etiquetas = respuestas.map(function (r, i) {
            return r.nombre || r.folio || ('Persona ' + (i + 1));
        });
        const porcentajes = respuestas.map(calcularPorcentaje);
        const colores = porcentajes.map(obtenerColor);

        // Crea el <canvas> donde Chart.js dibuja; la altura crece segun el numero de participantes
        const canvas = document.createElement('canvas');
        canvas.style.maxHeight = (etiquetas.length * 30 + 60) + 'px';
        contenedor.appendChild(canvas);

        // Configuracion de Chart.js, libreria cargada en el HTML
        new Chart(canvas, {
            type: 'bar',
            data: {
                labels: etiquetas,
                datasets: [{
                    label: '% de satisfacción',
                    data: porcentajes,
                    backgroundColor: colores
                }]
            },
            options: {
                indexAxis: 'y',              // Barras horizontales
                responsive: true,
                maintainAspectRatio: false,  // Permite usar la altura definida arriba
                plugins: {
                    title: { display: true, text: 'Satisfacción individual' },
                    legend: { display: false }
                },
                scales: {
                    x: {
                        min: 0,
                        max: 100,            // Escala fija de 0 a 100%
                        title: { display: true, text: 'Porcentaje de satisfacción' }
                    },
                    y: {
                        title: { display: true, text: 'Participante' }
                    }
                }
            }
        });
    }
});
