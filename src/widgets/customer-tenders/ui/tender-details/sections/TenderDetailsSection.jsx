import { Box, Stack, Typography } from '@mui/material';
// MUI: Box, Stack, Typography — готовые элементы вёрстки
import PropTypes from 'prop-types';
// PropTypes: проверка типов входящих пропсов

/**
 * Секция подробностей тендера.
 *
 * @param {object} props
 * @param {React.ReactNode} props.icon
 * @param {string} props.title
 * @param {React.ReactNode} [props.subtitle]
 * @param {React.ReactNode} [props.action]
 * @param {React.ReactNode} [props.children]
 * @returns {JSX.Element}
 */
export function TenderDetailsSection({
   icon,
   title,
   subtitle,
   action,
   children,
}) {
   return (
      <Box
         sx={{
            p: 2,
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: 3,
            backgroundColor: 'background.paper',
         }}
      >
         <Stack spacing={1.5}>
            <Box
               sx={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  justifyContent: 'space-between',
                  gap: 2,
                  width: '100%',
               }}
            >
               <Stack
                  direction='row'
                  spacing={1}
                  alignItems='flex-start'
                  sx={{
                     minWidth: 0,
                  }}
               >
                  {icon && (
                     <Box
                        sx={{
                           display: 'flex',
                           color: 'primary.main',
                           mt: 0.25,
                        }}
                     >
                        {icon}
                     </Box>
                  )}

                  <Box sx={{ minWidth: 0 }}>
                     <Typography fontWeight={700}>{title}</Typography>

                     {subtitle && (
                        <Typography
                           color='text.secondary'
                           sx={{ fontSize: 13 }}
                        >
                           {subtitle}
                        </Typography>
                     )}
                  </Box>
               </Stack>

               {action && (
                  <Box
                     sx={{
                        flexShrink: 0,
                        ml: 'auto',
                     }}
                  >
                     {action}
                  </Box>
               )}
            </Box>

            {children}
         </Stack>
      </Box>
   );
}

TenderDetailsSection.propTypes = {
   icon: PropTypes.node.isRequired,
   title: PropTypes.string.isRequired,
   subtitle: PropTypes.node,
   action: PropTypes.node,
   children: PropTypes.node,
};
