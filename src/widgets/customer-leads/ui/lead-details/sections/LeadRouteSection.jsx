import { Stack } from '@mui/material';
// MUI: Stack — готовые элементы вёрстки
import { useTranslation } from "react-i18next";
// react-i18next: useTranslation — перевод подписей интерфейса
import PropTypes from 'prop-types';
// PropTypes: проверка типов входящих пропсов

import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
// Иконка LocationOnOutlined из набора MUI
import RouteOutlinedIcon from '@mui/icons-material/RouteOutlined';
// Иконка RouteOutlined из набора MUI
import TripOriginIcon from '@mui/icons-material/TripOrigin';
// Иконка TripOrigin из набора MUI

import { DetailSection } from '../components/DetailSection';
// DetailSection — дочерний компонент
import { RoutePoint } from '../components/RoutePoint';
// RoutePoint — дочерний компонент

import { normalizeLocationValue } from '../../../model/lead-edit-form.helpers';
// normalizeLocationValue — из lead-edit-form.helpers
import {
   getPointScheduleByIndex,
   getPointScheduleLabel,
   getWaypointLabel,
   getWaypointTypeChipColor,
   getWaypointTypeLabel,
} from '../../../model/lead-route.helpers';
// getPointScheduleByIndex, getPointScheduleLabel, getWaypointLabel,
//    getWaypointTypeChipColor, getWaypointTypeLabel — из lead-route.helpers
import { LeadRouteEditor } from '../LeadRouteEditor';
// LeadRouteEditor — дочерний компонент

/**
 * Секция маршрута заказа.
 *
 * @param {object} props
 * @param {object} props.lead
 * @param {boolean} props.isEditing
 * @param {object} props.editForm
 * @param {object} [props.routeControl]
 * @param {object} [props.routeErrors]
 * @param {Function} [props.onTriggerRouteValidation]
 * @param {Function} [props.onRouteFieldChange]
 * @returns {JSX.Element}
 */
export function LeadRouteSection({
   lead,
   isEditing,
   editForm,
   routeControl,
   routeErrors,
   onTriggerRouteValidation,
   onRouteFieldChange,
}) {
   const { t } = useTranslation();

   const waypoints = Array.isArray(lead.waypoints) ? lead.waypoints : [];
   const pointSchedules = Array.isArray(lead.point_schedules)
      ? lead.point_schedules
      : [];

   const lastPointIndex = waypoints.length + 1;

   return (
      <DetailSection icon={<RouteOutlinedIcon />} title={t("common.fields.route")}>
         {isEditing ? (
            <LeadRouteEditor
               form={editForm}
               setValue={onRouteFieldChange}
               control={routeControl}
               errors={routeErrors}
               trigger={onTriggerRouteValidation}
            />
         ) : (
            <Stack spacing={1.25}>
               <RoutePoint
                  label={t("common.fields.origin")}
                  value={normalizeLocationValue(lead.from_location)}
                  icon={<TripOriginIcon />}
                  isPassed={Boolean(lead.from_location?.is_passed)}
                  date={getPointScheduleLabel(
                     getPointScheduleByIndex(pointSchedules, 0),
                  )}
               />

               {waypoints.map((waypoint, index) => (
                  <RoutePoint
                     key={waypoint.id || index}
                     label={t("route.waypointHash", { index: index + 1 })}
                     value={getWaypointLabel(waypoint)}
                     icon={<LocationOnOutlinedIcon />}
                     isPassed={Boolean(waypoint.is_passed)}
                     typeLabel={getWaypointTypeLabel(waypoint.type)}
                     typeColor={getWaypointTypeChipColor(waypoint.type)}
                     date={getPointScheduleLabel(
                        getPointScheduleByIndex(pointSchedules, index + 1),
                     )}
                  />
               ))}

               <RoutePoint
                  label={t("common.fields.destination")}
                  value={normalizeLocationValue(lead.to_location)}
                  icon={<LocationOnOutlinedIcon />}
                  isPassed={Boolean(lead.to_location?.is_passed)}
                  date={getPointScheduleLabel(
                     getPointScheduleByIndex(pointSchedules, lastPointIndex),
                  )}
               />
            </Stack>
         )}
      </DetailSection>
   );
}

LeadRouteSection.propTypes = {
   lead: PropTypes.object.isRequired,
   isEditing: PropTypes.bool.isRequired,
   editForm: PropTypes.object.isRequired,
   routeControl: PropTypes.object,
   routeErrors: PropTypes.object,
   onTriggerRouteValidation: PropTypes.func,
   onRouteFieldChange: PropTypes.func,
};
