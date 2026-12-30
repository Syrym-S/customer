import { useEffect, useRef, useState } from 'react';
// React: useEffect, useRef, useState — локальное состояние, эффекты и мемоизация
//    компонента
import i18n from '../../../../../shared/i18n';
// i18n — вспомогательная функция модуля
import { useTranslation } from "react-i18next";
// react-i18next: useTranslation — перевод подписей интерфейса
import PropTypes from 'prop-types';
// PropTypes: проверка типов входящих пропсов

import {
   Alert,
   Box,
   Button,
   Chip,
   CircularProgress,
   Link,
   Stack,
   Typography,
} from '@mui/material';
// MUI: Alert, Box, Button, Chip, CircularProgress, Link, Stack, Typography — готовые
//    элементы вёрстки
import FactCheckOutlinedIcon from '@mui/icons-material/FactCheckOutlined';
// Иконка FactCheckOutlined из набора MUI
import InsertDriveFileOutlinedIcon from '@mui/icons-material/InsertDriveFileOutlined';
// Иконка InsertDriveFileOutlined из набора MUI

import { DetailSection } from '../components/DetailSection';
// DetailSection — дочерний компонент
import { fetchAvrStatusApi, signAvrDocumentApi } from '../../../api/avr.api';
// fetchAvrStatusApi, signAvrDocumentApi — запросы к API
import {
   getAvrPartyStatusColor,
   getAvrPartyStatusLabel,
   getForwarderAvrSignedState,
} from '../../../model/avr.helpers';
// getAvrPartyStatusColor, getAvrPartyStatusLabel, getForwarderAvrSignedState — из
//    avr.helpers
import { notifyError } from '../../../../../shared/model/notifications.store';
// notifyError — глобальное состояние
import { openExternalLink } from '../../../../../shared/lib/external-link';
// openExternalLink — из external-link
import {
   createFileBlob,
   saveBlobAsFile,
} from '../../../../../shared/lib/download-file';
// createFileBlob, saveBlobAsFile — из download-file
import { useFeatureFlagsStore } from '../../../../../shared/model/feature-flags.store';
// useFeatureFlagsStore — глобальное состояние

const POLL_INTERVAL_MS = 4000;

/**
 * Скачивает документа АВР.
 *
 * @param {*} avrDocument
 * @returns {void}
 */
function downloadAvrDocument(avrDocument) {
   if (!avrDocument?.content) {
      notifyError(i18n.t("leads.avr.unavailable"));
      return;
   }

   const base64 = avrDocument.content.replace(/^data:[^;]+;base64,/, '');
   const binaryString = window.atob(base64);
   const bytes = new Uint8Array(binaryString.length);

   for (let index = 0; index < binaryString.length; index += 1) {
      bytes[index] = binaryString.charCodeAt(index);
   }

   const blob = createFileBlob(bytes, avrDocument.mime || 'application/pdf');

   saveBlobAsFile(blob, avrDocument.name || 'avr.pdf');
}

/**
 * Карточка АВР экспедитора.
 *
 * @param {object} props
 * @param {boolean} [props.signed]
 * @returns {JSX.Element}
 */
function ForwarderAvrCard({ signed }) {
   const { t } = useTranslation();

   return (
      <Box
         sx={{
            p: 1.5,
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: 2,
            backgroundColor: 'grey.50',
         }}
      >
         <Box
            sx={{
               display: 'flex',
               justifyContent: 'space-between',
               alignItems: 'center',
               gap: 1,
               flexWrap: 'wrap',
            }}
         >
            <Typography fontWeight={700}>{t("leads.avr.forwarderSignature")}</Typography>

            {signed !== null && (
               <Chip
                  size='small'
                  label={getAvrPartyStatusLabel(signed)}
                  color={getAvrPartyStatusColor(signed)}
                  sx={{ borderRadius: 999 }}
               />
            )}
         </Box>

         {signed === false && (
            <Typography
               sx={{ mt: 0.5, fontSize: 12 }}
               color='text.secondary'
            >
               {t("leads.avr.waitForForwarder")}
            </Typography>
         )}
      </Box>
   );
}

ForwarderAvrCard.propTypes = {
   signed: PropTypes.bool,
};

/**
 * Секция АВР.
 *
 * @param {object} props
 * @param {object} props.lead
 * @returns {JSX.Element}
 */
