import { useState } from 'react';
// React: useState — локальное состояние, эффекты и мемоизация компонента
import { useTranslation } from "react-i18next";
// react-i18next: useTranslation — перевод подписей интерфейса
import PropTypes from 'prop-types';
// PropTypes: проверка типов входящих пропсов

import {
    Avatar,
    Box,
    CircularProgress,
    IconButton,
    Stack,
    Typography,
} from '@mui/material';
// MUI: Avatar, Box, CircularProgress, IconButton, Stack, Typography — готовые элементы
//    вёрстки
import PhotoCameraOutlinedIcon from '@mui/icons-material/PhotoCameraOutlined';
// Иконка PhotoCameraOutlined из набора MUI
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
// Иконка DeleteOutlineRounded из набора MUI

import { AvatarCropModal } from './AvatarCropModal';
// AvatarCropModal — дочерний компонент

/**
 * Компонент фотографии профиля.
 *
 * @param {object} props
 * @param {string} [props.value]
 * @param {boolean} [props.disabled]
 * @param {boolean} [props.isLoading]
 * @param {Function} props.onChange
 * @param {Function} props.onRemove
 * @returns {JSX.Element}
 */
export function ProfilePhotoUploader({
    value,
    disabled,
    isLoading,
    onChange,
    onRemove,
}) {
    const { t } = useTranslation();

    const [isCropModalOpen, setIsCropModalOpen] = useState(false);

    function handleOpenCropModal() {
        setIsCropModalOpen(true);
    }

    function handleCloseCropModal() {
        setIsCropModalOpen(false);
    }

    return (
        <Box>
            <Stack
                direction={{
                    xs: 'column',
                    sm: 'row',
                }}
                spacing={2}
                alignItems={{
                    xs: 'flex-start',
                    sm: 'center',
                }}
            >
                <Box sx={{ flexShrink: 0 }}>
                    <Box
                        sx={{
                            position: 'relative',
                            width: 96,
                            height: 96,
                            borderRadius: '50%',
                            '&:hover .profile-photo-overlay, &:focus-within .profile-photo-overlay':
                                {
                                    opacity: 1,
                                    pointerEvents: 'auto',
                                },
                        }}
                    >
                        {isLoading ? (
                            <Box
                                sx={{
                                    width: '100%',
                                    height: '100%',
                                    borderRadius: '50%',
                                    border: '1px solid',
                                    borderColor: 'divider',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    bgcolor: 'background.default',
                                }}
                            >
                                <CircularProgress size={28} />
                            </Box>
                        ) : (
                            <Avatar
                                src={value || undefined}
                                sx={{
                                    width: '100%',
                                    height: '100%',
                                    fontSize: 32,
                                    bgcolor: value ? undefined : 'primary.light',
                                    border: '1px solid',
                                    borderColor: 'divider',
                                }}
                            />
                        )}

                        {!isLoading && (
                            <Stack
                                className='profile-photo-overlay'
                                direction='row'
                                spacing={1}
                                sx={{
                                    position: 'absolute',
                                    inset: 0,
                                    borderRadius: '50%',
                                    bgcolor: 'rgba(22,36,62,0.8)',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    opacity: 0,
                                    pointerEvents: 'none',
                                    transition: 'opacity 0.15s ease',
                                    display: {
                                        xs: 'none',
                                        sm: 'flex',
                                    },
                                }}
                            >
                                <IconButton
                                    size='small'
                                    onClick={handleOpenCropModal}
                                    disabled={disabled}
                                    aria-label={t("profile.avatar.upload")}
                                    sx={{
                                        color: '#fff',
                                        bgcolor: 'rgba(255,255,255,0.35)',
                                        '&:hover': {
                                            bgcolor: 'rgba(255,255,255,0.45)',
                                        },
                                    }}
                                >
                                    <PhotoCameraOutlinedIcon fontSize='small' />
                                </IconButton>

                                {value && (
                                    <IconButton
                                        size='small'
                                        onClick={onRemove}
                                        disabled={disabled}
                                        aria-label={t("profile.avatar.delete")}
                                        sx={{
                                            color: 'error.main',
                                            bgcolor: 'rgba(255,255,255,0.65)',
                                            '&:hover': {
                                                bgcolor: 'rgba(255,255,255,0.75)',
                                            },
                                        }}
                                    >
                                        <DeleteOutlineRoundedIcon fontSize='small' />
                                    </IconButton>
                                )}
                            </Stack>
                        )}
                    </Box>

                    <Typography
                        variant='caption'
                        color='text.secondary'
                        sx={{
                            display: 'block',
                            mt: 0.5,
                            fontSize: 10,
                            fontStyle: 'italic',
                            textAlign: {
                                xs: 'left',
                                sm: 'center',
                            },
                        }}
                    >
                        {t("profile.avatar.requirements")}
                    </Typography>
                </Box>

                <Box>
                    {!isLoading && (
                        <Stack
                            direction='row'
                            spacing={1}
                            sx={{
                                display: {
                                    xs: 'flex',
                                    sm: 'none',
                                },
                                mb: 1,
                            }}
                        >
                            <IconButton
                                size='small'
                                onClick={handleOpenCropModal}
                                disabled={disabled}
                                aria-label={t("profile.avatar.upload")}
                                sx={{
                                    border: '1px solid',
                                    borderColor: 'divider',
                                }}
                            >
                                <PhotoCameraOutlinedIcon fontSize='small' />
                            </IconButton>

                            {value && (
                                <IconButton
                                    size='small'
                                    color='error'
                                    onClick={onRemove}
                                    disabled={disabled}
                                    aria-label={t("profile.avatar.delete")}
                                    sx={{
                                        border: '1px solid',
                                        borderColor: 'divider',
                                    }}
                                >
                                    <DeleteOutlineRoundedIcon fontSize='small' />
                                </IconButton>
                            )}
                        </Stack>
                    )}
                </Box>
            </Stack>

            <AvatarCropModal
                open={isCropModalOpen}
                onClose={handleCloseCropModal}
                onApply={onChange}
            />
        </Box>
    );
}

ProfilePhotoUploader.propTypes = {
    value: PropTypes.string,
    disabled: PropTypes.bool,
    isLoading: PropTypes.bool,
    onChange: PropTypes.func.isRequired,
    onRemove: PropTypes.func.isRequired,
};
