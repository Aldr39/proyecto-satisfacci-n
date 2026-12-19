// script.js — Encuesta de evaluacion de evento
// Agrega campos rellenables a .datos, Evento, Nivel Escolar, Fecha, Nombre y Correo,
// y preguntas de opcion multiple mas una abierta a .cuerpo, con validacion
// de campos obligatorios y envio a Firestore.

document.addEventListener('DOMContentLoaded', function () {
    // ---------- Datos del evento / participante ----------
    const datos = document.querySelector('.datos');
    if (!datos) return;

    // Define los campos que queremos convertir en rellenables
    const campos = [
        { label: 'Evento:', name: 'evento', type: 'text' },
        { label: 'Nivel Escolar:', name: 'nivelEscolar', type: 'text' },
        { label: 'Fecha:', name: 'fecha', type: 'date' },
        { label: 'Nombre:', name: 'nombre', type: 'text' },
        { label: 'Correo electrónico:', name: 'correo', type: 'email' }
    ];

    // Acomoda los campos en fila, con salto de linea si no caben
    datos.style.display = 'flex';
    datos.style.flexWrap = 'wrap';
    datos.style.justifyContent = 'space-between';

    // Quitamos los <br> que separaban verticalmente los elementos originales
    datos.querySelectorAll('br').forEach(br => br.remove());

    // Guarda los <h4> originales y vacia el contenedor
    const etiquetasExistentes = Array.from(datos.querySelectorAll('h4'));
    datos.innerHTML = '';

    campos.forEach(campo => {
        // Busca el texto original de la etiqueta o usa el de respaldo
        const etiquetaOriginal = etiquetasExistentes.find(h4 =>
            h4.textContent.trim().startsWith(campo.label.replace(':', ''))
        );
        const textoEtiqueta = etiquetaOriginal
            ? etiquetaOriginal.textContent.trim()
            : campo.label;

        // Contenedor de cada campo
        const wrapper = document.createElement('div');
        wrapper.className = 'campo-js';
        wrapper.style.width = '48%';
        wrapper.style.marginBottom = '15px';

        // Etiqueta con asterisco de obligatorio
        const h4 = document.createElement('h4');
        h4.textContent = textoEtiqueta + ' *';
        h4.style.marginBottom = '4px';

        // Input obligatorio
        const input = document.createElement('input');
        input.type = campo.type;
        input.name = campo.name;
        input.required = true;
        input.style.width = '100%';
        input.style.padding = '6px';
        input.style.fontSize = '1rem';
        input.style.boxSizing = 'border-box';

        wrapper.appendChild(h4);
        wrapper.appendChild(input);
        datos.appendChild(wrapper);
    });

    // ---------- Cuerpo de preguntas ----------
    // Contenedor de las preguntas, si no existe, se detiene el script
    const cuerpo = document.querySelector('.cuerpo');
    if (!cuerpo) return;

    // Crea un grupo de botones de opcion con las opciones recibidas
    function crearOpciones(nombreGrupo, opciones) {
        const contenedor = document.createElement('div');
        contenedor.className = 'opciones-js';
        contenedor.style.margin = '8px 0 16px 15px';

        opciones.forEach((texto, i) => {
            // Cada opcion va en su propia linea
            const label = document.createElement('label');
            label.style.display = 'block';
            label.style.marginBottom = '4px';
            label.style.cursor = 'pointer';

            const radio = document.createElement('input');
            radio.type = 'radio';
            radio.name = nombreGrupo;
            radio.value = texto;
            radio.id = nombreGrupo + '-' + i;
            radio.style.marginRight = '6px';

            // Al hacer clic en el texto tambien se marca la opcion
            label.setAttribute('for', radio.id);
            label.appendChild(radio);
            label.appendChild(document.createTextNode(texto));
            contenedor.appendChild(label);
        });

        return contenedor;
    }

    // Crea un cuadro de texto grande obligatorio
    function crearTextarea(nombre) {
        const textarea = document.createElement('textarea');
        textarea.name = nombre;
        textarea.required = true;
        textarea.rows = 3;
        textarea.style.width = '90%';
        textarea.style.marginLeft = '15px';
        textarea.style.marginBottom = '16px';
        textarea.style.padding = '6px';
        textarea.style.fontSize = '1rem';
        textarea.style.boxSizing = 'border-box';
        return textarea;
    }

    // Opciones para las preguntas de calidad, de la mejor a la peor
    const opcionesCalidad = ['Muy bien', 'Bien', 'Mal', 'Muy mal'];

    // ------------- preguntas ---------------
    // los h4 son las preguntas principales
    const h4s = Array.from(cuerpo.querySelectorAll('h4'));

    // Pregunta 1: organizacion del programa
    if (h4s[0]) {
        h4s[0].textContent += ' *';
        h4s[0].insertAdjacentElement('afterend', crearOpciones('q1_organizacion', opcionesCalidad));
    }

    // Pregunta 2: informacion de la invitacion
    if (h4s[1]) {
        h4s[1].textContent += ' *';
        h4s[1].insertAdjacentElement('afterend', crearOpciones('q2_informacion_invitacion', opcionesCalidad));
    }

    // Pregunta 3: desarrollo del programa
    if (h4s[2]) {
        h4s[2].textContent += ' *';
        h4s[2].insertAdjacentElement('afterend', crearOpciones('q3_desarrollo_programa', opcionesCalidad));
    }

    // Pregunta 4: calidad del producto final
    if (h4s[3]) {
        h4s[3].textContent += ' *';
        h4s[3].insertAdjacentElement('afterend', crearOpciones('q4_calidad_producto', opcionesCalidad));
    }

    // Pregunta 5: sugerencias -> campo abierto
    if (h4s[4]) {
        h4s[4].textContent += ' *';
        h4s[4].insertAdjacentElement('afterend', crearTextarea('sugerencias'));
    }

    // ---------- Boton de enviar ----------
    // Se crea como type button para que no envie un formulario HTML por si solo
    const boton = document.createElement('button');
    boton.type = 'button';
    boton.textContent = 'Enviar';
    boton.style.display = 'block';
    boton.style.margin = '25px auto 0 auto';
    boton.style.padding = '10px 30px';
    boton.style.fontSize = '1rem';
    boton.style.cursor = 'pointer';
    boton.style.backgroundColor = 'green';
    boton.style.color = 'white';
    boton.style.border = 'none';
    boton.style.borderRadius = '5px';

    boton.addEventListener('click', function () {
        // ---------- Validacion: todos los campos son obligatorios ----------
        // Campos de texto que se revisan
        const camposTexto = [
            { selector: '[name="evento"]', etiqueta: 'Evento' },
            { selector: '[name="nivelEscolar"]', etiqueta: 'Nivel Escolar' },
            { selector: '[name="fecha"]', etiqueta: 'Fecha' },
            { selector: '[name="nombre"]', etiqueta: 'Nombre' },
            { selector: '[name="correo"]', etiqueta: 'Correo electrónico' },
            { selector: '[name="sugerencias"]', etiqueta: 'Sugerencias para mejorar el programa' }
        ];

        // Grupos de opciones a revisar
        const gruposOpciones = [
            { nombre: 'q1_organizacion', etiqueta: 'Pregunta 1 (organización del programa)' },
            { nombre: 'q2_informacion_invitacion', etiqueta: 'Pregunta 2 (información de la invitación)' },
            { nombre: 'q3_desarrollo_programa', etiqueta: 'Pregunta 3 (desarrollo del programa)' },
            { nombre: 'q4_calidad_producto', etiqueta: 'Pregunta 4 (calidad del producto final)' }
        ];

        // Aqui se acumulan los nombres de los campos que faltan
        const faltantes = [];

        camposTexto.forEach(function (campo) {
            const el = document.querySelector(campo.selector);
            if (!el || !el.value.trim()) {
                // Vacio: se anota y se marca con borde rojo
                faltantes.push(campo.etiqueta);
                if (el) el.style.border = '2px solid red';
            } else if (el) {
                // Correcto: se quita el borde rojo si lo tenia
                el.style.border = '';
            }
        });

        // El correo, si esta escrito, debe tener un formato valido
        // El patron pide algo, una arroba, algo, un punto y algo, sin espacios
        const correoEl = document.querySelector('[name="correo"]');
        if (correoEl && correoEl.value.trim() &&
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correoEl.value.trim())) {
            faltantes.push('Correo electrónico (el formato no es válido)');
            correoEl.style.border = '2px solid red';
        }

        gruposOpciones.forEach(function (grupo) {
            // Busca la opcion marcada del grupo
            const seleccionado = document.querySelector('input[name="' + grupo.nombre + '"]:checked');
            if (!seleccionado) {
                faltantes.push(grupo.etiqueta);
            }
        });

        // Si falta algo, avisa con la lista y cancela el envio
        if (faltantes.length > 0) {
            alert('Por favor completa o corrige estos campos antes de enviar:\n\n- ' + faltantes.join('\n- '));
            return;
        }

        // ---------- Reunimos todos los datos del formulario ----------
        // evita errores si algun elemento no existe
        const datosEnvio = {
            evento: document.querySelector('[name="evento"]')?.value || '',
            nivelEscolar: document.querySelector('[name="nivelEscolar"]')?.value || '',
            fecha: document.querySelector('[name="fecha"]')?.value || '',
            nombre: document.querySelector('[name="nombre"]')?.value || '',
            // El correo se guarda sin espacios al inicio ni al final
            correo: (document.querySelector('[name="correo"]')?.value || '').trim(),
            q1_organizacion: document.querySelector('input[name="q1_organizacion"]:checked')?.value || '',
            q2_informacion_invitacion: document.querySelector('input[name="q2_informacion_invitacion"]:checked')?.value || '',
            q3_desarrollo_programa: document.querySelector('input[name="q3_desarrollo_programa"]:checked')?.value || '',
            q4_calidad_producto: document.querySelector('input[name="q4_calidad_producto"]:checked')?.value || '',
            sugerencias: document.querySelector('[name="sugerencias"]')?.value || '',
            // Fecha y hora de creacion generada por el servidor de Firebase
            creado: firebase.firestore.FieldValue.serverTimestamp()
        };

        // Bloquea el boton para evitar envios duplicados mientras se guarda
        boton.disabled = true;
        boton.textContent = 'Enviando...';

        // Guarda el documento en Firestore
        db.collection(COLECCION_RESPUESTAS).add(datosEnvio)
            .then(function () {
                boton.textContent = 'Enviado ✓';
            })
            // se muestra el error en la consola y se reactiva el boton para reintentar
            .catch(function (error) {
                console.error('Error al guardar la respuesta:', error);
                boton.disabled = false;
                boton.textContent = 'Enviar';
            });
    });

    cuerpo.appendChild(boton);
});
