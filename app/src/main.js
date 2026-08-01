import { createApp } from 'vue';
import { createPinia } from 'pinia';
import App from './App.vue';
import BaseIcon from './components/BaseIcon.vue';

import './assets/main.css';

const app = createApp(App);

/*app.config.errorHandler = (err, instance, info) => {
  console.error('📋 [Wizard Error]:', err);
  console.log('📌 [Component]:', instance?.$options?.__name);
  console.log('🔍 [Info]:', info);

  if (err.message && (err.message.includes('Serial') || err.message.includes('port'))) {
    alert(`RP2040 Connection error: \n${err.message}\n\nPlease check the USB connection and try again.`);
  } else {
    console.error(`Unhandled error: ${err.message}`);
  }
};*/

app.component('BaseIcon', BaseIcon);

const pinia = createPinia();
app.use(pinia);

app.mount('#app');

