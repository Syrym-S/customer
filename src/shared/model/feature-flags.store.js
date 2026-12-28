import { create } from 'zustand';

import { fetchFeatureFlags } from '../api/contract.api';
import { isNative } from '../config/platform';

const SIGN_PROVIDER_FLAG_KEYS = ['sign_provider_aitu', 'sign_provider_ncanode'];

function resolveSignProvider(source) {
   const hasSignProviderFlags = SIGN_PROVIDER_FLAG_KEYS.some(
      (key) => key in source,
   );

   if (!hasSignProviderFlags) {
      return true;
   }

   return SIGN_PROVIDER_FLAG_KEYS.some((key) => source[key] === true);
}

function normalizeFlags(features) {
   const source = features && typeof features === 'object' ? features : {};
   const signProvider = resolveSignProvider(source);

   return {
      factoring: source.factoring ?? true,
      manufacturer: source.manufacturer ?? true,
      tender: source.tender ?? true,
      advertisement_customer: source.advertisement_customer ?? true,
      agreements_required:
         source.agreements_required_customer_forwarder ??
         source.agreements_required ??
         true,
      login_ecp: source.login_ecp === true,
      sign_provider: signProvider,
      avr_signing: signProvider && (source.avr_fc ?? true),
   };
}

const appDataFeatures = window?.APP_DATA?.features;

export const useFeatureFlagsStore = create((set, get) => ({
   ...normalizeFlags(appDataFeatures),
   isLoading: false,
   isLoaded: !isNative,

   async load() {
      if (get().isLoading || get().isLoaded) {
         return;
      }

      set({ isLoading: true });

      try {
         const response = await fetchFeatureFlags();
         const features = response?.data ?? response;

         set({ ...normalizeFlags(features), isLoaded: true });
      } catch {
         set({ isLoaded: true });
      } finally {
         set({ isLoading: false });
      }
   },

   reset() {
      set({ ...normalizeFlags(appDataFeatures), isLoaded: !isNative });
   },
}));

export function getFeatureFlags() {
   const {
      factoring,
      manufacturer,
      tender,
      advertisement_customer,
      agreements_required,
      login_ecp,
      sign_provider,
      avr_signing,
   } = useFeatureFlagsStore.getState();

   return {
      factoring,
      manufacturer,
      tender,
      advertisement_customer,
      agreements_required,
      login_ecp,
      sign_provider,
      avr_signing,
   };
}

export function loadFeatureFlags() {
   return useFeatureFlagsStore.getState().load();
}
