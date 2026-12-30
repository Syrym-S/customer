import { Button, DialogActions } from '@mui/material';
// MUI: Button, DialogActions — готовые элементы вёрстки
import { useTranslation } from "react-i18next";
// react-i18next: useTranslation — перевод подписей интерфейса
import PropTypes from 'prop-types';
// PropTypes: проверка типов входящих пропсов

/**
 * Блок действий подробностей заказа.
 *
 * @param {object} props
 * @param {boolean} props.isEditing
 * @param {boolean} [props.isSaving=false]
 * @param {Function} props.onSave
 * @returns {JSX.Element}
 */
export function LeadDetailsActions({ isEditing, isSaving = false, onSave }) {
   const { t } = useTranslation();

   if (!isEditing) {
      return null;
   }

   return (
      <DialogActions
         sx={{
            px: 3,
            pb: 3,
            pt: 2,
            justifyContent: 'flex-end',
            gap: 1,
         }}
      >
         <Button variant='contained' onClick={onSave} disabled={isSaving}>
            {isSaving ? t("common.actions.saving") : t("common.actions.save")}
         </Button>
      </DialogActions>
   );
}

LeadDetailsActions.propTypes = {
   isEditing: PropTypes.bool.isRequired,
   isSaving: PropTypes.bool,
   onSave: PropTypes.func.isRequired,
};
