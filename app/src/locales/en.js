export default {
  steps: {
    step1: { title: 'Params', desc: 'General configuration' },
    step2: { title: 'Matrix', desc: 'Keyboard rows configuration' },
    step3: { title: 'Layout', desc: 'USB HID code assignment and FN layers' },
    step4: { title: 'Polling', desc: 'Interactive controller ribbon polling' },
    step5: { title: 'Finish', desc: 'Topology analysis and export' }
  },
  main: {
    createTitle: 'Create a new configuration',
    createDesc: 'This 5-step wizard will help you to setup a new keyboard matrix, assign HID keys to each button, interactively poll the matrix and upload the config into the RP2040 controller.',
    quickUploadTitle: 'Quick upload JSON',
    quickUploadDesc: 'Do you already have a config file? Upload it directly to the board in just one click without following a whole wizard.',
    step: 'STEP',
    hint: 'Hint:',
  },
  general: {
    title: 'General Settings',
    sub: 'Specify your custom keyboard model name and total physical switches.',
    modelLabel: 'Keyboard Model Name',
    keysLabel: 'Total Keys Count',
    modelPlaceholder: 'For example: Karabas Anykey 78',
    keysPlaceholder: 'For example: 78',
    noteTitle: 'Note:',
    noteText: 'The entered number of keys defines the dimensions of mapping grids and HID macro layers in the upcoming steps.'
  },
  layout: {
    rowsLabel: 'Number of keyboard rows',
    rowKeysTitle: 'Please define a number of keys per each row:',
    rowNum: 'Row',
    needAssign: 'Need to assign:',
    assigned: 'Already asssigned by rows:',
    keys: 'keys.',
    unassigned: 'The total count of keys in all rows should be equals to the number of keys defined in Step 1',
  },
  mapping: {
    title: 'Set up base and altertate layouts (with FN key, if any).',
    layers: {
        base: 'Main layout',
        fn: 'FN layout (alt)'
    },
    baseHint: 'To activate an alt layer, please assign <span class="text-amber-300 font-mono">FN</span> to at least to one key',
    fnHint: 'The value <span class="text-gray-300 font-mono">NONE</span> means that the button will keep produce a main keystroke with activated FN key.',
  },
  polling: {
    title: 'Sequently press keyboard keys. In case of stuck / failures, please use the reconnect button.',
    status: {
        title: 'Port status',
        connected: 'Connected',
        disconnected: 'Error (No response)'
    },
    connect: 'Please connect the controller via USB and press the button below to connect (pair)',
    pressKey: 'Press a key:',
    progress: 'Progress',
    from: 'from',
    watchdog: 'No response from the controller. Please try to press the button again. If the board is stuck, please click on «Reconnect» button.',
    pollHistory: 'Matrix poll history',
    log: {
        key: 'Key',
        assigned: 'successfully assigned to pins:',
        and: 'and',
        wait: 'Waiting for the keypress...',
        pause: 'Pause... Please move your finger to the next position',
        finish: 'Poll finished'
    }
  },
  finish: {
    title: 'The matrix analysis is completed',
    rows: 'Detected rows:',
    cols: 'Detected columns:',
    pins: 'Pins:',
  },
  quickUpload: {
    dragTitle: 'Drag-n-drop a .json config into this area',
    parsedModelTitle: 'Model name:',
    parsedKeysTitle: 'Total buttons:',
    uploadingProgressTitle: 'Uploading...',
    uploadProgressTitle: 'Upload directly to the board',
  },
  buttons: {
    back: 'Back',
    next: 'Next',
    connect: 'Connect a Controller',
    chooseFile: 'Choose file...',
    anotherFile: 'Choose another file',
    changeLayout: 'Change layout',
    upload: 'Upload directly to the board',
    backToMain: 'Back to main',
    startWizard: 'Start Wizard',
    reconnect: 'Reconnect',
    revertLastPress: 'Revert last keypress',
    download: 'Download a JSON-file',
    share: 'Share your config',
  },
  alerts: {
    generalError: 'Error:',
    jsonConfigRequired: 'Please choose a .json file',
    uploadSuccess: 'A new config was successfully uploaded to the board!',
    uploadError: 'Upload error:',
    reconnectError: 'Unable to reconnect. Please reconnect the USB port.',
    serialError: 'Stream reader closed by the OS (USB Reset).',
    sharedSuccess: 'Your config was successfully shared with the community!',
  },
  title: 'Karabas Anykey Wizard'
};
