import React, { useState, useEffect } from "react";
import AdminLayout from "@/pages/admin/AdminLayout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  where,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Pencil, Trash2, Plus, X, Loader2 } from "lucide-react";

interface Teacher {
  id: string;
  name: string;
  subject: string;
}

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

interface Group {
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
  yearId: string;
  levelName: string;
  yearName: string;
  days: string;
  campus: string[];
  filiere?: string;
  subject?: string;
}

const CAMPUS_OPTIONS = ["Sidi Mabrouk", "Nouvelle Ville"];
const DAYS_OPTIONS = ["Samedi", "Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "/"];
const LEVEL_IDS: LevelData["id"][] = ["primary", "middle", "high"];

const FILIERE_OPTIONS = [
  "/",
  "Tous",
  "Sciences Expérimentales",
  "Mathématiques",
  "Mathématiques et TM",
  "Techniques Mathématiques",
  "Lettres et Philosophie",
  "Lettres et Langues Étrangères",
  "Gestion et Économie",
  "Sciences Exp / Maths / TM",
  "Les Lettres Philo / Langues"
] as const;

const emptyForm = {
  time: "",
  type: "normal" as "special" | "normal",
  unlimited: true,
  places: "" as string | number,
  remaining: "" as string | number,
  price: "",
  startDate: "",
  level: "",
  yearId: "",
  days: DAYS_OPTIONS[0],
  campus: [] as string[],
  filiere: "",
  subject: "",
};

export default function AdminGroups() {
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [selectedTeacherId, setSelectedTeacherId] = useState<string>("");
  const [groups, setGroups] = useState<Group[]>([]);
  const [loadingTeachers, setLoadingTeachers] = useState(true);
  const [loadingGroups, setLoadingGroups] = useState(false);

  const [levels, setLevels] = useState<LevelData[]>([]);
  const [loadingLevels, setLoadingLevels] = useState(true);

  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [searchTerm, setSearchTerm] = useState("");

  const filteredTeachers = teachers.filter((teacher) =>
    teacher.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Charger les professeurs
  useEffect(() => {
    const unsub = onSnapshot(collection(db, "teachers"), (snapshot) => {
      const data: Teacher[] = snapshot.docs.map((d) => ({
        id: d.id,
        name: (d.data() as any).name,
        subject: (d.data() as any).subject,
      }));
      setTeachers(data);
      setLoadingTeachers(false);

      if (!selectedTeacherId && data.length > 0) {
        setSelectedTeacherId(data[0].id);
      }
    });
    return () => unsub();
  }, []);

  // Charger les niveaux scolaires
  useEffect(() => {
    const unsubs = LEVEL_IDS.map((levelId) =>
      onSnapshot(doc(db, "educationLevels", levelId), (snap) => {
        if (snap.exists()) {
          const data = { id: levelId, ...(snap.data() as Omit<LevelData, "id">) };
          setLevels((prev) => {
            const others = prev.filter((l) => l.id !== levelId);
            return [...others, data].sort((a, b) => a.order - b.order);
          });
        }
        setLoadingLevels(false);
      })
    );
    return () => unsubs.forEach((u) => u());
  }, []);

  // Charger les groupes du professeur
  useEffect(() => {
    if (!selectedTeacherId) {
      setGroups([]);
      return;
    }
    setLoadingGroups(true);
    const q = query(collection(db, "groups"), where("teacherId", "==", selectedTeacherId));
    const unsub = onSnapshot(q, (snapshot) => {
      const data: Group[] = snapshot.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<Group, "id">),
      }));
      setGroups(data);
      setLoadingGroups(false);
    });
    return () => unsub();
  }, [selectedTeacherId]);

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
  };

  const toggleCampus = (campus: string) => {
    setForm((f) => ({
      ...f,
      campus: f.campus.includes(campus)
        ? f.campus.filter((c) => c !== campus)
        : [...f.campus, campus],
    }));
  };

  const handleEdit = (group: Group) => {
    setForm({
      time: group.time,
      type: group.type,
      unlimited: group.unlimited,
      places: group.places ?? "",
      remaining: group.remaining ?? "",
      price: String(group.price),
      startDate: group.startDate || "",
      level: group.level,
      yearId: group.yearId,
      days: group.days,
      campus: group.campus,
      filiere: group.filiere || "",
      subject: group.subject || "",
    });
    setEditingId(group.id);
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Supprimer ce groupe ?")) return;
    try {
      await deleteDoc(doc(db, "groups", id));
    } catch (err) {
      console.error(err);
      setError("Erreur lors de la suppression.");
    }
  };

  const selectedLevelData = levels.find((l) => l.id === form.level);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTeacherId || !form.time || !form.price || !form.level || !form.yearId || form.campus.length === 0) {
      setError("Horaire, prix, niveau, année et au moins un campus sont obligatoires.");
      return;
    }

    const levelData = levels.find((l) => l.id === form.level);
    const yearData = levelData?.years.find((y) => y.id === form.yearId);

    if (!levelData || !yearData) {
      setError("Niveau ou année invalide.");
      return;
    }

    setSaving(true);
    setError(null);

    try {
      const payload = {
        teacherId: selectedTeacherId,
        time: form.time,
        type: form.type,
        unlimited: form.unlimited,
        places: form.unlimited ? null : Number(form.places) || 0,
        remaining: form.unlimited ? null : Number(form.remaining) || 0,
        price: Number(form.price),
        startDate: form.startDate,
        level: form.level,
        yearId: form.yearId,
        levelName: levelData.name,
        yearName: yearData.name,
        days: form.days,
        campus: form.campus,
        filiere: form.filiere || null,
        subject: form.subject || null,
      };

      if (editingId) {
        await updateDoc(doc(db, "groups", editingId), payload);
      } else {
        await addDoc(collection(db, "groups"), payload);
      }

      resetForm();
    } catch (err) {
      console.error(err);
      setError("Erreur lors de l'enregistrement.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout>
      <div className="p-6 max-w-5xl mx-auto">
        <h1 className="text-2xl font-bold mb-6">Gestion des Groupes</h1>

        {/* Sélecteur Professeur */}
        <div className="mb-8">
          <Label htmlFor="teacher-search">Professeur</Label>
          <Input
            id="teacher-search"
            placeholder="Rechercher un professeur..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="mt-1"
          />

          <div className="mt-2 max-h-20 overflow-auto border rounded-md bg-white">
            {loadingTeachers ? (
              <div className="p-4 text-center text-gray-500">Chargement...</div>
            ) : filteredTeachers.length === 0 ? (
              <p className="p-4 text-center text-gray-500">Aucun professeur trouvé</p>
            ) : (
              filteredTeachers.map((teacher) => (
                <div
                  key={teacher.id}
                  onClick={() => setSelectedTeacherId(teacher.id)}
                  className={`px-4 py-3 hover:bg-gray-100 cursor-pointer flex justify-between items-center border-b last:border-0 ${
                    selectedTeacherId === teacher.id ? "bg-red-50" : ""
                  }`}
                >
                  <div>
                    <p className="font-medium">{teacher.name}</p>
                    <p className="text-sm text-gray-500">{teacher.subject}</p>
                  </div>
                  {selectedTeacherId === teacher.id && <span className="text-red-600">✓</span>}
                </div>
              ))
            )}
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg flex justify-between">
            <span>{error}</span>
            <button onClick={() => setError(null)}><X className="h-4 w-4" /></button>
          </div>
        )}

        {selectedTeacherId && !showForm && (
          <Button onClick={() => setShowForm(true)} className="bg-red-600 hover:bg-red-700 mb-6">
            <Plus className="h-4 w-4 mr-2" /> Ajouter un groupe
          </Button>
        )}

        {/* Formulaire */}
        {showForm && (
          <Card className="p-6 mb-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="font-semibold text-lg">
                {editingId ? "Modifier le groupe" : "Nouveau groupe"}
              </h2>
              <button onClick={resetForm}>
                <X className="h-5 w-5 text-gray-400" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label>Horaire *</Label>
                  <Input value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} placeholder="08:00 - 10:00" required />
                </div>

                <div>
                  <Label>Jour</Label>
                  <select value={form.days} onChange={(e) => setForm({ ...form, days: e.target.value })} className="w-full h-10 rounded-md border px-3">
                    {DAYS_OPTIONS.map((d) => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>

                <div>
                  <Label>Niveau scolaire *</Label>
                  <select
                    value={form.level}
                    onChange={(e) => setForm({ ...form, level: e.target.value, yearId: "" })}
                    className="w-full h-10 rounded-md border px-3"
                    required
                  >
                    <option value="">-- Choisir --</option>
                    {levels.map((l) => (
                      <option key={l.id} value={l.id}>{l.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <Label>Année *</Label>
                  <select
                    value={form.yearId}
                    onChange={(e) => setForm({ ...form, yearId: e.target.value })}
                    className="w-full h-10 rounded-md border px-3"
                    disabled={!form.level}
                    required
                  >
                    <option value="">-- Choisir --</option>
                    {selectedLevelData?.years.map((y) => (
                      <option key={y.id} value={y.id}>{y.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <Label>Filière</Label>
                  <select value={form.filiere} onChange={(e) => setForm({ ...form, filiere: e.target.value })} className="w-full h-10 rounded-md border px-3">
                    <option value="">-- Toutes filières --</option>
                    {FILIERE_OPTIONS.map((f) => (
                      <option key={f} value={f}>{f}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <Label>Type</Label>
                  <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as "special" | "normal" })} className="w-full h-10 rounded-md border px-3">
                    <option value="normal">Normal</option>
                    <option value="special">Spécial</option>
                  </select>
                </div>

                <div>
                  <Label>Prix (DA) *</Label>
                  <Input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required />
                </div>

                {/* === CAMPUS === */}
                <div className="md:col-span-2">
                  <Label className="mb-2 block">Campus *</Label>
                  <div className="flex flex-wrap gap-4">
                    {CAMPUS_OPTIONS.map((campus) => (
                      <label key={campus} className="flex items-center gap-2 cursor-pointer">
                        <Checkbox
                          checked={form.campus.includes(campus)}
                          onCheckedChange={() => toggleCampus(campus)}
                        />
                        <span>{campus}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              {/* Autres champs (places, unlimited, remaining, startDate, subject...) */}
              {/* Tu peux les rajouter ici si besoin */}

              <div className="flex gap-3 pt-4">
                <Button type="submit" disabled={saving} className="bg-red-600 hover:bg-red-700">
                  {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                  {editingId ? "Enregistrer" : "Ajouter le groupe"}
                </Button>
                <Button type="button" variant="outline" onClick={resetForm}>
                  Annuler
                </Button>
              </div>
            </form>
          </Card>
        )}

        {/* Liste des groupes */}
        {loadingGroups ? (
          <div className="flex justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-red-600" />
          </div>
        ) : (
          <div className="space-y-3">
            {groups.length === 0 ? (
              <p className="text-center text-gray-500 py-10">Aucun groupe pour ce professeur.</p>
            ) : (
              groups.map((group) => (
                <Card key={group.id} className="p-5">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 flex-wrap">
                        <span className="font-semibold text-xl text-red-600">{group.time}</span>
                        <Badge variant={group.type === "special" ? "default" : "secondary"}>
                          {group.type === "special" ? "Spécial" : "Normal"}
                        </Badge>
                        <span className="text-sm text-gray-600">
                          {group.days} • {group.levelName} — {group.yearName}
                        </span>
                      </div>

                      <div className="flex gap-2 mt-3">
                        {group.campus.map((c) => (
                          <Badge key={c} variant="secondary">📍 {c}</Badge>
                        ))}
                        <span className="text-sm font-medium text-gray-700 ml-2">
                          {group.price} DA/mois
                        </span>
                      </div>
                    </div>

                    <div className="flex gap-1">
                      <Button size="icon" variant="ghost" onClick={() => handleEdit(group)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button size="icon" variant="ghost" onClick={() => handleDelete(group.id)}>
                        <Trash2 className="h-4 w-4 text-red-600" />
                      </Button>
                    </div>
                  </div>
                </Card>
              ))
            )}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}