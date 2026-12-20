import React from 'react';
import { createRoot } from 'react-dom/client';
import '@cloudscape-design/global-styles/index.css';
import { setThemeClass, Theme } from '@cloudscape-design/global-styles';
import App from './App.jsx';
import './console.css';

setThemeClass(Theme.VisualRefresh);
createRoot(document.getElementById('root')).render(<App />);
