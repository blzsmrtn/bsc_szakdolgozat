import { toast, ToastOptions } from "react-toastify";

const props: ToastOptions = {
  position: "bottom-right",
  autoClose: 2000,
  closeOnClick: true,
};

export const showSuccessToast = (message: string, theme?: string) => {
  theme === undefined ? "dark" : theme;
  toast.success(message, {
    theme,
    ...props,
  });
};

export const showErrorToast = (message: string, theme?: string) => {
  theme === undefined ? "dark" : theme;
  toast.error(message, {
    theme,
    ...props,
  });
};

export const showInfoToast = (message: string, theme?: string) => {
    theme === undefined ? "dark" : theme;
    toast.info(message, {
      theme,
      ...props,
    });
  };
  