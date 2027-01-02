import { useLanguage } from "../../contexts/LanguageContext.jsx";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useCustomerAuth } from "../../contexts/CustomerAuthContext";

export default function ProtectedCustomerRoute() {
  const { t, direction } = useLanguage();
  const location = useLocation();
  const { loading, isAuthenticated } = useCustomerAuth();

  if (loading) {
    return (
      <div dir={direction} className="flex min-h-screen items-center justify-center bg-slate-100">{t("جارٍ التحقق من حساب العميل...")}</div>
    );
  }

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/portal/login"
        replace
        state={{ from: location.pathname + location.search }}
      />
    );
  }

  return <Outlet />;
}
