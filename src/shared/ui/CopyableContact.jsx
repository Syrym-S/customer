import { useEffect, useRef, useState } from 'react';
// React: useEffect, useRef, useState — локальное состояние, эффекты и мемоизация
//    компонента
import PropTypes from 'prop-types';
// PropTypes: проверка типов входящих пропсов
import { useTranslation } from 'react-i18next';
// react-i18next: useTranslation — перевод подписей интерфейса
import { Box, IconButton, Link, Tooltip } from '@mui/material';
// MUI: Box, IconButton, Link, Tooltip — готовые элементы вёрстки
import ContentCopyRoundedIcon from '@mui/icons-material/ContentCopyRounded';
// Иконка ContentCopyRounded из набора MUI
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
// Иконка CheckRounded из набора MUI
import { getEmailHref, getPhoneHref, handleContactLinkClick } from '../lib/contact-links';
// getEmailHref, getPhoneHref, handleContactLinkClick — из contact-links

/**
 * Компонент контакта копируемого.
 *
 * @param {object} props
 * @param {'phone'|'email'} props.type
 * @param {string} [props.value]
 * @param {string} [props.placeholder]
 * @returns {JSX.Element}
 */
export function CopyableContact({ type, value, placeholder }) {
   const { t } = useTranslation();

   const [isCopied, setIsCopied] = useState(false);
   const resetTimeoutRef = useRef(null);

   useEffect(
      () => () => {
         if (resetTimeoutRef.current) {
            window.clearTimeout(resetTimeoutRef.current);
         }
      },
      [],
   );

   const text = String(value ?? '').trim();

   const isLinkable =
      Boolean(text) &&
      text !== placeholder &&
      text !== t('common.empty.notSpecifiedM') &&
      text !== t('common.empty.notSpecifiedN');

   if (!isLinkable) {
      return <>{text || placeholder || t('common.empty.notSpecifiedM')}</>;
   }

   const href = type === 'phone' ? getPhoneHref(text) : getEmailHref(text);

   async function handleCopy(event) {
      event.stopPropagation();
      event.preventDefault();

      try {
         await navigator.clipboard.writeText(text);
      } catch {
         return;
      }

      setIsCopied(true);

      if (resetTimeoutRef.current) {
         window.clearTimeout(resetTimeoutRef.current);
      }

      resetTimeoutRef.current = window.setTimeout(() => {
         setIsCopied(false);
      }, 1500);
   }

   return (
      <Box
         sx={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 0.5,
            minWidth: 0,
            maxWidth: '100%',
         }}
      >
         {href ? (
            <Link
               href={href}
               underline="hover"
               onClick={(event) => handleContactLinkClick(event, href)}
               sx={{
                  fontWeight: 500,
                  minWidth: 0,
                  overflowWrap: 'anywhere',
               }}
            >
               {text}
            </Link>
         ) : (
            <Box
               component="span"
               sx={{
                  fontWeight: 500,
                  minWidth: 0,
                  overflowWrap: 'anywhere',
               }}
            >
               {text}
            </Box>
         )}

         <Tooltip
            title={isCopied ? t('common.actions.copied') : t('common.actions.copy')}
            placement="top"
            arrow
         >
            <IconButton
               size="small"
               onClick={handleCopy}
               aria-label={t('common.actions.copy')}
               sx={{
                  p: 0.25,
                  flexShrink: 0,
                  color: isCopied ? 'success.main' : 'text.secondary',
               }}
            >
               {isCopied ? (
                  <CheckRoundedIcon sx={{ fontSize: 15 }} />
               ) : (
                  <ContentCopyRoundedIcon sx={{ fontSize: 15 }} />
               )}
            </IconButton>
         </Tooltip>
      </Box>
   );
}

CopyableContact.propTypes = {
   type: PropTypes.oneOf(['phone', 'email']).isRequired,
   value: PropTypes.string,
   placeholder: PropTypes.string,
};
