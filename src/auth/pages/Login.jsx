import AuthHeader from "../shared/AuthHeader";
// AuthHeader — дочерний компонент
import { useAuthTranslation } from "../i18n/useAuthTranslation";
// useAuthTranslation — хук с логикой этого экрана
import FormButton from "../shared/FormButton";
// FormButton — дочерний компонент
import FormInput from "../shared/FormInput";
// FormInput — дочерний компонент
import { Box, Divider, Alert } from "@mui/material";
// MUI: Box, Divider, Alert — готовые элементы вёрстки
import { Link, useNavigate } from "react-router-dom";
// react-router-dom: Link, useNavigate — навигация и параметры маршрута
import AuthLayout from "../components/AuthLayout";
// AuthLayout — дочерний компонент
import { useEffect, useState } from "react";
// React: useEffect, useState — локальное состояние, эффекты и мемоизация компонента
import { loginRequest } from "../api/auth";
// loginRequest — из auth
import { useForm } from "react-hook-form";
// react-hook-form: useForm — форма и её валидация
import { isStaging } from "../api/client";
// isStaging — из client
import { getLoginErrorMessage } from "../shared/login-error.helpers";
// getLoginErrorMessage — из login-error.helpers
import { NotRegisteredModal } from "../shared/NotRegisteredModal";
// NotRegisteredModal — дочерний компонент
import { EcpLoginButton } from "../shared/EcpLoginButton";
// EcpLoginButton — дочерний компонент
import {
  getEcpRedirectErrorMessage,
  isEcpPendingRegistration,
} from "../shared/ecp-login.helpers";
// getEcpRedirectErrorMessage, isEcpPendingRegistration — из ecp-login.helpers
import {
  getVerifyRegistered,
  getSupportContacts,
  getRegistrationNotVerifiedError,
  getAppDataSupportContacts,
} from "../shared/verify-registered.helpers";
// getVerifyRegistered, getSupportContacts, getRegistrationNotVerifiedError,
//    getAppDataSupportContacts — из verify-registered.helpers
import { isNative } from "../../shared/config/platform";
// isNative — из platform
import { useSessionStore } from "../../shared/model/session.store";
// useSessionStore — глобальное состояние

const NATIVE_HOME_ROUTE = "/customer";

/**
 * Компонент входа.
 * @returns {JSX.Element}
 */
export default function Login() {
  const { t } = useAuthTranslation();
  const navigate = useNavigate();
  const [error, setError] = useState(getEcpRedirectErrorMessage);
  const [isNotRegisteredOpen, setIsNotRegisteredOpen] = useState(
    isEcpPendingRegistration,
  );
  const [support, setSupport] = useState(() =>
    isEcpPendingRegistration() ? getAppDataSupportContacts() : null,
  );
  const [sessionExpired, setSessionExpired] = useState(false);

  useEffect(() => {
    const { isSessionExpired, acknowledgeSessionExpiry } =
      useSessionStore.getState();

    if (isSessionExpired) {
      setSessionExpired(true);
      acknowledgeSessionExpiry();
    }
  }, []);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (data) => {
    setError("");
    setSessionExpired(false);

    try {
      const res = await loginRequest(data, window?.APP_DATA?.nonce);

      if (res.data?.error) {
        const inlineError = new Error(res.data.error);

        inlineError.isBackendInlineError = true;

        throw inlineError;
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

        if (!isSessionSaved) {
          throw new Error("Сервер не вернул токен авторизации");
        }

        navigate(NATIVE_HOME_ROUTE, { replace: true });
        return;
      }

      const redirectUrl = res?.redirect_url || res?.data?.redirect_url;

      if (redirectUrl) {
        window.location.assign(redirectUrl);
        return;
      } else {
        window.location.assign(isStaging ? "/staging/customer" : "/customer");
      }
    } catch (e) {
      const notVerifiedSupport = getRegistrationNotVerifiedError(e);

      if (notVerifiedSupport) {
        setSupport(notVerifiedSupport);
        setIsNotRegisteredOpen(true);
        return;
      }

      setError(getLoginErrorMessage(e));
    }
  };

  return (
    <AuthLayout>
      <NotRegisteredModal open={isNotRegisteredOpen} support={support} />

      <AuthHeader>
        {t("Вход")}
      </AuthHeader>

      {sessionExpired && !error && (
        <Alert severity="warning" sx={{ mb: 2 }}>
          {t("Сессия истекла. Войдите снова.")}
        </Alert>
      )}

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {t(error)}
        </Alert>
      )}

      <Box component="form" onSubmit={handleSubmit(onSubmit)}>
        <FormInput
          fullWidth
          label={t("Email")}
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
        />

        <FormInput
          type="password"
          fullWidth
          label={t("Password")}
          margin="normal"
          error={!!errors.password}
          helperText={t(errors.password?.message)}
          {...register("password", {
            required: "Введите пароль",
            minLength: {
              value: 6,
              message: "Минимум 6 символов",
            },
          })}
        />

        <Box sx={{ display: "flex", justifyContent: "flex-end", mt: 1 }}>
          <FormButton
            variant="text"
            component={Link}
            to="/auth/forgot-password"
            size="small"
            sx={{ px: 0 }}
          >
            {t("Забыли пароль?")}
          </FormButton>
        </Box>

        <FormButton
          fullWidth
          type="submit"
          variant="contained"
          sx={{ mt: 2 }}
          disabled={isSubmitting}
        >
          {isSubmitting ? t("Загрузка...") : t("Войти")}
        </FormButton>
      </Box>

      <Box mt={3}>
        <Divider sx={{ mb: 2 }} />

        <EcpLoginButton
          onError={setError}
          disabled={isSubmitting}
          sx={{ mb: 2 }}
        />

        <FormButton
          component={Link}
          to="/auth/register"
          fullWidth
          variant="outlined"
        >
          {t("Регистрация")}
        </FormButton>
      </Box>
    </AuthLayout>
  );
}
