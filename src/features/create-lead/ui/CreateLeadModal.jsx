import { Box, DialogContent } from '@mui/material';
// MUI: Box, DialogContent — готовые элементы вёрстки
import i18n from '../../../shared/i18n';
// i18n — вспомогательная функция модуля
import { useTranslation } from "react-i18next";
// react-i18next: useTranslation — перевод подписей интерфейса
import PropTypes from 'prop-types';
// PropTypes: проверка типов входящих пропсов
import { useEffect, useMemo, useRef, useState } from 'react';
// React: useEffect, useMemo, useRef, useState — локальное состояние, эффекты и мемоизация
//    компонента
import { useForm, useWatch } from 'react-hook-form';
// react-hook-form: useForm, useWatch — форма и её валидация
import {
    mapCreatedLeadToUi,
    mapCreateLeadDocumentsToApiDocuments,
    mapCreateLeadFormToApi,
} from '../model/create-lead.adapter';
// mapCreatedLeadToUi, mapCreateLeadDocumentsToApiDocuments, mapCreateLeadFormToApi —
//    приведение ответа API к модели
import { CreateLeadActions } from './create-lead-modal/CreateLeadActions';
// CreateLeadActions — дочерний компонент
import { CreateLeadStepTabs } from './create-lead-modal/CreateLeadStepTabs';
// CreateLeadStepTabs — дочерний компонент
import { CreateLeadHeader } from './create-lead-modal/CreateLeadHeader';
// CreateLeadHeader — дочерний компонент
import { ForwarderStep } from './create-lead-modal/steps/ForwarderStep';
// ForwarderStep — дочерний компонент
import { CargoStep } from './create-lead-modal/steps/CargoStep';
// CargoStep — дочерний компонент
import { ConfirmStep } from './create-lead-modal/steps/ConfirmStep';
// ConfirmStep — дочерний компонент
import { RouteStep } from './create-lead-modal/steps/RouteStep';
// RouteStep — дочерний компонент
import { CreateLeadResultModal } from './create-lead-modal/components/CreateLeadResultModal';
// CreateLeadResultModal — дочерний компонент
import { useOptionalLeadsContext } from '../../../widgets/customer-leads/model/useOptionalLeadsContext';
// useOptionalLeadsContext — хук с логикой этого экрана
import { createLead } from '../api/create-lead.repository';
// createLead — запросы к API
import { DocumentsStep } from './create-lead-modal/steps/DocumentsStep';
// DocumentsStep — дочерний компонент
import { uploadLeadDocument } from '../../../widgets/customer-leads/api/lead-documents.api';
// uploadLeadDocument — запросы к API
import { buildPointScheduleFields } from '../lib/point-schedule.helpers';
// buildPointScheduleFields — из point-schedule.helpers
import { pushRouteHistoryFromForm } from '../../../shared/lib/route-history.storage';
// pushRouteHistoryFromForm — из route-history.storage
import {
    pushSearchHistoryEntries,
    searchHistoryBuckets,
} from '../../../shared/lib/search-history.storage';
// pushSearchHistoryEntries, searchHistoryBuckets — из search-history.storage
import { AppDialog } from '../../../shared/ui/AppDialog';
// AppDialog — дочерний компонент

const STEP_DEFINITIONS = [
    { key: 'route', labelKey: 'createLead.steps.route' },
    { key: 'cargo', labelKey: 'common.fields.cargo' },
    { key: 'forwarder', labelKey: 'common.fields.forwarder' },
    { key: 'documents', labelKey: 'createLead.steps.documents' },
    { key: 'confirm', labelKey: 'createLead.steps.confirm' },
];

const EMPTY_HIDDEN_STEPS = [];

/**
 * Создаёт груза начального.
 *
 * @returns {object}
 */
function createInitialCargo() {
    return {
        name: '',
        description: '',
        weight_kg: '',
        type: i18n.t("common.empty.notSpecifiedM"),
        width_cm: '',
        height_cm: '',
        length_cm: '',
        volume_m3: '',
        isVolumeManual: false,
        cargo_price: '',
        tnved: null,
    };
}

/**
 * Создаёт location начального.
 *
 * @returns {object}
 */
