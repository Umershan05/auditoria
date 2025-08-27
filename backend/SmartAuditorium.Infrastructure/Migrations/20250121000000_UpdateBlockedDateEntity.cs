using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace SmartAuditorium.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class UpdateBlockedDateEntity : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "Reason",
                table: "BlockedDates",
                type: "nvarchar(500)",
                maxLength: 500,
                nullable: true);

            migrationBuilder.AddColumn<DateTime>(
                name: "CreatedAt",
                table: "BlockedDates",
                type: "datetime2",
                nullable: false,
                defaultValue: new DateTime(2025, 1, 21, 0, 0, 0, 0, DateTimeKind.Utc));
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "Reason",
                table: "BlockedDates");

            migrationBuilder.DropColumn(
                name: "CreatedAt",
                table: "BlockedDates");
        }
    }
}
