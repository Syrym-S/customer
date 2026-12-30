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
import { markPublicApiContext } from './shared/api/api-client';
// markPublicApiContext — из api-client
import PublicApp from './PublicApp.jsx';
// PublicApp — дочерний компонент
import './index.css';
// ./index.css — статический ресурс

markPublicApiContext();

/**
 * Монтирует.
 *
 * @returns {void}
 */
function mount() {
   createRoot(document.getElementById('root')).render(
      <StrictMode>
         <PublicApp />
      </StrictMode>,
   );
}

// The WordPress template that embeds this bundle sometimes emits the
// `<div id="root">`/`<script>` pair before the inline `window.APP_DATA`
// assignment (order differs between environments). Waiting for
// DOMContentLoaded guarantees the whole document — including that inline
// script, wherever it sits — has already run before we read APP_DATA.
if (document.readyState === 'loading') {
   document.addEventListener('DOMContentLoaded', mount);
} else {
   mount();
}
