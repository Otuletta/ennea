import '@fontsource-variable/urbanist/wght.css';
import './app.css';

import { mount } from 'svelte';

import App from './App.svelte';
import { loadEngine } from './engine';

await loadEngine();

mount(App, { target: document.getElementById('app')!, intro: true });
