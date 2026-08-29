import React, { useState, useEffect, useMemo } from "react";
import { collection, getDocs, query, orderBy, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useTranslation } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Loader2, Clock, Award, Users, CheckCircle, Monitor, Shield, BookOpen, Palette, Globe, ChefHat } from "lucide-react";

interface TrainingDomain {
  id: string;
  name: string;
  iconName: string;
  color: string;
  order: number;
}

interface TrainingItem {
  id: string;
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

const iconMap: Record<string, React.ElementType> = {
  Monitor: Monitor,
  Shield: Shield,
  BookOpen: BookOpen,
  Palette: Palette,
  Globe: Globe,
  ChefHat: ChefHat,
};

export default function Training() {
  const { t } = useTranslation();
  
  const [domains, setDomains] = useState<TrainingDomain[]>([]);
  const [trainings, setTrainings] = useState<TrainingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDomain, setSelectedDomain] = useState<string | null>(null);

  // === États pour les modals ===
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [showInscriptionModal, setShowInscriptionModal] = useState(false);
  const [selectedTraining, setSelectedTraining] = useState<TrainingItem | null>(null);
  const [selectedTrainingForInscription, setSelectedTrainingForInscription] = useState<TrainingItem | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Charger les données
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const domainsQuery = query(collection(db, "trainingDomains"), orderBy("order"));
        const domainsSnap = await getDocs(domainsQuery);
        setDomains(domainsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })) as TrainingDomain[]);

        const trainingsSnap = await getDocs(collection(db, "trainings"));
        setTrainings(trainingsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })) as TrainingItem[]);
      } catch (error) {
        console.error("Erreur chargement formations:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const filteredTrainings = useMemo(() => {
    if (!selectedDomain) return trainings;
    return trainings.filter(t => t.domainId === selectedDomain);
  }, [trainings, selectedDomain]);

  // Ouvrir les détails
  const openDetails = (training: TrainingItem) => {
    setSelectedTraining(training);
    setDetailsOpen(true);
  };

  // Ouvrir l'inscription (ferme d'abord le modal détails)
  const openInscription = (training: TrainingItem) => {
    setDetailsOpen(false);           // ← Fermeture du modal détails
    setSelectedTrainingForInscription(training);
    setShowInscriptionModal(true);
  };

  // === Fonction d'inscription ===
  const handleInscription = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTrainingForInscription) return;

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
        type: "training",
        trainingId: selectedTrainingForInscription.id,
        trainingTitle: selectedTrainingForInscription.title,
        price: selectedTrainingForInscription.price,
        duration: selectedTrainingForInscription.duration,
        level: selectedTrainingForInscription.level,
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

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-red-600" />
      </div>
    );
  }

  return (
    <div className="w-full">
      {/* Hero */}
      <section className="relative py-10 bg-gradient-to-br from-red-900 via-red-600 to-rose-900 text-white">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-2xl md:text-6xl font-bold tracking-tighter">
            {t("training.title")}
          </h1>
        </div>
      </section>

      {/* Domain Filter */}
      <section className="py-5 bg-white border-b">
        <div className="container mx-auto px-4">
          <div className="flex flex-wrap gap-3 justify-center">
            <Button
              variant={selectedDomain === null ? "default" : "outline"}
              onClick={() => setSelectedDomain(null)}
              className={selectedDomain === null ? "bg-red-600 hover:bg-red-700" : ""}
            >
              {t("training.all")}
            </Button>

            {domains.map((domain) => {
              const Icon = iconMap[domain.iconName] || Globe;
              return (
                <Button
                  key={domain.id}
                  variant={selectedDomain === domain.id ? "default" : "outline"}
                  onClick={() => setSelectedDomain(domain.id)}
                  className={selectedDomain === domain.id ? "bg-red-600 hover:bg-red-700" : ""}
                >
                  <Icon className="h-4 w-4 mr-2" />
                  {domain.name}
                </Button>
              );
            })}
          </div>
        </div>
      </section>



      {/* Trainings Grid */}
      <section className="py-4 bg-gray-50">
        <div className="container mx-auto px-4">
          {filteredTrainings.length === 0 ? (
            <p className="text-center text-gray-500 py-12">Aucune formation disponible pour le moment.</p>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredTrainings.map((training) => (
                  <Card key={training.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                  <div className="p-6 space-y-4">
                    <div className="flex justify-between items-start">
                      <h3 className="text-xl font-bold text-gray-900">{training.title}</h3>
                      {training.certificate && (
                        <Badge className="bg-green-100 text-green-700">
                          <Award className="h-3 w-3 mr-1" />
                          Certifié
                        </Badge>
                      )}
                    </div>

                    <p className="text-gray-600 text-sm line-clamp-3">{training.description}</p>

                    <div className="flex flex-wrap gap-4 text-sm text-gray-500">
                      <span className="flex items-center gap-1">
                        <Clock className="h-4 w-4" />
                        {training.duration}
                      </span>
                      <span className="flex items-center gap-1">
                        <Users className="h-4 w-4" />
                        {training.level}
                      </span>
                    </div>


                    <div className="flex items-center justify-between pt-4 border-t">
                      <span className="text-2xl font-bold text-red-600">{training.price}</span>
                      
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => openDetails(training)}
                      >
                        {t("training.details")}
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ====================== DIALOG DÉTAILS ====================== */}
      <Dialog open={detailsOpen} onOpenChange={setDetailsOpen}>
        <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{selectedTraining?.title}</DialogTitle>
          </DialogHeader>
          
          {selectedTraining && (
            <div className="space-y-6 pt-4">
              <p className="text-gray-600">{selectedTraining.description}</p>

              <div>
                <h4 className="font-semibold mb-2">Objectifs</h4>
                <ul className="space-y-1">
                  {selectedTraining.objectives.map((obj, i) => (
                    <li key={i} className="flex gap-2 text-sm text-gray-600">
                      <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0 mt-0.5" />
                      {obj}
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="font-semibold mb-2">Programme</h4>
                <ol className="space-y-1 list-decimal list-inside text-sm text-gray-600">
                  {selectedTraining.program.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ol>
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm border-t pt-4">
                <div><span className="font-medium">Durée:</span><p>{selectedTraining.duration}</p></div>
                <div><span className="font-medium">Prix:</span><p>{selectedTraining.price}</p></div>
                <div><span className="font-medium">Niveau:</span><p>{selectedTraining.level}</p></div>
                <div><span className="font-medium">Prérequis:</span><p>{selectedTraining.prerequisites}</p></div>
              </div>

              <Button 
                className="w-full bg-red-600 hover:bg-red-700 h-12 text-lg"
                onClick={() => openInscription(selectedTraining)}
              >
                S'INSCRIRE
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* ====================== MODAL INSCRIPTION ====================== */}
      {showInscriptionModal && selectedTrainingForInscription && (
        <div className="fixed inset-0 bg-black/70 z-[60] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">Inscription à la formation</h2>
                <button 
                  onClick={() => setShowInscriptionModal(false)}
                  className="text-gray-400 hover:text-gray-600 text-2xl"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleInscription} className="space-y-6">
                <div className="bg-gray-50 p-4 rounded-xl">
                  <h3 className="font-semibold mb-3">Formation choisie</h3>
                  <p className="font-bold text-lg">{selectedTrainingForInscription.title}</p>
                  <p className="text-red-600 font-semibold mt-2">{selectedTrainingForInscription.price}</p>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Prénom <span className="text-red-500">*</span></label>
                    <input type="text" name="firstName" required className="w-full border border-gray-300 rounded-lg px-4 py-3" placeholder="Votre prénom" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Nom <span className="text-red-500">*</span></label>
                    <input type="text" name="lastName" required className="w-full border border-gray-300 rounded-lg px-4 py-3" placeholder="Votre nom" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Numéro de téléphone <span className="text-red-500">*</span></label>
                    <input type="tel" name="phone" required maxLength={10} className="w-full border border-gray-300 rounded-lg px-4 py-3" placeholder="05 XX XX XX XX" />
                  </div>
                </div>

                <Button type="submit" className="w-full h-14 text-lg bg-red-600 hover:bg-red-700" disabled={submitting}>
                  {submitting ? "Envoi en cours..." : "Confirmer mon inscription"}
                </Button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}