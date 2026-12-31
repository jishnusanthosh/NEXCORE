
import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { trackVisitor } from "../services/visitorService";

const VisitorTracker = () => {
  const location = useLocation();
  const lastTrackedPage = useRef("");

  useEffect(() => {
    const page = location.pathname + location.search;

    if (lastTrackedPage.current === page) {
      return;
    }

    lastTrackedPage.current = page;

    trackVisitor(page);
  }, [location.pathname, location.search]);

  return null;
};

export default VisitorTracker;