function createInitialLocation() {
    return {
        country: '',
        region: '',
        city: '',
        address: '',
    };
}

/**
 * Создаёт формы начального.
 *
 * @returns {object}
 */
function createInitialForm() {
    return {
        fromLocation: '',
        fromLat: '',
        fromLng: '',
        from_location: createInitialLocation(),
        fromStartAt: '',
        fromEndAt: '',

        toLocation: '',
        toLat: '',
        toLng: '',
        to_location: createInitialLocation(),
        toStartAt: '',
        toEndAt: '',

        waypoints: [],

        cargos: [createInitialCargo()],

        price: '',
        gracePeriodDays: '',
        currency: 'KZT',
        vat: true,
        pass_verify: false,
        is_international: false,
        comment: '',

        loadingType: '',
        packagingType: '',
        compositionType: '',
        transportType: '',

        forwarderId: '',
        forwarder: null,

        documents: [],
    };
}

const staticStepFieldsByKey = {
    cargo: ['cargos', 'price', 'gracePeriodDays', 'currency'],
    forwarder: [],
    documents: [],
    confirm: [],
};

/**
 * Возвращает полей step маршрута.
 *
 * @param {Array} waypoints
 * @returns {Array}
 */
function getRouteStepFields(waypoints) {
    const normalizedWaypoints = Array.isArray(waypoints) ? waypoints : [];
    const points = buildPointScheduleFields(normalizedWaypoints);

    return [
        'fromLocation',
        'toLocation',
        ...normalizedWaypoints.map((_, index) => `waypoints.${index}.location`),
        ...points.flatMap((point) => [point.startField, point.endField]),
    ];
}

/**
 * Возвращает ключа by полей step.
 *
 * @param {string} stepKey
 * @param {*} formValues
 * @returns {*}
 */
function getStepFieldsByKey(stepKey, formValues) {
    if (stepKey === 'route') {
        return getRouteStepFields(formValues.waypoints);
    }

    return staticStepFieldsByKey[stepKey] || [];
}

/**
 * Возвращает ошибки поля вложенного.
 *
 * @param {*} errors
 * @param {string} fieldName
 * @returns {*}
 */
function getNestedFieldError(errors, fieldName) {
    return fieldName
        .split('.')
        .reduce((value, key) => (value ? value[key] : undefined), errors);
}

/**
 * Возвращает идентификатора заказа созданного.
 *
 * @param {*} response
 * @returns {*}
 */
function getCreatedLeadId(response) {
    return (
        response?.data?.id ||
        response?.data?.lead_id ||
        response?.id ||
        response?.lead_id ||
        response?.result?.id ||
        null
    );
}

/**
 * Загружает на сервер документов заказа create.
 *
 * @param {string|number} leadId
 * @param {*} [documents]
 * @returns {Promise<void>}
 */
async function uploadCreateLeadDocuments(leadId, documents = []) {
    if (!leadId || !documents.length) {
        return;
    }

    const documentsWithFiles = documents.filter((document) => document.file);

    for (const document of documentsWithFiles) {
        await uploadLeadDocument(leadId, {
            file: document.file,
            context: document.context || document.name || '',
        });
    }
}

/**
 * Модальное окно заказа.
 *
 * @param {object} props
 * @param {boolean} props.open
 * @param {Function} props.onClose
 * @param {string[]} [props.hiddenStepKeys=EMPTY_HIDDEN_STEPS]
 * @param {Function} [props.onCreated]
 * @returns {JSX.Element}
 */
