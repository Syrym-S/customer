import { useLayoutEffect, useRef } from "react";
import PropTypes from "prop-types";
import { Box, useTheme } from "@mui/material";
import { useLocation, useNavigationType } from "react-router-dom";
import {
  PAGE_TRANSITION_DURATION,
  PAGE_TRANSITION_EASING,
  PAGE_TRANSITION_RISE,
  PAGE_TRANSITION_SHIFT,
} from "../shared/config/transitions";
import {
  getHistoryIndex,
  getPageSection,
  isSheetSection,
  prefersReducedMotion,
} from "./page-transition";

function getStartOffset({ isSheet, isBack, isRtl }) {
  if (isSheet) {
    return `0, ${PAGE_TRANSITION_RISE}px`;
  }

  const towardsStart = isBack !== isRtl;
  const shift = towardsStart ? PAGE_TRANSITION_SHIFT : -PAGE_TRANSITION_SHIFT;

  return `${shift}px, 0`;
}

export function PageTransition({ children }) {
  const nodeRef = useRef(null);
  const location = useLocation();
  const navigationType = useNavigationType();
  const theme = useTheme();

  const section = getPageSection(location.pathname);
  const previousSectionRef = useRef(section);
  const previousHistoryIndexRef = useRef(getHistoryIndex());

  useLayoutEffect(() => {
    const historyIndex = getHistoryIndex();
    const previousHistoryIndex = previousHistoryIndexRef.current;

    previousHistoryIndexRef.current = historyIndex;

    if (previousSectionRef.current === section) {
      return;
    }

    previousSectionRef.current = section;

    const node = nodeRef.current;

    if (!node?.animate || prefersReducedMotion()) {
      return;
    }

    const isBack =
      historyIndex !== null && previousHistoryIndex !== null
        ? historyIndex < previousHistoryIndex
        : navigationType === "POP";

    const offset = getStartOffset({
      isSheet: isSheetSection(location.pathname),
      isBack,
      isRtl: theme.direction === "rtl",
    });

    node.getAnimations().forEach((animation) => {
      animation.cancel();
    });

    node.animate(
      [
        { opacity: 0, transform: `translate3d(${offset}, 0)` },
        { opacity: 1, transform: "translate3d(0, 0, 0)" },
      ],
      {
        duration: PAGE_TRANSITION_DURATION,
        easing: PAGE_TRANSITION_EASING,
        fill: "backwards",
      },
    );
  }, [location.pathname, navigationType, section, theme.direction]);

  return (
    <Box ref={nodeRef} sx={{ overflowX: "clip" }}>
      {children}
    </Box>
  );
}

PageTransition.propTypes = {
  children: PropTypes.node,
};
