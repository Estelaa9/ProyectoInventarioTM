import { RouterProvider } from "react-router";
import { AuthProvider } from "../features/auth/AuthContext.jsx";
import { ToastProvider } from "../shared/ui/Toasts.jsx";
import { router } from "./router.jsx";

export function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <RouterProvider router={router} />
      </AuthProvider>
    </ToastProvider>
  );
}