export function CreateLeadModal({
    open,
    onClose,
    hiddenStepKeys = EMPTY_HIDDEN_STEPS,
    onCreated,
}) {
    const { t } = useTranslation();

    const [activeStep, setActiveStep] = useState(0);
    const [maxAvailableStep, setMaxAvailableStep] = useState(0);
    const contentRef = useRef(null);
    const {
        control,
        handleSubmit,
        reset,
        trigger,
        setValue,
        getValues,
        formState: { errors },
    } = useForm({
        defaultValues: createInitialForm(),
        mode: 'onChange',
        reValidateMode: 'onChange',
    });
    const leadsContext = useOptionalLeadsContext();
    const prependLead = leadsContext?.prependLead;

    const stepDefinitions = useMemo(
        () =>
            STEP_DEFINITIONS.filter(
                (step) => !hiddenStepKeys.includes(step.key),
            ),
        [hiddenStepKeys],
    );

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSavingDraft, setIsSavingDraft] = useState(false);
    const [resultModal, setResultModal] = useState({
        open: false,
        type: null,
        title: '',
        message: '',
    });

    const formValues = useWatch({ control });

    useEffect(() => {
        if (contentRef.current) {
            contentRef.current.scrollTop = 0;
        }
    }, [activeStep]);

    const isFirstStep = activeStep === 0;
    const steps = stepDefinitions.map((step) => t(step.labelKey));

    const isLastStep = activeStep === steps.length - 1;

    function getStepFields(stepIndex) {
        return getStepFieldsByKey(stepDefinitions[stepIndex]?.key, formValues);
    }

    const currentStepFields = getStepFields(activeStep);

    const hasCurrentStepErrors = currentStepFields.some((fieldName) =>
        Boolean(getNestedFieldError(errors, fieldName)),
    );

    function handleBack() {
        setActiveStep((prevStep) => prevStep - 1);
    }

    async function handleNext() {
        const fields = getStepFields(activeStep);

        const isStepValid = await trigger(fields);

        if (!isStepValid) {
            return;
        }

        const nextStep = activeStep + 1;

        setMaxAvailableStep((prevStep) => Math.max(prevStep, nextStep));
        setActiveStep(nextStep);
    }

    async function handleStepClick(targetStep) {
        if (targetStep === activeStep) {
            return;
        }

        if (targetStep < activeStep) {
            setActiveStep(targetStep);
            return;
        }

        if (targetStep > maxAvailableStep) {
            return;
        }

        const fields = getStepFields(activeStep);

        const isStepValid = await trigger(fields);

        if (!isStepValid) {
            return;
        }

        setActiveStep(targetStep);
    }

    async function handleSubmitClick() {
        if (!isLastStep) {
            return;
        }

        await handleSubmit(handleCreateLead)();
    }

    async function handleSaveDraft() {
        if (isSubmitting || isSavingDraft) {
            return;
        }

        try {
            setIsSavingDraft(true);

            const data = getValues();
            const payload = { ...mapCreateLeadFormToApi(data), is_draft: true };
            const response = await createLead(payload);

            const createdLead = mapCreatedLeadToUi(data, response);

            prependLead?.(createdLead);
            handleClose();

            setResultModal({
                open: true,
                type: 'success',
                title: t("createLead.result.draftSaved"),
                message: t("createLead.result.savedAsDraft"),
            });
        } catch (error) {
            setResultModal({
                open: true,
                type: 'error',
                title: t("createLead.result.saveError"),
                message:
                    error.response?.data?.message ||
                    error.message ||
                    t("createLead.result.draftSaveFailed"),
            });
        } finally {
            setIsSavingDraft(false);
        }
    }

    function handleClose() {
        setActiveStep(0);
        setMaxAvailableStep(0);
        reset(createInitialForm());
        onClose();
    }

    async function handleCreateLead(data) {
        try {
            setIsSubmitting(true);

            const documents = mapCreateLeadDocumentsToApiDocuments(data);
            const payload = mapCreateLeadFormToApi(data);
            const response = await createLead(payload);

            const createdLeadId = getCreatedLeadId(response);

            pushRouteHistoryFromForm(data);

            pushSearchHistoryEntries(
                searchHistoryBuckets.CARGO_NAME,
                (data.cargos ?? []).map((cargo) => cargo?.name),
            );

            let documentsUploadFailed = false;

            if (documents.length > 0 && createdLeadId) {
                try {
                    await uploadCreateLeadDocuments(createdLeadId, documents);
                } catch (documentError) {
                    documentsUploadFailed = true;
                    console.error(
                        'Create lead documents upload failed:',
                        documentError,
                    );
                }
            }

            const createdLead = mapCreatedLeadToUi(data, response);

            prependLead?.(createdLead);

            await onCreated?.(createdLead, response);

            handleClose();

            setResultModal({
                open: true,
                type: documentsUploadFailed ? 'warning' : 'success',
                title: t("createLead.result.created"),
                message: documentsUploadFailed
                    ? t("createLead.result.createdWithDocumentErrors")
                    : createdLeadId
                      ? t('createLead.result.createdSuccessWithId', {
                           id: createdLeadId,
                        })
                      : t('createLead.result.createdSuccess'),
            });
        } catch (error) {
            setResultModal({
                open: true,
                type: 'error',
                title: t("createLead.result.createError"),
                message:
                    error.response?.data?.message ||
                    error.message ||
                    t("createLead.result.createFailed"),
            });
        } finally {
            setIsSubmitting(false);
        }
    }

    function renderStepContent() {
        const stepKey = stepDefinitions[activeStep]?.key;

        if (stepKey === 'route') {
            return (
                <RouteStep
                    control={control}
                    errors={errors}
                    form={formValues}
                    setValue={setValue}
                    trigger={trigger}
                />
            );
        }

        if (stepKey === 'cargo') {
            return (
                <CargoStep
                    control={control}
                    errors={errors}
                    setValue={setValue}
                    getValues={getValues}
                />
            );
        }

        if (stepKey === 'forwarder') {
            return (
                <ForwarderStep
                    control={control}
                    errors={errors}
                    setValue={setValue}
                />
            );
        }

        if (stepKey === 'documents') {
            return <DocumentsStep form={formValues} setValue={setValue} />;
        }

        return (
            <ConfirmStep
                form={formValues}
                showForwarderSection={!hiddenStepKeys.includes('forwarder')}
            />
        );
    }

    function hasStepErrors(stepIndex) {
        const fields = getStepFields(stepIndex);

        return fields.some((fieldName) =>
            Boolean(getNestedFieldError(errors, fieldName)),
        );
    }

    return (
        <>
            <AppDialog
                open={open}
                onClose={handleClose}
                fullWidth
                maxWidth="md"
                slotProps={{
                    paper: {
                        sx: {
                            borderRadius: 4,
                            m: { xs: 1, sm: 4 },
                            width: { xs: 'calc(100% - 16px)', sm: 'calc(100% - 64px)' },
                            maxHeight: {
                                xs: 'calc(100% - 16px)',
                                sm: 'calc(100% - 64px)',
                            },
                        },
                    },
                }}
            >
                <CreateLeadHeader
                    activeStep={activeStep}
                    stepsCount={steps.length}
                />

                <Box
                    sx={{
                        px: {
                            xs: 1.5,
                            sm: 2,
                            md: 3,
                        },
                        flexShrink: 0,
                    }}
                >
                    <CreateLeadStepTabs
                        steps={steps}
                        activeStep={activeStep}
                        maxAvailableStep={maxAvailableStep}
                        hasStepErrors={hasStepErrors}
                        onStepClick={handleStepClick}
                    />
                </Box>

                <DialogContent
                    ref={contentRef}
                    dividers
                    sx={{
                        px: {
                            xs: 1.5,
                            sm: 2,
                            md: 3,
                        },
                    }}
                >
                    {renderStepContent()}
                </DialogContent>

                <CreateLeadActions
                    isFirstStep={isFirstStep}
                    isLastStep={isLastStep}
                    hasCurrentStepErrors={hasCurrentStepErrors}
                    isSubmitting={isSubmitting}
                    isSavingDraft={isSavingDraft}
                    onClose={handleClose}
                    onBack={handleBack}
                    onNext={handleNext}
                    onSubmit={handleSubmitClick}
                    onSaveDraft={handleSaveDraft}
                />
            </AppDialog>

            <CreateLeadResultModal
                open={resultModal.open}
                type={resultModal.type}
                title={resultModal.title}
                message={resultModal.message}
                onClose={() =>
                    setResultModal({
                        open: false,
                        type: null,
                        title: '',
                        message: '',
                    })
                }
            />
        </>
    );
}

CreateLeadModal.propTypes = {
    open: PropTypes.bool.isRequired,
    onClose: PropTypes.func.isRequired,
    hiddenStepKeys: PropTypes.arrayOf(PropTypes.string),
    onCreated: PropTypes.func,
};
