import React, { useState } from "react";
import { useTranslation, Language } from "@/lib/i18n";
import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Menu, X, Instagram, Globe } from "lucide-react";
import { Link } from "wouter";

export default function Header() {
  const { t, lang } = useTranslation();
  const { setLanguage, languages } = useLanguage();
  
  // Ensure lang is properly typed
  const currentLang = (lang || "fr") as Language;
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { label: t("nav.home"), href: "/" },
    { label: t("nav.tutoring"), href: "/tutoring" },
    { label: t("nav.training"), href: "/training" },
    { label: t("nav.workshops"), href: "/workshops" },
    { label: t("nav.contact"), href: "/#contact" },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-gray-200 bg-white shadow-sm">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          {/* Logo & Brand */}
          <Link href="/" className="flex items-center gap-2 no-underline">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-red-600 to-red-700 text-white font-bold">
              2N
            </div>
            <div className="hidden sm:block">
              <h1 className="text-lg font-bold text-gray-900">2Nice School</h1>
              <p className="text-xs text-red-600">The Place To Be Special</p>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-8">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-xs font-medium text-gray-700 hover:text-red-600 transition-colors no-underline"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Right Actions */}

          <div className="flex items-center gap-4">

            {/* Instagram */}
            <a
              href="https://instagram.com/2niceschool"
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 text-gray-700 hover:text-red-600 transition-colors"
              title="Follow us on Instagram"
            >
              <Instagram className="h-5 w-5" />
            </a>

            {/* Facebook */}
            <a
              href="https://www.facebook.com/rahmen.talhi.2nice"
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 text-gray-700 hover:text-blue-600 transition-colors"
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
              className="p-2 text-gray-700 hover:text-pink-500 transition-colors"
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


            {/* Language Switcher */}
            {/*<DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="gap-2">
                  <Globe className="h-4 w-4" />
                  <span className="hidden sm:inline">{languages[currentLang]?.name}</span>
                  <span className="sm:hidden">{languages[currentLang]?.flag}</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {Object.entries(languages).map(([langCode, langInfo]) => (
                  <DropdownMenuItem
                    key={langCode}
                    onClick={() => setLanguage(langCode as Language)}
                    className={currentLang === langCode ? "bg-red-50" : ""}
                  >
                    <span className="mr-2">{langInfo.flag}</span>
                    {langInfo.name}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
*/}
            {/* Mobile Menu Toggle */}
            <button
              className="md:hidden p-2 text-gray-700 hover:text-red-600"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <nav className="md:hidden mt-4 pt-4 border-t border-gray-200 space-y-2">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="block px-4 py-2 text-sm font-medium text-gray-700 hover:bg-red-50 hover:text-red-600 rounded transition-colors no-underline"
                onClick={() => setMobileMenuOpen(false)}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        )}
      </div>
    </header>
  );
}
