<template>
  <div class="space-y-4 w-full">
    <!-- Интерактивная зона Drag & Drop -->
    <div 
      @dragover.prevent="isDragging = true"
      @dragleave.prevent="isDragging = false"
      @drop.prevent="handleFileDrop"
      :class="[
        'border-2 border-dashed rounded-lg p-6 text-center transition-all duration-200 flex flex-col items-center justify-center min-h-[140px]',
        isDragging 
          ? 'border-indigo-400 bg-indigo-950/40 scale-[1.01]' 
          : 'border-gray-700 bg-gray-900/60 hover:border-gray-500 hover:bg-gray-900/80'
      ]"
    >
      <!-- Скрытый системный инпут, который мы триггерим кнопкой или кликом по зоне -->
      <input 
        type="file" 
        ref="fileInput" 
        class="hidden" 
        accept=".json" 
        @change="handleFileSelect" 
      />

      <!-- Иконка для визуального якоря -->
     <BaseIcon 
        :name="parsedConfig ? 'check' : 'settings'" 
        :className="`w-8 h-8 mb-2 transition-colors ${parsedConfig ? 'text-emerald-400' : 'text-gray-500'}`" 
      />

      <!-- Текстовая информация -->
      <div class="text-xs text-gray-300 font-medium mb-3 max-w-[250px] break-words">
        {{ selectedFileName || 'Перетащите готовый файл конфигурации .json в эту область' }}
      </div>

      <!-- ЯВНАЯ КНОПКА ВЫБОРА (для тех, кто не пользуется Drag&Drop) -->
      <button 
        type="button"
        @click.stop="triggerFileSelect"
        class="px-4 py-1.5 bg-gray-800 hover:bg-gray-700 border border-gray-700 rounded text-[11px] font-semibold text-gray-200 transition-colors cursor-pointer"
      >
        {{ parsedConfig ? 'Выбрать другой файл' : 'Обзор файлов...' }}
      </button>
    </div>

    <!-- Информационная плашка об успешном парсинге -->
    <div v-if="parsedConfig" class="p-2.5 bg-emerald-950/20 border border-emerald-500/30 rounded-lg text-[11px] text-emerald-400 font-mono">
      <div>✓ Валидный конфиг: <span class="font-bold text-white">{{ parsedConfig.modelName }}</span></div>
      <div>✓ Кнопок для прошивки: <span class="font-bold text-white">{{ parsedConfig.totalKeys }}</span></div>
    </div>

    <!-- ДВЕ КНОПКИ ДЕЙСТВИЯ ПОСЛЕ ЗАГРУЗКИ КОНФИГА -->
    <div v-if="parsedConfig" class="grid grid-cols-1 sm:grid-cols-2 gap-4 animate-fade-in">
      <!-- Вариант 1: Перейти к редактированию раскладки (НОВОЕ) -->
      <button 
        @click="editLoadedConfiguration" 
        class="w-full py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer"
      >
        ✏ Изменить раскладку
      </button>

      <!-- Кнопка отправки команды в контроллер RP2040 -->
      <button 
        @click="uploadDirectlyToController" 
        :disabled="!parsedConfig || isUploading"
        class="w-full py-3 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-30 disabled:cursor-not-allowed text-white font-bold rounded-lg text-xs flex items-center justify-center gap-2 shadow-lg transition-all"
      >
        <!-- Вращающийся спиннер во время загрузки, иначе просто галочка -->
        <div v-if="isUploading" class="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
        <BaseIcon v-else name="check" className="w-4 h-4" />
        <span>{{ isUploading ? 'Запись во Flash память клавиатуры...' : 'Прошить напрямую в контроллер' }}</span>
      </button>
    </div>

  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useWizardStore } from '../stores/wizardStore';
import { WebSerialService } from '../services/webSerial';

const store = useWizardStore();
const serial = new WebSerialService();

const fileInput = ref(null);
const isDragging = ref(false);
const isUploading = ref(false);
const selectedFileName = ref('');
const parsedConfig = ref(null);

