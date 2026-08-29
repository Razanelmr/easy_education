import React, { useState, useEffect, useMemo } from "react";
import { collection, getDocs, query, orderBy, Timestamp, updateDoc, doc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Loader2, Search, X, Download } from "lucide-react";
import { toast } from "sonner";
import * as XLSX from 'xlsx';

const statusColors: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800",
  confirmed: "bg-green-100 text-green-800",
  rejected: "bg-red-100 text-red-800",
  completed: "bg-blue-100 text-blue-800",
};

const statusLabels: Record<string, string> = {
  pending: "En attente",
  confirmed: "Confirmé",
  rejected: "Rejeté",
  completed: "Terminé",
};

const campusLabels: Record<string, string> = {
  SMk: "Sidi Mabrouk",
  NVL: "Nouvelle Ville",
  NoN: "/",
  "": "Non défini",
};

// Mapping des campus (regroupement)
const campusGroups: Record<string, string[]> = {
  "Sidi Mabrouk": ["SMk", "Sidi Mabrouk", "sidi mabrouk", "SM", "sidi"],
  "Nouvelle Ville": ["NVL", "Nouvelle Ville", "nouvelle ville", "NV", "nouvelle"],
  "Non défini": [""],
};

interface Registration {
  workshopTitle: React.JSX.Element;
  trainingTitle: string;
  id: string;
  firstName: string;
  lastName: string;
  phone: string;
  type: string;
  level: string;
  yearName: string;
  subject?: string;
  teacherName: string;
  groupTime?: string;
  groupDays?: string;
  groupCampus: string | undefined | null;
  service: string;
  price?: number;
  status: "pending" | "confirmed" | "rejected" | "completed";
  createdAt: Timestamp | Date;
}

