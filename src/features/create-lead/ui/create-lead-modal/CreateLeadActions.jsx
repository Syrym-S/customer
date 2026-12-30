import { Box, Button, DialogActions } from '@mui/material';
// MUI: Box, Button, DialogActions — готовые элементы вёрстки
import { useTranslation } from "react-i18next";
// react-i18next: useTranslation — перевод подписей интерфейса
import PropTypes from 'prop-types';
// PropTypes: проверка типов входящих пропсов

const NARROW_ACTIONS_QUERY = '@media (max-width: 499.95px)';

const actionButtonSx = {
   fontSize: {
      xs: 12,
      sm: 14,
   },
   px: {
      xs: 1,
      sm: 2,
   },
   whiteSpace: 'nowrap',

   [NARROW_ACTIONS_QUERY]: {
      fontSize: 11,
      px: 0.75,
      minWidth: 0,
   },
};

/**
 * Блок действий заказа.
 *
 * @param {object} props
 * @param {boolean} props.isFirstStep
 * @param {boolean} props.isLastStep
 * @param {boolean} props.hasCurrentStepErrors
 * @param {boolean} props.isSubmitting
 * @param {boolean} [props.isSavingDraft=false]
 * @param {Function} props.onClose
 * @param {Function} props.onBack
 * @param {Function} props.onNext
 * @param {Function} props.onSubmit
 * @param {Function} [props.onSaveDraft]
 * @returns {JSX.Element}
 */
export function CreateLeadActions({
   isFirstStep,
   isLastStep,
   hasCurrentStepErrors,
   isSubmitting,
   isSavingDraft = false,
   onClose,
   onBack,
   onNext,
   onSubmit,
   onSaveDraft,
}) {
   const { t } = useTranslation();

   const isAnyActionPending = isSubmitting || isSavingDraft;

   return (
      <DialogActions
         sx={{
            px: 3,
            pb: 3,
            pt: 2,
            justifyContent: 'space-between',
            gap: 1,

            [NARROW_ACTIONS_QUERY]: {
               px: 2,
               gap: 0.75,
            },
         }}
      >
         <Button
            type='button'
            onClick={onClose}
            disabled={isAnyActionPending}
            sx={actionButtonSx}
         >
            {t("common.actions.cancel")}
         </Button>

         <Box
            sx={{
               display: 'flex',
               gap: 1,

               [NARROW_ACTIONS_QUERY]: {
                  gap: 0.75,
               },
            }}
         >
            {onSaveDraft && (
               <Button
                  type='button'
                  onClick={onSaveDraft}
                  disabled={isAnyActionPending}
                  sx={actionButtonSx}
               >
                  {isSavingDraft ? (
                     t("common.actions.saving")
                  ) : (
                     <>
                        <Box
                           component='span'
                           sx={{
                              [NARROW_ACTIONS_QUERY]: {
                                 display: 'none',
                              },
                           }}
                        >
                           {t("createLead.saveDraft")}
                        </Box>

                        <Box
                           component='span'
                           sx={{
                              display: 'none',

                              [NARROW_ACTIONS_QUERY]: {
                                 display: 'inline',
                              },
                           }}
                        >
                           {t("createLead.saveDraftShort")}
                        </Box>
                     </>
                  )}
               </Button>
            )}

            {!isFirstStep && (
               <Button
                  type='button'
                  onClick={onBack}
                  disabled={isAnyActionPending}
                  sx={actionButtonSx}
               >
                  {t("common.actions.back")}
               </Button>
            )}

            {isLastStep ? (
               <Button
                  type='button'
                  variant='contained'
                  disabled={isAnyActionPending || hasCurrentStepErrors}
                  onClick={onSubmit}
                  sx={actionButtonSx}
               >
                  {isSubmitting ? t("common.actions.creatingProcess") : t("createLead.submit")}
               </Button>
            ) : (
               <Button
                  type='button'
                  variant='contained'
                  disabled={hasCurrentStepErrors || isAnyActionPending}
                  onClick={onNext}
                  sx={actionButtonSx}
               >
                  {t("common.actions.next")}
               </Button>
            )}
         </Box>
      </DialogActions>
   );
}

CreateLeadActions.propTypes = {
   isFirstStep: PropTypes.bool.isRequired,
   isLastStep: PropTypes.bool.isRequired,
   hasCurrentStepErrors: PropTypes.bool.isRequired,
   isSubmitting: PropTypes.bool.isRequired,
   isSavingDraft: PropTypes.bool,
   onClose: PropTypes.func.isRequired,
   onBack: PropTypes.func.isRequired,
   onNext: PropTypes.func.isRequired,
   onSubmit: PropTypes.func.isRequired,
   onSaveDraft: PropTypes.func,
};
