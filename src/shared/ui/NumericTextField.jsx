import { TextField } from '@mui/material';
// MUI: TextField — готовые элементы вёрстки
import PropTypes from 'prop-types';
// PropTypes: проверка типов входящих пропсов

import { sanitizeDecimalInput } from '../helpers/numeric-input.helpers';
// sanitizeDecimalInput — из numeric-input.helpers

/**
 * Поле ввода текста числового ввода.
 *
 * @param {object} props
 * @param {string|number} [props.value]
 * @param {Function} [props.onChange]
 * @param {Function} [props.onBlur]
 * @param {number} [props.decimals=2]
 * @param {object} [props.inputProps]
 * @param {object} props.restProps Остальные пропсы пробрасываются дальше.
 * @returns {JSX.Element}
 */
export function NumericTextField({
   value,
   onChange,
   onBlur,
   decimals = 2,
   inputProps,
   ...restProps
}) {
   function handleChange(event) {
      const nextValue = sanitizeDecimalInput(event.target.value, decimals);

      onChange?.(nextValue, event);
   }

   return (
      <TextField
         {...restProps}
         value={value ?? ''}
         onChange={handleChange}
         onBlur={onBlur}
         inputProps={{
            inputMode: decimals > 0 ? 'decimal' : 'numeric',
            autoComplete: 'off',
            ...inputProps,
         }}
      />
   );
}

NumericTextField.propTypes = {
   value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
   onChange: PropTypes.func,
   onBlur: PropTypes.func,
   decimals: PropTypes.number,
   inputProps: PropTypes.object,
};
