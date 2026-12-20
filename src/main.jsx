import React from 'react';
import { createRoot } from 'react-dom/client';
import '@cloudscape-design/global-styles/index.css';
import { setThemeClass, Theme } from '@cloudscape-design/global-styles';

setThemeClass(Theme.OneTheme);
// The public GitHub Pages build has no authentication or password form.
const entry = import.meta.env.MODE === 'classroom' ? import('./Portal.jsx') : import('./App.jsx');
entry.then(({default: Root}) => createRoot(document.getElementById('root')).render(<Root />));
