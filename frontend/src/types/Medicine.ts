export interface Medicine {
  id: number;
  fullName: string;
  notes: string | null;
  expiryDate: string; // ISO date string
  quantity: number;
  price: number;
  brand: string;
  isExpiringSoon: boolean;
  isLowStock: boolean;
}

export interface MedicineInput {
  fullName: string;
  notes: string;
  expiryDate: string; // ISO date string
  quantity: number;
  price: number;
  brand: string;
}

export const emptyMedicineInput: MedicineInput = {
  fullName: "",
  notes: "",
  expiryDate: "",
  quantity: 0,
  price: 0,
  brand: "",
};
