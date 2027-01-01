
import { useEffect } from "react";
import AppRoutes from "./routes/AppRoutes";
import ToastProvider from "./components/common/ToastProvider";

function App() {
  useEffect(() => {
    const handleAuthExpired = () => {
      if (window.location.pathname !== "/login") {
        window.location.replace("/login");
      }
    };

    window.addEventListener("authExpired", handleAuthExpired);

    return () => {
      window.removeEventListener("authExpired", handleAuthExpired);
    };
  }, []);

  return (
    <>
      <ToastProvider />
      <AppRoutes />
    </>
  );
}

export default App;
