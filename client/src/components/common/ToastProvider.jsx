
import { Toaster } from "sonner";

const ToastProvider = () => {
  return (
    <Toaster
      position="top-right"
      richColors
      closeButton
      expand={false}
      duration={4000}
      visibleToasts={4}
      theme="dark"
      gap={10}
    />
  );
};

export default ToastProvider;
