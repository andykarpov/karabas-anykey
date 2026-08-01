<template>
  <div class="space-y-6">

    <!-- Результат автоматического выявления -->
    <div v-if="store.autoDetectedMatrix" class="p-4 bg-gray-900 rounded-lg space-y-2 border border-gray-700 text-sm font-mono">
      <h4 class="text-indigo-400 font-bold">📊 {{ store.$t.finish.title }}</h4>
      <p>{{ store.$t.finish.rows }} {{ store.autoDetectedMatrix.rowsDetectedCount }} ({{ store.$t.finish.pins }} {{ store.autoDetectedMatrix.rowPins.join(', ') }})</p>
      <p>{{ store.$t.finish.cols }} {{ store.autoDetectedMatrix.colsDetectedCount }} ({{ store.$t.finish.pins }} {{ store.autoDetectedMatrix.colPins.join(', ') }})</p>
    </div>

    <!-- Блок действий -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
      <button @click="applyLocallyToController" class="p-4 bg-emerald-600 text-white rounded-lg font-bold hover:bg-emerald-500 text-xs">
        {{ store.$t.buttons.upload }}
      </button>
      <button @click="downloadJsonFile" class="p-4 bg-indigo-900/40 border border-indigo-500 text-indigo-300 rounded-lg font-bold hover:bg-indigo-900/60 text-xs">
        {{ store.$t.buttons.download }}
      </button>
      <button @click="shareConfig" :disabled="!store.githubUser" class="p-4 bg-gray-800 text-gray-400 rounded-lg font-bold text-xs disabled:opacity-30">
        {{ store.$t.buttons.share }}
      </button>
    </div>
  </div>
</template>

<script setup>
import { useWizardStore } from '../stores/wizardStore';
import { WebSerialService } from '../services/webSerial';

const store = useWizardStore();
const serial = new WebSerialService();

const applyLocallyToController = async () => {
  try {
    const finalData = store.buildFinalOutput();
    await serial.uploadConfig(finalData);
    alert(store.$t.alerts.uploadSuccess);
  } catch (error) {
    alert(store.$t.alerts.uploadError + error.message);
  } finally {
    serial.disconnect();
  }
};

const downloadJsonFile = () => {
  const finalData = store.buildFinalOutput();
  const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(finalData, null, 2));
  const a = document.createElement('a');
  a.setAttribute("href", dataStr);
  a.setAttribute("download", `${finalData.modelName.replace(/\s+/g, '_')}_config.json`);
  a.click();
};

const shareConfig = async () => {
  try {
    const finalData = store.buildFinalOutput();
    const response = await fetch(`${import.meta.env.VITE_API_URL}/api/v1/keyboard-configs`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${store.githubUser?.token}` },
      body: JSON.stringify(finalData)
    });
    if (response.ok) alert(store.$t.alerts.sharedSuccess);
  } catch (error) { console.error(error); }
};

</script>
