import React, { useState } from "react";
import { useTranslation } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Clock, Users, CheckCircle, Palette, Music, Shapes } from "lucide-react";
import { toast } from "sonner";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";

const workshops = [
  {
    id: "pottery",
    icon: Shapes,
    color: "from-amber-400 to-orange-600",
    title: "Poterie",
    titleEn: "Pottery",
    titleAr: "الفخار",
    description: "Découvrez l'art de la poterie et créez vos propres pièces uniques. Apprenez les techniques de modelage, tournage et émaillage.",
    objectives: [
      "Maîtriser les techniques de modelage",
      "Apprendre le tournage sur tour",
      "Découvrir les techniques d'émaillage",
      "Créer des pièces décoratives et utilitaires",
      "Développer votre créativité artistique",
    ],
  },
  {
    id: "drawing",
    icon: Palette,
    color: "from-pink-400 to-rose-600",
    title: "Dessin & Peinture",
    titleEn: "Drawing & Painting",
    titleAr: "الرسم والتلوين",
    description: "Explorez le monde du dessin et de la peinture. Du croquis à l'aquarelle, développez votre talent artistique.",
    objectives: [
      "Maîtriser les bases du dessin",
      "Apprendre les techniques de perspective",
      "Découvrir l'aquarelle et l'acrylique",
      "Développer un style personnel",
      "Créer un portfolio artistique",
    ],
  },
  {
    id: "music",
    icon: Music,
    color: "from-violet-400 to-purple-600",
    title: "Musique",
    titleEn: "Music",
    titleAr: "الموسيقى",
    description: "Initiez-vous à la musique avec des cours de guitare, piano et chant. Apprenez à lire les partitions et à jouer en groupe.",
    objectives: [
      "Apprendre les bases du solfège",
      "Maîtriser un instrument (guitare ou piano)",
      "Développer l'oreille musicale",
      "Jouer en groupe",
      "Se produire lors de récitals",
    ],
  },
];

