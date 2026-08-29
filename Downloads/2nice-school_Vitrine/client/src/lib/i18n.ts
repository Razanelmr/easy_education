// i18n configuration for 2Nice School
// Supports: French (FR), English (EN), Arabic (AR with RTL)

export type Language = "fr" | "en" | "ar";

export const LANGUAGES: Record<Language, { name: string; flag: string; dir: "ltr" | "rtl" }> = {
  fr: { name: "Français", flag: "🇫🇷", dir: "ltr" },
  en: { name: "English", flag: "🇬🇧", dir: "ltr" },
  ar: { name: "العربية", flag: "🇩🇿", dir: "rtl" },
};

export const DEFAULT_LANGUAGE: Language = "fr";

// Get current language from localStorage or default
export function getCurrentLanguage(): Language {
  if (typeof window === "undefined") return DEFAULT_LANGUAGE;
  const stored = localStorage.getItem("language");
  if (stored && stored in LANGUAGES) return stored as Language;
  return DEFAULT_LANGUAGE;
}

// Set language in localStorage and update document
export function setLanguage(lang: Language) {
  localStorage.setItem("language", lang);
  document.documentElement.lang = lang;
  document.documentElement.dir = LANGUAGES[lang].dir;
  document.documentElement.setAttribute("data-lang", lang);
}

// Initialize language on app load
export function initializeLanguage() {
  const lang = getCurrentLanguage();
  setLanguage(lang);
}

