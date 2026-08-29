import React from "react";
import { useTranslation } from "@/lib/i18n";
import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/button";
import { Instagram, Phone, Mail, MapPin, ArrowUp } from "lucide-react";
import { Link } from "wouter";

export default function Footer() {
  const { t } = useTranslation();
  const { language } = useLanguage();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const campusInfo = {
    sidi_mabrouk: {
      name: t("campus.sidi_mabrouk"),
      address: t("campus.loc.smk"),
      phones: ["0542-39-07-01", "0798-64-56-07", "0666-62-22-28"],
    },
    nouvelle_ville: {
      name: t("campus.nouvelle_ville"),
      address: t("campus.loc.nvl"),
      phones: ["0770-68-02-54", "0551-04-89-92"],
    },
  };

  return (
    <footer className="bg-gray-900 text-gray-100 py-12">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Brand Section */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-red-600 to-red-700 text-white font-bold">
                2N
              </div>
              <div>
                <h3 className="font-bold">2Nice School</h3>
                <p className="text-xs text-red-400">The Place To Be Special</p>
              </div>
            </div>
            <p className="text-sm text-gray-400">
              {t("about.description")}
            </p>
            {/* Social Links */}
            <div className="flex gap-4 pt-4">
              <a
                href="https://instagram.com/2niceschool"
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 rounded-lg bg-gray-800 hover:bg-red-600 transition-colors"
                title="Instagram"
              >
                <Instagram className="h-5 w-5" />
              </a>
              {/* Facebook */}
            <a
              href="https://www.facebook.com/rahmen.talhi.2nice"
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 rounded-lg  bg-gray-800  text-white-700 hover:text-white-600 transition-colors"
              title="Follow us on Facebook"
            >
              <svg
                viewBox="0 0 24 24"
                fill="currentColor"
                className="h-5 w-5"
              >
                <path d="M22 12a10 10 0 1 0-11.56 9.88v-6.99H7.9V12h2.54V9.8c0-2.5 1.49-3.89 3.77-3.89 1.09 0 2.23.2 2.23.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56V12h2.78l-.44 2.89h-2.34v6.99A10 10 0 0 0 22 12z" />
              </svg>
            </a>

            {/* TikTok */}
            <a
              href="https://www.tiktok.com/@2niceschool"
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 rounded-lg  bg-gray-800 text-white-700 hover:text-pink-500 transition-colors"
              title="Follow us on TikTok"
            >
              <svg
                viewBox="0 0 24 24"
                fill="currentColor"
                className="h-5 w-5"
              >
                <path d="M21 8.5a7.5 7.5 0 0 1-4.3-1.4v6.4a5.8 5.8 0 1 1-5.8-5.8c.3 0 .6 0 .9.1v2.8a3 3 0 1 0 2.1 2.9V2h2.8a4.7 4.7 0 0 0 4.3 4.2V8.5z" />
              </svg>
            </a>
            </div>

            
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-semibold mb-4 text-white">{t("footer.quick_links")}</h4>
            <nav className="space-y-2">
              <Link href="/" className="block text-sm text-gray-400 hover:text-red-400 transition-colors no-underline">
                {t("nav.home")}
              </Link>
              <Link href="/tutoring" className="block text-sm text-gray-400 hover:text-red-400 transition-colors no-underline">
                {t("nav.tutoring")}
              </Link>
              <Link href="/training" className="block text-sm text-gray-400 hover:text-red-400 transition-colors no-underline">
                {t("nav.training")}
              </Link>
              <Link href="/workshops" className="block text-sm text-gray-400 hover:text-red-400 transition-colors no-underline">
                {t("nav.workshops")}
              </Link>
            </nav>
          </div>

          {/* Campus 1 */}
          <div>
            <h4 className="font-semibold mb-4 text-white">{campusInfo.sidi_mabrouk.name}</h4>
            <div className="space-y-3 text-sm text-gray-400">
              <div className="flex gap-2">
                <MapPin className="h-4 w-4 text-red-400 flex-shrink-0 mt-0.5" />
                <p>{campusInfo.sidi_mabrouk.address}</p>
              </div>
              {campusInfo.sidi_mabrouk.phones.map((phone) => (
                <div key={phone} className="flex gap-2">
                  <Phone className="h-4 w-4 text-red-400 flex-shrink-0 mt-0.5" />
                  <a href={`tel:${phone}`} className="hover:text-red-400 transition-colors">
                    {phone}
                  </a>
                </div>
              ))}
            </div>
          </div>

          {/* Campus 2 */}
          <div>
            <h4 className="font-semibold mb-4 text-white">{campusInfo.nouvelle_ville.name}</h4>
            <div className="space-y-3 text-sm text-gray-400">
              <div className="flex gap-2">
                <MapPin className="h-4 w-4 text-red-400 flex-shrink-0 mt-0.5" />
                <p>{campusInfo.nouvelle_ville.address}</p>
              </div>
              {campusInfo.nouvelle_ville.phones.map((phone) => (
                <div key={phone} className="flex gap-2">
                  <Phone className="h-4 w-4 text-red-400 flex-shrink-0 mt-0.5" />
                  <a href={`tel:${phone}`} className="hover:text-red-400 transition-colors">
                    {phone}
                  </a>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-gray-800 my-8"></div>

        {/* Bottom Section */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-sm text-gray-400">
            {t("footer.copyright")}
          </p>
          <button
            onClick={scrollToTop}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 transition-colors text-white text-sm font-medium"
          >
            <ArrowUp className="h-4 w-4" />
            {t("footer.back_to_top")}
          </button>
        </div>
      </div>
    </footer>
  );
}
