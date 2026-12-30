import { useState } from 'react';
// React: useState — локальное состояние, эффекты и мемоизация компонента
import { useTranslation } from "react-i18next";
// react-i18next: useTranslation — перевод подписей интерфейса
import { Button } from '@mui/material';
// MUI: Button — готовые элементы вёрстки
import { CreateTenderModal } from './CreateTenderModal';
// CreateTenderModal — дочерний компонент

/**
 * Кнопка тендера.
 * @returns {JSX.Element}
 */
export function CreateTenderButton() {
   const { t } = useTranslation();

   const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

   const handleOpenCreateModal = () => setIsCreateModalOpen(true);

   const handleCloseCreateModal = () => setIsCreateModalOpen(false);

   return (
      <>
         <Button variant='contained' onClick={handleOpenCreateModal}>
            {t("tenders.create.action")}
         </Button>

         <CreateTenderModal
            open={isCreateModalOpen}
            onClose={handleCloseCreateModal}
         />
      </>
   );
}
