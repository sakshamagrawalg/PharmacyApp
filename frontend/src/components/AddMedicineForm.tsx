import { useState, type ChangeEvent, type FormEvent } from "react";
import "./AddMedicineForm.css";
import { emptyMedicineInput, type MedicineInput } from "../types/Medicine";
import { FULL_NAME, BRAND, EXPIRY_DATE, QUANTITY, PRICE, NOTES, SAVE_MEDICINE, CANCEL, ADD_MEDICINE, FULL_NAME_REQUIRED, BRAND_REQUIRED, EXPIRY_DATE_REQUIRED, QUANTITY_NON_NEGATIVE, QUANTITY_WHOLE_NUMBER, PRICE_NON_NEGATIVE, PRICE_TWO_DECIMALS, SAVING } from "../constants/labels";
import { FiPlus } from "react-icons/fi";

interface AddMedicineFormProps {
  onSubmit: (input: MedicineInput) => Promise<{ success: boolean; fieldErrors?: Record<string, string[]> }>;
  onOpen?: () => void;
  onClose?: () => void;
}

type ClientErrors = Partial<Record<keyof MedicineInput, string>>;

function validateClientSide(input: MedicineInput): ClientErrors {
  const errors: ClientErrors = {};
  if (!input.fullName.trim()) errors.fullName = FULL_NAME_REQUIRED;
  if (!input.brand.trim()) errors.brand = BRAND_REQUIRED;
  if (!input.expiryDate) errors.expiryDate = EXPIRY_DATE_REQUIRED;
  if (input.quantity < 0) errors.quantity = QUANTITY_NON_NEGATIVE;
  else if (!Number.isInteger(input.quantity)) errors.quantity = QUANTITY_WHOLE_NUMBER;
  if (input.price < 0) errors.price = PRICE_NON_NEGATIVE;
  else if (!/^\d+(\.\d{1,2})?$/.test(String(input.price))) errors.price = PRICE_TWO_DECIMALS;
  return errors;
}

export function AddMedicineForm({ onSubmit, onOpen, onClose }: AddMedicineFormProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [form, setForm] = useState<MedicineInput>(emptyMedicineInput);
  const [errors, setErrors] = useState<ClientErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeNumericField, setActiveNumericField] = useState<"quantity" | "price" | null>(null);

  function update<K extends keyof MedicineInput>(key: K, value: MedicineInput[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function handleNumericFocus(field: "quantity" | "price") {
    setActiveNumericField(field);
  }

  function handleNumericBlur() {
    setActiveNumericField(null);
  }

  function handleQuantityChange(e: ChangeEvent<HTMLInputElement>) {
    const rawValue = e.target.value;

    if (rawValue === "") {
      update("quantity", 0);
      return;
    }

    if (!/^\d+$/.test(rawValue)) {
      return;
    }

    update("quantity", Number(rawValue));
  }

  function handlePriceChange(e: ChangeEvent<HTMLInputElement>) {
    const rawValue = e.target.value;

    if (rawValue === "") {
      update("price", 0);
      return;
    }

    if (!/^\d+(\.\d{0,2})?$/.test(rawValue)) {
      return;
    }

    update("price", Number(rawValue));
  }

  function openForm() {
    setIsOpen(true);
    onOpen?.();
  }

  function closeForm() {
    setIsOpen(false);
    setForm(emptyMedicineInput);
    setErrors({});
    onClose?.();
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const clientErrors = validateClientSide(form);
    if (Object.keys(clientErrors).length > 0) {
      setErrors(clientErrors);
      return;
    }

    setIsSubmitting(true);
    setErrors({});
    const result = await onSubmit(form);
    setIsSubmitting(false);

    if (result.success) {
      closeForm();
    } else if (result.fieldErrors) {
      const mapped: ClientErrors = {};
      for (const [key, messages] of Object.entries(result.fieldErrors)) {
        const fieldKey = (key.charAt(0).toLowerCase() + key.slice(1)) as keyof MedicineInput;
        mapped[fieldKey] = messages[0];
      }
      setErrors(mapped);
    }
  }

  if (!isOpen) {
    return (
      <button type="button" className="btn-primary form-launcher" onClick={openForm}>
        <FiPlus aria-hidden="true" />
        {ADD_MEDICINE}
      </button>
    );
  }

  return (
    <form className="add-medicine-form" onSubmit={handleSubmit}>
      <div className="form-header">
        <h2>{ADD_MEDICINE}</h2>
      </div>

      <div className="form-grid">
        <label>
          {FULL_NAME}
          <input
            type="text"
            value={form.fullName}
            onChange={(e) => update("fullName", e.target.value)}
            aria-invalid={!!errors.fullName}
          />
          {errors.fullName && <span className="field-error">{errors.fullName}</span>}
        </label>

        <label>
          {BRAND}
          <input
            type="text"
            value={form.brand}
            onChange={(e) => update("brand", e.target.value)}
            aria-invalid={!!errors.brand}
          />
          {errors.brand && <span className="field-error">{errors.brand}</span>}
        </label>

        <label>
          {EXPIRY_DATE}
          <input
            type="date"
            value={form.expiryDate}
            onChange={(e) => update("expiryDate", e.target.value)}
            aria-invalid={!!errors.expiryDate}
          />
          {errors.expiryDate && <span className="field-error">{errors.expiryDate}</span>}
        </label>

        <label>
          {QUANTITY}
          <input
            type="number"
            min={0}
            step="1"
            inputMode="numeric"
            pattern="[0-9]*"
            value={activeNumericField === "quantity" && form.quantity === 0 ? "" : form.quantity}
            onChange={handleQuantityChange}
            onFocus={() => handleNumericFocus("quantity")}
            onBlur={handleNumericBlur}
            aria-invalid={!!errors.quantity}
          />
          {errors.quantity && <span className="field-error">{errors.quantity}</span>}
        </label>

        <label>
          {PRICE}
          <input
            type="number"
            min={0}
            step="0.01"
            value={activeNumericField === "price" && form.price === 0 ? "" : form.price}
            onChange={handlePriceChange}
            onFocus={() => handleNumericFocus("price")}
            onBlur={handleNumericBlur}
            aria-invalid={!!errors.price}
          />
          {errors.price && <span className="field-error">{errors.price}</span>}
        </label>

        <label className="form-notes">
          {NOTES}
          <textarea value={form.notes} onChange={(e) => update("notes", e.target.value)} rows={3} />
        </label>
      </div>

      <div className="form-actions">
        <button type="submit" className="btn-primary" disabled={isSubmitting}>
          {isSubmitting ? SAVING : SAVE_MEDICINE}
        </button>
        <button type="button" className="btn-secondary" onClick={closeForm}>
          {CANCEL}
        </button>
      </div>
    </form>
  );
}
