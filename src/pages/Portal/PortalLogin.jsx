import { useLanguage } from "../../contexts/LanguageContext.jsx";
import { useState } from "react";
import {
  Link,
  Navigate,
  useLocation,
  useNavigate,
} from "react-router-dom";

import { useCustomerAuth } from "../../contexts/CustomerAuthContext";

export default function PortalLogin() {
  const { t, direction } = useLanguage();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [infoMessage, setInfoMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [resetting, setResetting] = useState(false);

  const { loading, isAuthenticated, signIn, resetPassword } =
    useCustomerAuth();

  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || "/portal";

  if (!loading && isAuthenticated) {
    return <Navigate to={redirectTo} replace />;
  }

  async function submit(event) {
    event.preventDefault();
    setSubmitting(true);
    setErrorMessage("");
    setInfoMessage("");

    try {
      await signIn(email, password);
      navigate(redirectTo, { replace: true });
    } catch (error) {
      setErrorMessage(error.message || "تعذر تسجيل الدخول.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleResetPassword() {
    setErrorMessage("");
    setInfoMessage("");

    if (!email.trim()) {
      return setErrorMessage(
        "اكتب بريدك الإلكتروني أولًا ثم اضغط نسيت كلمة المرور."
      );
    }

    try {
      setResetting(true);
      await resetPassword(email);
      setInfoMessage(
        "تم إرسال رابط استعادة كلمة المرور إلى بريدك الإلكتروني."
      );
    } catch (error) {
      setErrorMessage(
        error.message || "تعذر إرسال رابط استعادة كلمة المرور."
      );
    } finally {
      setResetting(false);
    }
  }

  return (
    <div dir={direction} className="flex min-h-screen items-center justify-center bg-[#03152f] px-4 py-10">
      <form onSubmit={submit} className="w-full max-w-md rounded-3xl bg-white p-8 shadow-2xl">
        <img src="/logo.png" alt={t("بصمة النوابغ")} className="mx-auto h-24 w-24 rounded-full object-contain" />

        <h1 className="mt-6 text-center text-3xl font-black text-[#071d49]">{t("بوابة العملاء")}</h1>
        <p className="mt-3 text-center leading-7 text-slate-500">{t("سجل الدخول لمتابعة الطلبات وعروض الأسعار والمشاريع والفواتير.")}</p>

        {errorMessage && <div className="mt-6 rounded-2xl bg-red-50 p-4 text-red-700">{t(errorMessage)}</div>}
        {infoMessage && <div className="mt-6 rounded-2xl bg-green-50 p-4 text-green-800">{t(infoMessage)}</div>}

        <label className="mt-7 block">
          <span className="mb-2 block font-bold">{t("البريد الإلكتروني")}</span>
          <input type="email" dir="ltr" value={email} required autoComplete="email"
            onChange={(e) => setEmail(e.target.value)} className="form-input" />
        </label>

        <label className="mt-5 block">
          <span className="mb-2 block font-bold">{t("كلمة المرور")}</span>
          <input type="password" value={password} required autoComplete="current-password"
            onChange={(e) => setPassword(e.target.value)} className="form-input" />
        </label>

        <button type="submit" disabled={submitting}
          className="mt-7 w-full rounded-2xl bg-[#ff7417] px-6 py-4 text-lg font-black text-white disabled:opacity-60">
          {t(submitting ? "جارٍ الدخول..." : "دخول العميل")}
        </button>

        <button type="button" onClick={handleResetPassword} disabled={resetting}
          className="mt-4 w-full font-bold text-blue-700 disabled:opacity-60">
          {t(resetting ? "جارٍ إرسال الرابط..." : "نسيت كلمة المرور؟")}
        </button>

        <div className="mt-7 border-t border-slate-200 pt-6 text-center">
          <p className="text-slate-600">{t("ليس لديك حساب؟")}</p>

          <Link to="/portal/register" state={{ from: redirectTo }}
            className="mt-3 inline-block w-full rounded-2xl border-2 border-[#071d49] px-6 py-4 font-black text-[#071d49]">{t("إنشاء حساب جديد")}</Link>

          <Link to="/"
            className="mt-3 inline-block w-full rounded-2xl border border-slate-300 px-6 py-4 font-black text-slate-700">{t("العودة إلى الموقع")}</Link>
        </div>
      </form>
    </div>
  );
}
