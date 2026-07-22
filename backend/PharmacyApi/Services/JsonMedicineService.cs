using System.Text.Json;
using PharmacyApi.Models;

namespace PharmacyApi.Services
{
    /// <summary>
    /// Persists medicines to a JSON file on disk, as required by the assessment's
    /// "data to be stored in Json on server side" constraint.
    ///
    /// A SemaphoreSlim serializes reads/writes so concurrent requests never corrupt
    /// the file or race on the auto-increment id — a plain List with no locking
    /// would be a correctness bug under real traffic, not just a style nitpick.
    /// </summary>
    public class JsonMedicineService : IMedicineService
    {
        private readonly string _filePath;
        private readonly SemaphoreSlim _lock = new(1, 1);
        private readonly ILogger<JsonMedicineService> _logger;
        private static readonly JsonSerializerOptions SerializerOptions = new()
        {
            WriteIndented = true,
            PropertyNamingPolicy = JsonNamingPolicy.CamelCase
        };

        public JsonMedicineService(IWebHostEnvironment env, ILogger<JsonMedicineService> logger)
        {
            _logger = logger;
            var dataDir = Path.Combine(env.ContentRootPath, "Data");
            Directory.CreateDirectory(dataDir);
            _filePath = Path.Combine(dataDir, "medicines.json");

            if (!File.Exists(_filePath))
            {
                File.WriteAllText(_filePath, "[]");
            }
        }

        public async Task<IReadOnlyList<Medicine>> GetAllAsync()
        {
            var all = await ReadAllAsync();
            return all.OrderBy(m => m.FullName, StringComparer.OrdinalIgnoreCase).ToList();
        }

        public async Task<IReadOnlyList<Medicine>> SearchAsync(string? query)
        {
            var all = await ReadAllAsync();
            if (string.IsNullOrWhiteSpace(query))
            {
                return all.OrderBy(m => m.FullName, StringComparer.OrdinalIgnoreCase).ToList();
            }

            var trimmed = query.Trim();
            return all
                .Where(m => m.FullName.Contains(trimmed, StringComparison.OrdinalIgnoreCase)
                            || m.Brand.Contains(trimmed, StringComparison.OrdinalIgnoreCase))
                .OrderBy(m => m.FullName, StringComparer.OrdinalIgnoreCase)
                .ToList();
        }

        public async Task<Medicine?> GetByIdAsync(int id)
        {
            var all = await ReadAllAsync();
            return all.FirstOrDefault(m => m.Id == id);
        }

        public async Task<Medicine> AddAsync(MedicineUpsertDto dto)
        {
            await _lock.WaitAsync();
            try
            {
                var all = await ReadAllInternalAsync();
                var nextId = all.Count == 0 ? 1 : all.Max(m => m.Id) + 1;
                var entity = new Medicine
                {
                    Id = nextId,
                    FullName = dto.FullName.Trim(),
                    Notes = dto.Notes?.Trim(),
                    ExpiryDate = dto.ExpiryDate.Date,
                    Quantity = dto.Quantity,
                    Price = dto.Price,
                    Brand = dto.Brand.Trim()
                };
                all.Add(entity);
                await WriteAllInternalAsync(all);
                return entity;
            }
            finally
            {
                _lock.Release();
            }
        }

        public async Task<Medicine?> UpdateAsync(int id, MedicineUpsertDto dto)
        {
            await _lock.WaitAsync();
            try
            {
                var all = await ReadAllInternalAsync();
                var existing = all.FirstOrDefault(m => m.Id == id);
                if (existing is null)
                {
                    return null;
                }

                existing.FullName = dto.FullName.Trim();
                existing.Notes = dto.Notes?.Trim();
                existing.ExpiryDate = dto.ExpiryDate.Date;
                existing.Quantity = dto.Quantity;
                existing.Price = dto.Price;
                existing.Brand = dto.Brand.Trim();

                await WriteAllInternalAsync(all);
                return existing;
            }
            finally
            {
                _lock.Release();
            }
        }

        public async Task<bool> DeleteAsync(int id)
        {
            await _lock.WaitAsync();
            try
            {
                var all = await ReadAllInternalAsync();
                var existing = all.FirstOrDefault(m => m.Id == id);
                if (existing is null)
                {
                    return false;
                }

                all.Remove(existing);
                await WriteAllInternalAsync(all);
                return true;
            }
            finally
            {
                _lock.Release();
            }
        }

        // --- Public read paths take the lock too, so a read never sees a half-written file ---
        private async Task<List<Medicine>> ReadAllAsync()
        {
            await _lock.WaitAsync();
            try
            {
                return await ReadAllInternalAsync();
            }
            finally
            {
                _lock.Release();
            }
        }

        // --- Internal helpers assume the caller already holds _lock ---
        private async Task<List<Medicine>> ReadAllInternalAsync()
        {
            try
            {
                await using var stream = File.OpenRead(_filePath);
                var data = await JsonSerializer.DeserializeAsync<List<Medicine>>(stream, SerializerOptions);
                return data ?? new List<Medicine>();
            }
            catch (JsonException ex)
            {
                _logger.LogError(ex, "medicines.json is corrupt or unreadable; starting from an empty list.");
                return new List<Medicine>();
            }
        }

        private async Task WriteAllInternalAsync(List<Medicine> medicines)
        {
            var tempPath = _filePath + ".tmp";
            await using (var stream = File.Create(tempPath))
            {
                await JsonSerializer.SerializeAsync(stream, medicines, SerializerOptions);
            }
            // Atomic swap avoids a torn/partial file if the process dies mid-write.
            File.Move(tempPath, _filePath, overwrite: true);
        }
    }
}
