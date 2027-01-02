import { useLanguage } from "../contexts/LanguageContext";
import Header from "../components/Header/Header";

export default function MainLayout({ children }) {
  const { direction } = useLanguage();
  return (
    <div dir={direction} className="min-h-screen bg-white">
      <Header />

      <main>{children}</main>
    </div>
  );
}