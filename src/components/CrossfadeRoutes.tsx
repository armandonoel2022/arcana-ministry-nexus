import React, { useEffect, useState } from 'react';
import { Routes, useLocation } from 'react-router-dom';
import { runViewTransition } from '@/lib/viewTransition';

/** Routes that crossfade from the previous page to the next one when the path changes. */
const CrossfadeRoutes: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();
  const [shown, setShown] = useState(location);

  useEffect(() => {
    if (location === shown) return;
    if (location.pathname === shown.pathname) {
      setShown(location);
      return;
    }
    runViewTransition(() => setShown(location));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location]);

  return <Routes location={shown}>{children}</Routes>;
};

export default CrossfadeRoutes;
