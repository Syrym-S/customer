import { useTranslation } from 'react-i18next';
// react-i18next: useTranslation — перевод подписей интерфейса

import { ErrorScreen } from '../../shared/ui/ErrorScreen';
// ErrorScreen — дочерний компонент

/**
 * Компонент заказа публичной ссылки.
 * @returns {JSX.Element}
 */
export function SharedLeadNotFound() {
   // useTranslation (not the module-level i18n.t) so the message re-renders
   // when the visitor picks another language in the header switcher.
   const { t } = useTranslation();

   return (
      <ErrorScreen
         code={404}
         message={t("sharedLead.notFound")}
      />
   );
}
