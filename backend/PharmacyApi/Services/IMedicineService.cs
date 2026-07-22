using PharmacyApi.Models;

namespace PharmacyApi.Services
{
    public interface IMedicineService
    {
        Task<IReadOnlyList<Medicine>> GetAllAsync();
        Task<IReadOnlyList<Medicine>> SearchAsync(string? query);
        Task<Medicine?> GetByIdAsync(int id);
        Task<Medicine> AddAsync(MedicineUpsertDto dto);
        Task<Medicine?> UpdateAsync(int id, MedicineUpsertDto dto);
        Task<bool> DeleteAsync(int id);
    }
}
