import React, { useState, useEffect } from "react";
import AdminLayout from "@/pages/admin/AdminLayout"; 
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  onSnapshot,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Pencil, Trash2, Plus, X, Loader2 } from "lucide-react";

interface Teacher {
  id: string;
  name: string;
  subject: string;
  experience: string;
  available: boolean;
  campuses: string[];
}

const CAMPUS_OPTIONS = ["Sidi Mabrouk", "Nouvelle Ville"];
const SUBJECT_OPTIONS = [
  "Sciences naturelles", "Mathématiques", "Physique", "Arabe", "Français", "Anglais", "Philosophie", "Génie des procédés", "Comptabilité", "Espagnol","Italie ", "Allemand", "Génie mécanique", "Génie civil", "Génie électrique", "Histoire-Géo", "Science Islamique", "L'économie", "Informatique"
];

const emptyForm = {
  name: "",
  subject: SUBJECT_OPTIONS[0],
  experience: "",
  available: true,
  campuses: [] as string[],
};

export default function AdminTeachers() {
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Écoute en temps réel de la collection teachers
  useEffect(() => {
    const unsub = onSnapshot(
      collection(db, "teachers"),
      (snapshot) => {
        const data: Teacher[] = snapshot.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<Teacher, "id">),
        }));
        setTeachers(data);
        setLoading(false);
      },
      (err) => {
        console.error(err);
        setError("Impossible de charger les professeurs.");
        setLoading(false);
      }
    );
    return () => unsub();
  }, []);

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
  };

  const toggleCampus = (campus: string) => {
    setForm((f) => ({
      ...f,
      campuses: f.campuses.includes(campus)
        ? f.campuses.filter((c) => c !== campus)
        : [...f.campuses, campus],
    }));
  };

  const handleEdit = (teacher: Teacher) => {
    setForm({
      name: teacher.name,
      subject: teacher.subject,
      experience: teacher.experience,
      available: teacher.available,
      campuses: teacher.campuses,
    });
    setEditingId(teacher.id);
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Supprimer ce professeur ? Cette action est irréversible.")) return;
    try {
      await deleteDoc(doc(db, "teachers", id));
    } catch (err) {
      console.error(err);
      setError("Erreur lors de la suppression.");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || form.campuses.length === 0) {
      setError("Le nom et au moins un campus sont obligatoires.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      if (editingId) {
        await updateDoc(doc(db, "teachers", editingId), { ...form });
      } else {
        await addDoc(collection(db, "teachers"), { ...form });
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
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">Professeurs</h1>
          {!showForm && (
            <Button onClick={() => setShowForm(true)} className="bg-red-600 hover:bg-red-700">
              <Plus className="h-4 w-4 mr-2" /> Ajouter un professeur
            </Button>
          )}
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm flex justify-between">
            <span>{error}</span>
            <button onClick={() => setError(null)}><X className="h-4 w-4" /></button>
          </div>
        )}

        {/* Formulaire */}
        {showForm && (
          <Card className="p-6 mb-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="font-semibold text-lg">
                {editingId ? "Modifier le professeur" : "Nouveau professeur"}
              </h2>
              <button onClick={resetForm}><X className="h-5 w-5 text-gray-400" /></button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="name">Nom complet *</Label>
                  <Input
                    id="name"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Ex: Ahmed Benali"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="subject">Matière *</Label>
                  <select
                    id="subject"
                    value={form.subject}
                    onChange={(e) => setForm({ ...form, subject: e.target.value })}
                    className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
                  >
                    {SUBJECT_OPTIONS.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>

                
                
              </div>

              <div>
                <Label>Campus *</Label>
                <div className="flex gap-4 mt-2">
                  {CAMPUS_OPTIONS.map((campus) => (
                    <div key={campus} className="flex items-center gap-2">
                      <Checkbox
                        id={`campus-${campus}`}
                        checked={form.campuses.includes(campus)}
                        onCheckedChange={() => toggleCampus(campus)}
                      />
                      <Label htmlFor={`campus-${campus}`}>{campus}</Label>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <Button type="submit" disabled={saving} className="bg-red-600 hover:bg-red-700">
                  {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                  {editingId ? "Enregistrer les modifications" : "Ajouter"}
                </Button>
                <Button type="button" variant="outline" onClick={resetForm}>
                  Annuler
                </Button>
              </div>
            </form>
          </Card>
        )}

        {/* Liste des professeurs */}
        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-red-600" />
          </div>
        ) : (
          <div className="space-y-3">
            {teachers.length === 0 ? (
              <p className="text-center text-gray-500 py-10">Aucun professeur pour le moment.</p>
            ) : (
              teachers.map((teacher) => (
                <Card key={teacher.id} className="p-5 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-4">
                    {/* Avatar comme dans l'image */}
                    <div className="h-11 w-11 rounded-xl bg-red-100 text-red-600 flex items-center justify-center font-bold text-xl flex-shrink-0">
                      {teacher.name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")
                        .toUpperCase()
                        .slice(0, 2)}
                    </div>

                    <div>
                      <p className="font-semibold text-lg">{teacher.name}</p>
                      <p className="text-red-600 font-medium">{teacher.subject}</p>
                      
                      <div className="flex gap-2 mt-2">
                        {teacher.campuses.map((c) => (
                          <Badge key={c} variant="secondary" className="text-xs bg-gray-100">
                            📍 {c}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2">
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => handleEdit(teacher)}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => handleDelete(teacher.id)}
                    >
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