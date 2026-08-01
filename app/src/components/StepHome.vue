<template>
  <div class="grid grid-cols-1 md:grid-cols-2 gap-8 py-4">

    <!-- Левая панель -->
    <div class="bg-gray-900/40 p-6 rounded-lg border border-gray-800 flex flex-col justify-between items-start space-y-4">
        <div>
        <h2 class="text-xl font-bold text-white mb-4">{{ store.$t.main.createTitle }}</h2>
        <p class="text-gray-200 leading-relaxed">
            {{ store.$t.main.createDesc }}
        </p>
        </div>
        <button @click="startFreshWizard" class="w-full sm:w-auto px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-lg shadow-lg flex items-center justify-center gap-2 transition-colors">
        {{ store.$t.buttons.startWizard }} <BaseIcon name="arrow-right" className="w-4 h-4" />
        </button>
    </div>

    <!-- Правая панель -->
    <div class="bg-gray-900/40 p-6 rounded-lg border border-gray-800 flex flex-col justify-between space-y-4">
        <div>
        <h2 class="text-xl font-bold text-white mb-4">{{ store.$t.main.quickUploadTitle }}</h2>
        <p class="text-gray-200 leading-relaxed mb-4">
            {{ store.$t.main.quickUploadDesc }}
        </p>
        </div>
        
        <QuickUploadPanel />
    </div>

  </div>
</template>

<script setup>
import { useWizardStore } from '../stores/wizardStore';
import QuickUploadPanel from '../components/QuickUploadPanel.vue';

// Подключаем центральное хранилище Pinia
const store = useWizardStore();

const startFreshWizard = () => {
  store.currentStep = 1; 
};

</script>
