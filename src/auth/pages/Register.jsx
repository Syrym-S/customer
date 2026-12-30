import AuthHeader from "../shared/AuthHeader";
// AuthHeader — дочерний компонент
import { useAuthTranslation } from "../i18n/useAuthTranslation";
// useAuthTranslation — хук с логикой этого экрана
import FormButton from "../shared/FormButton";
// FormButton — дочерний компонент
import RegistrationLanguageSelect from "../shared/RegistrationLanguageSelect";
// RegistrationLanguageSelect — дочерний компонент
import i18n from "../i18n";
// i18n — вспомогательная функция модуля
import FormInput from "../shared/FormInput";
// FormInput — дочерний компонент
import {
  Box,
  Divider,
  Alert,
  CircularProgress,
  IconButton,
  MenuItem,
} from "@mui/material";
// MUI: Box, Divider, Alert, CircularProgress, IconButton, MenuItem — готовые элементы
//    вёрстки
import { Link, useNavigate } from "react-router-dom";
// react-router-dom: Link, useNavigate — навигация и параметры маршрута
import AuthLayout from "../components/AuthLayout";
// AuthLayout — дочерний компонент
import { DocumentUploadField } from "../shared/DocumentUploadField";
// DocumentUploadField — дочерний компонент
import { getSelectedFile } from "../shared/document-upload-file.helpers";
// getSelectedFile — из document-upload-file.helpers
import { normalizeBackendParams } from "../shared/backend-validation-error.helpers";
// normalizeBackendParams — из backend-validation-error.helpers
import { useState, useEffect } from "react";
// React: useState, useEffect — локальное состояние, эффекты и мемоизация компонента
import { getClaimInfoApi, registerRequest } from "../api/auth";
// getClaimInfoApi, registerRequest — из auth
import { useRegister } from "../context/InviteContext";
// useRegister — из InviteContext
import { useForm, Controller } from "react-hook-form";
// react-hook-form: useForm, Controller — форма и её валидация
import { useLocation } from "react-router-dom";
// react-router-dom: useLocation — навигация и параметры маршрута
import { isStaging } from "../api/client";
// isStaging — из client
import { formatPhoneInput } from "../shared/phone-format.helpers";
// formatPhoneInput — из phone-format.helpers
import { passwordPatternRule } from "../shared/password-validation.helpers";
// passwordPatternRule — из password-validation.helpers
import { NotRegisteredModal } from "../shared/NotRegisteredModal";
// NotRegisteredModal — дочерний компонент
import {
  getVerifyRegistered,
  getSupportContacts,
  getRegistrationNotVerifiedError,
} from "../shared/verify-registered.helpers";
// getVerifyRegistered, getSupportContacts, getRegistrationNotVerifiedError — из
//    verify-registered.helpers
import {
  DOCUMENT_ISSUED_BY_OPTIONS,
  getTodayDateInputValue,
  validateNotAfterToday,
} from "../shared/identity-document.helpers";
// DOCUMENT_ISSUED_BY_OPTIONS, getTodayDateInputValue, validateNotAfterToday — из
//    identity-document.helpers
import { isNative } from "../../shared/config/platform";
// isNative — из platform
import { useSessionStore } from "../../shared/model/session.store";
// useSessionStore — глобальное состояние

const NATIVE_HOME_ROUTE = "/customer";
const NATIVE_LOGIN_ROUTE = "/auth/login";

const REGISTRATION_DOCUMENT_NAME = "Документ о регистрации юридического лица";

const EMPLOYER_DOCUMENT_NAME =
  "Документ о трудоустройстве сотрудника с правом подписи или приказ о назначении первого руководителя";

// Fail-open: only an explicit `false` hides the documents block.
const isRegistrationDocumentsEnabled =
  window?.APP_DATA?.features?.registration_documents !== false;

/**
 * Компонент Register.
 * @returns {JSX.Element}
 */
