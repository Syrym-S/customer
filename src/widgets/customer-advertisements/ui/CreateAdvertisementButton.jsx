import { useState } from 'react';
// React: useState — локальное состояние, эффекты и мемоизация компонента
import { useTranslation } from 'react-i18next';
// react-i18next: useTranslation — перевод подписей интерфейса
import { Button } from '@mui/material';
// MUI: Button — готовые элементы вёрстки
import AddRoundedIcon from '@mui/icons-material/AddRounded';
// Иконка AddRounded из набора MUI

import { CreateAdvertisementModal } from './CreateAdvertisementModal';
// CreateAdvertisementModal — дочерний компонент

/**
 * Кнопка объявления.
 * @returns {JSX.Element}
 */
export function CreateAdvertisementButton() {
   const { t } = useTranslation();

   const [isModalOpen, setIsModalOpen] = useState(false);

   return (
      <>
         <Button
            variant="contained"
            startIcon={<AddRoundedIcon />}
            onClick={() => setIsModalOpen(true)}
         >
            {t('advertisements.create.button')}
         </Button>

         <CreateAdvertisementModal
            open={isModalOpen}
            onClose={() => setIsModalOpen(false)}
         />
      </>
   );
}
