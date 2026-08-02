import { createApp } from 'vue';
import { createPinia } from 'pinia';
import App from './App.vue';
import BaseIcon from './components/BaseIcon.vue';
import './assets/main.css';

const app = createApp(App);
app.component('BaseIcon', BaseIcon);
const pinia = createPinia();
app.use(pinia);
app.mount('#app');
