import React, { useState, useEffect, useRef, useCallback } from "react";
import { useTranslation } from "@/lib/i18n";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { MapView } from "@/components/Map";
import {
  Star,
  Users,
  BookOpen,
  TrendingUp,
  CheckCircle,
  MapPin,
  Phone,
  Mail,
  Instagram,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  Award,
  Clock,
  Shield,
  Monitor,
  CreditCard,
  Heart,
  Globe,
} from "lucide-react";
import { Link } from "wouter";



// Campus coordinates
const CAMPUSES = {
  sidiMabrouk: { lat: 36.3646583, lng: 6.6396365, name: "Campus Sidi Mabrouk" },
  nouvelleVille: { lat: 36.2580279, lng: 6.590408, name: "Campus Nouvelle Ville" },
};

export default function Home() {
  const { t } = useTranslation();
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    serviceType: "",
    message: "",
  });

  // Campus map toggle
  const [activeCampus, setActiveCampus] = useState<"sidiMabrouk" | "nouvelleVille">("sidiMabrouk");
  const mapRef = useRef<google.maps.Map | null>(null);
  const markerRef = useRef<google.maps.Marker | null>(null);

  // Testimonials carousel
  const [testimonialIndex, setTestimonialIndex] = useState(0);

  // Animated counters
  const [stats, setStats] = useState({
    students: 0,
    trainings: 0,
    teachers: 0,
    success: 0,
  });
  const [hasAnimated, setHasAnimated] = useState(false);
  const statsRef = useRef<HTMLElement>(null);

  // Intersection observer for stats animation
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !hasAnimated) {
          setHasAnimated(true);
          const targetStats = { students: 2000, trainings: 40, teachers: 70, success: 90 };
          const duration = 2000;
          const steps = 60;
          const interval = duration / steps;
          let step = 0;
          const timer = setInterval(() => {
            step++;
            const progress = step / steps;
            const eased = 1 - Math.pow(1 - progress, 3);
            setStats({
              students: Math.round(eased * targetStats.students),
              trainings: Math.round(eased * targetStats.trainings),
              teachers: Math.round(eased * targetStats.teachers),
              success: Math.round(eased * targetStats.success),
            });
            if (step >= steps) clearInterval(timer);
          }, interval);
        }
      },
      { threshold: 0.3 }
    );
    if (statsRef.current) observer.observe(statsRef.current);
    return () => observer.disconnect();
  }, [hasAnimated]);

  // Campus map switching
  const handleMapReady = useCallback((map: google.maps.Map) => {
    mapRef.current = map;
    const campus = CAMPUSES[activeCampus];
    map.setCenter(campus);
    map.setZoom(15);
    markerRef.current = new google.maps.Marker({
      position: campus,
      map,
      title: campus.name,
    });
  }, [activeCampus]);

  const switchCampus = (campus: "sidiMabrouk" | "nouvelleVille") => {
    setActiveCampus(campus);
    if (mapRef.current) {
      const loc = CAMPUSES[campus];
      mapRef.current.panTo(loc);
      mapRef.current.setZoom(15);
      if (markerRef.current) {
        markerRef.current.setPosition(loc);
        markerRef.current.setTitle(loc.name);
      }
    }
  };

  // Testimonials data
  const testimonials = [
    { name: "Amina B.", role: "Étudiante en Informatique", text: "Grâce à 2Nice School, j'ai obtenu ma certification en développement web et décroché mon premier emploi. Les formateurs sont exceptionnels !", rating: 5 },
    { name: "Karim M.", role: "Élève de Terminale", text: "Les cours de soutien m'ont permis d'améliorer considérablement mes notes. L'accompagnement personnalisé fait toute la différence.", rating: 5 },
    { name: "Sarah L.", role: "Participante Atelier Poterie", text: "Les ateliers créatifs sont un vrai moment de détente et d'apprentissage. J'adore l'ambiance et la qualité de l'enseignement.", rating: 5 },
    { name: "Yacine D.", role: "Formation Marketing Digital", text: "Une formation complète et très pratique. J'ai pu lancer ma propre activité grâce aux compétences acquises ici.", rating: 5 },
    { name: "Nadia R.", role: "Parent d'élève", text: "Mon fils a fait des progrès remarquables depuis qu'il suit les cours à 2Nice School. Je recommande vivement !", rating: 5 },
  ];

  const nextTestimonial = () => setTestimonialIndex((prev) => (prev + 1) % testimonials.length);
  const prevTestimonial = () => setTestimonialIndex((prev) => (prev - 1 + testimonials.length) % testimonials.length);

  // Auto-advance testimonials
  useEffect(() => {
    const timer = setInterval(nextTestimonial, 5000);
    return () => clearInterval(timer);
  }, []);

  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleServiceTypeChange = (value: string) => {
    setFormData((prev) => ({ ...prev, serviceType: value }));
  };

  const contactMutation = trpc.contact.submit.useMutation({
    onSuccess: () => {
      toast.success(t("contact.success"));
      setFormData({ firstName: "", lastName: "", email: "", phone: "", serviceType: "", message: "" });
    },
    onError: () => {
      toast.error(t("contact.error"));
    },
  });

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.serviceType) {
      toast.error("Veuillez sélectionner un service");
      return;
    }
    contactMutation.mutate({
      firstName: formData.firstName,
      lastName: formData.lastName,
      email: formData.email,
      phone: formData.phone,
      serviceType: formData.serviceType as "tutoring" | "training" | "workshop" | "general",
      message: formData.message || undefined,
    });
  };

  // Why choose us items with icons
  const whyChooseUs = [
    { key: "qualified_teachers", icon: GraduationCap },
    { key: "small_groups", icon: Users },
    { key: "personalized", icon: Heart },
    { key: "modern_facilities", icon: Monitor },
    { key: "payment_plans", icon: CreditCard },
    { key: "pedagogical", icon: BookOpen },
    { key: "digital", icon: Globe },
    { key: "certificates", icon: Award },
    { key: "availability", icon: Clock },
  ];

  return (
    <div className="w-full">
      {/* ============================================================================
        HERO SECTION - MODERN EDUCATION CLEAN
============================================================================ */}
<section className="relative min-h-[90vh] flex items-center py-16 md:py-0 bg-white overflow-hidden">

  {/* BACKGROUND SHAPES */}
  <div className="absolute inset-0">
    <div className="absolute top-0 left-0 w-96 h-96 bg-red-100 rounded-full blur-3xl opacity-60"></div>
    <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-red-200 rounded-full blur-3xl opacity-40"></div>
  </div>

  <div className="container mx-auto px-4 relative z-10">

    

    <div className="grid md:grid-cols-2 items-center gap-12">

      {/* LEFT - TEXT */}
      <div className="space-y-6">

        <div className="inline-flex items-center px-4 py-2 rounded-full bg-red-50 border border-red-200 text-red-600 text-sm font-medium">
          {t("hero.subtitle")}
        </div>

        <h1 className="text-5xl md:text-6xl font-extrabold text-gray-900 leading-tight">
          2Nice School
        </h1>

        <p className="text-2xl md:text-3xl font-bold text-red-600">
          The Place To Be Special
        </p>

        <p className="text-gray-600 text-l leading-relaxed whitespace-pre-line">
          {t("hero.description")}
        </p>

        <div className="flex flex-col sm:flex-row gap-4 pt-6">

          <Link href="/tutoring">
            <Button className="bg-red-600 hover:bg-red-700 text-white px-8 py-6 text-lg shadow-lg hover:scale-105 transition">
              {t("hero.cta1")}
            </Button>
          </Link>

          <Link href="#contact">
            <Button
              variant="outline"
              className="border-red-600 text-red-600 hover:bg-red-50 px-8 py-6 text-lg"
            >
              {t("hero.cta2")}
            </Button>
          </Link>

        </div>

      </div>

      {/* RIGHT - IMAGE */}
      <div className="relative">

        <div className="rounded-3xl overflow-hidden shadow-2xl border border-red-100">
          <img
            src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f"
            alt="Education Classroom"
            className="w-full h-[500px] object-cover hover:scale-105 transition duration-700"
          />
        </div>

        {/* FLOATING CARD */}
        <div className="absolute -bottom-6 -left-6 bg-white shadow-xl rounded-2xl p-4 border border-red-100">
          <p className="text-red-600 font-bold text-sm">
            ⭐ Apprentissage moderne & pratique
          </p>
        </div>

      </div>

    </div>
  </div>
</section>

      {/* ============================================================================
          SERVICES SECTION
          ============================================================================ */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-4">
          <h2 className="text-4xl font-bold text-center text-gray-900 mb-4">
            {t("services.title")}
          </h2>
          <p className="text-center text-gray-600 mb-16 max-w-2xl mx-auto">
            {t("hero.description")}
          </p>

          <div className="grid md:grid-cols-3 gap-8">
            <Card className="overflow-hidden hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 group">
              <div className="h-48 bg-gradient-to-br from-white-400 to-white-600 flex items-center justify-center group-hover:scale-105 transition-transform duration-300">
                <img
                  src="/illustrations/Teaching.svg"
                  alt="Tutoring"
                  className="h-50 w-50 mx-auto"
                />
              </div>
              <div className="p-6 space-y-4 ">
                <h3 className="text-lg font-bold text-gray-900 ">
                  {t("services.tutoring")}
                </h3>
                <p className="text-gray-600">
                  {t("services.tutoring_desc")}
                </p>
                <Button 
                  asChild 
                  variant="outline" 
                  className="w-full border-red-200 text-red-600 hover:bg-red-50"
                >
                  <Link href="/tutoring" onClick={() => window.scrollTo({ top: 0, behavior: 'instant' })}>
                    {t("services.discover")}
                  </Link>
                </Button>
              </div>
            </Card>

            <Card className="overflow-hidden hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 group">
              <div className="h-48 bg-gradient-to-br from-white-400 to-white-600 flex items-center justify-center group-hover:scale-105 transition-transform duration-300">
                <img
                  src="/illustrations/Work.svg"
                  alt="Tutoring"
                  className="h-50 w-50 mx-auto"
                />
              </div>
              <div className="p-6 space-y-4">
                <h3 className="text-lg font-bold text-gray-900">
                  {t("services.training")}
                </h3>
                <p className="text-gray-600">
                  {t("services.training_desc")}
                </p>
                <Button 
                  asChild 
                  variant="outline" 
                  className="w-full border-red-200 text-red-600 hover:bg-red-50"
                >
                  <Link href="/training" onClick={() => window.scrollTo({ top: 0, behavior: 'instant' })}>
                    {t("services.discover")}
                  </Link>
                </Button>
              </div>
            </Card>

            <Card className="overflow-hidden hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 group">
              <div className="h-48 bg-gradient-to-br from-white-400 to-white-600 flex items-center justify-center group-hover:scale-105 transition-transform duration-300">
                <img
                  src="/illustrations/Escape_room.svg"
                  alt="Tutoring"
                  className="h-60 w-60 mx-auto"
                />
              </div>
              <div className="p-6 space-y-4">
                <h3 className="text-lg font-bold text-gray-900">
                  {t("services.workshops")}
                </h3>
                <p className="text-gray-600">
                  {t("services.workshops_desc")}
                </p>
                <Button 
                  asChild 
                  variant="outline" 
                  className="w-full border-red-200 text-red-600 hover:bg-red-50"
                >
                  <Link href="/workshops" onClick={() => window.scrollTo({ top: 0, behavior: 'instant' })}>
                    {t("services.discover")}
                  </Link>
                </Button>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* ============================================================================
          STATISTICS SECTION
          ============================================================================ */}
      <section ref={statsRef} className="py-20 bg-gradient-to-r from-red-600 to-red-700 text-white">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div className="space-y-2">
              <p className="text-4xl md:text-5xl font-bold">{stats.students.toLocaleString()}</p>
              <p className="text-lg opacity-90">{t("stats.students")}</p>
            </div>
            <div className="space-y-2">
              <p className="text-4xl md:text-5xl font-bold">{stats.trainings}</p>
              <p className="text-lg opacity-90">{t("stats.trainings")}</p>
            </div>
            <div className="space-y-2">
              <p className="text-4xl md:text-5xl font-bold">{stats.teachers}</p>
              <p className="text-lg opacity-90">{t("stats.teachers")}</p>
            </div>
            <div className="space-y-2">
              <p className="text-4xl md:text-5xl font-bold">{stats.success}%</p>
              <p className="text-lg opacity-90">{t("stats.success_rate")}</p>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================================
    WHY CHOOSE US SECTION
============================================================================ */}
<section className="relative py-24 bg-gradient-to-b from-white via-red-50/40 to-white overflow-hidden">
  <div className="absolute -top-32 -left-32 w-72 h-72 bg-red-100 rounded-full blur-3xl opacity-50" />
  <div className="absolute -bottom-32 -right-32 w-72 h-72 bg-red-100 rounded-full blur-3xl opacity-40" />

  <div className="container relative mx-auto px-4">
    <div className="max-w-3xl mx-auto text-center mb-16">
      <span className="inline-block px-4 py-2 rounded-full bg-red-100 text-red-600 text-sm font-semibold mb-4">
        {t("why.title")}
      </span>

      <h2 className="text-4xl lg:text-5xl font-bold text-gray-900">
        {t("why.title")}
      </h2>
    </div>

    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
  {whyChooseUs.map(({ key, icon: Icon }) => (
    <Card
      key={key}
      className="group rounded-2xl border border-gray-100 bg-white p-5 transition-all duration-300 hover:-translate-y-2 hover:shadow-xl"
    >
      <div className="flex items-start gap-4">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-red-600 transition-transform duration-300 group-hover:scale-105">
          <Icon className="h-6 w-6 text-white" />
        </div>

        <div className="flex-1">
          <h3 className="text-base font-semibold text-gray-900 leading-snug">
            {t(`why.${key}`)}
          </h3>

          <div className="mt-3 h-1 w-10 rounded-full bg-red-600 transition-all duration-300 group-hover:w-16" />
        </div>
      </div>
    </Card>
  ))}
