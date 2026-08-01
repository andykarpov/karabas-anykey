export default {
  steps: {
    step1: { title: 'Parâmetros', desc: 'Configuração geral' },
    step2: { title: 'Matriz', desc: 'Configuração das linhas do teclado' },
    step3: { title: 'Layout', desc: 'Atribuição de códigos USB HID e camadas FN' },
    step4: { title: 'Mapeamento', desc: 'Leitura interativa do cabo do controlador' },
    step5: { title: 'Finalizar', desc: 'Análise de topologia e exportação' }
  },
  main: {
    createTitle: 'Criar uma nova configuração',
    createDesc: 'Este assistente de 5 passos irá ajudá-lo a configurar uma nova matriz de teclado, atribuir teclas HID a cada botão, ler a matriz interativamente e enviar a configuração para o controlador RP2040.',
    quickUploadTitle: 'Carregamento rápido de JSON',
    quickUploadDesc: 'Já tem um arquivo de configuração? Carregue-o diretamente na placa com apenas um clique, sem precisar seguir todo o assistente.',
    step: 'PASSO',
    hint: 'Dica:',
  },
  general: {
    title: 'Configurações Gerais',
    sub: 'Especifique o nome do modelo do seu teclado personalizado e o total de interruptores físicos.',
    modelLabel: 'Nome do modelo de teclado',
    keysLabel: 'Número total de teclas',
    modelPlaceholder: 'Por exemplo: Karabas Anykey 78',
    keysPlaceholder: 'Por exemplo: 78',
    noteTitle: 'Nota:',
    noteText: 'O número de teclas inserido definirá as dimensões das grades de mapeamento e as camadas de macros HID nos passos seguintes.'
  },
  layout: {
    rowsLabel: 'Número de linhas do teclado',
    rowKeysTitle: 'Por favor, defina o número de teclas por linha:',
    rowNum: 'Linha',
    needAssign: 'Falta atribuir:',
    assigned: 'Já atribuídas por linhas:',
    keys: 'teclas.',
    unassigned: 'O número total de teclas em todas as linhas deve ser igual au número de teclas definido no Passo 1.',
  },
  mapping: {
    title: 'Configure os layouts base e alternativo (com a tecla FN, se houver).',
    layers: {
        base: 'Layout principal',
        fn: 'Layout FN (alt)'
    },
    baseHint: 'Para ativar uma camada alternativa, por favor atribua <span class="text-amber-300 font-mono">FN</span> a pelo menos uma tecla.',
    fnHint: 'O valor <span class="text-gray-300 font-mono">NONE</span> significa que o botão manterá sua ação principal quando a tecla FN estiver ativada.',
  },
  polling: {
    title: 'Pressione as teclas do teclado sequencialmente. Em caso de travamento ou falhas, use o botão de reconexão.',
    status: {
        title: 'Status da porta',
        connected: 'Conectado',
        disconnected: 'Erro (Sem resposta)'
    },
    connect: 'Por favor, conecte o controlador via USB e pressione o botão abaixo para conectar (emparelhar).',
    pressKey: 'Pressione uma tecla:',
    progress: 'Progresso',
    from: 'de',
    watchdog: 'O controlador não responde. Por favor, tente pressionar a tecla novamente. Se a placa estiver travada, clique no botão «Reconectar».',
    pollHistory: 'Histórico de leitura da matriz',
    log: {
        key: 'Tecla',
        assigned: 'atribuída com sucesso aos pinos:',
        and: 'e',
        wait: 'Aguardando a pressão de uma tecla...',
        pause: 'Pausa... Por favor, mova o dedo para a posição seguinte',
        finish: 'Leitura concluída'
    }
  },
  finish: {
    title: 'A análise da matriz está concluída',
    rows: 'Linhas detetadas:',
    cols: 'Colunas detetadas:',
    pins: 'Pinos:',
  },
  quickUpload: {
    dragTitle: 'Arraste e solte um arquivo de configuração .json nesta área',
    parsedModelTitle: 'Nome do modelo:',
    parsedKeysTitle: 'Total de botões:',
    uploadingProgressTitle: 'Carregando...',
    uploadProgressTitle: 'Carregar diretamente na placa',
  },
  buttons: {
    back: 'Voltar',
    next: 'Seguinte',
    connect: 'Conectar um Controlador',
    chooseFile: 'Selecionar arquivo...',
    anotherFile: 'Selecionar outro arquivo',
    changeLayout: 'Alterar layout',
    upload: 'Carregar diretamente na placa',
    backToMain: 'Voltar ao menu principal',
    startWizard: 'Iniciar Assistente',
    reconnect: 'Reconectar',
    revertLastPress: 'Desfazer última pressão',
    download: 'Descarregar arquivo JSON',
    share: 'Partilhar a sua configuração',
  },
  alerts: {
    generalError: 'Erro:',
    jsonConfigRequired: 'Por favor, selecione um arquivo .json',
    uploadSuccess: 'A nova configuração foi carregada com sucesso na placa!',
    uploadError: 'Erro de carregamento:',
    reconnectError: 'Não foi possível reconectar. Por favor, verifique a ligação USB.',
    serialError: 'O leitor de fluxo foi fechado pelo sistema operativo (Reinício USB).',
    sharedSuccess: 'A sua configuração foi partilhada com sucesso com a comunidade!',
  },
  title: 'Assistente Karabas Anykey'
};
