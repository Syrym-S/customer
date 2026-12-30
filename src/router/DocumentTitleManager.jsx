import { useEffect } from 'react';
// React: useEffect — локальное состояние, эффекты и мемоизация компонента
import { useMatches } from 'react-router-dom';
// react-router-dom: useMatches — навигация и параметры маршрута
import { useTranslation } from 'react-i18next';
// react-i18next: useTranslation — перевод подписей интерфейса
import { useTitleStore } from '../shared/model/title.store';
// useTitleStore — глобальное состояние

const BRAND = '360Logistics';

// Побеждает самый глубокий совпавший роут с handle.title — то же правило,
// что в AppBreadcrumbs.jsx для handle.breadcrumb, так что дочерний роут
// может переопределить заголовок родителя.
/**
 * Определяет заголовка маршрута.
 *
 * @param {*} matches
 * @param {*} t
 * @returns {boolean|null}
 */
function resolveRouteTitle(matches, t) {
   for (let i = matches.length - 1; i >= 0; i--) {
      const { handle } = matches[i];
      if (!handle?.title) continue;

      return typeof handle.title === 'function' ? handle.title(matches[i]) : t(handle.title);
   }

   return null;
}

/**
 * Компонент документа.
 * @returns {JSX.Element}
 */
export function DocumentTitleManager() {
   const { t } = useTranslation();
   const matches = useMatches();
   const segments = useTitleStore((state) => state.segments);
   const routeTitle = resolveRouteTitle(matches, t);

   useEffect(() => {
      const extraSegments = Object.values(segments)
         .sort((a, b) => a.order - b.order)
         .map((segment) => segment.label);

      document.title = [routeTitle, ...extraSegments, BRAND].filter(Boolean).join(' | ');
   }, [routeTitle, segments]);

   return null;
}
