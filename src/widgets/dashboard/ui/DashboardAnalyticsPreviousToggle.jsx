import PropTypes from 'prop-types';
// PropTypes: проверка типов входящих пропсов
import { useTranslation } from "react-i18next";
// react-i18next: useTranslation — перевод подписей интерфейса
import { FormControlLabel, Switch } from '@mui/material';
// MUI: FormControlLabel, Switch — готовые элементы вёрстки

/**
 * Переключатель аналитики дашборда.
 *
 * @param {object} props
 * @param {boolean} props.checked
 * @param {Function} props.onChange
 * @returns {JSX.Element}
 */
export function DashboardAnalyticsPreviousToggle({ checked, onChange }) {
   const { t } = useTranslation();

   return (
      <FormControlLabel
         control={
            <Switch
               size="small"
               checked={checked}
               onChange={(event) => onChange(event.target.checked)}
            />
         }
         label={t("dashboard.period.compare")}
         sx={{ '& .MuiFormControlLabel-label': { fontSize: 13 } }}
      />
   );
}

DashboardAnalyticsPreviousToggle.propTypes = {
   checked: PropTypes.bool.isRequired,
   onChange: PropTypes.func.isRequired,
};
