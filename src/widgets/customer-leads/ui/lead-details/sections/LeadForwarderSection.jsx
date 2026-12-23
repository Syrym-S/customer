import { useCallback, useEffect, useMemo, useState } from 'react';
import i18n from '../../../../../shared/i18n';
import { useTranslation } from "react-i18next";
import PropTypes from 'prop-types';

import {
   Autocomplete,
   Box,
   Chip,
   CircularProgress,
   TextField,
   Typography,
} from '@mui/material';
import BusinessOutlinedIcon from '@mui/icons-material/BusinessOutlined';

import { DetailSection } from '../components/DetailSection';
import { InfoBadge } from '../components/InfoBadge';
import { fetchForwardersApi } from '../../../../../features/create-lead/api/forwarders.api';
import { FORWARDERS_PER_PAGE } from '../../../../customer-forwarders/model/forwarders.helpers';
// import { TaxationRegimeInfo } from '../../../../../shared/kgd-taxation/ui/TaxationRegimeInfo';

function normalizeForwarderOption(forwarder) {
   if (!forwarder) {
      return null;
   }

   return {
      id: forwarder.id,

      fullName:
         forwarder.person_fio ||
         forwarder.fullName ||
         forwarder.full_name ||
         forwarder.fio ||
         forwarder.company_name ||
         forwarder.name ||
         i18n.t("common.empty.noName"),

      iin: forwarder.person_iin || forwarder.iin || forwarder.personIin || '',

      companyName:
         forwarder.companyName ||
         forwarder.company_name ||
         forwarder.name ||
         i18n.t("common.empty.noCompany"),

      companyBin:
         forwarder.companyBin || forwarder.company_bin || forwarder.bin || '',

      phone:
         forwarder.person_phone || forwarder.phone || forwarder.tel || '',

      raw: forwarder.raw || forwarder,
   };
}

function getForwardersFromResponse(response) {
   const data = response?.data ?? response;

   if (Array.isArray(data)) {
      return data;
   }

   if (Array.isArray(data?.results)) {
      return data.results;
   }

   if (Array.isArray(data?.data?.results)) {
      return data.data.results;
   }

   if (Array.isArray(data?.data)) {
      return data.data;
   }

   return [];
}

function normalizeForwardersOptions(response) {
   return getForwardersFromResponse(response)
      .map(normalizeForwarderOption)
      .filter((forwarder) => forwarder?.id);
}

function getForwarderLabel(forwarder) {
   return (
      forwarder?.companyName ||
      forwarder?.company_name ||
      forwarder?.name ||
      forwarder?.fullName ||
      forwarder?.full_name ||
      forwarder?.fio ||
      ''
   );
}

