using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Brickhouse.Database.Migrations
{
    /// <inheritdoc />
    public partial class ContactEmailTemplates : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "auto_reply_attempts",
                table: "contact_requests",
                type: "integer",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "auto_reply_consecutive_failures",
                table: "contact_requests",
                type: "integer",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "auto_reply_last_error",
                table: "contact_requests",
                type: "character varying(2000)",
                maxLength: 2000,
                nullable: true);

            migrationBuilder.AddColumn<DateTime>(
                name: "auto_reply_next_attempt_at",
                table: "contact_requests",
                type: "timestamp with time zone",
                nullable: true);

            migrationBuilder.AddColumn<DateTime>(
                name: "auto_reply_sent_at",
                table: "contact_requests",
                type: "timestamp with time zone",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "auto_reply_status",
                table: "contact_requests",
                type: "character varying(10)",
                maxLength: 10,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "kind",
                table: "contact_delivery_attempts",
                type: "character varying(20)",
                maxLength: 20,
                nullable: false,
                defaultValue: "Notification");

            migrationBuilder.CreateTable(
                name: "contact_email_templates",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    kind = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    language_code = table.Column<string>(type: "character varying(6)", maxLength: 6, nullable: true),
                    enabled = table.Column<bool>(type: "boolean", nullable: false),
                    subject = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                    html = table.Column<string>(type: "character varying(200000)", maxLength: 200000, nullable: false),
                    updated_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    updated_by = table.Column<string>(type: "character varying(255)", maxLength: 255, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_contact_email_templates", x => x.id);
                    table.ForeignKey(
                        name: "fk_contact_email_templates_languages_language_code",
                        column: x => x.language_code,
                        principalTable: "languages",
                        principalColumn: "code",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "ix_contact_requests_auto_reply_status_next_attempt_at",
                table: "contact_requests",
                columns: new[] { "auto_reply_status", "auto_reply_next_attempt_at" });

            migrationBuilder.CreateIndex(
                name: "ix_contact_email_templates_kind_language_code",
                table: "contact_email_templates",
                columns: new[] { "kind", "language_code" },
                unique: true)
                .Annotation("Npgsql:NullsDistinct", false);

            migrationBuilder.CreateIndex(
                name: "ix_contact_email_templates_language_code",
                table: "contact_email_templates",
                column: "language_code");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "contact_email_templates");

            migrationBuilder.DropIndex(
                name: "ix_contact_requests_auto_reply_status_next_attempt_at",
                table: "contact_requests");

            migrationBuilder.DropColumn(
                name: "auto_reply_attempts",
                table: "contact_requests");

            migrationBuilder.DropColumn(
                name: "auto_reply_consecutive_failures",
                table: "contact_requests");

            migrationBuilder.DropColumn(
                name: "auto_reply_last_error",
                table: "contact_requests");

            migrationBuilder.DropColumn(
                name: "auto_reply_next_attempt_at",
                table: "contact_requests");

            migrationBuilder.DropColumn(
                name: "auto_reply_sent_at",
                table: "contact_requests");

            migrationBuilder.DropColumn(
                name: "auto_reply_status",
                table: "contact_requests");

            migrationBuilder.DropColumn(
                name: "kind",
                table: "contact_delivery_attempts");
        }
    }
}
