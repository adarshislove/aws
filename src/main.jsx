import React from 'react';
import { createRoot } from 'react-dom/client';
import '@cloudscape-design/global-styles/index.css';
import { applyMode, Mode } from '@cloudscape-design/global-styles';
import App from './App.jsx';

if (window.matchMedia('(prefers-color-scheme: dark)').matches) applyMode(Mode.Dark);
createRoot(document.getElementById('root')).render(<App />);
