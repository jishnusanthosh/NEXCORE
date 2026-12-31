
import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL + "/visitors";

// Get or create a unique browser visitor ID
const getVisitorId = () => {
  let visitorId = localStorage.getItem("nexcoreVisitorId");

  if (!visitorId) {
    visitorId = crypto.randomUUID();
    localStorage.setItem("nexcoreVisitorId", visitorId);
  }

  return visitorId;
};

// Detect device type
const getDeviceType = () => {
  const userAgent = navigator.userAgent;

  if (/tablet|ipad/i.test(userAgent)) {
    return "Tablet";
  }

  if (/mobile|android|iphone/i.test(userAgent)) {
    return "Mobile";
  }

  return "Desktop";
};

// Track visitor
export const trackVisitor = async (page) => {
  try {
    const visitorId = getVisitorId();

    const isNewSession = !sessionStorage.getItem(
      "nexcoreSessionStarted"
    );

    const response = await axios.post(`${API_URL}/track`, {
      visitorId,
      page,
      deviceType: getDeviceType(),
      newSession: isNewSession,
    });

    if (isNewSession) {
      sessionStorage.setItem("nexcoreSessionStarted", "true");
    }

    return response.data;
  } catch (error) {
    console.error("Visitor tracking failed:", error);
    return null;
  }
};
