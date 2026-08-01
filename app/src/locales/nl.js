export default {
  steps: {
    step1: { title: 'Parameters', desc: 'Algemene configuratie' },
    step2: { title: 'Matrix', desc: 'Configuratie van toetsenbordrijen' },
    step3: { title: 'Lay-out', desc: 'Toewijzing van USB HID-codes en FN-lagen' },
    step4: { title: 'Uitlezen', desc: 'Interactieve polling van de controllerkabel' },
    step5: { title: 'Afronden', desc: 'Topologieanalyse en export' }
  },
  main: {
    createTitle: 'Een nieuwe configuratie maken',
    createDesc: 'Deze stappenwizard helpt u bij het opzetten van een nieuwe toetsenbordmatrix, het toewijzen van HID-toetsen aan elke knop, het interactief uitlezen van de matrix en het uploaden van de configuratie naar de RP2040-controller.',
    quickUploadTitle: 'Snelle JSON-upload',
    quickUploadDesc: 'Heeft u al een configuratiebestand? Upload het direct naar het bord met slechts één klik zonder een hele wizard te hoeven volgen.',
    step: 'STAP',
    hint: 'Tip:',
  },
  general: {
    title: 'Algemene Instellingen',
    sub: 'Geef de modelnaam van uw aangepaste toetsenbord en het totale aantal fysieke schakelaars op.',
    modelLabel: 'Naam toetsenbordmodel',
    keysLabel: 'Totaal aantal toetsen',
    modelPlaceholder: 'Bijvoorbeeld: Karabas Anykey 78',
    keysPlaceholder: 'Bijvoorbeeld: 78',
    noteTitle: 'Opmerking:',
    noteText: 'Het ingevoerde aantal toetsen bepaalt de afmetingen van de mapping-rasters en HID-macro-lagen in de volgende stappen.'
  },
  layout: {
    rowsLabel: 'Aantal toetsenbordrijen',
    rowKeysTitle: 'Defieer het aantal toetsen per rij:',
    rowNum: 'Rij',
    needAssign: 'Nog toe te wijzen:',
    assigned: 'Al toegewezen per rij:',
    keys: 'toetsen.',
    unassigned: 'Het totale aantal toetsen in alle rijen moet gelijk zijn aan het aantal toetsen dat in stap 1 is gedefinieerd.',
  },
  mapping: {
    title: 'Stel de basis- en alternatieve lay-outs in (indien aanwezig met FN-toets).',
    layers: {
        base: 'Hoofdlay-out',
        fn: 'FN-lay-out (alt)'
    },
    baseHint: 'Om een alternatieve laag te activeren, wijst u <span class="text-amber-300 font-mono">FN</span> toe aan ten minste één toets.',
    fnHint: 'De waarde <span class="text-gray-300 font-mono">NONE</span> betekent dat de knop zijn hoofdfunctie behoudt wanneer de FN-toets is geactiveerd.',
  },
  polling: {
    title: 'Druk achtereenvolgens op de toetsenbordtoetsen. Gebruik bij vastlopen of fouten de herverbindingsknop.',
    status: {
        title: 'Poortstatus',
        connected: 'Verbonden',
        disconnected: 'Fout (Geen reactie)'
    },
    connect: 'Sluit de controller aan via USB en druk op de onderstaande knop om verbinding te maken (koppelen).',
    pressKey: 'Druk op een toets:',
    progress: 'Voortgang',
    from: 'van',
    watchdog: 'Geen reactie van de controller. Probeer de toets opnieuw in te drukken. Als het bord vastloopt, klik dan op de knop „Opnieuw verbinden“.',
    pollHistory: 'Geschiedenis van matrix-uitlezing',
    log: {
        key: 'Toets',
        assigned: 'succesvol toegewezen aan pinnen:',
        and: 'en',
        wait: 'Wachten op toetsaanslag...',
        pause: 'Pauze... Verplaats uw vinger naar de volgende positie',
        finish: 'Uitlezen voltooid'
    }
  },
  finish: {
    title: 'De matrixanalyse is voltooid',
    rows: 'Gedetecteerde rijen:',
    cols: 'Gedetecteerde kolommen:',
    pins: 'Pinnen:',
  },
  quickUpload: {
    dragTitle: 'Sleep een .json-configuratiebestand naar dit gebied',
    parsedModelTitle: 'Modelnaam:',
    parsedKeysTitle: 'Totaal aantal knoppzen:',
    uploadingProgressTitle: 'Uploaden...',
    uploadProgressTitle: 'Direct naar het bord uploaden',
  },
  buttons: {
    back: 'Terug',
    next: 'Volgende',
    connect: 'Controller verbinden',
    chooseFile: 'Bestand kiezen...',
    anotherFile: 'Ander bestand kiezen',
    changeLayout: 'Lay-out wijzigen',
    upload: 'Direct naar het bord uploaden',
    backToMain: 'Terug naar hoofdmenu',
    startWizard: 'Wizard starten',
    reconnect: 'Opnieuw verbinden',
    revertLastPress: 'Laatste toetsaanslag ongedaan maken',
    download: 'JSON-bestand downloaden',
    share: 'Configuratie delen',
  },
  alerts: {
    generalError: 'Fout:',
    jsonConfigRequired: 'Kies een .json-bestand',
    uploadSuccess: 'Een nieuwe configuratie is succesvol naar het bord geüpload!',
    uploadError: 'Uploadfout:',
    reconnectError: 'Kan niet opnieuw verbinden. Controleer de USB-poort.',
    serialError: 'Streamreader gesloten door het besturingssysteem (USB-reset).',
    sharedSuccess: 'Uw configuratie is succesvol gedeeld met de community!',
  },
  title: 'Karabas Anykey-wizard'
};
