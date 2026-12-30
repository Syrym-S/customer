import PropTypes from 'prop-types';
// PropTypes: проверка типов входящих пропсов

import NotificationsNoneOutlinedIcon from '@mui/icons-material/NotificationsNoneOutlined';
// Иконка NotificationsNoneOutlined из набора MUI
import RouteOutlinedIcon from '@mui/icons-material/RouteOutlined';
// Иконка RouteOutlined из набора MUI
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
// Иконка LocalShippingOutlined из набора MUI
import ContentPasteOutlinedIcon from '@mui/icons-material/ContentPasteOutlined';
// Иконка ContentPasteOutlined из набора MUI
import FactoryOutlinedIcon from '@mui/icons-material/FactoryOutlined';
// Иконка FactoryOutlined из набора MUI
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
// Иконка DescriptionOutlined из набора MUI

import { resolveNotificationType } from '../lib/notification-payload';
// resolveNotificationType — из notification-payload

// Backend types are composite — "<domain>.<action>.<entityId>" — so only the
// first segment is the domain the icon is picked by.
const DOMAIN_ICONS = {
    lead: RouteOutlinedIcon,
    shipping: LocalShippingOutlinedIcon,
    tender: ContentPasteOutlinedIcon,
    factor: FactoryOutlinedIcon,
    agreement: DescriptionOutlinedIcon,
};

/**
 * Иконка уведомления.
 *
 * @param {object} props
 * @param {object} [props.notification]
 * @returns {JSX.Element}
 */
export function NotificationIcon({ notification }) {
    const [domain = ''] = String(resolveNotificationType(notification))
        .toLowerCase()
        .split('.');

    const Icon = DOMAIN_ICONS[domain] || NotificationsNoneOutlinedIcon;

    return <Icon />;
}

NotificationIcon.propTypes = {
    notification: PropTypes.object,
};