export default function Register() {
  const { t } = useAuthTranslation();
  const navigate = useNavigate();
  const { invite } = useRegister();
  const { search } = useLocation();

  const claimCode = new URLSearchParams(search).get("claim");

  // const [valuesFromInviteLink, setValuesFromInviteLink] = useState(null);
  const [error, setErrorMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isNotRegisteredOpen, setIsNotRegisteredOpen] = useState(false);
  const [support, setSupport] = useState(null);
  const [fileInputKeys, setFileInputKeys] = useState({
    registration_document: 0,
    signer_authority_document: 0,
  });

  const {
    register,
    handleSubmit,
    watch,
    reset,
    setValue,
    setError,
    control,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      company_name: "",
      company_bin: "",
      company_bik: "",
      bank_name: "",
      company_account: "",
      company_address: "",
      person_fio: "",
      person_phone: "",
      person_iin: "",
      person_document_number: "",
      person_issue_country: "",
      person_document_issue_date: "",
      person_document_issued_by: "",
      registration_document: null,
      signer_authority_document: null,
      email: "",
      password: "",
      password_confirm: "",
      language: i18n.language,
    },
  });

  const password = watch("password");
  const company_name = watch("company_name");
  const bin = watch("company_bin");
  const email = watch("email");
  const registrationDocument = watch("registration_document");
  const signerAuthorityDocument = watch("signer_authority_document");
  const registrationDocumentFile = getSelectedFile(registrationDocument);
  const signerAuthorityDocumentFile = getSelectedFile(signerAuthorityDocument);

  const BACKEND_FIELD_MAP = {
    company_name: {
      field: "company_name",
      message: "Проверьте название компании",
    },
    company_bin: { field: "company_bin", message: "БИН указан некорректно" },
    company_bik: { field: "company_bik", message: "БИК указан некорректно" },
    bank_name: { field: "bank_name", message: "Проверьте название банка" },
    company_account: {
      field: "company_account",
      message: "Проверьте правильность ИИК",
    },
    company_address: {
      field: "company_address",
      message: "Проверьте адрес компании",
    },
    person_fio: { field: "person_fio", message: "Проверьте корректность ФИО" },
    person_phone: {
      field: "person_phone",
      message: "Проверьте номер телефона",
    },
    person_iin: { field: "person_iin", message: "ИИН указан некорректно" },
    person_document_number: {
      field: "person_document_number",
      message: "Проверьте номер документа",
    },
    person_issue_country: {
      field: "person_issue_country",
      message: "Укажите страну выдачи документа",
    },
    person_document_issue_date: {
      field: "person_document_issue_date",
      message: "Проверьте дату выдачи документа",
    },
    person_document_issued_by: {
      field: "person_document_issued_by",
      message: "Укажите, кем выдан документ",
    },
    email: { field: "email", message: "Проверьте правильность email" },
    password: { field: "password", message: "Проверьте пароль" },
    password_confirm: {
      field: "password_confirm",
      message: "Проверьте подтверждение пароля",
    },
    registration_document: {
      field: "registration_document",
      message: "Проверьте загруженный документ о регистрации",
    },
    employer_document: {
      field: "signer_authority_document",
      message: "Проверьте загруженный документ о праве подписи",
    },
  };

  function handleRemoveFile(fieldName) {
    setValue(fieldName, null, {
      shouldDirty: true,
      shouldValidate: true,
    });

    setFileInputKeys((prev) => ({
      ...prev,
      [fieldName]: prev[fieldName] + 1,
    }));
  }

  const onSubmit = async (data) => {
    setErrorMessage("");

    try {
      const registrationDocumentFile = getSelectedFile(
        data.registration_document,
      );

      const employerDocumentFile = getSelectedFile(
        data.signer_authority_document,
      );

      const payload = new FormData();

      payload.append("company_name", data.company_name);
      payload.append("company_bin", data.company_bin);
      payload.append("company_address", data.company_address);
      payload.append("person_fio", data.person_fio);
      payload.append("person_phone", data.person_phone);
      payload.append("person_iin", data.person_iin);
      payload.append("person_document_number", data.person_document_number);
      payload.append("person_issue_country", data.person_issue_country);
      payload.append(
        "person_document_issue_date",
        data.person_document_issue_date,
      );
      payload.append(
        "person_document_issued_by",
        data.person_document_issued_by,
      );
      payload.append("email", data.email);
      payload.append("language", data.language);
      payload.append("password", data.password);
      payload.append("password_confirm", data.password_confirm);

      if (invite) {
        payload.append("invite", invite);
      }

      if (data.company_bik) {
        payload.append("company_bik", data.company_bik);
      }

      if (data.bank_name) {
        payload.append("bank_name", data.bank_name);
      }

      if (data.company_account) {
        payload.append("company_account", data.company_account);
      }

      if (registrationDocumentFile) {
        payload.append(
          "registration_document",
          registrationDocumentFile,
          registrationDocumentFile.name,
        );
        payload.append(
          "registration_document_name",
          REGISTRATION_DOCUMENT_NAME,
        );
      }

      if (employerDocumentFile) {
        payload.append(
          "employer_document",
          employerDocumentFile,
          employerDocumentFile.name,
        );
        payload.append("employer_document_name", EMPLOYER_DOCUMENT_NAME);
      }

      const res = await registerRequest(payload, window?.APP_DATA?.nonce);

      if (res.data?.error) {
        throw new Error(res.data.error);
      }

      if (!getVerifyRegistered(res)) {
        setSupport(getSupportContacts(res));
        setIsNotRegisteredOpen(true);
        return;
      }

      if (isNative) {
        const isSessionSaved = useSessionStore
          .getState()
          .setSession(res?.data);

        navigate(isSessionSaved ? NATIVE_HOME_ROUTE : NATIVE_LOGIN_ROUTE, {
          replace: true,
        });

        return;
      }

      window.location.href = isStaging ? "/staging/customer" : "/customer";
    } catch (e) {
      const notVerifiedSupport = getRegistrationNotVerifiedError(e);

      if (notVerifiedSupport) {
        setSupport(notVerifiedSupport);
        setIsNotRegisteredOpen(true);
        return;
      }

      const ulStatus = e?.response?.data?.ul_status;

      if (ulStatus) {
        if (ulStatus === "pending") {
          setErrorMessage(
            "Не удалось найти организацию по указанному БИН. Проверьте правильность БИН и повторите попытку.",
          );
        } else if (ulStatus === "unknown") {
          setErrorMessage(
            "Сервис проверки документов временно недоступен. Попробуйте позже.",
          );
        } else {
          setErrorMessage(
            "Не удалось проверить организацию. Попробуйте позже.",
          );
        }
        return;
      }

      if (e?.response?.data?.error === "Company exists") {
        setError("company_bin", {
          type: "server",
          message: "Компания с таким БИН уже зарегистрирована",
        });
        setErrorMessage("Проверьте БИН — компания уже зарегистрирована");
        return;
      }

      if (e?.response?.data?.error === "User exists") {
        setErrorMessage("Пользователь с таким email уже зарегистрирован");
        return;
      }

      if (
        e?.response?.data?.error ===
        "Registration document (file + name) is required"
      ) {
        setError(BACKEND_FIELD_MAP.registration_document.field, {
          type: "server",
          message: "Загрузите документ",
        });
        setError(BACKEND_FIELD_MAP.employer_document.field, {
          type: "server",
          message: "Загрузите документ",
        });
        setErrorMessage("Необходимо загрузить документ о регистрации");
        return;
      }

      const params = e?.response?.data?.data?.params;
      const paramEntries = normalizeBackendParams(params);

      const unmatchedMessages = [];
      let matchedAny = false;

      paramEntries.forEach(({ fieldName, backendMessage }) => {
        const mapping = BACKEND_FIELD_MAP[fieldName];
        if (mapping) {
          matchedAny = true;
          setError(mapping.field, {
            type: "server",
            message: mapping.message,
          });
        } else {
          unmatchedMessages.push(backendMessage || fieldName);
        }
      });

      if (matchedAny && unmatchedMessages.length === 0) {
        setErrorMessage("Проверьте выделенные поля");
      } else if (matchedAny) {
        setErrorMessage({
          key: "Проверьте выделенные поля. Также: {{messages}}",
          values: { messages: unmatchedMessages },
        });
      } else if (unmatchedMessages.length > 0) {
        setErrorMessage(unmatchedMessages.join(", "));
      } else {
        setErrorMessage(
          e?.response?.data?.message ||
            e?.response?.data?.error ||
            e?.message ||
            "Ошибка регистрации",
        );
      }
    }
  };

  const fetchClaimInfo = async () => {
    if (!claimCode) {
      return;
    }

    try {
      setIsLoading(true);

      const response = await getClaimInfoApi(claimCode);

      const data = response.data;

      reset({
        company_name: data.company_name ?? "",
        company_bin: data.company_bin ?? "",
        company_bik: data.company_bik ?? "",
        bank_name: data.bank_name ?? "",
        company_account: data.company_account ?? "",
        company_address: data.company_address ?? "",
        person_fio: data?.person?.person_fio ?? "",
        person_phone: data?.person?.person_phone ?? "",
        person_iin: data?.person?.person_iin ?? "",
        person_document_number: "",
        person_issue_country: "",
        person_document_issue_date: "",
        person_document_issued_by: "",
        registration_document: null,
        signer_authority_document: null,
        email: data?.person?.email ?? "",
        password: "",
        password_confirm: "",
        language: i18n.language,
      });
    } catch (e) {
      setErrorMessage(
        e?.response?.data?.error ||
          e?.response?.data?.message ||
          e?.message ||
          "Ошибка c получением claim code",
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchClaimInfo();
  }, [claimCode]);

  return (
    <AuthLayout>
      <NotRegisteredModal open={isNotRegisteredOpen} support={support} />

      <AuthHeader
        languageSelect={<RegistrationLanguageSelect control={control} />}
        titleSx={{ fontSize: { xs: "1.5rem", md: "1.5rem" } }}
      >
        {t("Регистрация")}
        {isLoading && <CircularProgress size={16} sx={{ pl: 2 }} />}
      </AuthHeader>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {t(error)}
        </Alert>
      )}

      <Box component="form" onSubmit={handleSubmit(onSubmit)}>
        <FormInput
          fullWidth
          label={t("БИН")}
          placeholder="210540012345"
          margin="normal"
          error={!!errors.company_bin}
          helperText={t(errors.company_bin?.message)}
          {...register("company_bin", {
            required: "Введите БИН",
            minLength: {
              value: 12,
              message: "БИН должен содержать 12 цифр",
            },
            maxLength: {
              value: 12,
              message: "БИН должен содержать 12 цифр",
            },
          })}
          slotProps={{
            inputLabel: {
              shrink: bin ? true : undefined,
            },
          }}
        />

        <FormInput
          fullWidth
          label={t("Название компании")}
          placeholder={t("ТОО «Алтын Жол Логистик»")}
          margin="normal"
          error={!!errors.company_name}
          helperText={t(errors.company_name?.message)}
          {...register("company_name", {
            required: "Введите название компании",
          })}
          slotProps={{
            inputLabel: {
              shrink: company_name ? true : undefined,
            },
          }}
        />

        <FormInput
          fullWidth
          label={t("Юридический адрес")}
          placeholder={t("г. Алматы, ул. Абая, д. 10, оф. 5")}
          margin="normal"
          error={!!errors.company_address}
          helperText={t(errors.company_address?.message)}
          {...register("company_address", {
            required: "Введите юридический адрес",
          })}
        />

        <FormInput
          fullWidth
          label={t("Банк")}
          placeholder={t("АО «Пример Банк»")}
          margin="normal"
          error={!!errors.bank_name}
          helperText={t(errors.bank_name?.message)}
          {...register("bank_name")}
        />

        <FormInput
          fullWidth
          label={t("БИК")}
          placeholder="BANKKZKX"
          margin="normal"
          error={!!errors.company_bik}
          helperText={t(errors.company_bik?.message)}
          {...register("company_bik")}
        />

        <FormInput
          fullWidth
          label={t("ИИК (расчётный счёт)")}
          placeholder="KZ123456789012345678"
          margin="normal"
          error={!!errors.company_account}
          helperText={t(errors.company_account?.message)}
          {...register("company_account")}
        />

        <FormInput
          fullWidth
          label={t("ФИО")}
          placeholder={t("Нурланов Ерлан Серикович")}
          margin="normal"
          error={!!errors.person_fio}
          helperText={t(errors.person_fio?.message)}
          {...register("person_fio", {
            required: "Введите ФИО",
          })}
        />

        <FormInput
          fullWidth
          label={t("ИИН")}
          placeholder="900115300123"
          margin="normal"
          error={!!errors.person_iin}
          helperText={t(errors.person_iin?.message)}
          {...register("person_iin", {
            required: "Введите ИИН",
            minLength: {
              value: 12,
              message: "ИИН должен содержать 12 цифр",
            },
            maxLength: {
              value: 12,
              message: "ИИН должен содержать 12 цифр",
            },
            pattern: {
              value: /^[0-9]{12}$/,
              message: "ИИН должен содержать только 12 цифр",
            },
          })}
        />

        <FormInput
          fullWidth
          label={t("Номер документа")}
          placeholder="012345678"
          margin="normal"
          error={!!errors.person_document_number}
          helperText={t(errors.person_document_number?.message)}
          {...register("person_document_number", {
            required: "Введите номер документа",
          })}
        />

        <FormInput
          fullWidth
          label={t("Страна документа")}
          placeholder="KZ"
          margin="normal"
          error={!!errors.person_issue_country}
          helperText={t(errors.person_issue_country?.message)}
          {...register("person_issue_country", {
            required: "Введите страну документа",
          })}
        />

        <FormInput
          fullWidth
          type="date"
          label={t("Когда выдан документ")}
          margin="normal"
          error={!!errors.person_document_issue_date}
          helperText={t(errors.person_document_issue_date?.message)}
          {...register("person_document_issue_date", {
            required: "Укажите дату выдачи документа",
            validate: validateNotAfterToday,
          })}
          slotProps={{
            inputLabel: {
              shrink: true,
            },
            htmlInput: {
              max: getTodayDateInputValue(),
            },
          }}
        />

        <Controller
          name="person_document_issued_by"
          control={control}
          rules={{ required: "Укажите, кем выдан документ" }}
          render={({ field }) => (
            <FormInput
              select
              fullWidth
              label={t("Кем выдан документ")}
              margin="normal"
              error={!!errors.person_document_issued_by}
              helperText={t(errors.person_document_issued_by?.message)}
              inputRef={field.ref}
              name={field.name}
              value={field.value}
              onBlur={field.onBlur}
              onChange={field.onChange}
            >
              {DOCUMENT_ISSUED_BY_OPTIONS.map((option) => (
                <MenuItem key={option} value={option}>
                  {t(option)}
                </MenuItem>
              ))}
            </FormInput>
          )}
        />

        {isRegistrationDocumentsEnabled && (
          <>
            <DocumentUploadField
              label={t(REGISTRATION_DOCUMENT_NAME)}
              file={registrationDocumentFile}
              inputKey={fileInputKeys.registration_document}
              error={errors.registration_document?.message}
              inputProps={register("registration_document", {
                required: "Загрузите документ о регистрации юридического лица",
              })}
              onRemove={() => handleRemoveFile("registration_document")}
            />

            <DocumentUploadField
              label={t(EMPLOYER_DOCUMENT_NAME)}
              file={signerAuthorityDocumentFile}
              inputKey={fileInputKeys.signer_authority_document}
              error={errors.signer_authority_document?.message}
              inputProps={register("signer_authority_document", {
                required:
                  "Загрузите документ о праве подписи или приказ о назначении",
              })}
              onRemove={() => handleRemoveFile("signer_authority_document")}
            />
          </>
        )}

        <Controller
          name="person_phone"
          control={control}
          rules={{
            required: "Введите телефон",
            pattern: {
              value: /^\+?[0-9]{10,15}$/,
              message: "Некорректный номер телефона",
            },
          }}
          render={({ field }) => (
            <FormInput
              fullWidth
              label={t("Телефон")}
              placeholder="+7 (700) 123-45-67"
              margin="normal"
              error={!!errors.person_phone}
              helperText={t(errors.person_phone?.message)}
              inputRef={field.ref}
              name={field.name}
              onBlur={field.onBlur}
              value={formatPhoneInput(field.value).display}
              onChange={(e) => {
                field.onChange(
                  formatPhoneInput(e.target.value, field.value).value,
                );
              }}
            />
          )}
        />

        <FormInput
          fullWidth
          label={t("Email")}
          placeholder="nurlanov.erlan@gmail.com"
          margin="normal"
          error={!!errors.email}
          helperText={t(errors.email?.message)}
          {...register("email", {
            required: "Введите email",
            pattern: {
              value: /^\S+@\S+\.\S+$/,
              message: "Некорректный email",
            },
          })}
          slotProps={{
            inputLabel: {
              shrink: email ? true : undefined,
            },
          }}
        />

        <FormInput
          type="password"
          fullWidth
          label={t("Пароль")}
          margin="normal"
          error={!!errors.password}
          helperText={t(errors.password?.message)}
          {...register("password", {
            required: "Введите пароль",
            minLength: {
              value: 6,
              message: "Минимум 6 символов",
            },
            pattern: passwordPatternRule,
          })}
        />

        <FormInput
          type="password"
          fullWidth
          label={t("Повторите пароль")}
          margin="normal"
          error={!!errors.password_confirm}
          helperText={t(errors.password_confirm?.message)}
          {...register("password_confirm", {
            required: "Подтвердите пароль",
            validate: (value) => value === password || "Пароли не совпадают",
          })}
        />

        <FormButton
          fullWidth
          type="submit"
          variant="contained"
          sx={{ mt: 2 }}
          disabled={isSubmitting}
        >
          {isSubmitting ? t("Загрузка...") : t("Зарегистрировать")}
        </FormButton>
      </Box>

      <Box mt={3}>
        <Divider sx={{ mb: 2 }} />

        <FormButton component={Link} to="/auth/login" fullWidth variant="outlined">
          {t("Войти")}
        </FormButton>
      </Box>
    </AuthLayout>
  );
}
