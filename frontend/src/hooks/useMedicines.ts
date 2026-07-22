import { useCallback, useEffect, useRef, useState } from "react";
import { ApiError, medicineApi } from "../services/medicineService";
import type { Medicine, MedicineInput } from "../types/Medicine";

const SEARCH_DEBOUNCE_MS = 300;

interface UseMedicinesResult {
  medicines: Medicine[];
  isLoading: boolean;
  error: string | null;
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  addMedicine: (input: MedicineInput) => Promise<{ success: boolean; fieldErrors?: Record<string, string[]> }>;
  removeMedicine: (id: number) => Promise<void>;
  refresh: () => void;
}

 // all data-fetching for the medicine grid
 
export function useMedicines(): UseMedicinesResult {
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const requestIdRef = useRef(0);

  const load = useCallback(async (term: string) => {
    const requestId = ++requestIdRef.current;
    setIsLoading(true);
    setError(null);
    try {
      const data = await medicineApi.getAll(term || undefined);
        if (requestId === requestIdRef.current) {
        setMedicines(data);
      }
    } catch (err) {
      if (requestId === requestIdRef.current) {
        setError(err instanceof ApiError ? err.message : "Could not reach the server. Is the API running?");
      }
    } finally {
      if (requestId === requestIdRef.current) {
        setIsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }
    debounceRef.current = setTimeout(() => {
      load(searchTerm);
    }, SEARCH_DEBOUNCE_MS);

    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, [searchTerm, load]);

  const addMedicine = useCallback(
    async (input: MedicineInput) => {
      try {
        await medicineApi.create(input);
        await load(searchTerm);
        return { success: true };
      } catch (err) {
        if (err instanceof ApiError && err.fieldErrors) {
          return { success: false, fieldErrors: err.fieldErrors };
        }
        setError(err instanceof ApiError ? err.message : "Failed to add medicine.");
        return { success: false };
      }
    },
    [load, searchTerm]
  );

  const removeMedicine = useCallback(
    async (id: number) => {
      const previous = medicines;
      setMedicines((current) => current.filter((m) => m.id !== id)); // optimistic
      try {
        await medicineApi.remove(id);
      } catch (err) {
        setMedicines(previous); // rollback on failure
        setError(err instanceof ApiError ? err.message : "Failed to delete medicine.");
      }
    },
    [medicines]
  );

  const refresh = useCallback(() => load(searchTerm), [load, searchTerm]);

  return { medicines, isLoading, error, searchTerm, setSearchTerm, addMedicine, removeMedicine, refresh };
}
