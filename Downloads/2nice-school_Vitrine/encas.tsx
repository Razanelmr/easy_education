import React, { useState } from "react";
import { useTranslation } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BookOpen, GraduationCap, ArrowRight, MapPin } from "lucide-react";

const educationData = {
  primary: {
    name: "Primaire",
    years: [
      { id: "3ap", name: "3ème AP", subjects: ["Math", "Arabe", "Français", "Anglais"] },
      { id: "4ap", name: "4ème AP", subjects: ["Math", "Arabe", "Français", "Anglais"] },
      { id: "5ap", name: "5ème AP", subjects: ["Math", "Arabe", "Français", "Anglais"] },
    ],
  },
  middle: {
    name: "Moyen",
    years: [
      { id: "1am", name: "1ère AM", subjects: ["Math", "Arabe", "Français", "Anglais", "Physique", "Sciences", "Histoire-Géo"] },
      { id: "2am", name: "2ème AM", subjects: ["Math", "Arabe", "Français", "Anglais", "Physique", "Sciences", "Histoire-Géo"] },
      { id: "3am", name: "3ème AM", subjects: ["Math", "Arabe", "Français", "Anglais", "Physique", "Sciences", "Histoire-Géo"] },
      { id: "4am", name: "4ème AM", subjects: ["Math", "Arabe", "Français", "Anglais", "Physique", "Sciences", "Histoire-Géo"] },
    ],
  },
  high: {
    name: "Lycée",
    years: [
      { id: "1as", name: "1ère AS", subjects: ["Math", "Arabe", "Français", "Anglais", "Philosophie", "Physique"] },
      { id: "2as", name: "2ème AS", subjects: ["Math", "Arabe", "Français", "Anglais", "Philosophie", "Physique"] },
      { id: "3as", name: "3ème AS", subjects: ["Math", "Arabe", "Français", "Anglais", "Philosophie", "Physique"] },
    ],
  },
};

const teachers = [
  { 
    id: 1, 
    name: "Ahmed Benali", 
    subject: "Arabe", 
    experience: "15 ans", 
    available: true,
    campuses: ["Sidi Mabrouk", "Nouvelle Ville"]
  },
  { 
    id: 2, 
    name: "Sara Khelifi", 
    subject: "Arabe", 
    experience: "12 ans", 
    available: true,
    campuses: ["Nouvelle Ville"]
  },
  { 
    id: 3, 
    name: "Karim Boudiaf", 
    subject: "Français", 
    experience: "18 ans", 
    available: true,
    campuses: ["Sidi Mabrouk"]
  },
  // Tu peux ajouter d'autres professeurs ici
];

// Données des groupes
const teacherGroups: Record<number, any[]> = {
  1: [
    {
      id: 1,
      time: "08:00 - 10:00",
      type: "special",
      places: 15,
      remaining: 7,
      price: 6000,
      startDate: "15 Septembre 2026",
      level: "3ème AM",
      days: "Dimanche",
      campus: ["Nouvelle Ville"]
    },
    {
      id: 2,
      time: "14:00 - 16:00",
      type: "normal",
      places: "Illimité",
      remaining: null,
      price: 2500,
      startDate: "20 Septembre 2026",
      level: "3ème AM",
      days: "Lundi",
      campus: ["Sidi Mabrouk"]
    }
  ],
  2: [
    {
      id: 3,
      time: "09:30 - 11:30",
      type: "special",
      places: 15,
      remaining: 12,
      price: 4800,
      startDate: "18 Septembre 2026",
      level: "4ème AM",
      days: "Samedi",
      campus: ["Sidi Mabrouk"]
    }
  ],
  3: []
};