</div>
  </div>
</section>


      {/* ============================================================================
          CONTACT MAP SECTION (SWITCHABLE)
          ============================================================================ */}
<section id="contact" className="py-16 md:py-20 bg-gray-50">
  <div className="container mx-auto px-4">
    <h2 className="text-3xl md:text-4xl font-bold text-center text-gray-900 mb-12">
      {t("contact.title")}
    </h2>

    <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 max-w-6xl mx-auto">
      
      {/* Contact Info + Réseaux */}
      <div className="space-y-10">
        {/* Campus Sidi Mabrouk */}
        <div className="space-y-3">
          <h3 className="text-xl font-bold text-gray-900">
            {t("campus.sidi_mabrouk")}
          </h3>
          <div className="space-y-2.5 text-gray-600">
            <p className="flex gap-3">
              <MapPin className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
              {t("campus.loc.smk")}
            </p>
            <p className="flex gap-3">
              <Phone className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
              <a href="tel:0542390701" className="hover:text-red-600">0542 39 07 01</a>
            </p>
            <p className="flex gap-3">
              <Phone className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
              <a href="tel:0798645607" className="hover:text-red-600">0798 64 56 07</a>
            </p>
          </div>
        </div>

        {/* Campus Nouvelle Ville */}
        <div className="space-y-3">
          <h3 className="text-xl font-bold text-gray-900">
            {t("campus.nouvelle_ville")}
          </h3>
          <div className="space-y-2.5 text-gray-600">
            <p className="flex gap-3">
              <MapPin className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
              {t("campus.loc.nvl")}
            </p>
            <p className="flex gap-3">
              <Phone className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
              <a href="tel:0770680254" className="hover:text-red-600">0770 68 02 54</a>
            </p>
            <p className="flex gap-3">
              <Phone className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
              <a href="tel:0551048992" className="hover:text-red-600">0551 04 89 92</a>
            </p>
          </div>
        </div>

        {/* Réseaux Sociaux - Plus grand sur mobile */}
        <div className="pt-4">
          <h3 className="text-lg font-semibold mb-4">Suivez-nous</h3>
          <div className="flex flex-col gap-3">
            {/* Instagram */}
            <a
              href="https://instagram.com/2niceschool"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-4 p-4 rounded-xl bg-gradient-to-r from-pink-500 to-red-500 text-white hover:shadow-xl transition-all active:scale-[0.98]"
            >
              <Instagram className="h-6 w-6" />
              <div>
                <p className="font-semibold">@2niceschool</p>
                <p className="text-sm opacity-90">44K+ abonnés</p>
              </div>
            </a>

            {/* TikTok */}
            <a
              href="https://www.tiktok.com/@2niceschool"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-4 p-4 rounded-xl bg-gradient-to-r from-black to-pink-600 text-white hover:shadow-xl transition-all active:scale-[0.98]"
            >
              <svg viewBox="0 0 24 24" fill="currentColor" className="h-6 w-6">
                <path d="M21 8.5a7.5 7.5 0 0 1-4.3-1.4v6.4a5.8 5.8 0 1 1-5.8-5.8c.3 0 .6 0 .9.1v2.8a3 3 0 1 0 2.1 2.9V2h2.8a4.7 4.7 0 0 0 4.3 4.2V8.5z" />
              </svg>
              <div>
                <p className="font-semibold">@2niceschool</p>
                <p className="text-sm opacity-90">Suivez-nous</p>
              </div>
            </a>

            {/* Facebook */}
            <a
              href="https://www.facebook.com/rahmen.talhi.2nice"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-4 p-4 rounded-xl bg-gradient-to-r from-blue-600 to-blue-800 text-white hover:shadow-xl transition-all active:scale-[0.98]"
            >
              <svg viewBox="0 0 24 24" fill="currentColor" className="h-6 w-6">
                <path d="M22 12a10 10 0 1 0-11.56 9.88v-6.99H7.9V12h2.54V9.8c0-2.5 1.49-3.89 3.77-3.89 1.09 0 2.23.2 2.23.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56V12h2.78l-.44 2.89h-2.34v6.99A10 10 0 0 0 22 12z" />
              </svg>
              <div>
                <p className="font-semibold">2Nice School</p>
                <p className="text-sm opacity-90">Page officielle</p>
              </div>
            </a>
          </div>
        </div>
      </div>

      {/* Carte Interactive - Plus grande sur mobile */}
      <div className="space-y-4">
        <div className="flex gap-2 flex-wrap">
          <Button
            variant={activeCampus === "sidiMabrouk" ? "default" : "outline"}
            onClick={() => switchCampus("sidiMabrouk")}
            className={activeCampus === "sidiMabrouk" ? "bg-red-600 hover:bg-red-700" : ""}
          >
            <MapPin className="h-4 w-4 mr-2" />
            Sidi Mabrouk
          </Button>
          <Button
            variant={activeCampus === "nouvelleVille" ? "default" : "outline"}
            onClick={() => switchCampus("nouvelleVille")}
            className={activeCampus === "nouvelleVille" ? "bg-red-600 hover:bg-red-700" : ""}
          >
            <MapPin className="h-4 w-4 mr-2" />
            Nouvelle Ville
          </Button>
        </div>

        <div className="rounded-2xl overflow-hidden shadow-xl border border-gray-200">
          <MapView
            className="w-full h-[320px] sm:h-[380px] lg:h-[460px]"   // ← Amélioré pour mobile
            initialCenter={CAMPUSES[activeCampus]}
            initialZoom={15}
            onMapReady={handleMapReady}
          />
        </div>
      </div>
    </div>
  </div>
</section>
    </div>
  );
}
