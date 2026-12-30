import { Button } from '@mui/material';
// MUI: Button — готовые элементы вёрстки
import { useTranslation } from "react-i18next";
// react-i18next: useTranslation — перевод подписей интерфейса
import { CreateLeadModal } from './CreateLeadModal';
// CreateLeadModal — дочерний компонент
import { useState } from 'react';
// React: useState — локальное состояние, эффекты и мемоизация компонента

/**
 * Кнопка заказа.
 * @returns {JSX.Element}
 */
export function CreateLeadButton() {
   const { t } = useTranslation();

   const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

   const handleOpenCreateModal = () => setIsCreateModalOpen(true);

   const handleCloseCreateModal = () => setIsCreateModalOpen(false);

   return (
      <>
         <Button variant='contained' onClick={handleOpenCreateModal}>
            {t("common.actions.create")}
         </Button>

         <CreateLeadModal
            open={isCreateModalOpen}
            onClose={handleCloseCreateModal}
         />
      </>
   );
}