function getForwarderSearchText(forwarder) {
   return [
      forwarder.fullName,
      forwarder.companyName,
      forwarder.companyBin,
      forwarder.iin,
      forwarder.phone,
   ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();
}

function filterForwardersLocally(forwarders, query) {
   const normalizedQuery = query.trim().toLowerCase();

   if (!normalizedQuery) {
      return forwarders;
   }

   return forwarders.filter((forwarder) =>
      getForwarderSearchText(forwarder).includes(normalizedQuery),
   );
}

export function LeadForwarderSection({
   lead,
   isEditing,
   editForm,
   onEditChange,
}) {
   const { t } = useTranslation();

   const forwarder = lead.forwarder;
   const isForwarderLocked = lead.is_tender === true;

   const [inputValue, setInputValue] = useState('');
   const [allForwarders, setAllForwarders] = useState([]);
   const [isForwardersLoaded, setIsForwardersLoaded] = useState(false);
   const [isLoading, setIsLoading] = useState(false);
   const [searchError, setSearchError] = useState(null);

   const selectedForwarder = useMemo(
      () => normalizeForwarderOption(editForm.forwarderData),
      [editForm.forwarderData],
   );

   const loadForwarders = useCallback(async () => {
      if (!isEditing || isForwardersLoaded || isLoading) {
         return;
      }

      try {
         setIsLoading(true);
         setSearchError(null);

         const response = await fetchForwardersApi({
            page: 1,
            perPage: FORWARDERS_PER_PAGE,
         });

         setAllForwarders(normalizeForwardersOptions(response));
         setIsForwardersLoaded(true);
      } catch (error) {
         setSearchError(
            error.response?.data?.message ||
               error.response?.data?.error ||
               error.message ||
               t("common.forwarderPicker.loadFailed"),
         );

         setAllForwarders([]);
      } finally {
         setIsLoading(false);
      }
   }, [isEditing, isForwardersLoaded, isLoading, t]);

   useEffect(() => {
      if (!isEditing) {
         setInputValue('');
         setAllForwarders([]);
         setSearchError(null);
         setIsForwardersLoaded(false);
         return;
      }

      setInputValue(getForwarderLabel(selectedForwarder));
   }, [isEditing, selectedForwarder]);

   const options = useMemo(() => {
      const selectedLabel = getForwarderLabel(selectedForwarder);

      const shouldShowFullList =
         !inputValue.trim() ||
         (selectedLabel && inputValue.trim() === selectedLabel.trim());

      const filteredForwarders = shouldShowFullList
         ? allForwarders
         : filterForwardersLocally(allForwarders, inputValue);

      if (
         selectedForwarder &&
         !filteredForwarders.some((item) => item.id === selectedForwarder.id)
      ) {
         return [selectedForwarder, ...filteredForwarders];
      }

      return filteredForwarders;
   }, [allForwarders, inputValue, selectedForwarder]);

   return (
      <DetailSection icon={<BusinessOutlinedIcon />} title={t("enums.participantType.forwarder")}>
         {isEditing ? (
            <Autocomplete
               disabled={isForwarderLocked}
               value={selectedForwarder}
               inputValue={inputValue}
               options={options}
               loading={isLoading}
               filterOptions={(items) => items}
               getOptionLabel={getForwarderLabel}
               isOptionEqualToValue={(option, value) =>
                  option?.id === value?.id
               }
               onOpen={loadForwarders}
               noOptionsText={
                  isForwardersLoaded
                     ? t("common.forwarderPicker.notFound")
                     : t("common.forwarderPicker.clickToLoad")
               }
               loadingText={t("common.forwarderPicker.loading")}
               onInputChange={(_, newInputValue, reason) => {
                  if (reason === 'reset') {
                     return;
                  }

                  setInputValue(newInputValue);
               }}
               onChange={(_, nextForwarder) => {
                  const normalizedForwarder =
                     normalizeForwarderOption(nextForwarder);

                  onEditChange('forwarder', normalizedForwarder?.id || '');
                  onEditChange('forwarderData', normalizedForwarder || null);

                  setInputValue(getForwarderLabel(normalizedForwarder));
                  setSearchError(null);
               }}
               renderOption={(optionProps, option) => {
                  const { key, ...listItemProps } = optionProps;

                  return (
                     <Box
                        key={key}
                        component="li"
                        {...listItemProps}
                        sx={{
                           display: 'flex',
                           alignItems: 'center',
                           justifyContent: 'space-between',
                           gap: 2,
                           py: 1.2,
                        }}
                     >
                        <Box>
                           <Typography fontWeight={700}>
                              {option.fullName || t("common.empty.noName")}
                           </Typography>

                           <Typography fontSize={12} color="text.secondary">
                              {t("common.fields.binValue", { bin: option.companyBin || '—' })}
                           </Typography>
                        </Box>

                        <Chip
                           size="small"
                           label={option.companyName || t("common.empty.noCompany")}
                           sx={{
                              height: 22,
                              fontSize: '0.7rem',
                              fontWeight: 500,
                           }}
                        />
                     </Box>
                  );
               }}
               renderInput={(params) => {
                  const inputProps = params.InputProps ?? {};

                  return (
                     <TextField
                        {...params}
                        label={t("enums.participantType.forwarder")}
                        placeholder={t("common.forwarderPicker.searchByCompany")}
                        error={Boolean(searchError)}
                        helperText={
                           searchError ||
                           (isForwarderLocked
                              ? t("leads.forwarder.lockedByTender")
                              : '')
                        }
                        size="small"
                        fullWidth
                        onFocus={loadForwarders}
                        InputProps={{
                           ...inputProps,
                           endAdornment: (
                              <>
                                 {isLoading && (
                                    <CircularProgress
                                       color="inherit"
                                       size={18}
                                    />
                                 )}

                                 {inputProps.endAdornment}
                              </>
                           ),
                        }}
                     />
                  );
               }}
            />
         ) : (
            <Box
               sx={{
                  display: 'grid',
                  gridTemplateColumns: {
                     xs: '1fr',
                     sm: 'repeat(2, 1fr)',
                     md: 'repeat(4, 1fr)',
                  },
                  gap: 1,
               }}
            >
               <InfoBadge
                  label={t("common.fields.fullName")}
                  value={forwarder?.fullName || t("common.empty.notSpecifiedM")}
               />

               <InfoBadge
                  label={t("common.fields.company")}
                  value={forwarder?.companyName || t("common.empty.notSpecifiedN")}
               />

               <InfoBadge
                  label={t("common.fields.bin")}
                  value={forwarder?.companyBin || t("common.empty.notSpecifiedM")}
               />

               <InfoBadge
                  label={t("common.fields.phone")}
                  value={forwarder?.phone || t("common.empty.notSpecifiedM")}
               />

               <InfoBadge
                  label="Email"
                  value={forwarder?.email || t("common.empty.notSpecifiedM")}
                  sx={{ wordBreak: 'break-word' }}
               />
            </Box>
         )}

         {/* {!isEditing && forwarder?.id && (
            <Box sx={{ mt: 1 }}>
               <TaxationRegimeInfo role="forwarder" entityId={forwarder.id} />
            </Box>
         )} */}
      </DetailSection>
   );
}

LeadForwarderSection.propTypes = {
   lead: PropTypes.shape({
      forwarder: PropTypes.shape({
         id: PropTypes.string,
         fullName: PropTypes.string,
         companyName: PropTypes.string,
         companyBin: PropTypes.string,
         phone: PropTypes.string,
         email: PropTypes.string,
      }),
      is_tender: PropTypes.bool,
   }).isRequired,
   isEditing: PropTypes.bool.isRequired,
   editForm: PropTypes.shape({
      forwarder: PropTypes.string,
      forwarderData: PropTypes.object,
   }).isRequired,
   onEditChange: PropTypes.func.isRequired,
};
