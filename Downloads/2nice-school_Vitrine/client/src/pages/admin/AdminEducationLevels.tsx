import React, { useState, useEffect } from "react";
import AdminLayout from "@/pages/admin/AdminLayout"; // adapte le chemin
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  doc,
  setDoc,
  onSnapshot,
  collection,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Pencil, Trash2, Plus, X, Loader2, Save, GripVertical } from "lucide-react";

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

const LEVEL_IDS: LevelData["id"][] = ["primary", "middle", "high"];

// Valeurs par défaut si un document n'existe pas encore dans Firestore
const DEFAULT_LEVELS: Record<LevelData["id"], LevelData> = {
  primary: { id: "primary", name: "Primaire", order: 1, years: [] },
  middle: { id: "middle", name: "Moyen", order: 2, years: [] },
  high: { id: "high", name: "Lycée", order: 3, years: [] },
};

const emptyYearForm = {
  id: "",
  name: "",
  subjectsText: "", // matières séparées par des virgules
};

export default function AdminEducationLevels() {
  const [levels, setLevels] = useState<Record<string, LevelData>>(DEFAULT_LEVELS);
  const [loading, setLoading] = useState(true);
  const [activeLevel, setActiveLevel] = useState<LevelData["id"]>("primary");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Formulaire année
  const [showYearForm, setShowYearForm] = useState(false);
  const [editingYearId, setEditingYearId] = useState<string | null>(null);
  const [yearForm, setYearForm] = useState(emptyYearForm);

  // Écoute en temps réel des 3 documents
  useEffect(() => {
    const unsubs = LEVEL_IDS.map((levelId) =>
      onSnapshot(
        doc(db, "educationLevels", levelId),
        (snap) => {
          setLevels((prev) => ({
            ...prev,
            [levelId]: snap.exists()
              ? { id: levelId, ...(snap.data() as Omit<LevelData, "id">) }
              : DEFAULT_LEVELS[levelId],
          }));
          setLoading(false);
        },
        (err) => {
          console.error(err);
          setError("Impossible de charger les niveaux.");
          setLoading(false);
        }
      )
    );
    return () => unsubs.forEach((u) => u());
  }, []);

  const currentLevel = levels[activeLevel];

  // === Sauvegarder le nom du niveau ===
  const handleSaveLevelName = async (newName: string) => {
    setSaving(true);
    setError(null);
    try {
      await setDoc(
        doc(db, "educationLevels", activeLevel),
        { ...currentLevel, name: newName },
        { merge: true }
      );
    } catch (err) {
      console.error(err);
      setError("Erreur lors de l'enregistrement.");
    } finally {
      setSaving(false);
    }
  };

  // === Gestion des années ===
  const resetYearForm = () => {
    setYearForm(emptyYearForm);
    setEditingYearId(null);
    setShowYearForm(false);
  };

  const handleEditYear = (year: YearData) => {
    setYearForm({
      id: year.id,
      name: year.name,
      subjectsText: year.subjects.join(", "),
    });
    setEditingYearId(year.id);
    setShowYearForm(true);
  };

  const handleSubmitYear = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!yearForm.id.trim() || !yearForm.name.trim()) {
      setError("L'identifiant et le nom de l'année sont obligatoires.");
      return;
    }

    const subjects = yearForm.subjectsText
      .split(",")
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    if (subjects.length === 0) {
      setError("Ajoute au moins une matière.");
      return;
    }

    const newYear: YearData = {
      id: yearForm.id.trim(),
      name: yearForm.name.trim(),
      subjects,
    };

    // Vérifier les doublons d'ID (sauf si on modifie la même année)
    const duplicate = currentLevel.years.some(
      (y) => y.id === newYear.id && y.id !== editingYearId
    );
    if (duplicate) {
      setError("Cet identifiant d'année existe déjà pour ce niveau.");
      return;
    }

    let updatedYears: YearData[];
    if (editingYearId) {
      updatedYears = currentLevel.years.map((y) =>
        y.id === editingYearId ? newYear : y
      );
    } else {
      updatedYears = [...currentLevel.years, newYear];
    }

    setSaving(true);
    setError(null);
    try {
      await setDoc(
        doc(db, "educationLevels", activeLevel),
        { ...currentLevel, years: updatedYears },
        { merge: true }
      );
      resetYearForm();
    } catch (err) {
      console.error(err);
      setError("Erreur lors de l'enregistrement.");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteYear = async (yearId: string) => {
    if (!confirm("Supprimer cette année et ses matières ?")) return;
    const updatedYears = currentLevel.years.filter((y) => y.id !== yearId);
    setSaving(true);
    setError(null);
    try {
      await setDoc(
        doc(db, "educationLevels", activeLevel),
        { ...currentLevel, years: updatedYears },
        { merge: true }
      );
    } catch (err) {
      console.error(err);
      setError("Erreur lors de la suppression.");
    } finally {
      setSaving(false);
    }
  };

  const moveYear = async (index: number, direction: -1 | 1) => {
    const newIndex = index + direction;
    if (newIndex < 0 || newIndex >= currentLevel.years.length) return;
    const updatedYears = [...currentLevel.years];
    [updatedYears[index], updatedYears[newIndex]] = [updatedYears[newIndex], updatedYears[index]];
    try {
      await setDoc(
        doc(db, "educationLevels", activeLevel),
        { ...currentLevel, years: updatedYears },
        { merge: true }
      );
    } catch (err) {
      console.error(err);
      setError("Erreur lors du réordonnancement.");
    }
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-red-600" />
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="p-6 max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold mb-6">Niveaux scolaires</h1>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm flex justify-between">
            <span>{error}</span>
            <button onClick={() => setError(null)}><X className="h-4 w-4" /></button>
          </div>
        )}

        {/* Onglets Niveaux */}
        <div className="flex gap-3 mb-6">
          {LEVEL_IDS.map((levelId) => (
            <Button
              key={levelId}
              variant={activeLevel === levelId ? "default" : "outline"}
              onClick={() => setActiveLevel(levelId)}
              className={activeLevel === levelId ? "bg-red-600 hover:bg-red-700" : ""}
            >
              {levels[levelId].name}
            </Button>
          ))}
        </div>

        {/* Nom du niveau */}
        <Card className="p-5 mb-6">
          <Label htmlFor="level-name">Nom affiché du niveau</Label>
          <div className="flex gap-3 mt-1">
            <Input
              id="level-name"
              value={currentLevel.name}
              onChange={(e) =>
                setLevels((prev) => ({
                  ...prev,
                  [activeLevel]: { ...prev[activeLevel], name: e.target.value },
                }))
              }
            />
            <Button
              onClick={() => handleSaveLevelName(currentLevel.name)}
              disabled={saving}
              className="bg-red-600 hover:bg-red-700 flex-shrink-0"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            </Button>
          </div>
          <p className="text-xs text-gray-500 mt-2">
            ID du document Firestore : <code className="bg-gray-100 px-1 rounded">{activeLevel}</code> · Ordre : {currentLevel.order}
          </p>
        </Card>

        {/* Bouton ajouter une année */}
        <div className="flex justify-between items-center mb-4">
          <h2 className="font-semibold text-lg">Années — {currentLevel.name}</h2>
          {!showYearForm && (
            <Button onClick={() => setShowYearForm(true)} className="bg-red-600 hover:bg-red-700">
              <Plus className="h-4 w-4 mr-2" /> Ajouter une année
            </Button>
          )}
        </div>

        {/* Formulaire année */}
        {showYearForm && (
          <Card className="p-6 mb-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-semibold">
                {editingYearId ? "Modifier l'année" : "Nouvelle année"}
              </h3>
              <button onClick={resetYearForm}><X className="h-5 w-5 text-gray-400" /></button>
            </div>

            <form onSubmit={handleSubmitYear} className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="year-id">Identifiant (id) *</Label>
                  <Input
                    id="year-id"
                    value={yearForm.id}
                    onChange={(e) => setYearForm({ ...yearForm, id: e.target.value })}
                    placeholder="Ex: 3ap, 1am, 2as"
                    disabled={!!editingYearId}
                    required
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Utilisé en interne, sans espace ni accent. Non modifiable après création.
                  </p>
                </div>

                <div>
                  <Label htmlFor="year-name">Nom affiché *</Label>
                  <Input
                    id="year-name"
                    value={yearForm.name}
                    onChange={(e) => setYearForm({ ...yearForm, name: e.target.value })}
                    placeholder="Ex: 3ème AP"
                    required
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="year-subjects">Matières * (séparées par des virgules)</Label>
                <Input
                  id="year-subjects"
                  value={yearForm.subjectsText}
                  onChange={(e) => setYearForm({ ...yearForm, subjectsText: e.target.value })}
                  placeholder="Ex: Math, Arabe, Français, Anglais"
                  required
                />
                {yearForm.subjectsText && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {yearForm.subjectsText.split(",").map((s) => s.trim()).filter(Boolean).map((s, i) => (
                      <Badge key={i} variant="secondary" className="text-xs">{s}</Badge>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex gap-3 pt-2">
                <Button type="submit" disabled={saving} className="bg-red-600 hover:bg-red-700">
                  {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                  {editingYearId ? "Enregistrer" : "Ajouter"}
                </Button>
                <Button type="button" variant="outline" onClick={resetYearForm}>
                  Annuler
                </Button>
              </div>
            </form>
          </Card>
        )}

        {/* Liste des années */}
        <div className="space-y-3">
          {currentLevel.years.length === 0 ? (
            <p className="text-center text-gray-500 py-10">Aucune année pour ce niveau.</p>
          ) : (
            currentLevel.years.map((year, index) => (
              <Card key={year.id} className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3">
                    <div className="flex flex-col gap-1 pt-1">
                      <button
                        onClick={() => moveYear(index, -1)}
                        disabled={index === 0}
                        className="text-gray-400 hover:text-red-600 disabled:opacity-30"
                        title="Monter"
                      >
                        ▲
                      </button>
                      <button
                        onClick={() => moveYear(index, 1)}
                        disabled={index === currentLevel.years.length - 1}
                        className="text-gray-400 hover:text-red-600 disabled:opacity-30"
                        title="Descendre"
                      >
                        ▼
                      </button>
                    </div>
                    <div>
                      <p className="font-semibold">
                        {year.name}{" "}
                        <span className="text-xs text-gray-400 font-normal">({year.id})</span>
                      </p>
                      <div className="flex flex-wrap gap-1 mt-2">
                        {year.subjects.map((subject) => (
                          <Badge key={subject} variant="secondary" className="text-xs">
                            {subject}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2 flex-shrink-0">
                    <Button size="icon" variant="ghost" onClick={() => handleEditYear(year)}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button size="icon" variant="ghost" onClick={() => handleDeleteYear(year.id)}>
                      <Trash2 className="h-4 w-4 text-red-600" />
                    </Button>
                  </div>
                </div>
              </Card>
            ))
          )}
        </div>
      </div>
    </AdminLayout>
  );
}