export function AvrSection({ lead }) {
   const { t } = useTranslation();
   const isAvrSigningEnabled = useFeatureFlagsStore(
      (state) => state.avr_signing,
   );

   const [forwarderSigned, setForwarderSigned] = useState(() =>
      getForwarderAvrSignedState(lead),
   );

   const [avrDocument, setAvrDocument] = useState(null);
   const [isSigned, setIsSigned] = useState(false);
   const [isCheckingStatus, setIsCheckingStatus] = useState(false);
   const [hasLoadedStatus, setHasLoadedStatus] = useState(false);
   const [isSigning, setIsSigning] = useState(false);
   const [signUrl, setSignUrl] = useState(null);
   const [serviceUnavailableMessage, setServiceUnavailableMessage] =
      useState('');
   const [forwarderPendingMessage, setForwarderPendingMessage] = useState('');

   const pollIntervalRef = useRef(null);
   const signExpiresAtRef = useRef(null);

   function stopPolling() {
      if (pollIntervalRef.current) {
         clearInterval(pollIntervalRef.current);
         pollIntervalRef.current = null;
      }
   }

   useEffect(() => stopPolling, []);

   useEffect(() => {
      if (avrDocument || isCheckingStatus) {
         return;
      }

      let isCancelled = false;

      async function checkStatus() {
         setIsCheckingStatus(true);

         try {
            const status = await fetchAvrStatusApi(lead.id);

            if (isCancelled) {
               return;
            }

            setServiceUnavailableMessage('');
            setAvrDocument(status?.document || null);
            setIsSigned(Boolean(status?.signed));
         } catch (error) {
            if (!isCancelled) {
               const statusCode = error.response?.status;

               if (statusCode === 404) {
                  // A 404 here just means the forwarder hasn't produced the AVR
                  // document yet — an expected state, not an error worth a toast.
               } else if (statusCode === 502) {
                  // Signing service being temporarily down is a transient,
                  // expected-ish backend issue — shown inline in this section
                  // rather than as a disruptive global toast.
                  setServiceUnavailableMessage(
                     error.response?.data?.message ||
                        t("common.signing.unavailable"),
                  );
               } else {
                  notifyError(
                     error.response?.data?.message ||
                        error.message ||
                        t("leads.avr.statusLoadFailed"),
                  );
               }
            }
         } finally {
            if (!isCancelled) {
               setIsCheckingStatus(false);
               setHasLoadedStatus(true);
            }
         }
      }

      checkStatus();

      return () => {
         isCancelled = true;
      };
      // eslint-disable-next-line react-hooks/exhaustive-deps
   }, [lead.id]);

   function pollForSignature() {
      stopPolling();

      pollIntervalRef.current = setInterval(async () => {
         if (
            signExpiresAtRef.current &&
            Date.now() > signExpiresAtRef.current
         ) {
            stopPolling();
            setIsSigning(false);
            setSignUrl(null);
            notifyError(t("leads.avr.timeout"));
            return;
         }

         try {
            const status = await fetchAvrStatusApi(lead.id);

            if (status?.document) {
               setAvrDocument(status.document);
            }

            if (status?.signed) {
               stopPolling();
               setIsSigning(false);
               setIsSigned(true);
               setSignUrl(null);
            }
         } catch {
            // Transient poll errors are ignored — the interval retries on
            // its own until success, expiry, or unmount.
         }
      }, POLL_INTERVAL_MS);
   }

   async function handleSign() {
      if (isSigning || isSigned) {
         return;
      }

      setIsSigning(true);
      setForwarderPendingMessage('');

      try {
         const session = await signAvrDocumentApi(lead.id);

         setForwarderSigned(true);

         signExpiresAtRef.current = session?.expires_at
            ? new Date(session.expires_at).getTime()
            : null;

         if (session?.sign_url) {
            setSignUrl(session.sign_url);
            openExternalLink(session.sign_url);
         }

         pollForSignature();
      } catch (error) {
         setIsSigning(false);
         setSignUrl(null);

         if (error.response?.status === 422) {
            setForwarderSigned(false);
            setForwarderPendingMessage(
               error.response?.data?.message ||
                  t("leads.avr.waitForForwarder"),
            );
            return;
         }

         notifyError(
            error.response?.data?.message ||
               error.message ||
               t("leads.avr.signStartFailed"),
         );
      }
   }

   return (
      <DetailSection
         icon={<FactCheckOutlinedIcon />}
         title={t("leads.avr.titleShort")}
      >
         <Stack spacing={1.5}>
            {!hasLoadedStatus ? (
               <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, py: 1 }}>
                  <CircularProgress size={18} />

                  <Typography fontSize={13} color='text.secondary'>
                     {t("leads.avr.checking")}
                  </Typography>
               </Box>
            ) : (
               <>
                  {serviceUnavailableMessage && (
                     <Alert severity='error'>{serviceUnavailableMessage}</Alert>
                  )}

                  {isAvrSigningEnabled && (
                     <>
                        <ForwarderAvrCard signed={forwarderSigned} />

                        {forwarderPendingMessage && (
                           <Alert severity='warning'>
                              {forwarderPendingMessage}
                           </Alert>
                        )}
                     </>
                  )}

                  <Box
                     sx={{
                        p: 1.5,
                        border: '1px solid',
                        borderColor:
                           isSigned || !isAvrSigningEnabled
                              ? 'divider'
                              : 'primary.light',
                        borderRadius: 2,
                        backgroundColor:
                           isSigned || !isAvrSigningEnabled
                              ? 'background.paper'
                              : 'rgba(33, 150, 243, 0.04)',
                        opacity: avrDocument ? 1 : 0.5,
                        pointerEvents: avrDocument ? 'auto' : 'none',
                     }}
                  >
                     <Stack spacing={1}>
                        {isAvrSigningEnabled && (
                           <Typography fontWeight={700}>
                              {t("leads.avr.customerSignature")}
                           </Typography>
                        )}

                        {avrDocument && (
                           <Box
                              onClick={() => downloadAvrDocument(avrDocument)}
                              role='button'
                              tabIndex={0}
                              onKeyDown={(event) => {
                                 if (
                                    event.key === 'Enter' ||
                                    event.key === ' '
                                 ) {
                                    downloadAvrDocument(avrDocument);
                                 }
                              }}
                              sx={{
                                 display: 'flex',
                                 alignItems: 'center',
                                 gap: 1.5,
                                 p: 1,
                                 border: '1px solid',
                                 borderColor: 'divider',
                                 borderRadius: 2,
                                 cursor: 'pointer',
                              }}
                           >
                              <InsertDriveFileOutlinedIcon color='primary' />

                              <Box sx={{ minWidth: 0, flex: 1 }}>
                                 <Typography variant='body2' fontWeight={500}>
                                    {avrDocument.name ||
                                       t("leads.avr.title")}
                                 </Typography>

                                 <Typography
                                    variant='caption'
                                    color='text.secondary'
                                 >
                                    {t("leads.avr.clickToDownload")}
                                 </Typography>
                              </Box>

                              {isAvrSigningEnabled && (
                                 <Chip
                                    size='small'
                                    label={getAvrPartyStatusLabel(isSigned)}
                                    color={getAvrPartyStatusColor(isSigned)}
                                    sx={{ borderRadius: 999 }}
                                 />
                              )}
                           </Box>
                        )}

                        {!avrDocument && (
                           <Typography fontSize={13} color='text.secondary'>
                              {t("leads.avr.notReady")}
                           </Typography>
                        )}

                        {isAvrSigningEnabled && avrDocument && !isSigned && (
                           <Button
                              variant='outlined'
                              size='small'
                              disabled={isSigning}
                              onClick={handleSign}
                              sx={{ alignSelf: 'flex-start' }}
                              startIcon={
                                 isSigning ? (
                                    <CircularProgress size={16} />
                                 ) : undefined
                              }
                           >
                              {isSigning ? t("common.signing.waiting") : t("common.actions.sign")}
                           </Button>
                        )}

                        {isSigning && (
                           <Typography fontSize={12} color='text.secondary'>
                              {t("common.signing.keepPageOpen")}
                           </Typography>
                        )}

                        {isSigning && signUrl && (
                           <Typography fontSize={12} color='text.secondary'>
                              {t('common.signing.windowHint')}{' '}
                              <Link
                                 component='button'
                                 type='button'
                                 onClick={() => openExternalLink(signUrl)}
                                 sx={{
                                    cursor: 'pointer',
                                    verticalAlign: 'baseline',
                                 }}
                              >
                                 {t("common.signing.thisLink")}
                              </Link>
                              .
                           </Typography>
                        )}
                     </Stack>
                  </Box>
               </>
            )}
         </Stack>
      </DetailSection>
   );
}

AvrSection.propTypes = {
   lead: PropTypes.shape({
      id: PropTypes.oneOfType([PropTypes.string, PropTypes.number])
         .isRequired,
      forwarder_avr_signed: PropTypes.bool,
   }).isRequired,
};
