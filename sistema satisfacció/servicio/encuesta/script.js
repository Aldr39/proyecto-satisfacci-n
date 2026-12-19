document.addEventListener('DOMContentLoaded', function () {
    // ---------- Fecha y folio de solicitud ----------
    const fechaYfolio = document.querySelector('.fechaYfolio');
    if (fechaYfolio) {
        // Lista de campos a crear: texto de la etiqueta, nombre del input y tipo
        const camposFecha = [
            { label: 'Fecha:', name: 'fecha', type: 'date' },
            { label: 'Folio de solicitud:', name: 'folio', type: 'text' }
        ];

        // Acomoda los campos en fila, con salto de linea si no caben
        fechaYfolio.style.display = 'flex';
        fechaYfolio.style.flexWrap = 'wrap';
        fechaYfolio.style.justifyContent = 'space-between';

        // Quita los <br> del HTML original
        fechaYfolio.querySelectorAll('br').forEach(br => br.remove());
        
        // Guarda los <h4> originales para reutilizar su texto y vacia el contenedor
        const etiquetasFecha = Array.from(fechaYfolio.querySelectorAll('h4'));
        fechaYfolio.innerHTML = '';

        camposFecha.forEach(campo => {
            // Busca el <h4> original que corresponda a este campo
            const etiquetaOriginal = etiquetasFecha.find(h4 =>
                h4.textContent.trim().startsWith(campo.label.replace(':', ''))
            );
            // Usa el texto original, si no existe, usa el texto por defecto
            const textoEtiqueta = etiquetaOriginal
                ? etiquetaOriginal.textContent.trim()
                : campo.label;

            // Contenedor del campo, ocupa casi la mitad del ancho
            const wrapper = document.createElement('div');
            wrapper.className = 'campo-js';
            wrapper.style.width = '48%';
            wrapper.style.marginBottom = '15px';

            // Etiqueta con asterisco que indica campo obligatorio
            const h4 = document.createElement('h4');
            h4.textContent = textoEtiqueta + ' *';
            h4.style.marginBottom = '4px';

            // Input rellenable y obligatorio
            const input = document.createElement('input');
            input.type = campo.type;
            input.name = campo.name;
            input.required = true;
            input.style.width = '100%';
            input.style.padding = '6px';
            input.style.fontSize = '1rem';
            input.style.boxSizing = 'border-box';

            // Arma el campo y lo agrega a la pagina
            wrapper.appendChild(h4);
            wrapper.appendChild(input);
            fechaYfolio.appendChild(wrapper);
        });
    }

    // ---------- Datos personales ----------
    const datos = document.querySelector('.datos');
    if (!datos) return;

    // Define los campos que queremos convertir en rellenables
    const campos = [
        { label: 'Área:', name: 'area', type: 'text' },
        { label: 'Nombre del solicitante:', name: 'nombre', type: 'text' },
        { label: 'Correo electrónico', name: 'correo', type: 'email' },
        { label: 'Teléfono o Ext:', name: 'telefono', type: 'text' }
    ];

    // Mismo acomodo en fila que el bloque anterior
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

            // Al hacer clic en el texto también se marca la opcion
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

    // Opciones para la pregunta de satisfacción
    const opcionesSatisfaccion = [
        'Completamente satisfecho',
        'Satisfecho',
        'Insatisfecho',
        'Completamente insatisfecho'
    ];

    // Opciones para las preguntas de nivel de acuerdo
    // los h4 son preguntas principales, los h5 son subpreguntas de texto libre
    const opcionesAcuerdo = [
        'Totalmente de acuerdo',
        'De acuerdo',
        'En desacuerdo',
        'Totalmente en desacuerdo'
    ];

    // ------------- preguntas ---------------
    const h4s = Array.from(cuerpo.querySelectorAll('h4'));
    const h5s = Array.from(cuerpo.querySelectorAll('h5'));

    // Pregunta 1: satisfacción general
    if (h4s[0]) {
        h4s[0].textContent += ' *';
        h4s[0].insertAdjacentElement('afterend', crearOpciones('q1', opcionesSatisfaccion));
    }

    // ¿Por qué? -> campo de texto
    if (h5s[0]) {
        h5s[0].textContent += ' *';
        h5s[0].insertAdjacentElement('afterend', crearTextarea('porque'));
    }

    // Pregunta 2: tiempo y forma
    if (h4s[1]) {
        h4s[1].textContent += ' *';
        h4s[1].insertAdjacentElement('afterend', crearOpciones('q2', opcionesAcuerdo));
    }

    // Recomendación -> campo de texto
    if (h5s[1]) {
        h5s[1].textContent += ' *';
        h5s[1].insertAdjacentElement('afterend', crearTextarea('recomendacion'));
    }

    // Pregunta 3: trato del personal
    if (h4s[2]) {
        h4s[2].textContent += ' *';
        h4s[2].insertAdjacentElement('afterend', crearOpciones('q3', opcionesAcuerdo));
    }

    // Pregunta 4: información clara y objetiva
    if (h4s[3]) {
        h4s[3].textContent += ' *';
        h4s[3].insertAdjacentElement('afterend', crearOpciones('q4', opcionesAcuerdo));
    }

    // Pregunta 5: aspectos a mejorar -> campo de texto
    if (h4s[4]) {
        h4s[4].textContent += ' *';
        h4s[4].insertAdjacentElement('afterend', crearTextarea('aspectos_mejorar'));
    }

    // ---------- Boton de enviar ----------
    // Se crea como el boton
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
            { selector: '[name="fecha"]', etiqueta: 'Fecha' },
            { selector: '[name="folio"]', etiqueta: 'Folio de solicitud' },
            { selector: '[name="area"]', etiqueta: 'Área' },
            { selector: '[name="nombre"]', etiqueta: 'Nombre del solicitante' },
            { selector: '[name="correo"]', etiqueta: 'Correo electrónico' },
            { selector: '[name="telefono"]', etiqueta: 'Teléfono o Ext' },
            { selector: '[name="porque"]', etiqueta: '¿Por qué?' },
            { selector: '[name="recomendacion"]', etiqueta: 'Recomendación' },
            { selector: '[name="aspectos_mejorar"]', etiqueta: 'Aspectos a mejorar' }
        ];

        // Grupos de opciones a revisar
        const gruposOpciones = [
            { nombre: 'q1', etiqueta: 'Pregunta 1 (satisfacción general)' },
            { nombre: 'q2', etiqueta: 'Pregunta 2 (tiempo y forma)' },
            { nombre: 'q3', etiqueta: 'Pregunta 3 (trato del personal)' },
            { nombre: 'q4', etiqueta: 'Pregunta 4 (información clara)' }
        ];

        // Aqui se acumulan los nombres de los campos que faltan
        const faltantes = [];

        camposTexto.forEach(function (campo) {
            const el = document.querySelector(campo.selector);
            if (!el || !el.value.trim()) {
                // Vacío: se anota y se marca con borde rojo
                faltantes.push(campo.etiqueta);
                if (el) el.style.border = '2px solid red';
            } else if (el) {
                // Correcto: se quita el borde rojo si lo tenia
                el.style.border = '';
            }
        });

        gruposOpciones.forEach(function (grupo) {
            // Busca la opción marcada del grupo
            const seleccionado = document.querySelector('input[name="' + grupo.nombre + '"]:checked');
            if (!seleccionado) {
                faltantes.push(grupo.etiqueta);
            }
        });

        // Si falta algo, avisa con la lista y cancela el envío
        if (faltantes.length > 0) {
            alert('Por favor completa todos los campos antes de enviar:\n\n- ' + faltantes.join('\n- '));
            return;
        }

        // ---------- Reunimos todos los datos del formulario ----------
        // evita errores si algun elemento no existe
        const datosEnvio = {
            fecha: document.querySelector('[name="fecha"]')?.value || '',
            folio: document.querySelector('[name="folio"]')?.value || '',
            area: document.querySelector('[name="area"]')?.value || '',
            nombre: document.querySelector('[name="nombre"]')?.value || '',
            correo: document.querySelector('[name="correo"]')?.value || '',
            telefono: document.querySelector('[name="telefono"]')?.value || '',
            q1_satisfaccion: document.querySelector('input[name="q1"]:checked')?.value || '',
            porque: document.querySelector('[name="porque"]')?.value || '',
            q2_tiempo_forma: document.querySelector('input[name="q2"]:checked')?.value || '',
            recomendacion: document.querySelector('[name="recomendacion"]')?.value || '',
            q3_trato_personal: document.querySelector('input[name="q3"]:checked')?.value || '',
            q4_informacion_clara: document.querySelector('input[name="q4"]:checked')?.value || '',
            aspectos_mejorar: document.querySelector('[name="aspectos_mejorar"]')?.value || '',
            // Fecha y hora de creacion generada por el servidor de Firebase
            creado: firebase.firestore.FieldValue.serverTimestamp()
        };

        // Bloquea el boton para evitar envios duplicados mientras se guarda
        boton.disabled = true;
        boton.textContent = 'Enviando...';

        // Guarda el documento en Firestore
        db.collection(COLECCION_RESPUESTAS).add(datosEnvio)
            .then(function () {
                boton.textContent = 'Enviado';
            })
            //se muestra el error en la consola y se reactiva el boton para reintentar
            .catch(function (error) {
                console.error('Error al guardar la respuesta:', error);
                boton.disabled = false;
                boton.textContent = 'Enviar';
            });
    });

    cuerpo.appendChild(boton);
});
