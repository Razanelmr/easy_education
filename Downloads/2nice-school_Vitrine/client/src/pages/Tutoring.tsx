import React, { useState, useEffect } from "react";
import { useTranslation } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BookOpen, GraduationCap, ArrowRight, Loader2 } from "lucide-react";
import { collection, getDocs, query, where, orderBy, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";



// Types
interface YearData {
  id: string;
  name: string;
  subjects: string[];
}

interface LevelData {
  id: "primary" | "middle" | "high";
  name: string;
  order: number;
  years: YearData[];
}

interface Teacher {
  id: string;
  name: string;
  subject: string;
  experience: string;
  available: boolean;
  campuses: string[];
}

interface Group {
  filiere: React.JSX.Element;
  id: string;
  teacherId: string;
  time: string;
  type: "special" | "normal";
  unlimited: boolean;
  places: number | null;
  remaining: number | null;
  price: number;
  startDate: string;
  level: string;
  days: string;
  yearId: string;        // ← AJOUTER
  yearName?: string;     // optionnel pour affichage
  campus: string[];
}

export default function Tutoring() {
  const { t } = useTranslation(); // Récupérer la locale courante si besoin

  const [selectedLevel, setSelectedLevel] = useState<"primary" | "middle" | "high">("primary");
  const [selectedYear, setSelectedYear] = useState<string | null>(null);
  const [selectedSubject, setSelectedSubject] = useState<string | null>(null);
  const [selectedTeacher, setSelectedTeacher] = useState<string | null>(null);

  const [selectedCampus, setSelectedCampus] = useState<"all" | "Sidi Mabrouk" | "Nouvelle Ville">("all");
  const [selectedGroupCampus, setSelectedGroupCampus] = useState<"all" | "Sidi Mabrouk" | "Nouvelle Ville">("all");

  // === États Firebase ===
  const [educationLevels, setEducationLevels] = useState<LevelData[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);

  const [loadingLevels, setLoadingLevels] = useState(true);
  const [loadingTeachers, setLoadingTeachers] = useState(true);
  const [loadingGroups, setLoadingGroups] = useState(false);
  const [error, setError] = useState<string | null>(null);
  


  {/* Ajoute ceci en haut de ton composant, dans la fonction principale */}
const [form, setForm] = useState({
  firstName: "",
  lastName: "",
  phone: "",
  // Ajoute ici les autres champs si tu en as
});

  // === 1. Charger les niveaux/années/matières ===
  useEffect(() => {
    const fetchLevels = async () => {
      setLoadingLevels(true);
      setError(null);
      try {
        const q = query(collection(db, "educationLevels"), orderBy("order"));
        const snapshot = await getDocs(q);
        const data: LevelData[] = snapshot.docs.map(doc => ({
          id: doc.id as "primary" | "middle" | "high",
          ...(doc.data() as Omit<LevelData, "id">),
        }));
        setEducationLevels(data);
      } catch (err) {
        console.error("Erreur chargement niveaux:", err);
        setError("Impossible de charger les niveaux scolaires.");
      } finally {
        setLoadingLevels(false);
      }
    };


    fetchLevels();
  }, []);

  // Nouvel état pour le modal
const [showInscriptionModal, setShowInscriptionModal] = useState(false);
const [selectedGroupForInscription, setSelectedGroupForInscription] = useState<Group | null>(null);
const [submitting, setSubmitting] = useState(false);
    const handleInscription = async (e: React.FormEvent) => {
  e.preventDefault();
  if (!selectedGroupForInscription) return;

  const form = e.target as HTMLFormElement;
  const firstName = (form.elements.namedItem("firstName") as HTMLInputElement).value;
  const lastName = (form.elements.namedItem("lastName") as HTMLInputElement).value;
  const phone = (form.elements.namedItem("phone") as HTMLInputElement).value;

  

  if (!firstName || !lastName || !phone) {
    alert("Veuillez remplir tous les champs obligatoires");
    return;
  }

  setSubmitting(true);

  try {
    await addDoc(collection(db, "registrations"), {
      firstName,
      lastName,
      phone,
      type: "tutoring",
      
      // Informations du groupe (en lecture seule)
      groupId: selectedGroupForInscription.id,
      teacherId: selectedGroupForInscription.teacherId,
      teacherName: teachers.find(t => t.id === selectedGroupForInscription.teacherId)?.name || "",
      level: selectedLevel,
      yearId: selectedYear,
      yearName: currentYearData?.name,
      subject: selectedSubject,
      groupTime: selectedGroupForInscription.time,
      groupDays: selectedGroupForInscription.days,
      groupCampus: selectedGroupForInscription.campus,
      price: selectedGroupForInscription.price,

      status: "pending",
      createdAt: serverTimestamp(),
    });

        alert("✅ Inscription envoyée avec succès ! Nous vous contacterons bientôt.");
        setShowInscriptionModal(false);
        form.reset();
      } catch (err) {
        console.error(err);
        alert("Erreur lors de l'inscription. Veuillez réessayer.");
      } finally {
        setSubmitting(false);
      }
};

  // === 2. Charger tous les profs une seule fois ===
  useEffect(() => {
    const fetchTeachers = async () => {
      setLoadingTeachers(true);
      try {
        const snapshot = await getDocs(collection(db, "teachers"));
        const data: Teacher[] = snapshot.docs.map(doc => ({
          id: doc.id,
          ...(doc.data() as Omit<Teacher, "id">),
        }));
        setTeachers(data);
      } catch (err) {
        console.error("Erreur chargement professeurs:", err);
        setError("Impossible de charger les professeurs.");
      } finally {
        setLoadingTeachers(false);
      }
    };

    fetchTeachers();
  }, []);

  // === Ajoute ce state ===
const [allGroups, setAllGroups] = useState<Group[]>([]);

// === 3. Charger TOUS les groupes une seule fois (après les profs) ===
useEffect(() => {
  const fetchAllGroups = async () => {
    try {
      const snapshot = await getDocs(collection(db, "groups"));
      const data: Group[] = snapshot.docs.map(doc => ({
        id: doc.id,
        ...(doc.data() as Omit<Group, "id">),
      }));
      setAllGroups(data);
    } catch (err) {
      console.error("Erreur chargement groupes:", err);
    }
  };
  fetchAllGroups();
}, []);

  const currentLevelData = educationLevels.find(l => l.id === selectedLevel);
  const currentYearData = selectedYear
    ? currentLevelData?.years.find(y => y.id === selectedYear)
    : null;

const filteredTeachers = React.useMemo(() => {
  let result = teachers;

  // Filtre par matière
  if (selectedSubject) {
    result = result.filter(t => t.subject === selectedSubject);
  }

  // Filtre par campus
  if (selectedCampus !== "all") {
    result = result.filter(t => t.campuses.includes(selectedCampus));
  }

  // === NOUVEAU : Filtre par année sélectionnée ===
  if (selectedYear) {
    result = result.filter(teacher => {
      return allGroups.some(group => 
        group.teacherId === teacher.id && 
        group.yearId === selectedYear
      );
    });
  }

  return result;
}, [teachers, allGroups, selectedSubject, selectedCampus, selectedYear]);
  

const filteredGroups = React.useMemo(() => {
    if (selectedGroupCampus === "all") return groups;
    return groups.filter(group => group.campus.includes(selectedGroupCampus));
  }, [groups, selectedGroupCampus]);

  const resetToLevel = () => {
    setSelectedYear(null);
    setSelectedSubject(null);
    setSelectedTeacher(null);
    setSelectedCampus("all");
    setSelectedGroupCampus("all");
  };

// === Charger + filtrer les groupes du prof selon l'année ===
useEffect(() => {
  if (!selectedTeacher || !selectedYear) {
    setGroups([]);
    return;
  }

  const teacherGroups = allGroups.filter(group => 
    group.teacherId === selectedTeacher && 
    group.yearId === selectedYear
  );

  setGroups(teacherGroups);
}, [selectedTeacher, selectedYear, allGroups]);

  return (
    <div className="w-full overflow-hidden">
      {/* Hero */}
      <section className="relative py-10 bg-gradient-to-br from-red-900 via-red-600 to-rose-900 text-white">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-3xl md:text-6xl font-bold tracking-tighter">
            {t("tutoring.title")}
          </h1>
        </div>
      </section>

      {/* Niveaux */}
      <section className="py-8 bg-white border-b">
        <div className="container mx-auto px-4">
          {loadingLevels ? (
            <div className="flex justify-center py-4">
              <Loader2 className="h-6 w-6 animate-spin text-red-600" />
            </div>
          ) : (
            <div className="flex flex-wrap justify-center gap-3 md:gap-3">
              {educationLevels.map((level) => (
                <Button
                  key={level.id}
                  variant={selectedLevel === level.id ? "default" : "outline"}
                  onClick={() => {
                    setSelectedLevel(level.id);
                    setSelectedYear(null);
                    setSelectedSubject(null);
                    setSelectedTeacher(null);
                    setSelectedCampus("all");
                  }}
                  className={`h-12 px-5 text-l font-semibold transition-all ${
                    selectedLevel === level.id ? "bg-red-600 hover:bg-red-700" : ""
                  }`}
                >
                  {level.name}
                </Button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Contenu principal */}
      <section className="py-5 bg-gray-50 min-h-screen">
        <div className="container mx-auto px-2">
          {/* Breadcrumb */}
          {/* Breadcrumb avec retour intelligent */}
{(selectedYear || selectedSubject || selectedTeacher) && (
  <div className="flex items-center gap-2 text-sm mb-6 text-gray-600">
    
    {/* Retour au niveau (Home / Niveau) */}
    <span 
      className="cursor-pointer hover:text-red-600 flex items-center gap-1"
      onClick={resetToLevel}   // ← Garde ton reset complet si tu veux
    >
      ← {currentLevelData?.name}
    </span>

    {/* Retour à l'année */}
    {selectedYear && (
      <>
        <span className="text-gray-400">›</span>
        <span
          className="cursor-pointer hover:text-red-600"
          onClick={() => {
            setSelectedSubject(null);
            setSelectedTeacher(null);
            setSelectedCampus("all");
            window.scrollTo({ top: 0, behavior: 'instant' });
          }}
        >
          {currentYearData?.name}
        </span>
      </>
    )}

    {/* Retour à la matière */}
    {selectedSubject && (
      <>
        <span className="text-gray-400">›</span>
        <span
          className="cursor-pointer hover:text-red-600"
          onClick={() => {
            setSelectedTeacher(null);
            setSelectedCampus("all");
            window.scrollTo({ top: 0, behavior: 'instant' });
          }}
        >
          {selectedSubject}
        </span>
      </>
    )}

    {/* Professeur (dernière étape - non cliquable) */}
    {selectedTeacher && (
      <>
        <span className="text-gray-400">›</span>
        <span className="text-red-600 font-medium">
          Prof {teachers.find(t => t.id === selectedTeacher)?.name}
        </span>
      </>
    )}
  </div>
)}

          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
              {error}
            </div>
          )}

          {/* 1. Années */}
          {!selectedYear && currentLevelData && (
            <div>
              <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {currentLevelData.years.map((year) => (
                  <Card
                    key={year.id}
                    onClick={() => setSelectedYear(year.id)}
                    className="p-3 hover:shadow-xl transition-all cursor-pointer hover:border-red-300 group h-full"
                  >
                    <div className="flex items-center gap-3">
                      <div className="h-12 w-12 rounded-2xl bg-red-100 flex items-center justify-center flex-shrink-0">
                        <GraduationCap className="h-7 w-7 text-red-600" />
                      </div>
                      <div>
                        <h3 className="text-sm font-bold">{year.name}</h3>
                        <p className="text-gray-500 text-xs mt-0.5">
                          {year.subjects.length} matières
                        </p>
                      </div>
                    </div>
                    <ArrowRight className="ml-auto mt-4 h-5 w-5 text-red-500  group-hover:opacity-100 transition-all" />
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* 2. Matières */}
          {selectedYear && !selectedSubject && (
            <div>
              <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                {currentYearData?.subjects.map((subject) => (
                  <Card
                    key={subject}
                    onClick={() => {
                      setSelectedSubject(subject);
                      window.scrollTo({ top: 0, behavior: 'instant' });
                    }}
                    className="p-4 hover:bg-red-50 hover:border-red-300 cursor-pointer transition-all flex items-center gap-3 group"
                  >
                    <BookOpen className="h-7 w-7 text-red-600 flex-shrink-0" />
                    <div className="flex-1">
                      <span className="text-xs font-semibold">{subject}</span>
                    </div>
                    <ArrowRight className="h-5 w-5 text-red-500 group-hover:opacity-100" />
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* ====================== 3. FILTRE CAMPUS + PROFESSEURS ====================== */}
          {selectedSubject && !selectedTeacher && (
            <div>
              <div className="mb-5">
                <div className="flex gap-3">
                  <Button
                    variant={selectedCampus === "all" ? "default" : "outline"}
                    onClick={() => setSelectedCampus("all")}
                    className={selectedCampus === "all" ? "bg-red-600 hover:bg-red-700" : ""}
                  >
                    Tous
                  </Button>
                  <Button
                    variant={selectedCampus === "Sidi Mabrouk" ? "default" : "outline"}
                    onClick={() => setSelectedCampus("Sidi Mabrouk")}
                    className={selectedCampus === "Sidi Mabrouk" ? "bg-red-600 hover:bg-red-700" : ""}
                  >
                    Sidi Mabrouk
                  </Button>
                  <Button
                    variant={selectedCampus === "Nouvelle Ville" ? "default" : "outline"}
                    onClick={() => setSelectedCampus("Nouvelle Ville")}
                    className={selectedCampus === "Nouvelle Ville" ? "bg-blue-900 hover:bg-blue-900" : ""}
                  >
                    Nouvelle Ville
                  </Button>
                </div>
              </div>

              {loadingTeachers ? (
                <div className="flex justify-center py-20">
                  <Loader2 className="h-8 w-8 animate-spin text-red-600" />
                </div>
              ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {filteredTeachers.length > 0 ? (
                    filteredTeachers.map((teacher) => (
                      <Card 
                        key={teacher.id} 
                        onClick={() => setSelectedTeacher(teacher.id)}
                        className="p-5 hover:shadow-xl transition-all cursor-pointer hover:border-red-300 group"
                      >
                        <div className="flex items-start gap-4">
                          <div className="h-14 w-14 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center text-xl font-bold flex-shrink-0">
                            {teacher.name.split(" ").map(n => n[0]).join("")}
                          </div>
                          <div className="flex-1">
                            <h3 className="font-bold text-lg">Prof {teacher.name}</h3>
                            <p className="text-red-600 ">{teacher.subject}</p>
                            <div className="flex flex-wrap gap-1 mt-3">
                              {teacher.campuses.map(campus => (
                                <Badge key={campus} variant="secondary" className="text-xs">
                                  📍 {campus}
                                </Badge>
                              ))}
                            </div>
                          </div>
                          <ArrowRight className="h-6 w-6 text-red-500 opacity-0 group-hover:opacity-100 mt-1" />
                        </div>
                      </Card>
                    ))
                  ) : (
                    <p className="col-span-full text-center text-gray-500 py-20 text-lg">
                      Aucun professeur disponible pour ce campus et cette matière.
                    </p>
                  )}
                </div>
              )}
            </div>
          )}

          {/* ====================== 4. GROUPES DU PROFESSEUR ====================== */}
{selectedTeacher && (
  <div>
    <div className="flex justify-between items-center mb-5">
      <div className="flex gap-3">
        <Button
          variant={selectedGroupCampus === "all" ? "default" : "outline"}
          size="sm"
          onClick={() => setSelectedGroupCampus("all")}
        >
          Tous
        </Button>
        <Button
          variant={selectedGroupCampus === "Sidi Mabrouk" ? "default" : "outline"}
          size="sm"
          onClick={() => setSelectedGroupCampus("Sidi Mabrouk")}
        >
          Sidi Mabrouk
        </Button>
        <Button
          variant={selectedGroupCampus === "Nouvelle Ville" ? "default" : "outline"}
          size="sm"
          onClick={() => setSelectedGroupCampus("Nouvelle Ville")}
          className={selectedGroupCampus === "Nouvelle Ville" ? "bg-blue-900 hover:bg-blue-900" : ""}
        >
          Nouvelle Ville
        </Button>
      </div>
    </div>

    {loadingGroups ? (
      <div className="flex justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-red-600" />
      </div>
    ) : (
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredGroups.length > 0 ? (
          filteredGroups.map((group) => {
            // ← Ici tu mets la const
  const isSidiMabrouk = group.campus.some((campus: string) =>
    campus.toLowerCase().includes("sidi mabrouk") ||
    campus.toLowerCase().includes("sidi-mabrouk")
  );
  return (
          <Card key={group.id} className="p-5 hover:shadow-xl transition-all border border-gray-200">
            <div className="flex justify-between items-start mb-1">
              <div>
                <p className="text-l text-gray-500 mt-0">{group.days}</p>
                <div className="flex items-center gap-3">
                  <span className={`text-lg font-bold ${isSidiMabrouk ? 'text-red-600' : 'text-blue-900'}`}>
                    {group.time}
                  </span>
                  <Badge 
                    variant={group.type === "special" ? "default" : "secondary"}
                    className={group.type === "special" ? "bg-amber-500" : ""}
                  >
                    {group.type === "special" ? "Spécial" : "Normal"}
                  </Badge>
                </div>
              </div>
              <div className="text-right">
                <p className={`text-2xl font-bold ${isSidiMabrouk ? 'text-red-600' : 'text-blue-900'}`}>
                  {group.price} DA
                </p>
                <p className="text-xs text-gray-500">par mois</p>
              </div>
            </div>

            <div className="flex space-x-10 text-sm mb-4">
              <div className="flex gap-2">
                {group.campus.map((campus: string) => {
                  const lowerCampus = campus.toLowerCase();
                  const isSidi = lowerCampus.includes("sidi mabrouk") || lowerCampus.includes("sidi-mabrouk");

                  return (
                    <Badge 
                      key={campus} 
                      variant="outline"
                      className={`text-xs ${
                        isSidi 
                          ? "bg-red-100 text-red-700 border-red-200" 
                          : "bg-blue-100 text-blue-900 border-blue-200"
                      }`}
                    >
                      📍 {campus}
                    </Badge>
                  );
                })}
              </div>

              {/* Affichage de la filière */}
              {group.filiere && (
                <div className="flex items-center gap-4">
                  <Badge variant="outline" className="text-xs bg-blue-50 text-blue-900 border-blue-200">
                    {group.filiere}
                  </Badge>
                </div>
              )}
            </div>

            <Button 
              className={`w-full h-12 text-lg font-semibold ${
                isSidiMabrouk 
                  ? "bg-red-600 hover:bg-red-700" 
                  : "bg-blue-900 hover:bg-blue-950"
              }`}
              onClick={() => {
                setSelectedGroupForInscription(group);
                setShowInscriptionModal(true);
              }}
            >
              S'INSCRIRE
            </Button>

            {group.type === "special" && !group.unlimited && group.remaining !== null && group.remaining <= 5 && (
              <p className="text-center text-amber-600 text-sm mt-3 font-medium">
                ⚠️ Plus que {group.remaining} places !
              </p>
            )}
          </Card>
          );})
        ) : (
          <p className="col-span-full text-center py-20 text-gray-500 text-lg">
            Aucun groupe disponible pour ce professeur sur ce campus.
          </p>
        )}
      </div>
    )}
  </div>
)}

{/* ====================== MODAL INSCRIPTION ====================== */}
{showInscriptionModal && selectedGroupForInscription && (
  <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4">
    <div className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-auto">
      <div className="p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold">Inscription au cours</h2>
          <button 
            onClick={() => setShowInscriptionModal(false)}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleInscription} className="space-y-6">
          {/* Informations du cours (lecture seule) */}
          <div className="bg-gray-50 p-4 rounded-xl space-y-3">
            <h3 className="font-semibold text-gray-700">Détails du cours</h3>
            
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <span className="text-gray-500">Niveau :</span>
                <p className="font-medium">{currentLevelData?.name}</p>
              </div>
              <div>
                <span className="text-gray-500">Année :</span>
                <p className="font-medium">{currentYearData?.name}</p>
              </div>
              <div>
                <span className="text-gray-500">Matière :</span>
                <p className="font-medium">{selectedSubject}</p>
              </div>
              <div>
                <span className="text-gray-500">Professeur :</span>
                <p className="font-medium">
                  {teachers.find(t => t.id === selectedGroupForInscription.teacherId)?.name}
                </p>
              </div>
              <div className="col-span-2">
                <span className="text-gray-500">Horaire :</span>
                <p className="font-medium">
                  {selectedGroupForInscription.days} • {selectedGroupForInscription.time}
                </p>
              </div>
            </div>
            
            <div className="pt-2 border-t">
              <p className="text-xl font-bold text-red-600">
                {selectedGroupForInscription.price} DA / mois
              </p>
            </div>
          </div>

          {/* Champs à remplir par l'élève */}
<div className="space-y-4">
  <div>
    <label className="block text-sm font-medium mb-1">Prénom <span className="text-red-500">*</span></label>
    <input
      type="text"
      name="firstName"
      required
      className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:border-red-500"
      placeholder="Votre prénom"
    />
  </div>

  <div>
    <label className="block text-sm font-medium mb-1">Nom <span className="text-red-500">*</span></label>
    <input
      type="text"
      name="lastName"
      required
      className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:border-red-500"
      placeholder="Votre nom"
    />
  </div>

  <div>
    <label className="block text-sm font-medium mb-1">
      Numéro de téléphone <span className="text-red-500">*</span>
    </label>
    <input
      type="tel"
      name="phone"
      required
      value={form.phone || ''}           // ← Important
      onChange={(e) => {
        let value = e.target.value.replace(/\D/g, ''); // Garde seulement les chiffres
        if (value.length > 10) {
          value = value.slice(0, 10);   // Limite strictement à 10 chiffres
        }
        // Mise à jour du state (adapte selon ton code)
        setForm(prev => ({ ...prev, phone: value }));
      }}
      className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:border-red-500"
      placeholder="05 XX XX XX XX"
      maxLength={10}
    />
    {/* Indicateur visuel */}
    {form.phone && (
      <p className={`text-xs mt-1 ${form.phone.length === 10 ? 'text-green-600' : 'text-red-500'}`}>
        {form.phone.length} / 10 chiffres
      </p>
    )}
  </div>
</div>

          <Button 
            type="submit" 
            className="w-full h-14 text-lg font-semibold"
            disabled={submitting}
          >
            {submitting ? (
              <>Envoi en cours...</>
            ) : (
              "Confirmer mon inscription"
            )}
          </Button>
        </form>
      </div>
    </div>
  </div>
)}


        </div>
      </section>
      
    </div>
  );
}