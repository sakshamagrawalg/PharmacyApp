import { useState } from "react";
import { AddMedicineForm } from "./components/AddMedicineForm";
import { MedicineGrid } from "./components/MedicineGrid";
import { SearchBar } from "./components/SearchBar";
import { useMedicines } from "./hooks/useMedicines";
import "./components/AppShell.css";
import { APP_TITLE, APP_SUBTITLE } from "./constants/labels";

function App() {
  const [isAdding, setIsAdding] = useState(false);
  const { medicines, isLoading, error, searchTerm, setSearchTerm, addMedicine, removeMedicine } = useMedicines();

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-header-copy">
          <h1>{APP_TITLE}</h1>
          <p className="app-subtitle">{APP_SUBTITLE}</p>
        </div>
      </header>

      <div className="search-row">
        {!isAdding && <SearchBar value={searchTerm} onChange={setSearchTerm} />}
        <AddMedicineForm onSubmit={addMedicine} onOpen={() => setIsAdding(true)} onClose={() => setIsAdding(false)} />
      </div>

      {error && (
        <div className="alert-error" role="alert">
          {error}
        </div>
      )}

      {!isAdding && <MedicineGrid medicines={medicines} isLoading={isLoading} onDelete={removeMedicine} />}
    </div>
  );
}

export default App;
