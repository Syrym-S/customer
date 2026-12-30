import { Controller } from "react-hook-form";
// react-hook-form: Controller — форма и её валидация
import { useAuthTranslation } from "../i18n/useAuthTranslation";
// useAuthTranslation — хук с логикой этого экрана
import LanguageSelect from "./LanguageSelect";
// LanguageSelect — дочерний компонент

/**
 * Выпадающий список языка.
 *
 * @param {object} props
 * @param {object} [props.control]
 * @returns {JSX.Element}
 */
export default function RegistrationLanguageSelect({ control }) {
  const { i18n } = useAuthTranslation();
  return (
    <Controller
      name="language"
      control={control}
      defaultValue={i18n.language}
      render={({ field, fieldState: { error } }) => (
        <LanguageSelect
          {...field}
          error={!!error}
          helperText={error?.message}
        />
      )}
    />
  );
}
