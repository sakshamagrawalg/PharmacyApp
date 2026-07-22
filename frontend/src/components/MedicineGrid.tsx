import "./MedicineGrid.css";
import type { Medicine } from "../types/Medicine";
import { FULL_NAME, BRAND, EXPIRY_DATE, QUANTITY, PRICE, LOADING_MEDICINES, NO_MEDICINES, STATUS_TITLE, EXPIRING_SOON, LOW_STOCK, DELETE_LABEL } from "../constants/labels";
import { FiTrash2 } from "react-icons/fi";

interface MedicineGridProps {
  medicines: Medicine[];
  isLoading: boolean;
  onDelete: (id: number) => void;
}

const currencyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 2,
});

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
  year: "numeric",
});

function rowClassName(medicine: Medicine): string {
  //  expiry < 30 days -> red, quantity < 10 -> yellow.
  
  if (medicine.isExpiringSoon) return "row-expiring";
  if (medicine.isLowStock) return "row-low-stock";
  return "";
}

export function MedicineGrid({ medicines, isLoading, onDelete }: MedicineGridProps) {
  if (isLoading && medicines.length === 0) {
    return <div className="grid-status">{LOADING_MEDICINES}</div>;
  }

  if (!isLoading && medicines.length === 0) {
    return <div className="grid-status">{NO_MEDICINES}</div>;
  }

  return (
    <div className="grid-wrapper">
      <table className="medicine-grid" aria-label="Medicine inventory">
        <thead>
          <tr>
            <th scope="col">{FULL_NAME}</th>
            <th scope="col">{BRAND}</th>
            <th scope="col">{EXPIRY_DATE}</th>
            <th scope="col">{QUANTITY}</th>
            <th scope="col">{PRICE}</th>
            <th scope="col">{STATUS_TITLE}</th>
            <th scope="col" aria-label="Actions" />
          </tr>
        </thead>
        <tbody>
          {medicines.map((medicine) => (
            <tr key={medicine.id} className={rowClassName(medicine)}>
              <td>{medicine.fullName}</td>
              <td>{medicine.brand}</td>
              <td>{dateFormatter.format(new Date(medicine.expiryDate))}</td>
              <td>{medicine.quantity}</td>
              <td>{currencyFormatter.format(medicine.price)}</td>
              <td className="status-column">
                {medicine.isExpiringSoon && <span className="badge badge-danger">{EXPIRING_SOON}</span>}
                {medicine.isLowStock && <span className="badge badge-warning">{LOW_STOCK}</span>}
              </td>
              <td>
                <button
                  type="button"
                  className="btn-icon-delete"
                  onClick={() => onDelete(medicine.id)}
                  aria-label={`${DELETE_LABEL} ${medicine.fullName}`}
                >
                  <FiTrash2 aria-hidden="true" />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
