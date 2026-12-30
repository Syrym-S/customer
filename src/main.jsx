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
import { hydrateSession } from './shared/model/session.store';
// hydrateSession — глобальное состояние
import { hydrateUserHistory } from './shared/lib/user-history';
// hydrateUserHistory — из user-history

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

/**
 * Вспомогательная функция: bootstrap.
 *
 * @returns {Promise<void>}
 */
async function bootstrap() {
   await hydrateSession();
   await hydrateUserHistory();

   if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', mount);

      return;
   }

   mount();
}

void bootstrap();
