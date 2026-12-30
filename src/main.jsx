import { StrictMode } from 'react';
// React: StrictMode — локальное состояние, эффекты и мемоизация компонента
import { createRoot } from 'react-dom/client';
// ReactDOM: точка монтирования приложения в DOM
import 'leaflet/dist/leaflet.css';
// leaflet/dist/leaflet.css: подключение библиотеки
import './shared/config/leaflet-icons.js';
//  — из leaflet-icons
import './shared/i18n';
//  — из i18n
import App from './App.jsx';
// App — дочерний компонент
import './index.css';
// ./index.css — статический ресурс

/**
 * Монтирует.
 *
 * @returns {void}
 */
function mount() {
   createRoot(document.getElementById('root')).render(
      <StrictMode>
         <App />
      </StrictMode>,
   );
}

if (document.readyState === 'loading') {
   document.addEventListener('DOMContentLoaded', mount);
} else {
   mount();
}
