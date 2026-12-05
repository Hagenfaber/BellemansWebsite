using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Brickhouse.Database.Migrations
{
    /// <inheritdoc />
    public partial class PagePosts : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "kind",
                table: "pages",
                type: "character varying(10)",
                maxLength: 10,
                nullable: false,
                defaultValue: "Page");

            migrationBuilder.AddColumn<Guid>(
                name: "parent_id",
                table: "pages",
                type: "uuid",
                nullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "slug",
                table: "page_routes",
                type: "character varying(201)",
                maxLength: 201,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "character varying(100)",
                oldMaxLength: 100);

            migrationBuilder.CreateIndex(
                name: "ix_pages_parent_id",
                table: "pages",
                column: "parent_id");

            migrationBuilder.AddForeignKey(
                name: "fk_pages_pages_parent_id",
                table: "pages",
                column: "parent_id",
                principalTable: "pages",
                principalColumn: "id",
                onDelete: ReferentialAction.Restrict);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "fk_pages_pages_parent_id",
                table: "pages");

            migrationBuilder.DropIndex(
                name: "ix_pages_parent_id",
                table: "pages");

            migrationBuilder.DropColumn(
                name: "kind",
                table: "pages");

            migrationBuilder.DropColumn(
                name: "parent_id",
                table: "pages");

            migrationBuilder.AlterColumn<string>(
                name: "slug",
                table: "page_routes",
                type: "character varying(100)",
                maxLength: 100,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "character varying(201)",
                oldMaxLength: 201);
        }
    }
}
