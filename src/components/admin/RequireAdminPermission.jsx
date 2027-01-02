import { useLanguage } from "../../contexts/LanguageContext.jsx";
import { Navigate } from "react-router-dom";
import { useAdminAuth } from "../../contexts/AdminAuthContext";

export default function RequireAdminPermission({
  permission,
  children,
}) {
  const { t, direction } = useLanguage();
  const {
    loading,
    isAuthenticated,
    hasPermission,
  } = useAdminAuth();

  if (loading) {
    return (
      <div className="p-8 text-center">{t("جارٍ التحقق من الصلاحيات...")}</div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace />;
  }

  if (
    typeof hasPermission !== "function" ||
    !hasPermission(permission)
  ) {
    return (
      <Navigate
        to="/admin/access-denied"
        replace
      />
    );
  }

  return children;
}
