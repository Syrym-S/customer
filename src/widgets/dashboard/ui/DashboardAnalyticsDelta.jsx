import PropTypes from 'prop-types';
// PropTypes: проверка типов входящих пропсов
import { Box, Typography } from '@mui/material';
// MUI: Box, Typography — готовые элементы вёрстки
import ArrowUpwardRoundedIcon from '@mui/icons-material/ArrowUpwardRounded';
// Иконка ArrowUpwardRounded из набора MUI
import ArrowDownwardRoundedIcon from '@mui/icons-material/ArrowDownwardRounded';
// Иконка ArrowDownwardRounded из набора MUI

const DELTA_COLOR = {
   up: 'success.main',
   down: 'error.main',
   flat: 'text.disabled',
};

/**
 * Компонент аналитики дашборда.
 *
 * @param {object} props
 * @param {object} [props.delta]
 * @returns {JSX.Element}
 */
export function DashboardAnalyticsDelta({ delta }) {
   if (!delta || delta.percent === null) {
      return null;
   }

   const Icon =
      delta.direction === 'down' ? ArrowDownwardRoundedIcon : ArrowUpwardRoundedIcon;
   const roundedPercent = Math.round(Math.abs(delta.percent) * 10) / 10;

   return (
      <Box
         sx={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 0.25,
            color: DELTA_COLOR[delta.direction],
         }}
      >
         {delta.direction !== 'flat' && <Icon sx={{ fontSize: 14 }} />}

         <Typography component="span" sx={{ fontSize: 12, fontWeight: 600, lineHeight: 1 }}>
            {roundedPercent}%
         </Typography>
      </Box>
   );
}

DashboardAnalyticsDelta.propTypes = {
   delta: PropTypes.shape({
      percent: PropTypes.number,
      direction: PropTypes.oneOf(['up', 'down', 'flat']),
   }),
};
