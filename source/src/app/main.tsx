import * as React from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';

import { engine } from './engine';
(window as any).__sampro = { engine };

const el = document.getElementById('root');
if (el) createRoot(el).render(<App />);
