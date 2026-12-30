import PropTypes from 'prop-types';
// PropTypes: проверка типов входящих пропсов
import i18n from '../../../../../shared/i18n';
// i18n — вспомогательная функция модуля
import { useTranslation } from "react-i18next";
// react-i18next: useTranslation — перевод подписей интерфейса
import { Box } from '@mui/material';
// MUI: Box — готовые элементы вёрстки

import PersonOutlineOutlinedIcon from '@mui/icons-material/PersonOutlineOutlined';
// Иконка PersonOutlineOutlined из набора MUI

import { DetailSection } from '../components/DetailSection';
// DetailSection — дочерний компонент
import { InfoBadge } from '../components/InfoBadge';
// InfoBadge — дочерний компонент
import { normalizePersonValue } from '../../../model/lead-edit-form.helpers';
// normalizePersonValue — из lead-edit-form.helpers
import { getDriverVehicleNumber } from '../../../../../shared/helpers/vehicle-number.helpers';
// import { TaxationRegimeInfo } from
//    '../../../../../shared/kgd-taxation/ui/TaxationRegimeInfo';

/**
 * Возвращает полей водителя.
 *
 * @param {*} driver
 * @param {*} lead
 * @param {object} [options]
 * @returns {Array}
 */
function getDriverFields(driver, lead, { hideDirectorFio } = {}) {
   if (!driver || typeof driver !== 'object') {
      return [];
   }

   return [
      {
         label: i18n.t("common.fields.fullName"),
         value: driver.person_fio,
      },
      {
         label: i18n.t("common.fields.phone"),
         value: driver.person_phone,
      },
      {
         label: i18n.t("common.fields.vehicleNumber"),
         value: getDriverVehicleNumber(driver, lead),
      },
      {
         label: i18n.t("common.fields.directorFio"),
         value: hideDirectorFio ? undefined : driver.director_fio,
      },
      { label: 'Email', value: driver.email },
   ].filter(({ value }) => typeof value === 'string' && value.trim());
}

/**
 * Секция водителя заказа.
 *
 * @param {object} props
 * @param {object} props.lead
 * @param {boolean} [props.hideDirectorFio=false]
 * @returns {JSX.Element}
 */
export function LeadDriverSection({ lead, hideDirectorFio = false }) {
   const { t } = useTranslation();

   const driver = lead.raw?.driver ?? lead.driver;
   const driverFields = getDriverFields(driver, lead, { hideDirectorFio });
   // const driverId = driver && typeof driver === 'object' ? driver.id : null;

   return (
      <DetailSection icon={<PersonOutlineOutlinedIcon />} title={t("common.fields.driver")}>
         {driverFields.length > 0 ? (
            <Box
               sx={{
                  display: 'grid',
                  gridTemplateColumns: {
                     xs: '1fr',
                     sm: 'repeat(2, 1fr)',
                     md: 'repeat(3, 1fr)',
                  },
                  gap: 1,
               }}
            >
               {driverFields.map(({ label, value }) => (
                  <InfoBadge
                     key={label}
                     label={label}
                     value={value}
                     sx={{ wordBreak: 'break-word' }}
                  />
               ))}
            </Box>
         ) : (
            <InfoBadge
               label={t("common.fields.fullName")}
               value={normalizePersonValue(lead.driver)}
               fullWidth
            />
         )}

         {/* {driverId && (
            <Box sx={{ mt: 1 }}>
               <TaxationRegimeInfo role="driver" entityId={driverId} />
            </Box>
         )} */}
      </DetailSection>
   );
}

LeadDriverSection.propTypes = {
   lead: PropTypes.object.isRequired,
   hideDirectorFio: PropTypes.bool,
   isEditing: PropTypes.bool,
   editForm: PropTypes.object,
   onEditChange: PropTypes.func,
};
