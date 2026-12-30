import { useState } from 'react';
// React: useState — локальное состояние, эффекты и мемоизация компонента
import { useTranslation } from "react-i18next";
// react-i18next: useTranslation — перевод подписей интерфейса
import { Button } from '@mui/material';
// MUI: Button — готовые элементы вёрстки

import { ComplaintForm } from './ComplaintForm';
// ComplaintForm — дочерний компонент

/**
 * Кнопка формы претензии.
 * @returns {JSX.Element}
 */
export function ComplaintFormButton() {
   const { t } = useTranslation();

   const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

   const handleOpenCreateModal = () => setIsCreateModalOpen(true);

   const handleCloseCreateModal = () => setIsCreateModalOpen(false);

   return (
      <>
         <Button variant="contained" onClick={handleOpenCreateModal}>
            {t("complaints.create.action")}
         </Button>

         <ComplaintForm open={isCreateModalOpen} onClose={handleCloseCreateModal} />
      </>
   );
}
