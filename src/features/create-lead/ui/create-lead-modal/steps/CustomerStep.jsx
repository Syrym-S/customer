import { Box, TextField } from '@mui/material';
// MUI: Box, TextField — готовые элементы вёрстки
import { useTranslation } from "react-i18next";
// react-i18next: useTranslation — перевод подписей интерфейса
import PropTypes from 'prop-types';
// PropTypes: проверка типов входящих пропсов
import { Controller } from 'react-hook-form';
// react-hook-form: Controller — форма и её валидация

import { StepSection } from '../components/StepSection';
// StepSection — дочерний компонент

/**
 * Компонент шага заказчика.
 *
 * @param {object} props
 * @param {object} props.control
 * @param {object} props.errors
 * @returns {JSX.Element}
 */
export function CustomerStep({ control, errors }) {
   const { t } = useTranslation();

   return (
      <StepSection title={t("createLead.steps.customer")}>
         <Box
            sx={{
               display: 'grid',
               gridTemplateColumns: {
                  xs: '1fr',
                  sm: '1fr 1fr',
               },
               gap: 2,
            }}
         >
            <Controller
               name='customer'
               control={control}
               rules={{
                  required: t("createLead.customer.required"),
                  minLength: {
                     value: 3,
                     message: t("validation.min3"),
                  },
               }}
               render={({ field }) => (
                  <TextField
                     {...field}
                     label={t("common.fields.customer")}
                     fullWidth
                     size='small'
                     error={Boolean(errors.customer)}
                     helperText={errors.customer?.message}
                  />
               )}
            />

            <Controller
               name='contactName'
               control={control}
               render={({ field }) => (
                  <TextField
                     {...field}
                     label={t("common.fields.contactPerson")}
                     fullWidth
                     size='small'
                  />
               )}
            />

            <Controller
               name='phone'
               control={control}
               rules={{
                  required: t("validation.phoneRequired"),
                  pattern: {
                     value: /^\+?[0-9\s()-]{10,20}$/,
                     message: t("validation.phone"),
                  },
               }}
               render={({ field }) => (
                  <TextField
                     {...field}
                     label={t("common.fields.phone")}
                     fullWidth
                     size='small'
                     error={Boolean(errors.phone)}
                     helperText={errors.phone?.message}
                  />
               )}
            />
         </Box>
      </StepSection>
   );
}

CustomerStep.propTypes = {
   control: PropTypes.object.isRequired,
   errors: PropTypes.object.isRequired,
};