// Translation keys and structure
export const translations: Record<Language, Record<string, string>> = {
  fr: {
    // Navigation
    "nav.home": "Accueil",
    "nav.tutoring": "Cours de Soutien",
    "nav.training": "Formations",
    "nav.workshops": "Ateliers",
    "nav.contact": "Contact",
    "nav.admin": "Administration",

    // Hero
    "hero.title": "2Nice School",
    "hero.slogan": "The Place To Be Special 💪🏆",
    "hero.subtitle": "🎓 Future Skills • Excellence • Innovation",
    "hero.subtitle2": "⭐ Apprentissage moderne & pratique",
    "hero.description": "Apprenez, pratiquez et progressez. \nNos cours, formations professionnelles et ateliers vous préparent concrètement aux exigences du monde réel.",
    "hero.cta1": "Commencer maintenant",
    "hero.cta2": "Nous contacter",

    // About
    "about.title": "Qui sommes-nous ?",
    "about.description": "2Nice School est un établissement spécialisé dans les cours de soutien scolaire, les formations professionnelles et les ateliers éducatifs et créatifs.",
    "about.mission": "Notre mission est d'accompagner chaque apprenant vers la réussite grâce à un enseignement moderne, un suivi personnalisé et des enseignants qualifiés.",
    "about.value_excellence": "Excellence",
    "about.value_support": "Accompagnement",
    "about.value_success": "Réussite",
    "about.value_innovation": "Innovation",
    "about.value_professionalism": "Professionnalisme",

    // Services
    "services.title": "Nos Services",
    "services.tutoring": "Cours de Soutien",
    "services.tutoring_desc": "Accompagnement pour tous les niveaux",
    "services.training": "Formations Professionnelles",
    "services.training_desc": "Formations reconnues pour votre carrière",
    "services.workshops": "Ateliers Créatifs",
    "services.workshops_desc": "Développez vos talents artistiques",
    "services.discover": "Découvrir",

    // Why Choose Us
    "why.title": "Pourquoi choisir 2Nice School ?",
    "why.qualified_teachers": "Professeurs qualifiés",
    "why.small_groups": "Petits groupes",
    "why.personalized": "Suivi personnalisé",
    "why.modern_facilities": "Locaux modernes",
    "why.payment_plans": "Paiement par tranches",
    "why.pedagogical": "Accompagnement pédagogique",
    "why.digital": "Plateforme numérique",
    "why.certificates": "Certificats reconnus",
    "why.availability": "Disponibilité",
    "why.support": "Support permanent",

    // Statistics
    "stats.students": "Étudiants",
    "stats.trainings": "Formations",
    "stats.teachers": "Enseignants",
    "stats.success_rate": "Taux de réussite",
    "stats.satisfaction": "Satisfaction",

    // Campuses
    "campus.title": "Nos Deux Campus",
    "campus.sidi_mabrouk": "Campus Sidi Mabrouk",
    "campus.nouvelle_ville": "Campus Nouvelle Ville",
    "campus.location": "Localisation",
    "campus.loc.smk" : "Sidi Mabrouk, Constantine",
    "campus.loc.nvl" : "Nouvelle Ville – Entrée El Istiklal",
    "campus.principal" : "Campus Principal",
    "campus.phones": "Téléphones",
    "campus.view_map": "Voir sur la carte",

    // Testimonials
    "testimonials.title": "Témoignages",
    "testimonials.from": "de",

    // Contact
    "contact.title": "Nous Contacter",
    "contact.form_title": "Je souhaite être contacté",
    "contact.first_name": "Prénom",
    "contact.last_name": "Nom",
    "contact.email": "Email",
    "contact.phone": "Téléphone",
    "contact.campus": "Campus",
    "contact.service_type": "Type de service",
    "contact.message": "Message",
    "contact.send": "Envoyer",
    "contact.success": "Merci ! Nous vous contacterons bientôt.",
    "contact.error": "Une erreur s'est produite. Veuillez réessayer.",

    // Footer
    "footer.quick_links": "Liens rapides",
    "footer.services": "Nos services",
    "footer.contact": "Coordonnées",
    "footer.follow": "Nous suivre",
    "footer.copyright": "© 2026 2Nice School. Tous droits réservés.",
    "footer.back_to_top": "Retour en haut",

    // Tutoring Page
    "tutoring.title": "Cours de Soutien Scolaire",
    "tutoring.subtitle": "Accompagnement personnalisé pour tous les niveaux, du primaire à l'université.",
    "tutoring.levels_title": "Nos Niveaux",
    "tutoring.primary": "Primaire",
    "tutoring.middle": "Moyen",
    "tutoring.high": "Lycée",
    "tutoring.university": "Universitaire",
    "tutoring.primary_desc": "Cours de soutien pour les élèves du primaire dans toutes les matières fondamentales.",
    "tutoring.middle_desc": "Accompagnement complet pour les élèves du cycle moyen avec suivi personnalisé.",
    "tutoring.high_desc": "Préparation intensive au BAC avec des professeurs expérimentés.",
    "tutoring.university_desc": "Soutien universitaire dans les matières scientifiques et techniques.",
    "tutoring.teachers_title": "Nos Professeurs",
    "tutoring.cta_title": "Prêt à réussir ?",
    "tutoring.cta_desc": "Inscrivez-vous dès maintenant et bénéficiez d'un accompagnement personnalisé.",
    "tutoring.cta_button": "S'inscrire maintenant",

    // Training Page
    "training.title": "Formations Professionnelles",
    "training.subtitle": "Des formations certifiantes pour booster votre carrière.",
    "training.all": "Toutes",
    "training.details": "Voir détails",
    "training.enroll": "S'inscrire",

    // Workshops Page
    "workshops.title": "Ateliers Créatifs",
    "workshops.subtitle": "Développez vos talents artistiques dans un cadre inspirant.",
    "workshops.details": "Voir détails",
    "workshops.info_title": "Comment ça marche ?",
    "workshops.info_desc": "Nos ateliers sont ouverts à tous les âges et niveaux. Rejoignez-nous pour une expérience créative unique.",
    "workshops.cta_title": "Rejoignez nos ateliers",
    "workshops.cta_desc": "Places limitées ! Inscrivez-vous dès maintenant pour réserver votre place.",

    // Instagram
    "instagram.title": "Suivez-nous sur Instagram",
    "instagram.follow": "Voir plus sur Instagram",

    // Admin
    "admin.dashboard": "Tableau de bord",
    "admin.teachers": "Professeurs",
    "admin.trainings": "Formations",
    "admin.registrations": "Inscriptions",
    "admin.settings": "Paramètres",
  },

  en: {
    // Navigation
    "nav.home": "Home",
    "nav.tutoring": "Tutoring",
    "nav.training": "Training",
    "nav.workshops": "Workshops",
    "nav.contact": "Contact",
    "nav.admin": "Admin",

    // Hero
    "hero.title": "2Nice School",
    "hero.slogan": "The Place To Be Special 💪🏆",
    "hero.subtitle": "Your success starts here",
    "hero.description": "Discover our excellence services: tutoring, professional training and creative workshops.",
    "hero.cta1": "Discover our services",
    "hero.cta2": "Enroll now",

    // About
    "about.title": "About Us",
    "about.description": "2Nice School is an institution specialized in tutoring, professional training and educational and creative workshops.",
    "about.mission": "Our mission is to guide each learner towards success through modern teaching, personalized support and qualified teachers.",
    "about.value_excellence": "Excellence",
    "about.value_support": "Support",
    "about.value_success": "Success",
    "about.value_innovation": "Innovation",
    "about.value_professionalism": "Professionalism",

    // Services
    "services.title": "Our Services",
    "services.tutoring": "Tutoring",
    "services.tutoring_desc": "Personalized support for all levels",
    "services.training": "Professional Training",
    "services.training_desc": "Recognized training for your career",
    "services.workshops": "Creative Workshops",
    "services.workshops_desc": "Develop your artistic talents",
    "services.discover": "Discover",

    // Why Choose Us
    "why.title": "Why Choose 2Nice School?",
    "why.qualified_teachers": "Qualified Teachers",
    "why.small_groups": "Small Groups",
    "why.personalized": "Personalized Support",
    "why.modern_facilities": "Modern Facilities",
    "why.payment_plans": "Payment Plans",
    "why.pedagogical": "Pedagogical Support",
    "why.digital": "Digital Platform",
    "why.certificates": "Recognized Certificates",
    "why.availability": "Availability",
    "why.support": "Permanent Support",

    // Statistics
    "stats.students": "Students",
    "stats.trainings": "Trainings",
    "stats.teachers": "Teachers",
    "stats.success_rate": "Success Rate",
    "stats.satisfaction": "Satisfaction",

    // Campuses
    "campus.title": "Our Two Campuses",
    "campus.sidi_mabrouk": "Sidi Mabrouk Campus",
    "campus.nouvelle_ville": "Nouvelle Ville Campus",
    "campus.loc.smk": "Sidi Mabrouk, Constantine",
    "campus.principal": "Main Campus",
    "campus.loc.nvl": "New City – El Istiklal Entrance",
    "campus.location": "Location",
    "campus.phones": "Phone Numbers",
    "campus.view_map": "View on map",

    // Testimonials
    "testimonials.title": "Testimonials",
    "testimonials.from": "from",

    // Contact
    "contact.title": "Contact Us",
    "contact.form_title": "I want to be contacted",
    "contact.first_name": "First Name",
    "contact.last_name": "Last Name",
    "contact.email": "Email",
    "contact.phone": "Phone",
    "contact.campus": "Campus",
    "contact.service_type": "Service Type",
    "contact.message": "Message",
    "contact.send": "Send",
    "contact.success": "Thank you! We will contact you soon.",
    "contact.error": "An error occurred. Please try again.",

    // Footer
    "footer.quick_links": "Quick Links",
    "footer.services": "Our Services",
    "footer.contact": "Contact",
    "footer.follow": "Follow Us",
    "footer.copyright": "© 2026 2Nice School. All rights reserved.",
    "footer.back_to_top": "Back to top",
    

    // Tutoring Page
    "tutoring.title": "Academic Tutoring",
    "tutoring.subtitle": "Personalized support for all levels, from primary to university.",
    "tutoring.levels_title": "Our Levels",
    "tutoring.primary": "Primary",
    "tutoring.middle": "Middle School",
    "tutoring.high": "High School",
    "tutoring.university": "University",
    "tutoring.primary_desc": "Tutoring for primary school students in all fundamental subjects.",
    "tutoring.middle_desc": "Complete support for middle school students with personalized follow-up.",
    "tutoring.high_desc": "Intensive BAC preparation with experienced teachers.",
    "tutoring.university_desc": "University support in scientific and technical subjects.",
    "tutoring.teachers_title": "Our Teachers",
    "tutoring.cta_title": "Ready to succeed?",
    "tutoring.cta_desc": "Enroll now and benefit from personalized support.",
    "tutoring.cta_button": "Enroll Now",

    // Training Page
    "training.title": "Professional Training",
    "training.subtitle": "Certified training to boost your career.",
    "training.all": "All",
    "training.details": "View Details",
    "training.enroll": "Enroll",

    // Workshops Page
    "workshops.title": "Creative Workshops",
    "workshops.subtitle": "Develop your artistic talents in an inspiring environment.",
    "workshops.details": "View Details",
    "workshops.info_title": "How it works?",
    "workshops.info_desc": "Our workshops are open to all ages and levels. Join us for a unique creative experience.",
    "workshops.cta_title": "Join our workshops",
    "workshops.cta_desc": "Limited spots! Register now to reserve your place.",

    // Instagram
    "instagram.title": "Follow us on Instagram",
    "instagram.follow": "See more on Instagram",

    // Admin
    "admin.dashboard": "Dashboard",
    "admin.teachers": "Teachers",
    "admin.trainings": "Trainings",
    "admin.registrations": "Registrations",
    "admin.settings": "Settings",
  },

  ar: {
    // Navigation
    "nav.home": "الرئيسية",
    "nav.tutoring": "الدروس الخصوصية",
    "nav.training": "التدريبات",
    "nav.workshops": "ورش العمل",
    "nav.contact": "اتصل بنا",
    "nav.admin": "الإدارة",

    // Hero
    "hero.title": "2Nice School",
    "hero.slogan": "The Place To Be Special 💪🏆",
    "hero.subtitle": "نجاحك يبدأ هنا",
    "hero.description": "اكتشف خدماتنا المتميزة: الدروس الخصوصية والتدريبات المهنية وورش العمل الإبداعية.",
    "hero.cta1": "اكتشف خدماتنا",
    "hero.cta2": "التسجيل الآن",

    // About
    "about.title": "من نحن",
    "about.description": "2Nice School هي مؤسسة متخصصة في الدروس الخصوصية والتدريبات المهنية وورش العمل التعليمية والإبداعية.",
    "about.mission": "مهمتنا هي توجيه كل متعلم نحو النجاح من خلال التعليم الحديث والدعم الشخصي والمعلمين المؤهلين.",
    "about.value_excellence": "التميز",
    "about.value_support": "الدعم",
    "about.value_success": "النجاح",
    "about.value_innovation": "الابتكار",
    "about.value_professionalism": "الاحترافية",

    // Services
    "services.title": "خدماتنا",
    "services.tutoring": "الدروس الخصوصية",
    "services.tutoring_desc": "دعم شخصي لجميع المستويات",
    "services.training": "التدريبات المهنية",
    "services.training_desc": "تدريبات معترف بها لمسيرتك الوظيفية",
    "services.workshops": "ورش العمل الإبداعية",
    "services.workshops_desc": "طور مواهبك الفنية",
    "services.discover": "اكتشف",

    // Why Choose Us
    "why.title": "لماذا تختار 2Nice School؟",
    "why.qualified_teachers": "معلمون مؤهلون",
    "why.small_groups": "مجموعات صغيرة",
    "why.personalized": "دعم شخصي",
    "why.modern_facilities": "مرافق حديثة",
    "why.payment_plans": "خطط الدفع",
    "why.pedagogical": "الدعم التربوي",
    "why.digital": "منصة رقمية",
    "why.certificates": "شهادات معترف بها",
    "why.availability": "التوفر",
    "why.support": "الدعم الدائم",

    // Statistics
    "stats.students": "الطلاب",
    "stats.trainings": "التدريبات",
    "stats.teachers": "المعلمون",
    "stats.success_rate": "معدل النجاح",
    "stats.satisfaction": "الرضا",

    // Campuses
    "campus.title": "حرمنا الجامعي",
    "campus.sidi_mabrouk": "حرم سيدي مبروك",
    "campus.nouvelle_ville": "حرم المدينة الجديدة",
    "campus.loc.smk": "سيدي مبروك، قسنطينة",
    "campus.principal": "الحرم الرئيسي",
    "campus.loc.nvl": "المدينة الجديدة – مدخل الاستقلال",
    "campus.location": "الموقع",
    "campus.phones": "أرقام الهاتف",
    "campus.view_map": "عرض على الخريطة",

    // Testimonials
    "testimonials.title": "الآراء",
    "testimonials.from": "من",

    // Contact
    "contact.title": "اتصل بنا",
    "contact.form_title": "أريد أن يتصل بي",
    "contact.first_name": "الاسم الأول",
    "contact.last_name": "اسم العائلة",
    "contact.email": "البريد الإلكتروني",
    "contact.phone": "الهاتف",
    "contact.campus": "الحرم الجامعي",
    "contact.service_type": "نوع الخدمة",
    "contact.message": "الرسالة",
    "contact.send": "إرسال",
    "contact.success": "شكراً! سنتصل بك قريباً.",
    "contact.error": "حدث خطأ. يرجى المحاولة مرة أخرى.",

    // Footer
    "footer.quick_links": "روابط سريعة",
    "footer.services": "خدماتنا",
    "footer.contact": "اتصل",
    "footer.follow": "تابعنا",
    "footer.copyright": "© 2026 2Nice School. جميع الحقوق محفوظة.",
    "footer.back_to_top": "العودة للأعلى",

    // Tutoring Page
    "tutoring.title": "الدروس الخصوصية",
    "tutoring.subtitle": "دعم شخصي لجميع المستويات، من الابتدائي إلى الجامعي.",
    "tutoring.levels_title": "مستوياتنا",
    "tutoring.primary": "ابتدائي",
    "tutoring.middle": "متوسط",
    "tutoring.high": "ثانوي",
    "tutoring.university": "جامعي",
    "tutoring.primary_desc": "دروس خصوصية لطلاب المرحلة الابتدائية في جميع المواد الأساسية.",
    "tutoring.middle_desc": "دعم كامل لطلاب المرحلة المتوسطة مع متابعة شخصية.",
    "tutoring.high_desc": "تحضير مكثف للبكالوريا مع أساتذة ذوي خبرة.",
    "tutoring.university_desc": "دعم جامعي في المواد العلمية والتقنية.",
    "tutoring.teachers_title": "أساتذتنا",
    "tutoring.cta_title": "مستعد للنجاح؟",
    "tutoring.cta_desc": "سجل الآن واستفد من الدعم الشخصي.",
    "tutoring.cta_button": "سجل الآن",

    // Training Page
    "training.title": "التدريبات المهنية",
    "training.subtitle": "تدريبات معتمدة لتعزيز مسيرتك المهنية.",
    "training.all": "الكل",
    "training.details": "عرض التفاصيل",
    "training.enroll": "التسجيل",

    // Workshops Page
    "workshops.title": "ورش العمل الإبداعية",
    "workshops.subtitle": "طور مواهبك الفنية في بيئة ملهمة.",
    "workshops.details": "عرض التفاصيل",
    "workshops.info_title": "كيف يعمل؟",
    "workshops.info_desc": "ورش العمل لدينا مفتوحة لجميع الأعمار والمستويات. انضم إلينا لتجربة إبداعية فريدة.",
    "workshops.cta_title": "انضم إلى ورش العمل",
    "workshops.cta_desc": "أماكن محدودة! سجل الآن لحجز مكانك.",

    // Instagram
    "instagram.title": "تابعنا على إنستغرام",
    "instagram.follow": "شاهد المزيد على إنستغرام",

    // Admin
    "admin.dashboard": "لوحة التحكم",
    "admin.teachers": "المعلمون",
    "admin.trainings": "التدريبات",
    "admin.registrations": "التسجيلات",
    "admin.settings": "الإعدادات",
  },
};

// Translation helper function
export function t(key: string, lang?: Language): string {
  const language = lang || getCurrentLanguage();
  return translations[language]?.[key] || key;
}

// Hook for React components
export function useTranslation() {
  const lang = getCurrentLanguage();
  return {
    t: (key: string) => t(key, lang),
    lang,
    setLanguage,
    languages: LANGUAGES,
  };
}
