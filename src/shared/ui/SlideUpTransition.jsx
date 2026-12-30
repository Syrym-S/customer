import { forwardRef } from "react";
// React: forwardRef — локальное состояние, эффекты и мемоизация компонента
import { Slide } from "@mui/material";
// MUI: Slide — готовые элементы вёрстки
import { MODAL_TRANSITION_EASING } from "../config/transitions";
// MODAL_TRANSITION_EASING — из transitions

/**
 * Компонент SlideUpTransition.
 * @returns {JSX.Element}
 */
export const SlideUpTransition = forwardRef(function SlideUpTransition(
  props,
  ref,
) {
  return (
    <Slide direction="up" easing={MODAL_TRANSITION_EASING} {...props} ref={ref} />
  );
});
