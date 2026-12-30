import { useState } from 'react';
// React: useState — локальное состояние, эффекты и мемоизация компонента
import { useTranslation } from "react-i18next";
// react-i18next: useTranslation — перевод подписей интерфейса
import {
    Alert,
    Box,
    Button,
    CircularProgress,
    DialogActions,
    DialogContent,
    DialogTitle,
    Divider,
    MenuItem,
    Stack,
    TextField,
    Typography,
} from '@mui/material';
// MUI: Alert, Box, Button, CircularProgress, DialogActions, DialogContent, DialogTitle,
//    Divider, MenuItem, Stack, TextField, Typography — готовые элементы вёрстки

import {
    createForwarderInviteInitialForm,
    getFirstForwarderInviteError,
    mapForwarderInviteFormToApi,
    validateForwarderInviteForm,
} from '../model/create-forwarder-invite.helpers';
// createForwarderInviteInitialForm, getFirstForwarderInviteError,
//    mapForwarderInviteFormToApi, validateForwarderInviteForm — из
//    create-forwarder-invite.helpers
import { DOCUMENT_ISSUED_BY_OPTIONS } from '../../../features/profile-edit/profile-form.helpers';
// DOCUMENT_ISSUED_BY_OPTIONS — из profile-form.helpers
import { getTodayDateInputValue } from '../../../features/create-lead/lib/point-schedule.helpers';
// getTodayDateInputValue — из point-schedule.helpers
import { formatPhoneInput } from '../../../shared/helpers/phone-format.helpers';
// formatPhoneInput — из phone-format.helpers
import { AppDialog } from '../../../shared/ui/AppDialog';
// AppDialog — дочерний компонент

/**
 * Модальное окно приглашения экспедитора.
 *
 * @param {object} props
 * @param {object} [props.open]
 * @param {object} [props.loading]
 * @param {object} [props.error]
 * @param {object} [props.createdInvite]
 * @param {object} [props.onClose]
 * @param {object} [props.onSubmit]
 * @returns {JSX.Element}
 */
