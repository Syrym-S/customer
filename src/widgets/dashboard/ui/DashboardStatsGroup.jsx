import PropTypes from 'prop-types';
// PropTypes: проверка типов входящих пропсов
import { useTranslation } from "react-i18next";
// react-i18next: useTranslation — перевод подписей интерфейса
import { Box, Typography } from '@mui/material';
// MUI: Box, Typography — готовые элементы вёрстки

import { DashboardStatCard } from './DashboardStatCard';
// DashboardStatCard — дочерний компонент

/**
 * Группа статистики дашборда.
 *
 * @param {object} props
 * @param {object} props.group
 * @param {object} [props.data]
 * @param {boolean} [props.loading]
 * @param {string} [props.viewMode]
 * @param {object} [props.refreshingSections]
 * @param {Function} [props.renderCardAction]
 * @returns {JSX.Element}
 */
export function DashboardStatsGroup({
   group,
   data,
   loading,
   viewMode,
   refreshingSections,
   renderCardAction,
}) {
   const { t } = useTranslation();

   const spanLastCard = group.cards.length % 2 === 1;

   return (
      <Box sx={{ minWidth: 0 }}>
         <Box
            sx={{
               display: 'flex',
               alignItems: 'center',
               flexWrap: 'wrap',
               columnGap: 1,
               rowGap: 0.25,
               minHeight: 28,
               mb: 1,
            }}
         >
            <Typography variant="subtitle1">{t(group.titleKey)}</Typography>

            {group.caption && (
               <Typography color="text.secondary" sx={{ fontSize: 13 }}>
                  {group.caption}
               </Typography>
            )}
         </Box>

         <Box
            sx={{
               display: 'grid',
               gap: 2,
               gridTemplateColumns: {
                  xs: 'minmax(0, 1fr)',
                  sm: 'repeat(2, minmax(0, 1fr))',
                  lg: `repeat(${group.columns}, minmax(0, 1fr))`,
               },
            }}
         >
            {group.cards.map((card, index) => {
               const isLast = index === group.cards.length - 1;

               return (
                  <DashboardStatCard
                     key={card.id}
                     label={t(card.labelKey)}
                     unitKey={card.unitKey}
                     showSums={card.showSums}
                     viewMode={viewMode}
                     section={data?.[card.sectionKey]}
                     loading={loading}
                     refreshing={Boolean(refreshingSections?.[card.sectionKey])}
                     action={renderCardAction?.(card)}
                     linkTo={card.linkTo}
                     linkLabel={t("common.actions.goTo")}
                     sx={
                        spanLastCard && isLast
                           ? { gridColumn: { xs: 'auto', sm: '1 / -1', lg: 'auto' } }
                           : undefined
                     }
                  />
               );
            })}
         </Box>
      </Box>
   );
}

DashboardStatsGroup.propTypes = {
   group: PropTypes.shape({
      title: PropTypes.string.isRequired,
      caption: PropTypes.string,
      columns: PropTypes.number.isRequired,
      cards: PropTypes.array.isRequired,
   }).isRequired,
   data: PropTypes.object,
   loading: PropTypes.bool,
   viewMode: PropTypes.string,
   refreshingSections: PropTypes.objectOf(PropTypes.bool),
   renderCardAction: PropTypes.func,
};