export default function Workshops() {
  const { t } = useTranslation();
  
  const [registerOpen, setRegisterOpen] = useState(false);
  const [selectedWorkshop, setSelectedWorkshop] = useState<any>(null);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    phone: "",
  });

  const handleRegister = (workshop: any) => {
    setSelectedWorkshop(workshop);
    setRegisterOpen(true);
  };

  const handleRegSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedWorkshop) return;

    const { firstName, lastName, phone } = form;

    if (!firstName || !lastName || !phone) {
      toast.error("Veuillez remplir tous les champs obligatoires");
      return;
    }

    setSubmitting(true);

    try {
      await addDoc(collection(db, "registrations"), {
        firstName,
        lastName,
        phone,
        type: "workshop",
        workshopId: selectedWorkshop.id,
        workshopTitle: selectedWorkshop.title,
        status: "pending",
        createdAt: serverTimestamp(),
      });

      toast.success("✅ Inscription envoyée avec succès ! Nous vous contacterons bientôt.");
      setRegisterOpen(false);
      setForm({ firstName: "", lastName: "", phone: "" });
    } catch (error) {
      console.error(error);
      toast.error("Erreur lors de l'inscription. Veuillez réessayer.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full">
      {/* Hero */}
      <section className="relative py-10 bg-gradient-to-br from-red-900 via-red-600 to-rose-900 text-white">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-2xl md:text-6xl font-bold tracking-tighter">
            {t("workshops.title")}
          </h1>
        </div>
      </section>

      {/* Workshops Grid */}
      <section className="py-4 bg-white">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-3 gap-8">
            {workshops.map((workshop) => {
              const Icon = workshop.icon;
              return (
                <Card key={workshop.id} className="overflow-hidden hover:shadow-xl transition-all duration-300 group">
                  <div className={`h-48 bg-gradient-to-br ${workshop.color} flex items-center justify-center relative overflow-hidden`}>
                    <Icon className="h-24 w-24 text-white opacity-30 group-hover:scale-110 transition-transform duration-300" />
                    <div className="absolute inset-0 bg-black/10"></div>
                  </div>

                  <div className="p-6 space-y-4">
                    <h3 className="text-2xl font-bold text-gray-900">{workshop.title}</h3>
                    <p className="text-gray-600 text-sm leading-relaxed">{workshop.description}</p>

                    <div className="flex items-center justify-between pt-4 border-t">
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button variant="outline" size="sm">
                            {t("workshops.details")}
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-lg max-h-[80vh] overflow-y-auto">
                          <DialogHeader>
                            <DialogTitle>{workshop.title}</DialogTitle>
                          </DialogHeader>
                          <div className="space-y-6 pt-4">
                            <p className="text-gray-600">{workshop.description}</p>

                            <div>
                              <h4 className="font-semibold text-gray-900 mb-2">Objectifs</h4>
                              <ul className="space-y-2">
                                {workshop.objectives.map((obj: string) => (
                                  <li key={obj} className="flex gap-2 text-sm text-gray-600">
                                    <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0 mt-0.5" />
                                    {obj}
                                  </li>
                                ))}
                              </ul>
                            </div>

                            <div className="pt-4 border-t">
                              <Button
                                className="w-full bg-red-600 hover:bg-red-700 text-white"
                                onClick={() => handleRegister(workshop)}
                              >
                                Je participe
                              </Button>
                            </div>
                          </div>
                        </DialogContent>
                      </Dialog>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Registration Dialog */}
      <Dialog open={registerOpen} onOpenChange={setRegisterOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Inscription à l'atelier</DialogTitle>
          </DialogHeader>
          
          <form onSubmit={handleRegSubmit} className="space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <Input
                placeholder="Prénom *"
                value={form.firstName}
                onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                required
              />
              <Input
                placeholder="Nom *"
                value={form.lastName}
                onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                required
              />
            </div>

            {/* Téléphone limité à 10 chiffres */}
            <div>
              <Input
                placeholder="Téléphone (10 chiffres) *"
                type="tel"
                value={form.phone}
                onChange={(e) => {
                  let value = e.target.value.replace(/\D/g, ''); // Garde uniquement les chiffres
                  if (value.length > 10) {
                    value = value.slice(0, 10); // Limite strictement à 10 chiffres
                  }
                  setForm({ ...form, phone: value });
                }}
                maxLength={10}
                required
              />
              {form.phone && (
                <p className={`text-xs mt-1 ${form.phone.length === 10 ? 'text-green-600' : 'text-red-500'}`}>
                  {form.phone.length} / 10 chiffres
                </p>
              )}
            </div>

            <p className="text-sm text-gray-600 bg-gray-50 p-3 rounded-lg">
              Atelier : <span className="font-semibold">{selectedWorkshop?.title}</span>
            </p>

            <Button
              type="submit"
              className="w-full bg-red-600 hover:bg-red-700 h-12 text-lg"
              disabled={submitting}
            >
              {submitting ? "Inscription en cours..." : "Confirmer mon inscription"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      {/* Info Section */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center space-y-6">
            <h2 className="text-3xl font-bold text-gray-900">{t("workshops.info_title")}</h2>
            <p className="text-gray-600 leading-relaxed">
              {t("workshops.info_desc")}
            </p>
            <div className="grid md:grid-cols-3 gap-6 pt-8">
              <Card className="p-6 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-600 mx-auto mb-3">
                  <Users className="h-6 w-6" />
                </div>
                <h4 className="font-semibold text-gray-900">Petits groupes</h4>
                <p className="text-sm text-gray-600 mt-1">10-15 participants maximum</p>
              </Card>
              <Card className="p-6 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-600 mx-auto mb-3">
                  <Clock className="h-6 w-6" />
                </div>
                <h4 className="font-semibold text-gray-900">Horaires flexibles</h4>
                <p className="text-sm text-gray-600 mt-1">Week-end et vacances</p>
              </Card>
              <Card className="p-6 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-600 mx-auto mb-3">
                  <Palette className="h-6 w-6" />
                </div>
                <h4 className="font-semibold text-gray-900">Matériel fourni</h4>
                <p className="text-sm text-gray-600 mt-1">Tout le nécessaire inclus</p>
              </Card>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}