export function CreateForwarderInviteModal({
    open,
    loading,
    error,
    createdInvite,
    onClose,
    onSubmit,
}) {
    const { t } = useTranslation();

    const [form, setForm] = useState(() => createForwarderInviteInitialForm());
    const [validationError, setValidationError] = useState('');
    const [fieldErrors, setFieldErrors] = useState({});
    const [isCopied, setIsCopied] = useState(false);

    function clearFieldError(field) {
        setFieldErrors((prevFieldErrors) => {
            if (!prevFieldErrors[field]) {
                return prevFieldErrors;
            }

            const nextFieldErrors = { ...prevFieldErrors };
            delete nextFieldErrors[field];

            return nextFieldErrors;
        });
    }

    function handleFieldChange(event) {
        const { name, value } = event.target;

        setForm((prevForm) => ({
            ...prevForm,
            [name]: value,
        }));

        setValidationError('');
        clearFieldError(name);
    }

    function handlePhoneChange(event) {
        const { value } = formatPhoneInput(event.target.value, form.phone);

        setForm((prevForm) => ({
            ...prevForm,
            phone: value,
        }));

        setValidationError('');
        clearFieldError('phone');
    }

    async function handleSubmit(event) {
        event.preventDefault();

        const nextFieldErrors = validateForwarderInviteForm(form);

        if (Object.keys(nextFieldErrors).length > 0) {
            setFieldErrors(nextFieldErrors);
            setValidationError(getFirstForwarderInviteError(nextFieldErrors));
            return;
        }

        setFieldErrors({});

        await onSubmit(mapForwarderInviteFormToApi(form));
    }

    async function handleCopyInviteLink() {
        if (!createdInvite?.invite_link) {
            return;
        }

        await navigator.clipboard.writeText(createdInvite.invite_link);
        setIsCopied(true);
    }

    function handleClose() {
        if (loading) {
            return;
        }

        setForm(createForwarderInviteInitialForm());
        setValidationError('');
        setFieldErrors({});
        setIsCopied(false);
        onClose();
    }

    return (
        <AppDialog
            open={open}
            onClose={handleClose}
            fullWidth
            maxWidth="sm"
            slotProps={{
                paper: {
                    sx: {
                        position: 'relative',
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
            {loading && (
                <Box
                    sx={{
                        position: 'absolute',
                        inset: 0,
                        zIndex: 2,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 1.5,
                        backgroundColor: 'rgba(255, 255, 255, 0.72)',
                        backdropFilter: 'blur(1px)',
                        pointerEvents: 'auto',
                    }}
                >
                    <CircularProgress size={28} />

                    <Typography
                        color="text.secondary"
                        sx={{
                            fontSize: 13,
                            fontWeight: 500,
                        }}
                    >
                        {t("common.actions.creating")}
                    </Typography>
                </Box>
            )}

            <DialogTitle>
                {createdInvite
                    ? t("forwarders.invite.created")
                    : t("forwarders.invite.action")}
            </DialogTitle>

            <DialogContent>
                <Box component="form" onSubmit={handleSubmit} sx={{ pt: 1 }}>
                    <Stack spacing={2}>
                        {(validationError || error) && (
                            <Alert severity="error">
                                {validationError || error}
                            </Alert>
                        )}

                        {createdInvite ? (
                            <Stack spacing={2}>
                                <Alert severity="success">
                                    {t("forwarders.invite.success")}
                                </Alert>

                                <TextField
                                    label={t("forwarders.invite.link")}
                                    value={createdInvite.invite_link || ''}
                                    fullWidth
                                    multiline
                                    minRows={2}
                                    InputProps={{
                                        readOnly: true,
                                    }}
                                />

                                <Button
                                    variant="contained"
                                    onClick={handleCopyInviteLink}
                                    disabled={!createdInvite.invite_link}
                                >
                                    {isCopied
                                        ? t("forwarders.invite.linkCopied")
                                        : t("forwarders.invite.copyLink")}
                                </Button>
                            </Stack>
                        ) : (
                            <>
                                <Typography
                                    fontWeight={700}
                                    sx={{ fontSize: 14 }}
                                >
                                    {t("forwarders.representative")}
                                </Typography>

                                <TextField
                                    name="fio"
                                    label={t("common.fields.fullName")}
                                    value={form.fio}
                                    onChange={handleFieldChange}
                                    fullWidth
                                    size="small"
                                    required
                                    error={Boolean(fieldErrors.fio)}
                                    helperText={fieldErrors.fio || ''}
                                />

                                <TextField
                                    name="phone"
                                    label={t("common.fields.phone")}
                                    value={formatPhoneInput(form.phone).display}
                                    onChange={handlePhoneChange}
                                    fullWidth
                                    size="small"
                                    required
                                    error={Boolean(fieldErrors.phone)}
                                    helperText={fieldErrors.phone || ''}
                                />

                                <TextField
                                    name="iin"
                                    label={t("common.fields.iin")}
                                    value={form.iin}
                                    onChange={handleFieldChange}
                                    fullWidth
                                    size="small"
                                    required
                                    error={Boolean(fieldErrors.iin)}
                                    helperText={fieldErrors.iin || ''}
                                />

                                <TextField
                                    name="email"
                                    label="Email"
                                    value={form.email}
                                    onChange={handleFieldChange}
                                    fullWidth
                                    size="small"
                                    required
                                    error={Boolean(fieldErrors.email)}
                                    helperText={fieldErrors.email || ''}
                                />

                                <TextField
                                    name="document_number"
                                    label={t("common.fields.documentNumber")}
                                    value={form.document_number}
                                    onChange={handleFieldChange}
                                    fullWidth
                                    size="small"
                                />

                                <TextField
                                    name="issue_country"
                                    label={t("forwarders.issuingCountry")}
                                    value={form.issue_country}
                                    onChange={handleFieldChange}
                                    fullWidth
                                    size="small"
                                />

                                <TextField
                                    name="document_issue_date"
                                    label={t("profile.documents.issuedAt")}
                                    type="date"
                                    value={form.document_issue_date}
                                    onChange={handleFieldChange}
                                    fullWidth
                                    size="small"
                                    error={Boolean(fieldErrors.document_issue_date)}
                                    helperText={fieldErrors.document_issue_date || ''}
                                    slotProps={{
                                        inputLabel: { shrink: true },
                                        htmlInput: { max: getTodayDateInputValue() },
                                    }}
                                />

                                <TextField
                                    select
                                    name="document_issued_by"
                                    label={t("profile.documents.issuedBy")}
                                    value={form.document_issued_by}
                                    onChange={handleFieldChange}
                                    fullWidth
                                    size="small"
                                    error={Boolean(fieldErrors.document_issued_by)}
                                    helperText={fieldErrors.document_issued_by || ''}
                                >
                                    {DOCUMENT_ISSUED_BY_OPTIONS.map((option) => (
                                        <MenuItem key={option} value={option}>
                                            {option}
                                        </MenuItem>
                                    ))}
                                </TextField>

                                <Divider />

                                <Typography
                                    fontWeight={700}
                                    sx={{ fontSize: 14 }}
                                >
                                    {t("common.fields.company")}
                                </Typography>

                                <TextField
                                    name="company_name"
                                    label={t("common.fields.companyName")}
                                    value={form.company_name}
                                    onChange={handleFieldChange}
                                    fullWidth
                                    size="small"
                                    error={Boolean(fieldErrors.company_name)}
                                    helperText={fieldErrors.company_name || ''}
                                />

                                <TextField
                                    name="company_bin"
                                    label={t("common.fields.companyBin")}
                                    value={form.company_bin}
                                    onChange={handleFieldChange}
                                    fullWidth
                                    size="small"
                                    error={Boolean(fieldErrors.company_bin)}
                                    helperText={fieldErrors.company_bin || ''}
                                />

                                <TextField
                                    name="company_account"
                                    label={t("common.fields.settlementAccount")}
                                    value={form.company_account}
                                    onChange={handleFieldChange}
                                    fullWidth
                                    size="small"
                                    error={Boolean(fieldErrors.company_account)}
                                    helperText={fieldErrors.company_account || ''}
                                />

                                <TextField
                                    name="company_bik"
                                    label={t("common.fields.bik")}
                                    value={form.company_bik}
                                    onChange={handleFieldChange}
                                    fullWidth
                                    size="small"
                                    error={Boolean(fieldErrors.company_bik)}
                                    helperText={fieldErrors.company_bik || ''}
                                />

                                <TextField
                                    name="company_address"
                                    label={t("common.fields.companyAddress")}
                                    value={form.company_address}
                                    onChange={handleFieldChange}
                                    fullWidth
                                    size="small"
                                    multiline
                                    minRows={2}
                                    error={Boolean(fieldErrors.company_address)}
                                    helperText={fieldErrors.company_address || ''}
                                />
                            </>
                        )}
                    </Stack>
                </Box>
            </DialogContent>

            <DialogActions sx={{ px: 3, pb: 2 }}>
                <Button onClick={handleClose} disabled={loading}>
                    {t("common.actions.close")}
                </Button>

                {!createdInvite && (
                    <Button
                        variant="contained"
                        onClick={handleSubmit}
                        disabled={loading}
                    >
                        {loading ? t("common.actions.creating") : t("forwarders.invite.create")}
                    </Button>
                )}
            </DialogActions>
        </AppDialog>
    );
}
