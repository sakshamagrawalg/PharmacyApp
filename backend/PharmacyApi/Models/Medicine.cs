using System.ComponentModel.DataAnnotations;

namespace PharmacyApi.Models
{
    /// <summary>
    /// Represents a single medicine record tracked by the pharmacy system.
    /// </summary>
    public class Medicine
    {
        public int Id { get; set; }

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
}
