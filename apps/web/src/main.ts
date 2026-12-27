import '@fontsource-variable/dm-sans/opsz.css';
import '@fontsource/dm-serif-display/400.css';
import './app.css';

import { mount } from 'svelte';

import { account } from './account/account.svelte';
import App from './App.svelte';
import { loadEngine } from './engine';
import { sound } from './sound/sound.svelte';

sound.start();
void account.load();
await loadEngine();

mount(App, { target: document.getElementById('app')!, intro: true });
