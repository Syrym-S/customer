import PropTypes from 'prop-types';
// PropTypes: проверка типов входящих пропсов
import { useTranslation } from "react-i18next";
// react-i18next: useTranslation — перевод подписей интерфейса
import {
   formatDriverName,
   formatDriverPhone,
   normalizePhoneHref,
} from '../model/customer-map.helpers';
// formatDriverName, formatDriverPhone, normalizePhoneHref — из customer-map.helpers
import { handleContactLinkClick } from '../../../shared/lib/contact-links';
// handleContactLinkClick — из contact-links
import { getDriverVehicleNumber } from '../../../shared/helpers/vehicle-number.helpers';
// getDriverVehicleNumber — из vehicle-number.helpers

/**
 * Информационный блок карты водителя.
 *
 * @param {object} props
 * @param {object} [props.driver]
 * @returns {JSX.Element}
 */
export function DriverMapInfo({ driver }) {
   const { t } = useTranslation();

   const driverName = formatDriverName(driver);
   const driverPhone = formatDriverPhone(driver);
   const driverPhoneHref = normalizePhoneHref(driverPhone);
   const driverVehicleNumber = getDriverVehicleNumber(driver);

   return (
      <>
         <br />
         {t("map.driverName", { name: driverName })}
         {driverPhone && (
            <>
               <br />
               {t("map.driverPhone")}{' '}
               {driverPhoneHref ? (
                  <a
                     href={`tel:${driverPhoneHref}`}
                     onClick={(event) =>
                        handleContactLinkClick(event, `tel:${driverPhoneHref}`)
                     }
                  >
                     {driverPhone}
                  </a>
               ) : (
                  driverPhone
               )}
            </>
         )}

         {driverVehicleNumber && (
            <>
               <br />
               {t("map.driverVehicleNumber")} {driverVehicleNumber}
            </>
         )}
      </>
   );
}

DriverMapInfo.propTypes = {
   driver: PropTypes.shape({
      id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
      fio: PropTypes.string,
      name: PropTypes.string,
      fullName: PropTypes.string,
      full_name: PropTypes.string,
      phone: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
      tel: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
      telephone: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
      vehicle_number: PropTypes.string,
   }),
};
