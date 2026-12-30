import { useEffect, useState } from "react";
// React: useEffect, useState — локальное состояние, эффекты и мемоизация компонента
import { useTranslation } from "react-i18next";
// react-i18next: useTranslation — перевод подписей интерфейса
import { useNavigate } from "react-router-dom";
// react-router-dom: useNavigate — навигация и параметры маршрута
import { FormSkeleton } from '../../shared/ui/skeletons/FormSkeleton';
// FormSkeleton — дочерний компонент

import {
  Alert,
  Box,
  Button,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  IconButton,
  InputAdornment,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
// MUI: Alert, Box, Button, DialogActions, DialogContent, DialogContentText, DialogTitle,
//    IconButton, InputAdornment, MenuItem, Paper, Stack, TextField, Typography — готовые
//    элементы вёрстки
import Visibility from "@mui/icons-material/Visibility";
// Иконка Visibility из набора MUI
import VisibilityOff from "@mui/icons-material/VisibilityOff";
// Иконка VisibilityOff из набора MUI

import {
  DOCUMENT_ISSUED_BY_OPTIONS,
  initialProfileForm,
  mapProfileFormToChangedApi,
  mapProfileFromApi,
  validateProfileForm,
} from "../../features/profile-edit/profile-form.helpers";
// DOCUMENT_ISSUED_BY_OPTIONS, initialProfileForm, mapProfileFormToChangedApi,
//    mapProfileFromApi, validateProfileForm — из profile-form.helpers
import { getTodayDateInputValue } from "../../features/create-lead/lib/point-schedule.helpers";
// getTodayDateInputValue — из point-schedule.helpers
import {
  fetchCustomerProfile,
  updateCustomerProfile,
  uploadCustomerAvatar,
  deleteCustomerAvatar,
  deleteCustomerAccount,
  updateProfileDocuments,
  getLegalDocumentsApi,
} from "../../features/profile-edit/profile.api";
// fetchCustomerProfile, updateCustomerProfile, uploadCustomerAvatar, deleteCustomerAvatar,
//    deleteCustomerAccount, updateProfileDocuments, getLegalDocumentsApi — запросы к API
import { notifySuccess } from "../../shared/model/notifications.store";
// notifySuccess — глобальное состояние
import { useContractStore } from "../../shared/model/contract.store";
// useContractStore — глобальное состояние
import { getAuthLoginUrl } from "../../shared/api/api-client";
// getAuthLoginUrl — из api-client
import { isNative } from "../../shared/config/platform";
// isNative — из platform
import { useSessionStore } from "../../shared/model/session.store";
// useSessionStore — глобальное состояние
import { useFeatureFlagsStore } from "../../shared/model/feature-flags.store";
// useFeatureFlagsStore — глобальное состояние
import { clearUserHistory } from "../../shared/lib/user-history";
// clearUserHistory — из user-history
import {
  getAvatarFromUploadResponse,
  notifyProfilePhotoUpdated,
} from "../../widgets/customer-profile/model/profile-photo.helpers";
// getAvatarFromUploadResponse, notifyProfilePhotoUpdated — из profile-photo.helpers
import { ProfilePhotoUploader } from "../../widgets/customer-profile/ui/ProfilePhotoUploader";
// ProfilePhotoUploader — дочерний компонент
import { EmailVerificationStatus } from "../../widgets/customer-verification/ui/EmailVerificationStatus";
// import { TaxationRegimeInfo } from "../../shared/kgd-taxation/ui/TaxationRegimeInfo";
// import { getCurrentUserId } from "../../shared/helpers/current-user.helpers";
import { ProfileDocumentUpdateField } from "../../widgets/customer-profile/ui/ProfileDocumentUpdateField";
// ProfileDocumentUpdateField — дочерний компонент
import { ContractDocumentCard } from "../../widgets/customer-profile/ui/ContractDocumentCard";
// ContractDocumentCard — дочерний компонент
import { PageContainer } from "../../shared/ui/PageContainer";
// PageContainer — дочерний компонент
import { AppDialog } from "../../shared/ui/AppDialog";
// AppDialog — дочерний компонент

/**
 * Страница профиля.
 * @returns {JSX.Element}
 */
export function ProfilePage() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [form, setForm] = useState(initialProfileForm);
  const [errors, setErrors] = useState({});
  const [isSaving, setIsSaving] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [legalDocuments, setLegalDocuments] = useState([]);
  const [initialLoadedForm, setInitialLoadedForm] =
    useState(initialProfileForm);
  const [isProfileLoading, setIsProfileLoading] = useState(false);
  const [profileLoadError, setProfileLoadError] = useState("");
  const [profilePhoto, setProfilePhoto] = useState("");
  const [profilePhotoFile, setProfilePhotoFile] = useState(null);
  const [shouldDeleteProfilePhoto, setShouldDeleteProfilePhoto] =
    useState(false);

  const [isDeleteWarningOpen, setIsDeleteWarningOpen] = useState(false);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");
  const [isDeletePasswordVisible, setIsDeletePasswordVisible] =
    useState(false);
  const [isDeleteLoading, setIsDeleteLoading] = useState(false);
  const [deletePasswordError, setDeletePasswordError] = useState("");
  const [deleteConflictMessage, setDeleteConflictMessage] = useState("");

  const [profileDocumentFiles, setProfileDocumentFiles] = useState({
    registrationDocument: null,
    employerDocument: null,
  });

  const [profileDocumentErrors, setProfileDocumentErrors] = useState({
    registrationDocument: "",
    employerDocument: "",
  });

  const [profileDocumentInputKeys, setProfileDocumentInputKeys] = useState({
    registrationDocument: 0,
    employerDocument: 0,
  });

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((prevForm) => ({
      ...prevForm,
      [name]: value,
    }));

    setErrors((prevErrors) => ({
      ...prevErrors,
      [name]: "",
    }));

    setSubmitError("");
  }

  async function getProfileData(isCancelled) {
    try {
      setIsProfileLoading(true);
      setProfileLoadError("");

      const profile = await fetchCustomerProfile();
      const legalDocuments = await getLegalDocumentsApi();

      if (!isCancelled) {
        const mappedProfile = mapProfileFromApi(profile, legalDocuments);
        const avatar = profile?.avatar || "";

        setForm(mappedProfile);
        setInitialLoadedForm(mappedProfile);
        setLegalDocuments(legalDocuments);

        setProfilePhoto(avatar);
        setProfilePhotoFile(null);
        setShouldDeleteProfilePhoto(false);

        setProfileDocumentFiles({
          registrationDocument: null,
          employerDocument: null,
        });

        setProfileDocumentErrors({
          registrationDocument: "",
          employerDocument: "",
        });

        setProfileDocumentInputKeys({
          registrationDocument: 0,
          employerDocument: 0,
        });

        setErrors({});
        setSubmitError("");
      }
    } catch (error) {
      if (!isCancelled) {
        setProfileLoadError(
          error.response?.data?.message ||
            error.message ||
            t("profile.load.failed"),
        );
      }
    } finally {
      if (!isCancelled) {
        setIsProfileLoading(false);
      }
    }
  }

  function validateProfileDocumentFile(file) {
    if (!file) {
      return "";
    }

    const maxSizeMb = 10;
    const maxSizeBytes = maxSizeMb * 1024 * 1024;

    const allowedTypes = ["application/pdf", "image/jpeg", "image/png"];

    const allowedExtensions = ["pdf", "jpg", "jpeg", "png"];

    const fileExtension = String(file.name || "")
      .split(".")
      .pop()
      ?.toLowerCase();

    const hasAllowedType = allowedTypes.includes(file.type);
    const hasAllowedExtension = allowedExtensions.includes(fileExtension);

    if (!hasAllowedType && !hasAllowedExtension) {
      return t("profile.documents.allowedTypes");
    }

    if (file.size > maxSizeBytes) {
      return t("profile.documents.maxSize", { size: maxSizeMb });
    }

    return "";
  }

  function handleProfileDocumentChange(fieldName, file) {
    const validationError = validateProfileDocumentFile(file);

    if (validationError) {
      setProfileDocumentFiles((prevFiles) => ({
        ...prevFiles,
        [fieldName]: null,
      }));

      setProfileDocumentErrors((prevErrors) => ({
        ...prevErrors,
        [fieldName]: validationError,
      }));

      setProfileDocumentInputKeys((prevKeys) => ({
        ...prevKeys,
        [fieldName]: prevKeys[fieldName] + 1,
      }));

      return;
    }

    setProfileDocumentFiles((prevFiles) => ({
      ...prevFiles,
      [fieldName]: file,
    }));

    setProfileDocumentErrors((prevErrors) => ({
      ...prevErrors,
      [fieldName]: "",
    }));

    setSubmitError("");
  }

  function handleCancelProfileDocumentChange(fieldName) {
    setProfileDocumentFiles((prevFiles) => ({
      ...prevFiles,
      [fieldName]: null,
    }));

    setProfileDocumentErrors((prevErrors) => ({
      ...prevErrors,
      [fieldName]: "",
    }));

    setProfileDocumentInputKeys((prevKeys) => ({
      ...prevKeys,
      [fieldName]: prevKeys[fieldName] + 1,
    }));

    setSubmitError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const nextErrors = validateProfileForm(form, initialLoadedForm);

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    const payload = mapProfileFormToChangedApi(form, initialLoadedForm);

    const hasProfileChanges = Object.keys(payload).length > 0;
    const hasPhotoUpload = Boolean(profilePhotoFile);
    const hasPhotoDelete = shouldDeleteProfilePhoto;

    const hasDocumentUploads = Boolean(
      profileDocumentFiles.registrationDocument ||
      profileDocumentFiles.employerDocument,
    );

    const hasDocumentErrors = Boolean(
      profileDocumentErrors.registrationDocument ||
      profileDocumentErrors.employerDocument,
    );

    if (hasDocumentErrors) {
      return;
    }

    if (
      !hasProfileChanges &&
      !hasPhotoUpload &&
      !hasPhotoDelete &&
      !hasDocumentUploads
    ) {
      setSubmitError(t("profile.save.noChanges"));
      return;
    }

    try {
      setIsSaving(true);
      setSubmitError("");

      if (hasProfileChanges) {
        await updateCustomerProfile(payload);
      }

      let nextAvatar = profilePhoto;

      if (hasPhotoDelete) {
        await deleteCustomerAvatar();

        nextAvatar = "";

        notifyProfilePhotoUpdated("");
      }

      if (hasPhotoUpload) {
        const uploadResponse = await uploadCustomerAvatar(profilePhotoFile);
        const updatedProfile = await fetchCustomerProfile();

        nextAvatar =
          updatedProfile?.avatar ||
          getAvatarFromUploadResponse(uploadResponse, profilePhoto);

        notifyProfilePhotoUpdated(nextAvatar);
      }

      if (hasDocumentUploads) {
        await updateProfileDocuments({
          registrationDocumentFile: profileDocumentFiles.registrationDocument,
          employerDocumentFile: profileDocumentFiles.employerDocument,
        });
      }

      const nextInitialForm = {
        ...form,
        currentPassword: "",
        newPassword: "",
        newPasswordConfirm: "",
      };

      setInitialLoadedForm(nextInitialForm);
      setProfilePhoto(nextAvatar);
      setProfilePhotoFile(null);
      setShouldDeleteProfilePhoto(false);
      setForm(nextInitialForm);

      setProfileDocumentFiles({
        registrationDocument: null,
        employerDocument: null,
      });

      setProfileDocumentErrors({
        registrationDocument: "",
        employerDocument: "",
      });

      setProfileDocumentInputKeys((prevKeys) => ({
        registrationDocument: prevKeys.registrationDocument + 1,
        employerDocument: prevKeys.employerDocument + 1,
      }));

      await getProfileData();

      notifySuccess(t("profile.save.success"));
    } catch (error) {
      setSubmitError(
        error.response?.data?.message ||
          error.response?.data?.error ||
          error.message ||
          t("profile.save.failed"),
      );
    } finally {
      setIsSaving(false);
    }
  }

  function handleOpenDeleteWarning() {
    setDeleteConflictMessage("");
    setIsDeleteWarningOpen(true);
  }

  function handleCloseDeleteWarning() {
    setIsDeleteWarningOpen(false);
  }

  function handleProceedToDeleteConfirm() {
    setIsDeleteWarningOpen(false);
    setDeletePassword("");
    setDeletePasswordError("");
    setIsDeletePasswordVisible(false);
    setIsDeleteConfirmOpen(true);
  }

  function handleCloseDeleteConfirm() {
    if (isDeleteLoading) {
      return;
    }

    setIsDeleteConfirmOpen(false);
    setDeletePassword("");
    setDeletePasswordError("");
  }

  async function handleConfirmDeleteAccount() {
    try {
      setIsDeleteLoading(true);
      setDeletePasswordError("");

      await deleteCustomerAccount(deletePassword);

      clearUserHistory();

      if (isNative) {
        useSessionStore.getState().clearSession();
        useFeatureFlagsStore.getState().reset();
        setIsDeleteConfirmOpen(false);
        navigate("/auth/login", { replace: true });

        return;
      }

      window.location.replace(getAuthLoginUrl());
    } catch (error) {
      if (error.response?.status === 409) {
        setIsDeleteConfirmOpen(false);
        setDeleteConflictMessage(
          error.response?.data?.message ||
            t("profile.delete.failedActiveDeals"),
        );
      } else {
        setDeletePasswordError(
          error.response?.data?.message ||
            error.message ||
            t("profile.delete.failed"),
        );
      }
    } finally {
      setIsDeleteLoading(false);
    }
  }

  useEffect(() => {
    let isCancelled = false;

    async function loadProfile() {
      await getProfileData(isCancelled);
    }

    loadProfile();

    return () => {
      isCancelled = true;
    };
  }, []);

  useEffect(() => {
    // No-ops unless the contract gate was suspended for this visit (i.e. the
    // user arrived here via the missing-fields signing error's link) — see
    // contract.store.js. Runs on unmount, i.e. when navigating away from
    // /customer/profile, and re-triggers a contract check so a re-attempt at
    // signing reflects the just-saved profile data immediately.
    return () => {
      useContractStore.getState().resumeGateAfterProfile();
    };
  }, []);

  return (
    <PageContainer>
      <Paper
        component="form"
        onSubmit={handleSubmit}
        sx={{
          p: {
            xs: 2,
            sm: 3,
          },
          borderRadius: 3,
        }}
      >
        <Stack spacing={3}>
          <Box>
            <Typography variant="h6" fontWeight={600}>
              {t("profile.title")}
            </Typography>

            <Typography color="text.secondary" fontSize={14}>
              {t("profile.sections.companySubtitle")}
            </Typography>
          </Box>

          {profileLoadError && (
            <Alert severity="error">{profileLoadError}</Alert>
          )}

          {submitError && <Alert severity="error">{submitError}</Alert>}

          <EmailVerificationStatus />

          {/* <TaxationRegimeInfo role="customer" entityId={getCurrentUserId()} /> */}

          <ProfilePhotoUploader
            value={profilePhoto}
            disabled={isSaving || isProfileLoading}
            isLoading={isProfileLoading}
            onChange={(nextPhoto, file) => {
              setProfilePhoto(nextPhoto);
              setProfilePhotoFile(file);
              setShouldDeleteProfilePhoto(false);
              setSubmitError("");
            }}
            onRemove={() => {
              setProfilePhoto("");
              setProfilePhotoFile(null);
              setShouldDeleteProfilePhoto(true);
              setSubmitError("");
            }}
          />

          {/* При загрузке рисуем поля формы, которые сейчас заполнятся
              данными профиля. */}
          {isProfileLoading ? (
            <FormSkeleton fields={6} />
          ) : (
            <>
              <Stack spacing={2}>
                <Typography fontWeight={600}>{t("profile.sections.company")}</Typography>

                <TextField
                  name="fullName"
                  label={t("common.fields.name")}
                  value={form.fullName}
                  onChange={handleChange}
                  error={Boolean(errors.fullName)}
                  helperText={errors.fullName}
                  fullWidth
                />

                <TextField
                  name="bin"
                  label={t("common.fields.bin")}
                  value={form.bin}
                  onChange={handleChange}
                  error={Boolean(errors.bin)}
                  helperText={errors.bin}
                  fullWidth
                />

                <TextField
                  name="bik"
                  label={t("common.fields.bik")}
                  value={form.bik}
                  onChange={handleChange}
                  error={Boolean(errors.bik)}
                  helperText={errors.bik}
                  fullWidth
                />

                <TextField
                  name="accountNumber"
                  label={t("common.fields.iik")}
                  value={form.accountNumber}
                  onChange={handleChange}
                  error={Boolean(errors.accountNumber)}
                  helperText={errors.accountNumber}
                  fullWidth
                />

                <TextField
                  name="legalAddress"
                  label={t("common.fields.legalAddress")}
                  value={form.legalAddress}
                  onChange={handleChange}
                  error={Boolean(errors.legalAddress)}
                  helperText={errors.legalAddress}
                  fullWidth
                />
              </Stack>

              <Stack spacing={2}>
                <Typography fontWeight={600}>{t("common.fields.contactPerson")}</Typography>

                <TextField
                  name="personFio"
                  label={t("common.fields.fullName")}
                  value={form.personFio}
                  onChange={handleChange}
                  fullWidth
                />

                <TextField
                  name="personPhone"
                  label={t("common.fields.phone")}
                  value={form.personPhone}
                  onChange={handleChange}
                  fullWidth
                />

                <TextField
                  name="personEmail"
                  label="Email"
                  value={form.personEmail}
                  onChange={handleChange}
                  error={Boolean(errors.personEmail)}
                  helperText={errors.personEmail}
                  fullWidth
                />

                <TextField
                  name="personIin"
                  label={t("common.fields.iin")}
                  value={form.personIin}
                  onChange={handleChange}
                  error={Boolean(errors.personIin)}
                  helperText={errors.personIin}
                  fullWidth
                />
              </Stack>

              <Stack spacing={2}>
                <Typography fontWeight={600}>{t("profile.sections.password")}</Typography>

                <TextField
                  name="profileCurrentPassword"
                  label={t("profile.password.current")}
                  type="password"
                  value={form.currentPassword}
                  onChange={(event) => {
                    handleChange({
                      target: {
                        name: "currentPassword",
                        value: event.target.value,
                      },
                    });
                  }}
                  error={Boolean(errors.currentPassword)}
                  helperText={errors.currentPassword}
                  fullWidth
                  autoComplete="new-password"
                  inputProps={{
                    autoComplete: "new-password",
                    readOnly: true,
                    onFocus: (event) => {
                      event.target.removeAttribute("readonly");
                    },
                  }}
                />

                <TextField
                  name="newPassword"
                  label={t("profile.password.new")}
                  type="password"
                  value={form.newPassword}
                  onChange={handleChange}
                  error={Boolean(errors.newPassword)}
                  helperText={errors.newPassword}
                  fullWidth
                  autoComplete="new-password"
                  inputProps={{
                    autoComplete: "new-password",
                  }}
                />

                <TextField
                  name="newPasswordConfirm"
                  label={t("profile.password.repeatNew")}
                  type="password"
                  value={form.newPasswordConfirm}
                  onChange={handleChange}
                  error={Boolean(errors.newPasswordConfirm)}
                  helperText={errors.newPasswordConfirm}
                  fullWidth
                  autoComplete="new-password"
                  inputProps={{
                    autoComplete: "new-password",
                  }}
                />
              </Stack>

              <Stack spacing={2}>
                <Typography fontWeight={600}>{t("common.fields.document")}</Typography>

                <TextField
                  name="documentNumber"
                  label={t("common.fields.documentNumber")}
                  value={form.documentNumber}
                  onChange={handleChange}
                  error={Boolean(errors.documentNumber)}
                  helperText={errors.documentNumber}
                  fullWidth
                />

                <TextField
                  name="issueCountry"
                  label={t("common.fields.issuingCountry")}
                  value={form.issueCountry}
                  onChange={handleChange}
                  error={Boolean(errors.issueCountry)}
                  helperText={errors.issueCountry}
                  fullWidth
                />

                <TextField
                  name="documentIssueDate"
                  label={t("profile.documents.issuedAt")}
                  type="date"
                  value={form.documentIssueDate}
                  onChange={handleChange}
                  error={Boolean(errors.documentIssueDate)}
                  helperText={errors.documentIssueDate}
                  fullWidth
                  slotProps={{
                    inputLabel: { shrink: true },
                    htmlInput: { max: getTodayDateInputValue() },
                  }}
                />

                <TextField
                  select
                  name="documentIssuedBy"
                  label={t("profile.documents.issuedBy")}
                  value={form.documentIssuedBy}
                  onChange={handleChange}
                  error={Boolean(errors.documentIssuedBy)}
                  helperText={errors.documentIssuedBy}
                  fullWidth
                >
                  {DOCUMENT_ISSUED_BY_OPTIONS.map((option) => (
                    <MenuItem key={option} value={option}>
                      {option}
                    </MenuItem>
                  ))}
                </TextField>
              </Stack>

              <Stack spacing={2}>
                <Box>
                  <Typography fontWeight={600}>
                    {t("profile.sections.documents")}
                  </Typography>
                </Box>

                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: {
                      xs: "1fr",
                      md: "1fr 1fr",
                    },
                    gap: 1,
                  }}
                >
                  <ProfileDocumentUpdateField
                    label={t("profile.documents.legalEntity")}
                    currentDocument={form.registrationDocument}
                    file={profileDocumentFiles.registrationDocument}
                    inputKey={profileDocumentInputKeys.registrationDocument}
                    error={profileDocumentErrors.registrationDocument}
                    disabled={isSaving || isProfileLoading}
                    onChange={(file) =>
                      handleProfileDocumentChange("registrationDocument", file)
                    }
                    onCancel={() =>
                      handleCancelProfileDocumentChange("registrationDocument")
                    }
                  />
                  <ProfileDocumentUpdateField
                    label={t("profile.documents.employment")}
                    currentDocument={form.employerDocument}
                    file={profileDocumentFiles.employerDocument}
                    inputKey={profileDocumentInputKeys.employerDocument}
                    error={profileDocumentErrors.employerDocument}
                    disabled={isSaving || isProfileLoading}
                    onChange={(file) =>
                      handleProfileDocumentChange("employerDocument", file)
                    }
                    onCancel={() =>
                      handleCancelProfileDocumentChange("employerDocument")
                    }
                  />

                  <ContractDocumentCard documents={legalDocuments} />
                </Box>
              </Stack>
            </>
          )}

          <Box>
            <Button
              type="submit"
              variant="contained"
              disabled={isSaving || isProfileLoading}
            >
              {isSaving ? t("common.actions.saving") : t("common.actions.save")}
            </Button>
          </Box>
        </Stack>
      </Paper>

      <Paper sx={{ p: { xs: 2, md: 3 }, mt: 3 }}>
        <Stack spacing={2}>
          <Typography variant="body2" color="text.secondary">
            {t("profile.delete.warningFull")}
          </Typography>

          {deleteConflictMessage && (
            <Alert severity="error">{deleteConflictMessage}</Alert>
          )}

          <Box>
            <Button
              color="error"
              variant="outlined"
              onClick={handleOpenDeleteWarning}
            >
              {t("profile.delete.action")}
            </Button>
          </Box>
        </Stack>
      </Paper>

      <AppDialog open={isDeleteWarningOpen} onClose={handleCloseDeleteWarning}>
        <DialogTitle>{t("profile.sections.deleteAccount")}</DialogTitle>

        <DialogContent>
          <DialogContentText>
            {t("profile.delete.warning")}
          </DialogContentText>
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={handleCloseDeleteWarning}>{t("common.actions.cancel")}</Button>

          <Button
            color="error"
            variant="contained"
            onClick={handleProceedToDeleteConfirm}
          >
            {t("common.actions.continue")}
          </Button>
        </DialogActions>
      </AppDialog>

      <AppDialog open={isDeleteConfirmOpen} onClose={handleCloseDeleteConfirm}>
        <DialogTitle>{t("profile.delete.confirmTitle")}</DialogTitle>

        <DialogContent>
          <DialogContentText sx={{ mb: 2 }}>
            {t("profile.delete.passwordPrompt")}
          </DialogContentText>

          <TextField
            autoFocus
            fullWidth
            label={t("common.fields.password")}
            type={isDeletePasswordVisible ? "text" : "password"}
            value={deletePassword}
            onChange={(event) => {
              setDeletePassword(event.target.value);
              setDeletePasswordError("");
            }}
            error={Boolean(deletePasswordError)}
            helperText={deletePasswordError}
            disabled={isDeleteLoading}
            autoComplete="current-password"
            slotProps={{
              input: {
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() =>
                        setIsDeletePasswordVisible((value) => !value)
                      }
                      edge="end"
                    >
                      {isDeletePasswordVisible ? (
                        <VisibilityOff />
                      ) : (
                        <Visibility />
                      )}
                    </IconButton>
                  </InputAdornment>
                ),
              },
            }}
          />
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={handleCloseDeleteConfirm} disabled={isDeleteLoading}>
            {t("common.actions.cancel")}
          </Button>

          <Button
            color="error"
            variant="contained"
            onClick={handleConfirmDeleteAccount}
            disabled={isDeleteLoading || !deletePassword}
          >
            {isDeleteLoading ? t("common.actions.deleting") : t("profile.delete.action")}
          </Button>
        </DialogActions>
      </AppDialog>
    </PageContainer>
  );
}
