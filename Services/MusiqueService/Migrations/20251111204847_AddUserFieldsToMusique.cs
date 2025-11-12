using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace MusiqueService.Migrations
{
    /// <inheritdoc />
    public partial class AddUserFieldsToMusique : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropPrimaryKey(
                name: "PK_Musiques",
                table: "Musiques");

            migrationBuilder.DropColumn(
                name: "Id",
                table: "Musiques");

            migrationBuilder.AlterColumn<string>(
                name: "Genre",
                table: "Musiques",
                type: "nvarchar(max)",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)");

            migrationBuilder.AlterColumn<Guid>(
                name: "AlbumId",
                table: "Musiques",
                type: "uniqueidentifier",
                nullable: false,
                oldClrType: typeof(int),
                oldType: "int");

            migrationBuilder.AddColumn<Guid>(
                name: "MusicId",
                table: "Musiques",
                type: "uniqueidentifier",
                nullable: false,
                defaultValue: new Guid("00000000-0000-0000-0000-000000000000"));

            migrationBuilder.AddColumn<string>(
                name: "Album",
                table: "Musiques",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<Guid>(
                name: "AudioId",
                table: "Musiques",
                type: "uniqueidentifier",
                nullable: false,
                defaultValue: new Guid("00000000-0000-0000-0000-000000000000"));

            migrationBuilder.AddColumn<Guid>(
                name: "CoverId",
                table: "Musiques",
                type: "uniqueidentifier",
                nullable: false,
                defaultValue: new Guid("00000000-0000-0000-0000-000000000000"));

            migrationBuilder.AddColumn<string>(
                name: "Role",
                table: "Musiques",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "UserId",
                table: "Musiques",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "Username",
                table: "Musiques",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddPrimaryKey(
                name: "PK_Musiques",
                table: "Musiques",
                column: "MusicId");

            migrationBuilder.CreateTable(
                name: "Files",
                columns: table => new
                {
                    FileId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    Type = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Path = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Filename = table.Column<string>(type: "nvarchar(max)", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Files", x => x.FileId);
                });

            migrationBuilder.CreateIndex(
                name: "IX_Musiques_AudioId",
                table: "Musiques",
                column: "AudioId");

            migrationBuilder.CreateIndex(
                name: "IX_Musiques_CoverId",
                table: "Musiques",
                column: "CoverId");

            migrationBuilder.AddForeignKey(
                name: "FK_Musiques_Files_AudioId",
                table: "Musiques",
                column: "AudioId",
                principalTable: "Files",
                principalColumn: "FileId",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_Musiques_Files_CoverId",
                table: "Musiques",
                column: "CoverId",
                principalTable: "Files",
                principalColumn: "FileId",
                onDelete: ReferentialAction.Restrict);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Musiques_Files_AudioId",
                table: "Musiques");

            migrationBuilder.DropForeignKey(
                name: "FK_Musiques_Files_CoverId",
                table: "Musiques");

            migrationBuilder.DropTable(
                name: "Files");

            migrationBuilder.DropPrimaryKey(
                name: "PK_Musiques",
                table: "Musiques");

            migrationBuilder.DropIndex(
                name: "IX_Musiques_AudioId",
                table: "Musiques");

            migrationBuilder.DropIndex(
                name: "IX_Musiques_CoverId",
                table: "Musiques");

            migrationBuilder.DropColumn(
                name: "MusicId",
                table: "Musiques");

            migrationBuilder.DropColumn(
                name: "Album",
                table: "Musiques");

            migrationBuilder.DropColumn(
                name: "AudioId",
                table: "Musiques");

            migrationBuilder.DropColumn(
                name: "CoverId",
                table: "Musiques");

            migrationBuilder.DropColumn(
                name: "Role",
                table: "Musiques");

            migrationBuilder.DropColumn(
                name: "UserId",
                table: "Musiques");

            migrationBuilder.DropColumn(
                name: "Username",
                table: "Musiques");

            migrationBuilder.AlterColumn<string>(
                name: "Genre",
                table: "Musiques",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "",
                oldClrType: typeof(string),
                oldType: "nvarchar(max)",
                oldNullable: true);

            migrationBuilder.AlterColumn<int>(
                name: "AlbumId",
                table: "Musiques",
                type: "int",
                nullable: false,
                oldClrType: typeof(Guid),
                oldType: "uniqueidentifier");

            migrationBuilder.AddColumn<int>(
                name: "Id",
                table: "Musiques",
                type: "int",
                nullable: false,
                defaultValue: 0)
                .Annotation("SqlServer:Identity", "1, 1");

            migrationBuilder.AddPrimaryKey(
                name: "PK_Musiques",
                table: "Musiques",
                column: "Id");
        }
    }
}
