import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './styles/globals.css';
import { BrowserRouter } from 'react-router-dom';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>,
)
import './styles/reticula.css';
import './styles/reticula-content.css';
import './styles/reticula-color.css';
import './styles/reticula-studio.css';
import './styles/reticula-signup.css';
