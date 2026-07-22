using Microsoft.AspNetCore.Hosting;
using Microsoft.Extensions.Logging.Abstractions;
using Moq;
using PharmacyApi.Models;
using PharmacyApi.Services;
using Xunit;

namespace PharmacyApi.Tests
{
    /// <summary>
    /// Each test gets its own throwaway ContentRootPath so tests never share
    /// or fight over the same medicines.json file.
    /// </summary>
    public class JsonMedicineServiceTests : IDisposable
    {
        private readonly string _tempRoot;

        public JsonMedicineServiceTests()
        {
            _tempRoot = Path.Combine(Path.GetTempPath(), "PharmacyApiTests_" + Guid.NewGuid());
            Directory.CreateDirectory(_tempRoot);
        }

        private JsonMedicineService CreateService()
        {
            var envMock = new Mock<IWebHostEnvironment>();
            envMock.Setup(e => e.ContentRootPath).Returns(_tempRoot);
            return new JsonMedicineService(envMock.Object, NullLogger<JsonMedicineService>.Instance);
        }

        [Fact]
        public async Task AddAsync_AssignsIncrementingIds()
        {
            var service = CreateService();

            var first = await service.AddAsync(NewDto("Paracetamol", 5));
            var second = await service.AddAsync(NewDto("Ibuprofen", 20));

            Assert.Equal(1, first.Id);
            Assert.Equal(2, second.Id);
        }

        [Fact]
        public async Task SearchAsync_FiltersByNameOrBrand_CaseInsensitive()
        {
            var service = CreateService();
            await service.AddAsync(NewDto("Paracetamol", 5, brand: "Cipla"));
            await service.AddAsync(NewDto("Ibuprofen", 20, brand: "Abbott"));

            var byName = await service.SearchAsync("para");
            var byBrand = await service.SearchAsync("ABBOTT");

            Assert.Single(byName);
            Assert.Equal("Paracetamol", byName[0].FullName);
            Assert.Single(byBrand);
            Assert.Equal("Ibuprofen", byBrand[0].FullName);
        }

        [Fact]
        public async Task UpdateAsync_ReturnsNull_WhenIdDoesNotExist()
        {
            var service = CreateService();
            var result = await service.UpdateAsync(999, NewDto("Ghost", 1));
            Assert.Null(result);
        }

        [Fact]
        public async Task DeleteAsync_RemovesRecord_AndReturnsTrue()
        {
            var service = CreateService();
            var created = await service.AddAsync(NewDto("Paracetamol", 5));

            var deleted = await service.DeleteAsync(created.Id);
            var afterDelete = await service.GetByIdAsync(created.Id);

            Assert.True(deleted);
            Assert.Null(afterDelete);
        }

        [Fact]
        public async Task AddAsync_PersistsAcrossNewServiceInstance()
        {
            var service = CreateService();
            await service.AddAsync(NewDto("Paracetamol", 5));

            var reloaded = CreateService();
            var all = await reloaded.GetAllAsync();

            Assert.Single(all);
        }

        private static MedicineUpsertDto NewDto(string name, int quantity, string brand = "TestBrand") => new()
        {
            FullName = name,
            Notes = "test note",
            ExpiryDate = DateTime.UtcNow.AddMonths(6),
            Quantity = quantity,
            Price = 9.99m,
            Brand = brand
        };

        public void Dispose()
        {
            if (Directory.Exists(_tempRoot))
            {
                Directory.Delete(_tempRoot, recursive: true);
            }
        }
    }
}
