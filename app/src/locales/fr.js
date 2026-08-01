export default {
  steps: {
    step1: { title: 'Paramètres', desc: 'Configuration générale' },
    step2: { title: 'Matrice', desc: 'Configuration des lignes du clavier' },
    step3: { title: 'Disposition', desc: 'Assignation des codes USB HID et couches FN' },
    step4: { title: 'Scrutin', desc: 'Analyse interactive de la nappe du contrôleur' },
    step5: { title: 'Terminer', desc: 'Analyse de la topologie et export' }
  },
  main: {
    createTitle: 'Créer une nouvelle configuration',
    createDesc: 'Cet assistant en 5 étapes vous aidera à configurer une nouvelle matrice de clavier, assigner des touches HID à chaque bouton, analyser la matrice de manière interactive et charger la configuration sur le contrôleur RP2040.',
    quickUploadTitle: 'Chargement rapide JSON',
    quickUploadDesc: 'Avez-vous déjà un fichier de configuration ? Chargez-le directement sur la carte en un seul clic sans passer par tout l\'assistant.',
    step: 'ÉTAPE',
    hint: 'Astuce :',
  },
  general: {
    title: 'Paramètres Généraux',
    sub: 'Spécifiez le nom du modèle de votre clavier personnalisé et le nombre total d\'interrupteurs physiques.',
    modelLabel: 'Nom du modèle de clavier',
    keysLabel: 'Nombre total de touches',
    modelPlaceholder: 'Par exemple : Karabas Anykey 78',
    keysPlaceholder: 'Par exemple : 78',
    noteTitle: 'Remarque :',
    noteText: 'Le nombre de touches saisi définira les dimensions des grilles de mappage et des couches de macros HID dans les étapes suivantes.'
  },
  layout: {
    rowsLabel: 'Nombre de lignes du clavier',
    rowKeysTitle: 'Veuillez définir le nombre de touches par ligne :',
    rowNum: 'Ligne',
    needAssign: 'Reste à assigner :',
    assigned: 'Déjà assignées par lignes :',
    keys: 'touches.',
    unassigned: 'Le nombre total de touches dans toutes les lignes doit être égal au nombre de touches défini à l\'étape 1.',
  },
  mapping: {
    title: 'Configurez les dispositions de base et alternatives (avec la touche FN, si elle existe).',
    layers: {
        base: 'Disposition principale',
        fn: 'Disposition FN (alt)'
    },
    baseHint: 'Pour activer une couche alternative, veuillez assigner <span class="text-amber-300 font-mono">FN</span> à au moins une touche.',
    fnHint: 'La valeur <span class="text-gray-300 font-mono">NONE</span> signifie que le bouton conservera sa fonction principale lorsque la touche FN est activée.',
  },
  polling: {
    title: 'Appuyez séquentiellement sur les touches du clavier. En cas de blocage ou d\'échec, veuillez utiliser le bouton de reconnexions.',
    status: {
        title: 'État du port',
        connected: 'Connecté',
        disconnected: 'Erreur (Pas de réponse)'
    },
    connect: 'Veuillez connecter le contrôleur via USB et appuyer sur le bouton ci-dessous pour vous connecter (appairer).',
    pressKey: 'Appuyez sur une touche :',
    progress: 'Progression',
    from: 'sur',
    watchdog: 'Pas de réponse du contrôleur. Veuillez essayer d\'appuyer à nouveau sur la touche. Si la carte est bloquée, cliquez sur « Reconnecter ».',
    pollHistory: 'Historique d\'analyse de la matrice',
    log: {
        key: 'Touche',
        assigned: 'assignée avec succès aux broches :',
        and: 'et',
        wait: 'En attente d\'une pression sur une touche...',
        pause: 'Pause... Veuillez déplacer votre doigt vers la position suivante',
        finish: 'Analyse terminée'
    }
  },
  finish: {
    title: 'L\'analyse de la matrice est terminée',
    rows: 'Lignes détectées :',
    cols: 'Colonnes détectées :',
    pins: 'Broches :',
  },
  quickUpload: {
    dragTitle: 'Glissez-déposez un fichier de configuration .json dans cette zone',
    parsedModelTitle: 'Nom du modèle :',
    parsedKeysTitle: 'Total des boutons :',
    uploadingProgressTitle: 'Chargement...',
    uploadProgressTitle: 'Charger directement sur la carte',
  },
  buttons: {
    back: 'Retour',
    next: 'Suivant',
    connect: 'Connecter un contrôleur',
    chooseFile: 'Choisir un fichier...',
    anotherFile: 'Choisir un autre fichier',
    changeLayout: 'Modifier la disposition',
    upload: 'Charger directement sur la carte',
    backToMain: 'Retour à l\'accueil',
    startWizard: 'Lancer l\'assistant',
    reconnect: 'Reconnecter',
    revertLastPress: 'Annuler la dernière pression',
    download: 'Télécharger le fichier JSON',
    share: 'Partager votre configuration',
  },
  alerts: {
    generalError: 'Erreur :',
    jsonConfigRequired: 'Veuillez choisir un fichier .json',
    uploadSuccess: 'Une nouvelle configuration a été chargée avec succès sur la carte !',
    uploadError: 'Erreur de chargement :',
    reconnectError: 'Impossible de se reconnecter. Veuillez vérifier la connexion USB.',
    serialError: 'Le lecteur de flux a été fermé par le système d\'exploitation (Réinitialisation USB).',
    sharedSuccess: 'Votre configuration a été partagée avec succès avec la communauté !',
  },
  title: 'Assistant Karabas Anykey'
};
