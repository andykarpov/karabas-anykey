<template>
  <div class="space-y-4 w-full">
    <!-- Drag & Drop zone -->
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
      <!-- hidden file input -->
      <input 
        type="file" 
        ref="fileInput" 
        class="hidden" 
        accept=".json" 
        @change="handleFileSelect" 
      />

     <BaseIcon 
        :name="parsedConfig ? 'check' : 'settings'" 
        :className="`w-8 h-8 mb-2 transition-colors ${parsedConfig ? 'text-emerald-400' : 'text-gray-500'}`" 
      />

      <div class="text-gray-200 font-medium mb-3 max-w-[250px] break-words">
        {{ selectedFileName || store.$t.quickUpload.dragTitle }}
      </div>

      <button 
        type="button"
        @click.stop="triggerFileSelect"
        class="px-4 py-1.5 bg-gray-800 hover:bg-gray-700 border border-gray-700 rounded font-semibold text-gray-200 transition-colors cursor-pointer"
      >
        {{ parsedConfig ? store.$t.buttons.anotherFile : store.$t.buttons.chooseFile }}
      </button>
    </div>

    <!-- Success infoblock -->
    <div v-if="parsedConfig" class="p-2.5 bg-emerald-950/20 border border-emerald-500/30 rounded-lg text-emerald-400">
      <div>✓ {{ store.$t.quickUpload.parsedModelTitle }} <span class="font-bold text-white">{{ parsedConfig.modelName }}</span></div>
      <div>✓ {{ store.$t.quickUpload.parsedKeysTitle }} <span class="font-bold text-white">{{ parsedConfig.totalKeys }}</span></div>
    </div>

    <div v-if="parsedConfig" class="grid grid-cols-1 sm:grid-cols-2 gap-4 animate-fade-in">
      <button 
        @click="editLoadedConfiguration" 
        class="w-full py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-lg flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer"
      >
        <BaseIcon name="settings" className="w-4 h-4" />
        {{ store.$t.buttons.changeLayout }}
      </button>

      <button 
        @click="uploadDirectlyToController" 
        :disabled="!parsedConfig || isUploading"
        class="w-full py-3 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-30 disabled:cursor-not-allowed text-white font-bold rounded-lg flex items-center justify-center gap-2 shadow-lg transition-all"
      >
        <!-- busy spinner / check icon -->
        <div v-if="isUploading" class="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
        <BaseIcon v-else name="check" className="w-4 h-4" />
        <span>{{ isUploading ? store.$t.quickUpload.uploadingProgressTitle : store.$t.quickUpload.uploadProgressTitle }}</span>
      </button>
    </div>

  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useWizardStore } from '../stores/wizardStore';
import { WebSerialService } from '../services/webSerial';
import { ConfigParserService } from '../services/configParser';

const store = useWizardStore();
const serial = new WebSerialService();

const fileInput = ref(null);
const isDragging = ref(false);
const isUploading = ref(false);
const selectedFileName = ref('');
const parsedConfig = ref(null);

const triggerFileSelect = () => {
  if (fileInput.value) {
    fileInput.value.click();
  }
};

const handleFileSelect = (event) => {
  const files = event.target.files;
  if (files && files.length > 0) {
    processFile(files[0]);
  }
};

const handleFileDrop = (event) => {
  isDragging.value = false;
  const files = event.dataTransfer.files;
  if (files && files.length > 0) {
    if (files[0].name.endsWith('.json') || files[0].type === "application/json") {
      processFile(files[0]);
    } else {
      alert(store.$t.alerts.jsonConfigRequired);
    }
  }
};

const processFile = (file) => {
  selectedFileName.value = file.name;
  const reader = new FileReader();
  reader.onload = (e) => {
  try {
    const json = JSON.parse(e.target.result);
    parsedConfig.value = ConfigParserService.validateAndRepair(json);    
  } catch (err) {
    alert(`${store.$t.alerts.generalError} ${err.message}`);
    parsedConfig.value = null;
  }
};
  reader.readAsText(file);
};

const editLoadedConfiguration = () => {
  if (!parsedConfig.value) return;
  store.config = { ...parsedConfig.value };
  store.currentStep = 3;
};

const uploadDirectlyToController = async () => {
  isUploading.value = true;
  try {
    await serial.uploadConfig(parsedConfig.value);    
    store.config = { ...parsedConfig.value };
    alert(store.$t.alerts.uploadSuccess);
    store.currentStep = 5; // finish step
  } catch (err) {
    alert(`${store.$t.alerts.uploadError} ${err.message}`);
  } finally {
    isUploading.value = false;
    serial.disconnect();
  }
};
</script>
