import { create } from 'zustand';
// zustand: create — глобальное хранилище состояния

/**
 * Хранилище отложенного перехода по уведомлению: ссылка ждёт здесь, пока приложение не будет готово к навигации.
 */
export const useNotificationNavigationStore = create((set) => ({
   pendingLink: '',

   setPendingLink: (link) => set({ pendingLink: link || '' }),

   clearPendingLink: () => set({ pendingLink: '' }),
}));
