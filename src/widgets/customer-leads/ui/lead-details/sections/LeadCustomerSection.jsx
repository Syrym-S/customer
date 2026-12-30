import { TextField } from '@mui/material';
// MUI: TextField — готовые элементы вёрстки
import { useTranslation } from "react-i18next";
// react-i18next: useTranslation — перевод подписей интерфейса
import PropTypes from 'prop-types';
// PropTypes: проверка типов входящих пропсов

import BusinessOutlinedIcon from '@mui/icons-material/BusinessOutlined';
// Иконка BusinessOutlined из набора MUI

import { DetailSection } from '../components/DetailSection';
// DetailSection — дочерний компонент
import { InfoBadge } from '../components/InfoBadge';
// InfoBadge — дочерний компонент

/**
 * Секция заказчика заказа.
 *
 * @param {object} props
 * @param {object} props.lead
 * @param {boolean} props.isEditing
 * @param {object} props.editForm
 * @param {Function} props.onEditChange
 * @returns {JSX.Element}
 */
export function LeadCustomerSection({
   lead,
   isEditing,
   editForm,
   onEditChange,
}) {
   const { t } = useTranslation();

   return (
      <DetailSection icon={<BusinessOutlinedIcon />} title={t("common.fields.customer")}>
         {isEditing ? (
            <TextField
               name='customer'
               label={t("common.fields.name")}
               value={editForm.customer}
               onChange={onEditChange}
               fullWidth
               size='small'
            />
         ) : (
            <InfoBadge label={t("common.fields.name")} value={lead.customer} fullWidth />
         )}
      </DetailSection>
   );
}

LeadCustomerSection.propTypes = {
   lead: PropTypes.object.isRequired,
   isEditing: PropTypes.bool.isRequired,
   editForm: PropTypes.object.isRequired,
   onEditChange: PropTypes.func.isRequired,
};
