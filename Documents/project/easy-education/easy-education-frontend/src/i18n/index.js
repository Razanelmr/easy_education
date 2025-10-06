import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

// Translation resources
const resources = {
  ar: {
    translation: {
      // Authentication
      "login": "تسجيل الدخول",
      "logout": "تسجيل الخروج",
      "numero_emploi": "رقم التوظيف",
      "password": "كلمة المرور",
      "enter_numero_emploi": "أدخل رقم التوظيف",
      "enter_password": "أدخل كلمة المرور",
      "connecting": "جاري الاتصال...",
      "connection_error": "خطأ في الاتصال",
      "welcome_message": "مرحباً بك في نظام Easy Education",
      "for_teachers_inspectors_directors": "للمعلمين والمفتشين والمديرين",
      
      // Navigation
      "profile": "الملف الشخصي",
      "settings": "الإعدادات",
      "dashboard": "لوحة التحكم",
      
      // Roles
      "teacher": "أستاذ",
      "inspector": "مفتش",
      "director": "مدير",
      
      // Teacher Dashboard
      "welcome": "مرحباً",
      "documents": "الوثائق",
      "students": "التلاميذ",
      "levels": "المستويات",
      "activities": "الأنشطة",
      "quick_actions": "الإجراءات السريعة",
      "recent_activities": "الأنشطة الأخيرة",
      
      // Teacher Modules
      "daily_journal": "الكاهية اليومية",
      "daily_journal_desc": "إدارة الكاهية اليومية والأنشطة",
      "pedagogical_journal": "الكاهية البيداغوجية",
      "pedagogical_journal_desc": "إدارة الوثائق البيداغوجية",
      "attendance": "الحضور والغياب",
      "attendance_desc": "تسجيل حضور وغياب التلاميذ",
      "grades_journal": "كاهية النقط",
      "grades_journal_desc": "إدارة نقط التلاميذ والتقييم",
      "training_journal": "كاهية التكوين",
      "training_journal_desc": "سجل التكوينات والشواهد",
      "upload_documents": "رفع الوثائق",
      "upload_documents_desc": "رفع وإدارة الوثائق",
      
      // Common Actions
      "save": "حفظ",
      "cancel": "إلغاء",
      "edit": "تعديل",
      "delete": "حذف",
      "add": "إضافة",
      "search": "بحث",
      "export": "تصدير",
      "upload": "رفع",
      "download": "تحميل",
      
      // Status
      "present": "حاضر",
      "absent": "غائب",
      "sick": "مريض",
      "no_uniform": "بدون زي",
      
      // Academic
      "homework": "واجب منزلي",
      "test": "اختبار",
      "exam": "امتحان",
      "average": "المعدل",
      "trimester": "الفصل",
      "trim1": "الفصل الأول",
      "trim2": "الفصل الثاني",
      "trim3": "الفصل الثالث",
      "subject": "المادة",
      "grade": "النقطة",
      
      // Time
      "date": "التاريخ",
      "time": "الوقت",
      "duration": "المدة",
      "academic_year": "السنة الدراسية",
      
      // Forms
      "title": "العنوان",
      "description": "الوصف",
      "remarks": "ملاحظات",
      "objective": "الهدف",
      "content": "المحتوى",
      "select_level": "اختر المستوى",
      "select_subject": "اختر المادة",
      
      // Messages
      "success": "تم بنجاح",
      "error": "خطأ",
      "loading": "جاري التحميل...",
      "no_data": "لا توجد بيانات",
      "confirm_delete": "هل أنت متأكد من الحذف؟",
      "unauthorized": "غير مصرح",
      "no_permission": "ليس لديك الصلاحية للوصول إلى هذه الصفحة"
    }
  },
  fr: {
    translation: {
      // Authentication
      "login": "Connexion",
      "logout": "Déconnexion",
      "numero_emploi": "Numéro d'emploi",
      "password": "Mot de passe",
      "enter_numero_emploi": "Entrez le numéro d'emploi",
      "enter_password": "Entrez le mot de passe",
      "connecting": "Connexion en cours...",
      "connection_error": "Erreur de connexion",
      "welcome_message": "Bienvenue dans le système Easy Education",
      "for_teachers_inspectors_directors": "Pour les enseignants, inspecteurs et directeurs",
      
      // Navigation
      "profile": "Profil",
      "settings": "Paramètres",
      "dashboard": "Tableau de bord",
      
      // Roles
      "teacher": "Enseignant",
      "inspector": "Inspecteur",
      "director": "Directeur",
      
      // Teacher Dashboard
      "welcome": "Bienvenue",
      "documents": "Documents",
      "students": "Élèves",
      "levels": "Niveaux",
      "activities": "Activités",
      "quick_actions": "Actions rapides",
      "recent_activities": "Activités récentes",
      
      // Teacher Modules
      "daily_journal": "Cahier journal",
      "daily_journal_desc": "Gestion du cahier journal et des activités",
      "pedagogical_journal": "Cahier pédagogique",
      "pedagogical_journal_desc": "Gestion des documents pédagogiques",
      "attendance": "Présences",
      "attendance_desc": "Enregistrement des présences et absences",
      "grades_journal": "Cahier de notes",
      "grades_journal_desc": "Gestion des notes et évaluations",
      "training_journal": "Carnet de formation",
      "training_journal_desc": "Registre des formations et certificats",
      "upload_documents": "Télécharger documents",
      "upload_documents_desc": "Télécharger et gérer les documents",
      
      // Common Actions
      "save": "Enregistrer",
      "cancel": "Annuler",
      "edit": "Modifier",
      "delete": "Supprimer",
      "add": "Ajouter",
      "search": "Rechercher",
      "export": "Exporter",
      "upload": "Télécharger",
      "download": "Télécharger",
      
      // Status
      "present": "Présent",
      "absent": "Absent",
      "sick": "Malade",
      "no_uniform": "Sans uniforme",
      
      // Academic
      "homework": "Devoir",
      "test": "Contrôle",
      "exam": "Examen",
      "average": "Moyenne",
      "trimester": "Trimestre",
      "trim1": "1er Trimestre",
      "trim2": "2ème Trimestre",
      "trim3": "3ème Trimestre",
      "subject": "Matière",
      "grade": "Note",
      
      // Time
      "date": "Date",
      "time": "Heure",
      "duration": "Durée",
      "academic_year": "Année scolaire",
      
      // Forms
      "title": "Titre",
      "description": "Description",
      "remarks": "Remarques",
      "objective": "Objectif",
      "content": "Contenu",
      "select_level": "Sélectionner le niveau",
      "select_subject": "Sélectionner la matière",
      
      // Messages
      "success": "Succès",
      "error": "Erreur",
      "loading": "Chargement...",
      "no_data": "Aucune donnée",
      "confirm_delete": "Êtes-vous sûr de vouloir supprimer ?",
      "unauthorized": "Non autorisé",
      "no_permission": "Vous n'avez pas la permission d'accéder à cette page"
    }
  }
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: 'ar', // default language
    fallbackLng: 'fr',
    
    interpolation: {
      escapeValue: false, // not needed for react as it escapes by default
    },
    
    // React i18next options
    react: {
      useSuspense: false,
    }
  });

export default i18n;
