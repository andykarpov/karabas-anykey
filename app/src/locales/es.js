export default {
  steps: {
    step1: { title: 'Parámetros', desc: 'Configuración general' },
    step2: { title: 'Matriz', desc: 'Configuración de filas del teclado' },
    step3: { title: 'Distribución', desc: 'Asignación de códigos USB HID y capas FN' },
    step4: { title: 'Mapeo', desc: 'Escaneo interactivo del bus del controlador' },
    step5: { title: 'Finalizar', desc: 'Análisis de topología y exportación' }
  },
  main: {
    createTitle: 'Crear una nueva configuración',
    createDesc: 'Este asistente de 5 pasos le ayudará a configurar una nueva matriz de teclado, asignar teclas HID a cada botón, escanear la matriz de forma interactiva y cargar la configuración en el controlador RP2040.',
    quickUploadTitle: 'Carga rápida de JSON',
    quickUploadDesc: '¿Ya tiene un archivo de configuración? Cárguelo directamente en la placa con un solo clic sin necesidad de seguir todo el asistente.',
    step: 'PASO',
    hint: 'Pista:',
  },
  general: {
    title: 'Configuración General',
    sub: 'Especifique el nombre del modelo de su teclado personalizado y el total de interruptores físicos.',
    modelLabel: 'Nombre del modelo de teclado',
    keysLabel: 'Número total de teclas',
    modelPlaceholder: 'Por ejemplo: Karabas Anykey 78',
    keysPlaceholder: 'Por ejemplo: 78',
    noteTitle: 'Nota:',
    noteText: 'El número de teclas ingresado definirá las dimensiones de las cuadrículas de mapeo y las capas de macros HID en los siguientes pasos.'
  },
  layout: {
    rowsLabel: 'Número de filas del teclado',
    rowKeysTitle: 'Por favor, defina el número de teclas por cada fila:',
    rowNum: 'Fila',
    needAssign: 'Falta asignar:',
    assigned: 'Ya asignadas por filas:',
    keys: 'teclas.',
    unassigned: 'El número total de teclas en todas las filas debe ser igual al número de teclas definido en el Paso 1.',
  },
  mapping: {
    title: 'Configure las distribuciones base y alternativa (con tecla FN, si existe).',
    layers: {
        base: 'Capa principal',
        fn: 'Capa FN (alt)'
    },
    baseHint: 'Para activar una capa alternativa, por favor asigne <span class="text-amber-300 font-mono">FN</span> al menos a una tecla.',
    fnHint: 'El valor <span class="text-gray-300 font-mono">NONE</span> significa que el botón mantendrá su acción principal cuando la tecla FN esté activada.',
  },
  polling: {
    title: 'Presione las teclas del teclado secuencialmente. En caso de atasco o fallos, use el botón de reconexión.',
    status: {
        title: 'Estado del puerto',
        connected: 'Conectado',
        disconnected: 'Error (Sin respuesta)'
    },
    connect: 'Por favor, conecte el controlador vía USB Genuine y presione el botón de abajo para conectar (vincular).',
    pressKey: 'Presione una tecla:',
    progress: 'Progreso',
    from: 'de',
    watchdog: 'El controlador no responde. Por favor, intente presionar la tecla de nuevo. Si la placa se ha quedado colgada, haga clic en el botón «Reconectar».',
    pollHistory: 'Historial de escaneo de la matriz',
    log: {
        key: 'Tecla',
        assigned: 'asignada con éxito a los pines:',
        and: 'y',
        wait: 'Esperando a que se presione una tecla...',
        pause: 'Pausa... Por favor, mueva el dedo a la siguiente posición.',
        finish: 'Escaneo finalizado'
    }
  },
  finish: {
    title: 'El análisis de la matriz se ha completado',
    rows: 'Filas detectadas:',
    cols: 'Columnas detectadas:',
    pins: 'Pines:',
  },
  quickUpload: {
    dragTitle: 'Arrastre y suelte un archivo de configuración .json en esta área',
    parsedModelTitle: 'Nombre del modelo:',
    parsedKeysTitle: 'Total de botones:',
    uploadingProgressTitle: 'Cargando...',
    uploadProgressTitle: 'Cargar directamente en la placa',
  },
  buttons: {
    back: 'Atrás',
    next: 'Siguiente',
    connect: 'Conectar un Controlador',
    chooseFile: 'Seleccionar archivo...',
    anotherFile: 'Seleccionar otro archivo',
    changeLayout: 'Modificar distribución',
    upload: 'Cargar directamente en la placa',
    backToMain: 'Volver al inicio',
    startWizard: 'Iniciar Asistente',
    reconnect: 'Reconectar',
    revertLastPress: 'Deshacer última pulsación',
    download: 'Descargar archivo JSON',
    share: 'Compartir su configuración',
  },
  alerts: {
    generalError: 'Error:',
    jsonConfigRequired: 'Por favor, seleccione un archivo .json',
    uploadSuccess: '¡La nueva configuración se ha cargado correctamente en la placa!',
    uploadError: 'Error de carga:',
    reconnectError: 'No se puede reconectar. Por favor, vuelva a conectar el puerto USB.',
    serialError: 'El lector de flujo fue cerrado por el sistema operativo (Reinicio USB).',
    sharedSuccess: '¡Su configuración se ha compartido con éxito con la comunidad!',
  },
  title: 'Asistente Karabas Anykey'
};
