export default {
  steps: {
    step1: { title: 'Parameter', desc: 'Allgemeine Konfiguration' },
    step2: { title: 'Matrix', desc: 'Konfiguration der Tastaturzeilen' },
    step3: { title: 'Layout', desc: 'Zuweisung von USB HID-Codes und FN-Ebenen' },
    step4: { title: 'Mapeo', desc: 'Interaktive Abfrage des Controller-Flachbandkabels' },
    step5: { title: 'Fertigstellen', desc: 'Topologieanalyse und Export' }
  },
  main: {
    createTitle: 'Neue Konfiguration erstellen',
    createDesc: 'Dieser 5-stufige Assistent hilft Ihnen, eine neue Tastaturmatrix einzurichten, jeder Taste HID-Funktionen zuzuweisen, die Matrix interaktiv abzufragen und die Konfiguration auf den RP2040-Controller hochzuladen.',
    quickUploadTitle: 'Schneller JSON-Upload',
    quickUploadDesc: 'Haben Sie bereits eine Konfigurationsdatei? Laden Sie diese mit nur einem Klick direkt auf das Board hoch, ohne den gesamten Assistenten zu durchlaufen.',
    step: 'SCHRITT',
    hint: 'Hinweis:',
  },
  general: {
    title: 'Allgemeine Einstellungen',
    sub: 'Geben Sie den Modellnamen Ihrer maßgeschneiderten Tastatur und die Gesamtzahl der physischen Schalter an.',
    modelLabel: 'Tastatur-Modellname',
    keysLabel: 'Gesamtzahl der Tasten',
    modelPlaceholder: 'Zum Beispiel: Karabas Anykey 78',
    keysPlaceholder: 'Zum Beispiel: 78',
    noteTitle: 'Hinweis:',
    noteText: 'Die eingegebene Tastenanzahl bestimmt die Dimensionen der Mapping-Raster und HID-Makro-Ebenen in den folgenden Schritten.'
  },
  layout: {
    rowsLabel: 'Anzahl der Tastaturzeilen',
    rowKeysTitle: 'Bitte definieren Sie die Anzahl der Tasten pro Zeile:',
    rowNum: 'Zeile',
    needAssign: 'Noch zuzuweisen:',
    assigned: 'Bereits nach Zeilen zugewiesen:',
    keys: 'Tasten.',
    unassigned: 'Die Gesamtzahl der Tasten in allen Zeilen muss mit der in Schritt 1 definierten Tastenanzahl übereinstimmen.',
  },
  mapping: {
    title: 'Basis- und Alternativ-Layouts einrichten (falls vorhanden, mit FN-Taste).',
    layers: {
        base: 'Haupt-Layout',
        fn: 'FN-Layout (alt)'
    },
    baseHint: 'Um eine alternative Ebene zu aktivieren, weisen Sie bitte mindestens einer Taste <span class="text-amber-300 font-mono">FN</span> zu.',
    fnHint: 'Der Wert <span class="text-gray-300 font-mono">NONE</span> bedeutet, dass die Taste bei aktivierter FN-Taste ihre Hauptfunktion beibehält.',
  },
  polling: {
    title: 'Drücken Sie die Tastaturtasten nacheinander. Bei Blockaden oder Fehlern nutzen Sie bitte die Schaltfläche zur Wiederverbindung.',
    status: {
        title: 'Port-Status',
        connected: 'Verbunden',
        disconnected: 'Fehler (Keine Antwort)'
    },
    connect: 'Bitte schließen Sie den Controller über USB an und drücken Sie die untenstehende Taste zum Verbinden (Koppeln).',
    pressKey: 'Taste drücken:',
    progress: 'Fortschritt',
    from: 'von',
    watchdog: 'Keine Antwort vom Controller. Bitte versuchen Sie, die Taste erneut zu drücken. Wenn das Board blockiert ist, klicken Sie auf „Wiederverbinden“.',
    pollHistory: 'Historie der Matrix-Abfrage',
    log: {
        key: 'Taste',
        assigned: 'erfolgreich folgenden Pins zugewiesen:',
        and: 'und',
        wait: 'Warten auf Tastendruck...',
        pause: 'Pause... Bitte bewegen Sie Ihren Finger zur nächsten Position',
        finish: 'Abfrage beendet'
    }
  },
  finish: {
    title: 'Die Matrixanalyse ist abgeschlossen',
    rows: 'Erkannte Zeilen:',
    cols: 'Erkannte Spalten:',
    pins: 'Pins:',
  },
  quickUpload: {
    dragTitle: 'Ziehen Sie eine .json-Konfigurationsdatei in diesen Bereich',
    parsedModelTitle: 'Modellname:',
    parsedKeysTitle: 'Gesamte Tasten:',
    uploadingProgressTitle: 'Wird hochgeladen...',
    uploadProgressTitle: 'Direkt auf das Board hochladen',
  },
  buttons: {
    back: 'Zurück',
    next: 'Weiter',
    connect: 'Controller verbinden',
    chooseFile: 'Datei auswählen...',
    anotherFile: 'Andere Datei auswählen',
    changeLayout: 'Layout ändern',
    upload: 'Direkt auf das Board hochladen',
    backToMain: 'Zurück zum Hauptmenü',
    startWizard: 'Assistenten starten',
    reconnect: 'Wiederverbinden',
    revertLastPress: 'Letzten Tastendruck rückgängig machen',
    download: 'JSON-Datei herunterladen',
    share: 'Konfiguration teilen',
  },
  alerts: {
    generalError: 'Fehler:',
    jsonConfigRequired: 'Bitte wählen Sie eine .json-Datei aus',
    uploadSuccess: 'Eine neue Konfiguration wurde erfolgreich auf das Board hochgeladen!',
    uploadError: 'Fehler beim Hochladen:',
    reconnectError: 'Verbindung fehlgeschlagen. Bitte überprüfen Sie den USB-Anschluss.',
    serialError: 'Stream-Reader vom Betriebssystem geschlossen (USB-Reset).',
    sharedSuccess: 'Ihre Konfiguration wurde erfolgreich mit der Community geteilt!',
  },
  title: 'Karabas Anykey-Assistent'
};