export default function Tutoring() {
  const { t } = useTranslation();
 
  const [selectedLevel, setSelectedLevel] = useState<"primary" | "middle" | "high">("primary");
  const [selectedYear, setSelectedYear] = useState<string | null>(null);
  const [selectedSubject, setSelectedSubject] = useState<string | null>(null);
  const [selectedTeacher, setSelectedTeacher] = useState<number | null>(null);

  // Nouveau état pour le filtrage par campus
  const [selectedCampus, setSelectedCampus] = useState<"all" | "Sidi Mabrouk" | "Nouvelle Ville">("all");
  const [selectedGroupCampus, setSelectedGroupCampus] = useState<"all" | "Sidi Mabrouk" | "Nouvelle Ville">("all");

  const currentLevelData = educationData[selectedLevel];
  const currentYearData = selectedYear
    ? currentLevelData.years.find(y => y.id === selectedYear)
    : null;

  // Filtrage des professeurs par matière + campus
  const filteredTeachers = React.useMemo(() => {
    let result = selectedSubject
      ? teachers.filter(t => t.subject === selectedSubject)
      : teachers;

    if (selectedCampus !== "all") {
      result = result.filter(t => t.campuses.includes(selectedCampus));
    }

    return result;
  }, [selectedSubject, selectedCampus]);
  // Filtrage des groupes du professeur sélectionné
  const filteredGroups = React.useMemo(() => {
    if (!selectedTeacher) return [];
    
    return teacherGroups[selectedTeacher]?.filter(group => {
      if (selectedGroupCampus === "all") return true;
      return group.campus.some((c: string) => c === selectedGroupCampus);
    }) || [];
  }, [selectedTeacher, selectedGroupCampus]);

  const resetToLevel = () => {
    setSelectedYear(null);
    setSelectedSubject(null);
    setSelectedTeacher(null);
    setSelectedCampus("all");
    setSelectedGroupCampus("all");
  };

  const resetCampusFilter = () => setSelectedCampus("all");
  const resetGroupCampusFilter = () => setSelectedGroupCampus("all");

  return (
    <div className="w-full overflow-hidden">
      {/* Hero */}
      <section className="relative py-10 bg-gradient-to-br from-red-950 via-red-900 to-rose-950 text-white">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-3xl md:text-6xl font-bold tracking-tighter">
            {t("tutoring.title")}
          </h1>
        </div>
      </section>

      {/* Niveaux */}
      <section className="py-8 bg-white border-b">
        <div className="container mx-auto px-4">
          <div className="flex flex-wrap justify-center gap-3 md:gap-3">
            {Object.entries(educationData).map(([key, level]) => (
              <Button
                key={key}
                variant={selectedLevel === key ? "default" : "outline"}
                onClick={() => {
                  setSelectedLevel(key as any);
                  setSelectedYear(null);
                  setSelectedSubject(null);
                  setSelectedTeacher(null);
                  setSelectedCampus("all");
                }}
                className={`h-12 px-5 text-lg font-semibold transition-all ${
                  selectedLevel === key ? "bg-red-600 hover:bg-red-700" : ""
                }`}
              >
                {level.name}
              </Button>
            ))}
          </div>
        </div>
      </section>

      {/* Contenu principal */}
      <section className="py-5 bg-gray-50 min-h-screen">
        <div className="container mx-auto px-2">
          {/* Breadcrumb */}
          {(selectedYear || selectedSubject) && (
            <div className="flex items-center gap-2 text-sm mb-6 text-gray-600">
              <span className="cursor-pointer hover:text-red-600" onClick={resetToLevel}>
                {currentLevelData.name}
              </span>
              {selectedYear && (
                <>
                  <span>›</span>
                  <span
                    className="cursor-pointer hover:text-red-600"
                    onClick={() => {setSelectedSubject(null);setSelectedTeacher(null);setSelectedCampus("all");}}
                  >
                    {currentYearData?.name}
                  </span>
                </>
              )}
              {selectedSubject && (
                <>
                  <span>›</span>
                  <span
                    className="cursor-pointer hover:text-red-600"
                    onClick={() => {setSelectedTeacher(null); setSelectedCampus("all");}}
                  >
                    {selectedSubject}
                  </span>
                </>
              )}
              {selectedTeacher && (
                <>
                  <span>›</span>
                  <span className="text-red-600 font-medium">
                    {teachers.find(t => t.id === selectedTeacher)?.name}
                  </span>
                </>
              )}
            </div>
          )}

          {/* 1. Années */}
          {!selectedYear && (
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
                        <h3 className="text-l font-bold">{year.name}</h3>
                        <p className="text-gray-500 text-sm mt-0.5">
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
                    onClick={() => setSelectedSubject(subject)}
                    className="p-4 hover:bg-red-50 hover:border-red-300 cursor-pointer transition-all flex items-center gap-3 group"
                  >
                    <BookOpen className="h-7 w-7 text-red-600 flex-shrink-0" />
                    <div className="flex-1">
                      <span className="text-lg font-semibold">{subject}</span>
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
              {/* Filtre Campus */}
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

              {/* Liste des Professeurs */}
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredTeachers.length > 0 ? (
                  filteredTeachers.map((teacher) => (
                    <Card 
                      key={teacher.id} 
                      onClick={() => setSelectedTeacher(teacher.id)}
                      className="p-5 hover:shadow-xl transition-all cursor-pointer hover:border-red-300 group"
                    >
                      <div className="flex items-start gap-4">
                        <div className="h-14 w-14 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center text-2xl font-bold flex-shrink-0">
                          {teacher.name.split(" ").map(n => n[0]).join("")}
                        </div>
                        <div className="flex-1">
                          <h3 className="font-bold text-lg">{teacher.name}</h3>
                          <p className="text-red-600 ">{teacher.subject}</p>
                          
                          {/* Affichage des campus */}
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
            </div>
          )}


            {/* 3. Groupes du Professeur */}
            {/* ====================== 4. GROUPES DU PROFESSEUR ====================== */}
                {selectedTeacher && (
                  <div>
                    <div className="flex justify-between items-center mb-5">


                      {/* Filtre Campus pour les groupes */}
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

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      {filteredGroups.length > 0 ? (
                        filteredGroups.map((group) => (
                          <Card key={group.id} className="p-5 hover:shadow-xl transition-all border border-gray-200">
                            <div className=" flex justify-between items-start mb-1">
                              <div>
                                <p className="text-lg text-gray-500 mt-0">{group.days}</p>
                                <div className="flex items-center gap-3">
                                  <span className="text-xl font-bold text-red-600">{group.time}</span>
                                  <Badge 
                                    variant={group.type === "special" ? "default" : "secondary"}
                                    className={group.type === "special" ? "bg-amber-500" : ""}
                                  >
                                    {group.type === "special" ? "Spécial" : "Normal"}
                                  </Badge>
                                </div>
                              </div>

                              <div className="text-right">
                                <p className="text-3xl font-bold text-red-600">{group.price} DA</p>
                                <p className="text-xs text-gray-500">par mois</p>
                              </div>
                            </div>
                            <div className="space-y-0 text-sm">
                              <div className="flex justify-between">
                                <span className="text-gray-600">Début :</span>
                                <span className="font-medium">{group.startDate}</span>
                              </div>
                              <div className="flex gap-2">
                                {group.campus.map((campus: string) => (
                                  <Badge key={campus} variant="secondary" className="text-xs">
                                    📍 {campus}
                                  </Badge>
                                ))}
                              </div>
                            </div>

                            <Button 
                              className="w-full mt-0 h-12 text-lg font-semibold"
                              onClick={() => alert(`Inscription au groupe ${group.id} (à implémenter)`)}
                            >
                              S'INSCRIRE
                            </Button>

                            {group.type === "special" && group.remaining && group.remaining <= 5 && (
                              <p className="text-center text-amber-600 text-sm mt-3 font-medium">
                                ⚠️ Plus que {group.remaining} places !
                              </p>
                            )}
                          </Card>
                        ))
                      ) : (
                        <p className="col-span-full text-center py-20 text-gray-500 text-lg">
                          Aucun groupe disponible pour ce professeur sur ce campus.
                        </p>
                      )}
                    </div>
                  </div>
                )}
              

        </div>
      </section>
    </div>
  );
}