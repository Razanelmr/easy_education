import React, { useState, useEffect } from 'react';
import { collection, getDocs, query, orderBy, Timestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";

interface Registration {
  groupDays: any;
  groupTime: any;
  id: string;
  status: "pending" | "confirmed" | "rejected" | "completed";
  teacherName?: string;
  groupCampus?: string;
  // Ajoute d'autres champs si besoin
}

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalRegistrations: 0,
    pending: 0,
    completed: 0,
    teachers: 0,
    groups: 0, // À adapter selon ta logique de groupes
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const q = query(collection(db, "registrations"), orderBy("createdAt", "desc"));
        const snapshot = await getDocs(q);

        const registrations: Registration[] = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as Registration[];

        // Calcul des statistiques
        const total = registrations.length;
        const pending = registrations.filter(r => r.status === "pending").length;
        const completed = registrations.filter(r => r.status === "confirmed").length;

        // Nombre unique de professeurs
        const uniqueTeachers = new Set(
          registrations.map(r => r.teacherName).filter(Boolean)
        ).size;

        // Nombre de groupes (à adapter selon ta structure)
        // Exemple : nombre de créneaux uniques (groupTime + groupDays + campus)
        const uniqueGroups = new Set(
          registrations
            .filter(r => r.groupTime && r.groupDays)
            .map(r => `${r.groupDays}-${r.groupTime}-${r.groupCampus}`)
        ).size;

        setStats({
          totalRegistrations: total,
          pending,
          completed,
          teachers: uniqueTeachers,
          groups: uniqueGroups,
        });
      } catch (err) {
        console.error("Erreur lors du chargement des stats :", err);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="p-6 flex justify-center items-center min-h-[400px]">
        <div className="animate-spin h-8 w-8 border-4 border-red-600 border-t-transparent rounded-full"></div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Tableau de bord</h1>
        <p className="text-gray-600 mt-1">Vue d'ensemble de 2Nice School</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

        {/* Inscriptions Totales */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Inscriptions</p>
              <p className="text-4xl font-semibold text-gray-900 mt-2">{stats.totalRegistrations}</p>
            </div>
            <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-2xl flex items-center justify-center">
              📄
            </div>
          </div>
        </div>


        {/* Inscriptions en attente */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Inscriptions en attente</p>
              <p className="text-4xl font-semibold text-gray-900 mt-2">{stats.pending}</p>
            </div>
            <div className="w-12 h-12 bg-orange-100 text-orange-600 rounded-2xl flex items-center justify-center">
              ⏰
            </div>
          </div>
        </div>

        {/* Inscriptions Terminées */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Inscriptions Confirmer</p>
              <p className="text-4xl font-semibold text-gray-900 mt-2">{stats.completed}</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center">
              ✅
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;