import { forwardRef, useState } from "react";
// React: forwardRef, useState — локальное состояние, эффекты и мемоизация компонента
import { IconButton, InputAdornment, TextField } from "@mui/material";
// MUI: IconButton, InputAdornment, TextField — готовые элементы вёрстки
import VisibilityIcon from "@mui/icons-material/Visibility";
// Иконка Visibility из набора MUI
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
// Иконка VisibilityOff из набора MUI
import { useAuthTranslation } from "../i18n/useAuthTranslation";
// useAuthTranslation — хук с логикой этого экрана

/**
 * Поле ввода формы: текстовое поле с переключателем видимости пароля и
 * переводом текста подсказки.
 *
 * @param {object} props
 * @param {object} [props.inputRef] Внешняя ссылка на DOM-элемент поля, имеет приоритет над ref.
 * @param {string} [props.type="text"] Тип поля; при "password" добавляется кнопка показа пароля.
 * @param {boolean} [props.fullWidth=true] Растягивать ли поле на всю ширину контейнера.
 * @param {string} [props.margin="normal"] Внешние отступы поля.
 * @param {object} [props.slotProps] Пропсы вложенных слотов MUI TextField.
 * @param {object} [props.sx] Дополнительные стили поля.
 * @param {string} [props.helperText] Ключ перевода для подсказки под полем.
 * @param {object} props.props Остальные пропсы пробрасываются в TextField.
 * @param {object} ref Ссылка от forwardRef, используется если не передан inputRef.
 * @returns {JSX.Element}
 */
const FormInput = forwardRef(function FormInput({
  inputRef,
  type = "text",
  fullWidth = true,
  margin = "normal",
  slotProps,
  sx,
  helperText,
  ...props
}, ref) {
  const { t } = useAuthTranslation();
  const [passwordVisible, setPasswordVisible] = useState(false);
  const fieldRef = inputRef ?? ref;
  const isPassword = type === "password";
  const isLeftToRight = ["email", "tel"].includes(type) ||
    ["email", "person_phone"].includes(props.name);

  return (
    <TextField
      {...props}
      helperText={t(helperText)}
      type={isPassword && passwordVisible ? "text" : type}
      fullWidth={fullWidth}
      margin={margin}
      inputRef={fieldRef}
      sx={[
        {
          "& .MuiOutlinedInput-root": {
            borderRadius: 2,
            fontSize: "14px",
            "&.Mui-focused:not(.Mui-error) .MuiOutlinedInput-notchedOutline": {
              borderColor: "rgb(24, 87, 196)",
            },
          },
          "& .MuiInputLabel-root": { fontSize: "14px" },
          "& .MuiInputLabel-root.Mui-focused:not(.Mui-error)": {
            color: "rgb(24, 87, 196)",
          },
          "& input": {
            caretColor: "rgb(24, 87, 196)",
            // Keep email/phone characters LTR while aligning them with RTL fields.
            textAlign: (theme) =>
              isLeftToRight && theme.direction === "rtl" ? "end" : "start",
          },
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
      slotProps={{
        ...slotProps,
        htmlInput: {
          ...(isLeftToRight ? { dir: "ltr" } : {}),
          ...slotProps?.htmlInput,
        },
        input: {
          ...slotProps?.input,
          ...(isPassword && {
            endAdornment: (
              <InputAdornment position="end">
                {slotProps?.input?.endAdornment}
                <IconButton
                  type="button"
                  edge="end"
                  tabIndex={-1}
                  aria-label={
                    passwordVisible ? t("Скрыть пароль") : t("Показать пароль")
                  }
                  onClick={() => setPasswordVisible((visible) => !visible)}
                >
                  {passwordVisible ? <VisibilityOffIcon /> : <VisibilityIcon />}
                </IconButton>
              </InputAdornment>
            ),
          }),
        },
      }}
    />
  );
});

export default FormInput;
