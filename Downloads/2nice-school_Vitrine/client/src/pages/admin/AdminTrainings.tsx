import React, { useState, useEffect } from "react";
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc, query, orderBy, Timestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Loader2, Plus, Edit2, Trash2, Save } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

interface TrainingDomain {
  id?: string;
  name: string;
  iconName: string;
  color: string;
  order: number;
}

interface TrainingItem {
  id?: string;
  domainId: string;
  title: string;
  duration: string;
  price: string;
  level: string;
  certificate: boolean;
  description: string;
  objectives: string[];
  prerequisites: string;
  program: string[];
}

const iconOptions = ["Monitor", "Shield", "BookOpen", "Palette", "Globe", "ChefHat", "Users", "Award"];

export default function AdminTrainings() {
  const [domains, setDomains] = useState<TrainingDomain[]>([]);
  const [trainings, setTrainings] = useState<TrainingItem[]>([]);
  const [loading, setLoading] = useState(true);

  // États pour le formulaire Domain
  const [newDomain, setNewDomain] = useState<TrainingDomain>({ name: "", iconName: "Monitor", color: "from-blue-500 to-indigo-600", order: 1 });
  const [editingDomain, setEditingDomain] = useState<TrainingDomain | null>(null);

  // États pour le formulaire Training
  const [newTraining, setNewTraining] = useState<TrainingItem>({
    domainId: "",
    title: "",
    duration: "",
    price: "",
    level: "",
    certificate: true,
    description: "",
    objectives: [""],
    prerequisites: "",
    program: [""]
  });
  const [editingTraining, setEditingTraining] = useState<TrainingItem | null>(null);
  const [showTrainingForm, setShowTrainingForm] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const domainsSnap = await getDocs(query(collection(db, "trainingDomains"), orderBy("order")));
      setDomains(domainsSnap.docs.map(d => ({ id: d.id, ...d.data() } as TrainingDomain)));

      const trainingsSnap = await getDocs(collection(db, "trainings"));
      setTrainings(trainingsSnap.docs.map(d => ({ id: d.id, ...d.data() } as TrainingItem)));
    } catch (err) {
      toast.error("Erreur lors du chargement des données");
    } finally {
      setLoading(false);
    }
  };

  // === CRUD Domain ===
  const saveDomain = async () => {
    try {
      if (editingDomain?.id) {
        await updateDoc(doc(db, "trainingDomains", editingDomain.id), { ...newDomain });
        toast.success("Domaine mis à jour");
      } else {
        await addDoc(collection(db, "trainingDomains"), { ...newDomain, createdAt: Timestamp.now() });
        toast.success("Domaine ajouté");
      }
      setNewDomain({ name: "", iconName: "Monitor", color: "from-blue-500 to-indigo-600", order: 1 });
      setEditingDomain(null);
      fetchData();
    } catch (err) {
      toast.error("Erreur lors de l'enregistrement");
    }
  };

  const deleteDomain = async (id: string) => {
    if (!confirm("Supprimer ce domaine ?")) return;
    await deleteDoc(doc(db, "trainingDomains", id));
    toast.success("Domaine supprimé");
    fetchData();
  };

  // === CRUD Training ===
  const saveTraining = async () => {
    try {
      const dataToSave = {
        ...newTraining,
        objectives: newTraining.objectives.filter(o => o.trim() !== ""),
        program: newTraining.program.filter(p => p.trim() !== ""),
      };

      if (editingTraining?.id) {
        await updateDoc(doc(db, "trainings", editingTraining.id), dataToSave);
        toast.success("Formation mise à jour");
      } else {
        await addDoc(collection(db, "trainings"), { ...dataToSave, createdAt: Timestamp.now() });
        toast.success("Formation ajoutée");
      }

      setNewTraining({
        domainId: "", title: "", duration: "", price: "", level: "", certificate: true,
        description: "", objectives: [""], prerequisites: "", program: [""]
      });
      setEditingTraining(null);
      setShowTrainingForm(false);
      fetchData();
    } catch (err) {
      toast.error("Erreur lors de l'enregistrement");
    }
  };

  const deleteTraining = async (id: string) => {
    if (!confirm("Supprimer cette formation ?")) return;
    await deleteDoc(doc(db, "trainings", id));
    toast.success("Formation supprimée");
    fetchData();
  };

  if (loading) return <div className="p-6"><Loader2 className="animate-spin" /></div>;

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <h1 className="text-3xl font-bold mb-8">Administration - Formations</h1>

      {/* Gestion des Domaines */}
      <Card className="p-6 mb-10">
        <h2 className="text-2xl font-semibold mb-4">Domaines de Formation</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <Input 
            placeholder="Nom du domaine" 
            value={newDomain.name}
            onChange={(e) => setNewDomain({...newDomain, name: e.target.value})}
          />
          <Select value={newDomain.iconName} onValueChange={(v) => setNewDomain({...newDomain, iconName: v})}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {iconOptions.map(icon => <SelectItem key={icon} value={icon}>{icon}</SelectItem>)}
            </SelectContent>
          </Select>
          <Input 
            placeholder="Couleur (ex: from-blue-500 to-indigo-600)" 
            value={newDomain.color}
            onChange={(e) => setNewDomain({...newDomain, color: e.target.value})}
          />
          <Input 
            type="number"
            placeholder="Ordre"
            value={newDomain.order}
            onChange={(e) => setNewDomain({...newDomain, order: parseInt(e.target.value)})}
          />
        </div>

        <Button onClick={saveDomain} className="mb-6">
          {editingDomain ? "Mettre à jour" : "Ajouter Domaine"} <Save className="ml-2 h-4 w-4" />
        </Button>

        <div className="grid gap-3">
          {domains.map(domain => (
            <div key={domain.id} className="flex items-center justify-between bg-gray-50 p-4 rounded-lg">
              <div>
                <strong>{domain.name}</strong> — {domain.iconName}
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => setEditingDomain(domain)}>
                  <Edit2 className="h-4 w-4" />
                </Button>
                <Button variant="destructive" size="sm" onClick={() => deleteDomain(domain.id!)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Gestion des Formations */}
      <Card className="p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-semibold">Formations</h2>
          <Button onClick={() => setShowTrainingForm(true)}>
            <Plus className="mr-2" /> Nouvelle Formation
          </Button>
        </div>

        <div className="space-y-4">
          {trainings.map(training => {
            const domain = domains.find(d => d.id === training.domainId);
            return (
              <Card key={training.id} className="p-5">
                <div className="flex justify-between">
                  <div>
                    <h3 className="font-bold text-lg">{training.title}</h3>
                    <p className="text-sm text-gray-500">{domain?.name}</p>
                    <p className="text-red-600 font-semibold">{training.price}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={() => {
                      setEditingTraining(training);
                      setNewTraining(training);
                      setShowTrainingForm(true);
                    }}>
                      <Edit2 className="h-4 w-4" />
                    </Button>
                    <Button variant="destructive" size="sm" onClick={() => deleteTraining(training.id!)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </Card>

      {/* Modal Formulaire Formation */}
      <Dialog open={showTrainingForm} onOpenChange={setShowTrainingForm}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingTraining ? "Modifier Formation" : "Nouvelle Formation"}</DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <Select value={newTraining.domainId} onValueChange={(v) => setNewTraining({...newTraining, domainId: v})}>
              <SelectTrigger><SelectValue placeholder="Domaine" /></SelectTrigger>
              <SelectContent>
                {domains.map(d => <SelectItem key={d.id} value={d.id!}>{d.name}</SelectItem>)}
              </SelectContent>
            </Select>

            <Input placeholder="Titre" value={newTraining.title} onChange={(e) => setNewTraining({...newTraining, title: e.target.value})} />
            <div className="grid grid-cols-3 gap-4">
              <Input placeholder="Durée (ex: 80h)" value={newTraining.duration} onChange={(e) => setNewTraining({...newTraining, duration: e.target.value})} />
              <Input placeholder="Prix" value={newTraining.price} onChange={(e) => setNewTraining({...newTraining, price: e.target.value})} />
              <Input placeholder="Niveau" value={newTraining.level} onChange={(e) => setNewTraining({...newTraining, level: e.target.value})} />
            </div>

            <Textarea placeholder="Description" value={newTraining.description} onChange={(e) => setNewTraining({...newTraining, description: e.target.value})} />

            <div>
              <label className="block text-sm mb-2">Objectifs (un par ligne)</label>
              <Textarea 
                value={newTraining.objectives.join("\n")} 
                onChange={(e) => setNewTraining({...newTraining, objectives: e.target.value.split("\n")})}
                rows={4}
              />
            </div>

            <Input placeholder="Prérequis" value={newTraining.prerequisites} onChange={(e) => setNewTraining({...newTraining, prerequisites: e.target.value})} />

            <div>
              <label className="block text-sm mb-2">Programme (un par ligne)</label>
              <Textarea 
                value={newTraining.program.join("\n")} 
                onChange={(e) => setNewTraining({...newTraining, program: e.target.value.split("\n")})}
                rows={5}
              />
            </div>

            <Button onClick={saveTraining} className="w-full">
              {editingTraining ? "Mettre à jour" : "Ajouter"} la formation
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}