// Вызов системного окна выбора файла при клике на кнопку «Обзор»
const triggerFileSelect = () => {
  if (fileInput.value) {
    fileInput.value.click();
  }
};

// Обработка выбора через проводник
const handleFileSelect = (event) => {
  const files = event.target.files;
  if (files && files.length > 0) {
    processFile(files[0]);
  }
};

// Обработка сброса файла методом Drag & Drop
const handleFileDrop = (event) => {
  isDragging.value = false;
  const files = event.dataTransfer.files;
  if (files && files.length > 0) {
    // Проверяем расширение файла или его MIME-тип
    if (files[0].name.endsWith('.json') || files[0].type === "application/json") {
      processFile(files[0]);
    } else {
      alert("Пожалуйста, сбросьте файл в формате .json");
    }
  }
};

// Чтение файла с диска и валидация структуры
const processFile = (file) => {
  selectedFileName.value = file.name;
  const reader = new FileReader();
  
  reader.onload = (e) => {
    try {
        const json = JSON.parse(e.target.result);
        
        if (!json.modelName || !json.totalKeys || !json.matrixMap || !json.hidLayers) {
        throw new Error("В файле отсутствуют обязательные поля.");
        }

        // ЛЕЧЕБНЫЙ ХАК: Если в загружаемом файле секция topology оказалась пустой, 
        // автоматически восстанавливаем её на лету перед прошивкой!
        if (!json.topology || !json.topology.rowPins || json.topology.rowPins.length === 0) {
        console.warn("⚠ [Валидатор]: В файле пустая топология. Пересчитываем пины...");
        const setA = new Set();
        const setB = new Set();
        json.matrixMap.forEach(item => {
            setA.add(item.pinA);
            setB.add(item.pinB);
        });
        json.topology = {
            rowPins: Array.from(setA).sort((a, b) => a - b),
            colPins: Array.from(setB).sort((a, b) => a - b)
        };
        json.rowsCount = json.topology.rowPins.length;
        }
        
        parsedConfig.value = json;
    } catch (err) {
        alert(`Ошибка: ${err.message}`);
    }
  };
  reader.readAsText(file);
};

// Импортируем данные в Pinia и перебрасываем пользователя на Шаг 3 (Макросы)
const editLoadedConfiguration = () => {
  if (!parsedConfig.value) return;
  
  store.config = {
    modelName: parsedConfig.value.modelName,
    totalKeys: parsedConfig.value.totalKeys,
    rowsCount: parsedConfig.value.rowsCount || 0,
    rowLayouts: parsedConfig.value.rowLayouts || [],
    matrixMap: parsedConfig.value.matrixMap || [],
    hidLayers: parsedConfig.value.hidLayers
  };

  console.log('🔄 [Импорт]: Конфиг успешно загружен в RAM визарда. Переход к редактированию раскладки.');
  
  // Переключаем визард сразу на Шаг 3 (Назначение HID-кодов)
  store.currentStep = 3;
};

// Отправка прошивке по WebSerial протоколу
const uploadDirectlyToController = async () => {
  isUploading.value = true;
  try {
    const connected = await serial.connect();
    if (!connected) throw new Error("Устройство не найдено.");

    const configString = JSON.stringify(parsedConfig.value);
    await serial.sendCommand(`WRITE_CONFIG:${configString}`);
    
    // Синхронизируем стор для Шага 5
    store.config = {
      modelName: parsedConfig.value.modelName,
      totalKeys: parsedConfig.value.totalKeys,
      rowsCount: parsedConfig.value.rowsCount || 0,
      rowLayouts: parsedConfig.value.rowLayouts || [],
      matrixMap: parsedConfig.value.matrixMap || [],
      hidLayers: parsedConfig.value.hidLayers
    };

    alert("Конфигурация успешно прошита напрямую!");
    store.currentStep = 5; // На шаг финала
  } catch (err) {
    alert(`Ошибка: ${err.message}`);
  } finally {
    isUploading.value = false;
    serial.disconnect();
    if (fileInput.value) fileInput.value.value = '';
  }
};
</script>