export default function AdminRegistrations() {
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  // Filtres
  const [statusFilter, setStatusFilter] = useState<"all" | "pending" | "confirmed" | "rejected" >("pending");
  const [levelFilter, setLevelFilter] = useState<string>("all");
  const [campusFilter, setCampusFilter] = useState<string>("all");
  const [yearFilter, setYearFilter] = useState<string>("all");
  const [teacherFilter, setTeacherFilter] = useState<string>("all");
  const [serviceFilter, setServiceFilter] = useState<"all" | "Cours de soutien" | "Formation Professionnelles" | "Ateliers Créatifs">("all");
  const [dateFrom, setDateFrom] = useState<string>("");
  const [dateTo, setDateTo] = useState<string>("");

  // Charger les inscriptions
  useEffect(() => {
    const fetchRegistrations = async () => {
      setLoading(true);
      try {
        const q = query(collection(db, "registrations"), orderBy("createdAt", "desc"));
        const snapshot = await getDocs(q);
        
        const data: Registration[] = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as Registration[];

        setRegistrations(data);
      } catch (err) {
        console.error(err);
        toast.error("Erreur lors du chargement des inscriptions");
      } finally {
        setLoading(false);
      }
    };

    fetchRegistrations();
  }, []);

  const updateStatus = async (id: string, newStatus: "pending" | "confirmed" | "rejected" | "completed") => {
    try {
      await updateDoc(doc(db, "registrations", id), {
        status: newStatus,
        updatedAt: Timestamp.now()
      });

      setRegistrations(prev => prev.map(reg => reg.id === id ? { ...reg, status: newStatus } : reg));
      toast.success("Statut mis à jour avec succès");
    } catch (err) {
      console.error(err);
      toast.error("Erreur lors de la mise à jour");
    }
  };

  // Normaliser le campus (correction du bug)
  const normalizeCampus = (campus: string | undefined | null): string => {
    if (campus == null || campus === "") return "";
    return String(campus).trim();
  };

  // Export Excel
  const exportToExcel = () => {
    const dataToExport = filteredRegistrations.map(reg => ({
      "Nom": `${reg.firstName} ${reg.lastName}`,
      "Téléphone": reg.phone,
      "Service": reg.service || "-",
      "Campus": campusLabels[normalizeCampus(reg.groupCampus) as keyof typeof campusLabels] || normalizeCampus(reg.groupCampus) || "Non défini",
      "Niveau": reg.level,
      "Année scolaire": reg.yearName || "-",
      "Professeur": reg.teacherName || "-",
      "Formation": reg.trainingTitle || "-",
      "Matière": reg.subject || "-",
      "Statut": statusLabels[reg.status],
      "Jours": reg.groupDays || "-",
      "Horaire": reg.groupTime || "-",
      "Prix": reg.price || "-",
      "Date d'inscription": reg.createdAt instanceof Timestamp 
        ? reg.createdAt.toDate().toLocaleDateString('fr-FR') 
        : new Date(reg.createdAt).toLocaleDateString('fr-FR')
    }));

    const ws = XLSX.utils.json_to_sheet(dataToExport);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Inscriptions");

    const colWidths = [{ wch: 20 }, { wch: 15 }, { wch: 18 }, { wch: 15 }, { wch: 12 }, 
                      { wch: 15 }, { wch: 20 }, { wch: 25 }, { wch: 12 }, { wch: 15 }];
    ws['!cols'] = colWidths;

    XLSX.writeFile(wb, `Inscriptions_${new Date().toISOString().split('T')[0]}.xlsx`);
    toast.success("Export Excel réussi !");
  };

  // Filtres
  const filteredRegistrations = useMemo(() => {
    return registrations.filter(reg => {
      const matchesSearch = searchTerm === "" || 
        `${reg.firstName} ${reg.lastName}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
        reg.phone.includes(searchTerm);

      const matchesStatus = statusFilter === "all" || reg.status === statusFilter;
      const matchesLevel = levelFilter === "all" || reg.level === levelFilter;
      const matchesYear = yearFilter === "all" || reg.yearName === yearFilter;
      const matchesTeacher = teacherFilter === "all" || reg.teacherName === teacherFilter;
      const matchesService = serviceFilter === "all" || reg.service === serviceFilter;

      // === FILTRAGE CAMPUS (regroupé) ===
      let matchesCampus = true;
      if (campusFilter !== "all") {
        const regCampusNormalized = normalizeCampus(reg.groupCampus);
        const group = campusGroups[campusFilter as keyof typeof campusGroups];
        
        if (group) {
          matchesCampus = group.some(c => 
            c.toLowerCase() === regCampusNormalized.toLowerCase()
          );
        } else {
          matchesCampus = regCampusNormalized === campusFilter;
        }
      }

      // Filtre date
      let matchesDate = true;
      if (dateFrom || dateTo) {
        const regDate = reg.createdAt instanceof Timestamp ? reg.createdAt.toDate() : new Date(reg.createdAt);
        const from = dateFrom ? new Date(dateFrom) : null;
        const to = dateTo ? new Date(dateTo) : null;

        if (from) matchesDate = matchesDate && regDate >= from;
        if (to) {
          const endOfDay = new Date(to);
          endOfDay.setHours(23, 59, 59, 999);
          matchesDate = matchesDate && regDate <= endOfDay;
        }
      }

      return matchesSearch && matchesStatus && matchesLevel && matchesCampus && 
             matchesYear && matchesTeacher && matchesService && matchesDate;
    });
  }, [registrations, searchTerm, statusFilter, levelFilter, campusFilter, yearFilter, teacherFilter, serviceFilter, dateFrom, dateTo]);

  // Options uniques
  const uniqueLevels = useMemo(() => Array.from(new Set(registrations.map(r => r.level).filter(Boolean))), [registrations]);
  const uniqueYears = useMemo(() => Array.from(new Set(registrations.map(r => r.yearName).filter(Boolean))), [registrations]);
  const uniqueTeachers = useMemo(() => Array.from(new Set(registrations.map(r => r.teacherName).filter(Boolean))), [registrations]);
  const uniqueServices = useMemo(() => Array.from(new Set(registrations.map(r => r.service).filter(Boolean))), [registrations]);

  const resetFilters = () => {
    setSearchTerm("");
    setStatusFilter("all");
    setLevelFilter("all");
    setCampusFilter("all");
    setYearFilter("all");
    setTeacherFilter("all");
    setServiceFilter("all");
    setDateFrom("");
    setDateTo("");
  };

  if (loading) {
    return <div className="p-6 flex justify-center items-center min-h-[400px]"><Loader2 className="h-8 w-8 animate-spin text-red-600" /></div>;
  }

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Inscriptions</h1>
          <p className="text-gray-500 mt-1">
            {filteredRegistrations.length} sur {registrations.length} inscription(s)
          </p>
        </div>
        
        <div className="flex gap-3">
          <Button onClick={exportToExcel} className="flex items-center gap-2">
            <Download className="h-4 w-4" />
            Exporter Excel
          </Button>
          <Button variant="outline" onClick={resetFilters} className="flex items-center gap-2">
            <X className="h-4 w-4" /> Réinitialiser
          </Button>
        </div>
      </div>

      {/* Filtres */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-4 mb-8">
        <div className="relative lg:col-span-2">
          <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
          <Input
            placeholder="Rechercher par nom ou téléphone..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>

        <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as any)}>
          <SelectTrigger><SelectValue placeholder="Statut" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous les statuts</SelectItem>
            {Object.entries(statusLabels).map(([value, label]) => (
              <SelectItem key={value} value={value}>{label}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={campusFilter} onValueChange={setCampusFilter}>
          <SelectTrigger><SelectValue placeholder="Campus" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous les campus</SelectItem>
            <SelectItem value="Sidi Mabrouk">Sidi Mabrouk</SelectItem>
            <SelectItem value="Nouvelle Ville">Nouvelle Ville</SelectItem>
            <SelectItem value="Non défini">Non défini</SelectItem>
          </SelectContent>
        </Select>

        <Select value={yearFilter} onValueChange={setYearFilter}>
          <SelectTrigger><SelectValue placeholder="Année scolaire" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Toutes les années</SelectItem>
            {uniqueYears.map(y => <SelectItem key={y} value={y}>{y}</SelectItem>)}
          </SelectContent>
        </Select>

        <Select value={teacherFilter} onValueChange={setTeacherFilter}>
          <SelectTrigger><SelectValue placeholder="Professeur" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous les professeurs</SelectItem>
            {uniqueTeachers.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
          </SelectContent>
        </Select>

        <div className="lg:col-span-2 flex gap-3">
          <div className="flex-1">
            <label className="text-xs text-gray-500 block mb-1">Depuis le</label>
            <Input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
          </div>
          <div className="flex-1">
            <label className="text-xs text-gray-500 block mb-1">Jusqu'au</label>
            <Input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
          </div>
        </div>
      </div>

      {/* Liste */}
      <div className="space-y-8">
        {filteredRegistrations.length === 0 ? (
          <Card className="p-12 text-center text-gray-500">
            Aucune inscription trouvée
          </Card>
        ) : (
          filteredRegistrations.map((reg) => (
            <Card key={reg.id} className="p-8">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="space-y-3 flex-1">
                  <div className="flex items-center gap-3">
                    <p className="font-semibold text-lg">{reg.firstName} {reg.lastName}</p>
                    <Badge className={statusColors[reg.status]}>{statusLabels[reg.status]}</Badge>
                  </div>

                  <div className="flex flex-wrap gap-x-6 gap-y-1 text-sm text-gray-600">
                    <p><span className="font-medium">📞</span> {reg.phone}</p>
                    {reg.service && <p><span className="font-medium">Service :</span> {reg.service}</p>}
                    <p>
                      <span className="font-medium">Campus :</span>{" "}
                      {campusLabels[normalizeCampus(reg.groupCampus) as keyof typeof campusLabels] || 
                       normalizeCampus(reg.groupCampus) || "Non défini"}
                    </p>
                    {reg.teacherName && <p><span className="font-medium">Prof :</span> {reg.teacherName}</p>}
                    {reg.yearName && <p><span className="font-medium">Année :</span> {reg.yearName}</p>}
                    {reg.trainingTitle && <p><span className="font-medium">Formation :</span> {reg.trainingTitle}</p>}
                    {reg.workshopTitle && <p><span className="font-medium">WorkShop :</span> {reg.workshopTitle}</p>}
                  </div>

                  {reg.groupDays && reg.groupTime && (
                    <p className="text-sm text-gray-600">🕒 {reg.groupDays} • {reg.groupTime}</p>
                  )}

                  <p className="text-xs text-gray-400">
                    Inscrit le {reg.createdAt instanceof Timestamp 
                      ? reg.createdAt.toDate().toLocaleDateString('fr-FR', { hour: '2-digit', minute: '2-digit' })
                      : new Date(reg.createdAt).toLocaleDateString('fr-FR')}
                  </p>
                </div>

                <div className="flex-shrink-0">
                  <Select value={reg.status} onValueChange={(value) => updateStatus(reg.id, value as any)}>
                    <SelectTrigger className="w-44">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pending">En attente</SelectItem>
                      <SelectItem value="confirmed">Confirmer</SelectItem>
                      <SelectItem value="rejected">Rejeter</SelectItem>
                      <SelectItem value="completed">Terminé</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}