import { forwardRef } from "react";
import { Slide } from "@mui/material";
import { MODAL_TRANSITION_EASING } from "../config/transitions";

export const SlideUpTransition = forwardRef(function SlideUpTransition(
  props,
  ref,
) {
  return (
    <Slide direction="up" easing={MODAL_TRANSITION_EASING} {...props} ref={ref} />
  );
});
