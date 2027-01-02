import { useLanguage } from "../../contexts/LanguageContext.jsx";
import { useEffect, useState } from "react";
import {
  FaBell,
  FaEnvelope,
  FaFileInvoiceDollar,
  FaGift,
  FaHeadset,
  FaTriangleExclamation,
} from "react-icons/fa6";
import { Link } from "react-router-dom";

import StatCard from "../../components/admin/StatCard";
import { supabase } from "../../lib/supabase";

const initialCounts = {
  contacts: 0,
  quotes: 0,
  consultations: 0,
  openTickets: 0,
  urgentTickets: 0,
  unreadNotifications: 0,
};

export default function AdminDashboard() {
  const { t, direction } = useLanguage();
  const [counts, setCounts] = useState(initialCounts);
  const [recentActivity, setRecentActivity] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    loadCounts();
  }, []);

  async function loadCounts() {
    setLoading(true);
    setErrorMessage("");

    try {
      const [
        contactsResult,
        quotesResult,
        consultationsResult,
        openTicketsResult,
        urgentTicketsResult,
        unreadResult,
        activityResult,
      ] = await Promise.all([
        supabase.from("ict_contact_messages").select("*", { count: "exact", head: true }),
        supabase.from("ict_rfq_requests").select("*", { count: "exact", head: true }),
        supabase.from("ict_consultation_requests").select("*", { count: "exact", head: true }),
        supabase.from("ict_support_tickets").select("*", { count: "exact", head: true }).in("status", ["open", "in_progress", "waiting_customer"]),
        supabase.from("ict_support_tickets").select("*", { count: "exact", head: true }).eq("priority", "urgent").not("status", "in", '("resolved","closed")'),
        supabase.from("ict_admin_notifications").select("*", { count: "exact", head: true }).eq("is_read", false),
        supabase.from("ict_admin_notifications").select("id,notification_type,title,message,action_url,is_read,created_at").order("created_at", { ascending: false }).limit(8),
      ]);

      const firstError =
        contactsResult.error ||
        quotesResult.error ||
        consultationsResult.error ||
        openTicketsResult.error ||
        urgentTicketsResult.error ||
        unreadResult.error ||
        activityResult.error;

      if (firstError) throw firstError;

      setCounts({
        contacts: contactsResult.count || 0,
        quotes: quotesResult.count || 0,
        consultations: consultationsResult.count || 0,
        openTickets: openTicketsResult.count || 0,
        urgentTickets: urgentTicketsResult.count || 0,
        unreadNotifications: unreadResult.count || 0,
      });
      setRecentActivity(activityResult.data || []);
    } catch (error) {
      console.error("خطأ في تحميل بيانات لوحة الإدارة:", error);
      setErrorMessage(error.message || "تعذر تحميل بيانات لوحة الإدارة.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div dir={direction} className="erp-page">
      <div className="mx-auto max-w-[1500px]">
        <section className="erp-page-header">
          <div>
            <span className="erp-eyebrow">EXECUTIVE OVERVIEW</span>
            <h1 className="erp-page-title">{t("مرحبًا بك في BASMAT ERP")}</h1>
            <p className="erp-page-subtitle">{t("نظرة تشغيلية سريعة على المبيعات والعملاء والدعم وحركة النظام.")}</p>
          </div>
          <button type="button" onClick={loadCounts} disabled={loading} className="erp-btn-primary">
            {t(loading ? "جارٍ التحديث..." : "تحديث البيانات")}
          </button>
        </section>

        {errorMessage && <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-5 text-red-700">{t(errorMessage)}</div>}

        <section className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
          <StatCard icon={<FaEnvelope />} title={t("رسائل التواصل")} value={counts.contacts} loading={loading} />
          <StatCard icon={<FaFileInvoiceDollar />} title={t("طلبات عروض الأسعار")} value={counts.quotes} loading={loading} />
          <StatCard icon={<FaGift />} title={t("طلبات الاستشارات")} value={counts.consultations} loading={loading} />
          <StatCard icon={<FaHeadset />} title={t("طلبات الدعم المفتوحة")} value={counts.openTickets} loading={loading} />
          <StatCard icon={<FaTriangleExclamation />} title={t("طلبات الدعم العاجلة")} value={counts.urgentTickets} loading={loading} />
          <StatCard icon={<FaBell />} title={t("إشعارات غير مقروءة")} value={counts.unreadNotifications} loading={loading} />
        </section>

        <section className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <QuickLink to="/admin/support" title={t("الدعم الفني")} text={t("متابعة التذاكر والردود والمرفقات.")} />
          <QuickLink to="/admin/notifications" title={t("الإشعارات")} text={t("مراجعة أحدث حركات العملاء.")} />
          <QuickLink to="/admin/rfqs" title={t("طلبات عرض السعر")} text={t("متابعة طلبات الأفراد والشركات.")} />
          <QuickLink to="/admin/consultations" title={t("طلبات الاستشارات")} text={t("متابعة الاستشارات والمرفقات.")} />
        </section>

        <section className="erp-card mt-6 p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-black text-[#071d49]">{t("آخر الحركات")}</h2>
              <p className="mt-2 text-slate-600">{t("أحدث إشعارات العملاء والدعم.")}</p>
            </div>
            <Link to="/admin/notifications" className="erp-btn-secondary">{t("كل الإشعارات")}</Link>
          </div>

          <div className="mt-5 divide-y divide-slate-100">
            {recentActivity.map((item) => (
              <Link key={item.id} to={item.action_url || "/admin/notifications"} className="flex items-start justify-between gap-4 py-4 transition hover:bg-slate-50">
                <div>
                  <div className="flex items-center gap-2">
                    {!item.is_read && <span className="h-2.5 w-2.5 rounded-full bg-orange-500" />}
                    <h3 className="font-black text-[#071d49]">{t(item.title)}</h3>
                  </div>
                  {item.message && <p className="mt-1 text-sm text-slate-600">{item.message}</p>}
                </div>
                <time className="shrink-0 text-xs text-slate-400">{new Intl.DateTimeFormat("ar-SA", { dateStyle: "short", timeStyle: "short" }).format(new Date(item.created_at))}</time>
              </Link>
            ))}
            {!loading && !recentActivity.length && <div className="py-8 text-center text-slate-500">{t("لا توجد حركات حتى الآن.")}</div>}
          </div>
        </section>
      </div>
    </div>
  );
}

function QuickLink({ to, title, text }) {
  const { t, direction } = useLanguage();
  return (
    <Link to={to} className="erp-card block p-5 transition hover:-translate-y-0.5 hover:border-slate-300">
      <h3 className="text-[16px] font-black text-[#0f2747]">{t(title)}</h3>
      <p className="mt-2 text-sm leading-6 text-slate-500">{t(text)}</p>
    </Link>
  );
}
