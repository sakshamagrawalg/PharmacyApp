using System.ComponentModel.DataAnnotations;

namespace PharmacyApi.Models
{
    /// <summary>
    /// Payload used to create or update a medicine. Id is never accepted from the client.
    /// </summary>
    public class MedicineUpsertDto
    {
        [Required(ErrorMessage = "Full name is required.")]
        [StringLength(200, MinimumLength = 1)]
        public string FullName { get; set; } = string.Empty;

        [StringLength(1000)]
        public string? Notes { get; set; }

        [Required(ErrorMessage = "Expiry date is required.")]
        public DateTime ExpiryDate { get; set; }

        [Range(0, int.MaxValue, ErrorMessage = "Quantity cannot be negative.")]
        public int Quantity { get; set; }

        [Range(0, 999999.99, ErrorMessage = "Price must be a positive value.")]
        public decimal Price { get; set; }

        [Required(ErrorMessage = "Brand is required.")]
        [StringLength(200, MinimumLength = 1)]
        public string Brand { get; set; } = string.Empty;
    }

    /// <summary>
    /// Shape returned to the client. Adds server-computed indicator flags so the
    /// UI never has to duplicate business rules (single source of truth).
    /// </summary>
    public class MedicineResponseDto
    {
        public int Id { get; set; }
        public string FullName { get; set; } = string.Empty;
        public string? Notes { get; set; }
        public DateTime ExpiryDate { get; set; }
        public int Quantity { get; set; }
        public decimal Price { get; set; }
        public string Brand { get; set; } = string.Empty;

        /// <summary>True when expiry date is less than 30 days from today.</summary>
        public bool IsExpiringSoon { get; set; }

        /// <summary>True when quantity in stock is less than 10.</summary>
        public bool IsLowStock { get; set; }

        public static MedicineResponseDto FromEntity(Medicine m)
        {
            var daysToExpiry = (m.ExpiryDate.Date - DateTime.UtcNow.Date).TotalDays;
            return new MedicineResponseDto
            {
                Id = m.Id,
                FullName = m.FullName,
                Notes = m.Notes,
                ExpiryDate = m.ExpiryDate,
                Quantity = m.Quantity,
                Price = m.Price,
                Brand = m.Brand,
                IsExpiringSoon = daysToExpiry < 30,
                IsLowStock = m.Quantity < 10
            };
        }
    }
}
