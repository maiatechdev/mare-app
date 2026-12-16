using System;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace Mare.Infra.Dados.Migracoes
{
    /// <inheritdoc />
    public partial class Inicial : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "avisos",
                columns: table => new
                {
                    id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    data = table.Column<DateOnly>(type: "date", nullable: false),
                    texto = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_avisos", x => x.id);
                });

            migrationBuilder.CreateTable(
                name: "mares",
                columns: table => new
                {
                    id = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    data = table.Column<DateOnly>(type: "date", nullable: false),
                    preamar = table.Column<TimeOnly>(type: "time without time zone", nullable: false),
                    altura_m = table.Column<double>(type: "double precision", nullable: false),
                    lua = table.Column<string>(type: "character varying(10)", maxLength: 10, nullable: true),
                    prevista = table.Column<bool>(type: "boolean", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_mares", x => x.id);
                });

            migrationBuilder.CreateTable(
                name: "organizacoes",
                columns: table => new
                {
                    id = table.Column<string>(type: "character varying(60)", maxLength: 60, nullable: false),
                    nome = table.Column<string>(type: "character varying(160)", maxLength: 160, nullable: false),
                    tipo = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_organizacoes", x => x.id);
                });

            migrationBuilder.CreateTable(
                name: "territorios",
                columns: table => new
                {
                    id = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    nome = table.Column<string>(type: "character varying(120)", maxLength: 120, nullable: false),
                    descricao = table.Column<string>(type: "character varying(240)", maxLength: 240, nullable: false),
                    extensao_km = table.Column<double>(type: "double precision", nullable: false),
                    status = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    linha = table.Column<string>(type: "jsonb", nullable: false),
                    ordem = table.Column<int>(type: "integer", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_territorios", x => x.id);
                });

            migrationBuilder.CreateTable(
                name: "contratos",
                columns: table => new
                {
                    id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    territorio_id = table.Column<string>(type: "character varying(20)", nullable: false),
                    organizacao_id = table.Column<string>(type: "character varying(60)", nullable: false),
                    condicionante = table.Column<string>(type: "character varying(240)", maxLength: 240, nullable: false),
                    inicio = table.Column<DateOnly>(type: "date", nullable: false),
                    mensal = table.Column<decimal>(type: "numeric(12,2)", precision: 12, scale: 2, nullable: false),
                    rede_segura_percentual = table.Column<int>(type: "integer", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_contratos", x => x.id);
                    table.ForeignKey(
                        name: "fk_contratos_organizacoes_organizacao_id",
                        column: x => x.organizacao_id,
                        principalTable: "organizacoes",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "fk_contratos_territorios_territorio_id",
                        column: x => x.territorio_id,
                        principalTable: "territorios",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "pontos",
                columns: table => new
                {
                    id = table.Column<int>(type: "integer", nullable: false),
                    nome = table.Column<string>(type: "character varying(120)", maxLength: 120, nullable: false),
                    praia = table.Column<string>(type: "character varying(120)", maxLength: 120, nullable: false),
                    territorio_id = table.Column<string>(type: "character varying(20)", nullable: true),
                    lat = table.Column<double>(type: "double precision", nullable: false),
                    lon = table.Column<double>(type: "double precision", nullable: false),
                    caso_real = table.Column<string>(type: "text", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_pontos", x => x.id);
                    table.ForeignKey(
                        name: "fk_pontos_territorios_territorio_id",
                        column: x => x.territorio_id,
                        principalTable: "territorios",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "repasses",
                columns: table => new
                {
                    id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    contrato_id = table.Column<int>(type: "integer", nullable: false),
                    data = table.Column<DateOnly>(type: "date", nullable: false),
                    motivo = table.Column<string>(type: "character varying(240)", maxLength: 240, nullable: false),
                    valor = table.Column<decimal>(type: "numeric(12,2)", precision: 12, scale: 2, nullable: false),
                    status = table.Column<string>(type: "character varying(40)", maxLength: 40, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_repasses", x => x.id);
                    table.ForeignKey(
                        name: "fk_repasses_contratos_contrato_id",
                        column: x => x.contrato_id,
                        principalTable: "contratos",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "recuos_por_mare",
                columns: table => new
                {
                    ponto_id = table.Column<int>(type: "integer", nullable: false),
                    mare_id = table.Column<string>(type: "character varying(20)", nullable: false),
                    metros = table.Column<double>(type: "double precision", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_recuos_por_mare", x => new { x.ponto_id, x.mare_id });
                    table.ForeignKey(
                        name: "fk_recuos_por_mare_mares_mare_id",
                        column: x => x.mare_id,
                        principalTable: "mares",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "fk_recuos_por_mare_pontos_ponto_id",
                        column: x => x.ponto_id,
                        principalTable: "pontos",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "relatos",
                columns: table => new
                {
                    id = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    ponto_id = table.Column<int>(type: "integer", nullable: false),
                    mare_id = table.Column<string>(type: "character varying(20)", nullable: false),
                    data = table.Column<DateOnly>(type: "date", nullable: false),
                    hora = table.Column<TimeOnly>(type: "time without time zone", nullable: false),
                    texto = table.Column<string>(type: "character varying(1000)", maxLength: 1000, nullable: false),
                    gravidade = table.Column<int>(type: "integer", nullable: false),
                    midia = table.Column<string[]>(type: "text[]", nullable: false),
                    distancia_m = table.Column<int>(type: "integer", nullable: false),
                    mare_altura_m = table.Column<double>(type: "double precision", nullable: false),
                    onda_m = table.Column<double>(type: "double precision", nullable: false),
                    vizinhos = table.Column<int>(type: "integer", nullable: false),
                    fatores_historico = table.Column<int>(type: "integer", nullable: false),
                    fatores_localizacao = table.Column<int>(type: "integer", nullable: false),
                    fatores_mare = table.Column<int>(type: "integer", nullable: false),
                    fatores_onda = table.Column<int>(type: "integer", nullable: false),
                    fatores_vizinhos = table.Column<int>(type: "integer", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_relatos", x => x.id);
                    table.ForeignKey(
                        name: "fk_relatos_mares_mare_id",
                        column: x => x.mare_id,
                        principalTable: "mares",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "fk_relatos_pontos_ponto_id",
                        column: x => x.ponto_id,
                        principalTable: "pontos",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateIndex(
                name: "ix_contratos_organizacao_id",
                table: "contratos",
                column: "organizacao_id");

            migrationBuilder.CreateIndex(
                name: "ix_contratos_territorio_id",
                table: "contratos",
                column: "territorio_id",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "ix_mares_data",
                table: "mares",
                column: "data",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "ix_pontos_territorio_id",
                table: "pontos",
                column: "territorio_id");

            migrationBuilder.CreateIndex(
                name: "ix_recuos_por_mare_mare_id",
                table: "recuos_por_mare",
                column: "mare_id");

            migrationBuilder.CreateIndex(
                name: "ix_relatos_mare_id",
                table: "relatos",
                column: "mare_id");

            migrationBuilder.CreateIndex(
                name: "ix_relatos_ponto_id_data_hora",
                table: "relatos",
                columns: new[] { "ponto_id", "data", "hora" });

            migrationBuilder.CreateIndex(
                name: "ix_repasses_contrato_id",
                table: "repasses",
                column: "contrato_id");

            // No Supabase, o schema public também sai pela API REST automática dele. Com RLS ligado e
            // nenhuma política, nada destas tabelas sai por lá, nem se alguém der acesso ao papel anon
            // por engano. A API, dona das tabelas, não passa pelo RLS.
            foreach (var tabela in new[] { "mares", "pontos", "recuos_por_mare", "territorios", "organizacoes", "contratos", "repasses", "relatos", "avisos" })
                migrationBuilder.Sql($"alter table {tabela} enable row level security;");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "avisos");

            migrationBuilder.DropTable(
                name: "recuos_por_mare");

            migrationBuilder.DropTable(
                name: "relatos");

            migrationBuilder.DropTable(
                name: "repasses");

            migrationBuilder.DropTable(
                name: "mares");

            migrationBuilder.DropTable(
                name: "pontos");

            migrationBuilder.DropTable(
                name: "contratos");

            migrationBuilder.DropTable(
                name: "organizacoes");

            migrationBuilder.DropTable(
                name: "territorios");
        }
    }
}
