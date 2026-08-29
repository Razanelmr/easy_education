// hooks/useTutoring.ts
import { useState, useEffect, useMemo } from "react";
import { 
  collection, 
  query, 
  where, 
  onSnapshot, 
  orderBy 
} from "firebase/firestore";
import { db } from "@/lib/firebase";

export interface Teacher {
  id: string;
  fullName: string;
  subject: string;
  experience: string;
  available: boolean;
  campuses: string[];
  photoURL?: string;
}

export interface Group {
  id: string;
  teacherId: string;
  teacherName: string;
  level: string;
  yearId: string;
  yearName: string;
  subject: string;
  time: string;
  days: string;
  campus: string[];
  type: "special" | "normal";
  price: number;
  places: number;
  remaining: number;
  startDate: string;
  startDateTimestamp: any;
  isActive: boolean;
}

export const useTeachers = (subject?: string | null, campus: string = "all") => {
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let q = query(collection(db, "teachers"), orderBy("fullName"));

    if (subject) {
      q = query(q, where("subject", "==", subject));
    }

    const unsubscribe = onSnapshot(q, (snapshot) => {
      let result = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Teacher[];

      // Filtre par campus côté client (car array-contains avec plusieurs valeurs)
      if (campus !== "all") {
        result = result.filter(t => t.campuses.includes(campus));
      }

      setTeachers(result);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [subject, campus]);

  return { teachers, loading };
};

export const useGroups = (teacherId: string | null, campus: string = "all") => {
  const [groups, setGroups] = useState<Group[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!teacherId) {
      setGroups([]);
      setLoading(false);
      return;
    }

    const q = query(
      collection(db, "groups"),
      where("teacherId", "==", teacherId),
      where("isActive", "==", true),
      orderBy("startDateTimestamp")
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      let result = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Group[];

      if (campus !== "all") {
        result = result.filter(g => g.campus.includes(campus));
      }

      setGroups(result);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [teacherId, campus]);

  return { groups, loading };
};

// Hook pour récupérer tous les niveaux (optionnel)
export const useLevels = () => {
  const [levels, setLevels] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = collection(db, "levels");

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setLevels(data);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  return { levels, loading };
};