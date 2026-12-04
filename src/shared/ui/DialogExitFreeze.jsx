import { Fragment, useRef } from 'react';
import PropTypes from 'prop-types';

export function DialogExitFreeze({ isOpen, children }) {
   const frozenChildrenRef = useRef(children);

   if (isOpen) {
      frozenChildrenRef.current = children;
   }

   return (
      <Fragment>{isOpen ? children : frozenChildrenRef.current}</Fragment>
   );
}

DialogExitFreeze.propTypes = {
   isOpen: PropTypes.bool,
   children: PropTypes.node,
};
