using Mare.Dominio.Abstracoes;
using Mare.Dominio.Entidades;
using Mare.Infra.Identidade;
using Microsoft.AspNetCore.DataProtection.EntityFrameworkCore;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

namespace Mare.Infra.Dados;

/// <summary>
/// Banco da M.A.R.E. Herda as tabelas de conta do ASP.NET Core Identity (sem papéis do
/// Identity: o papel fica na conta, ao lado da organização).
///
/// <para><b>Isolamento.</b> O que cada organização enxerga fica num lugar só: os filtros globais
/// abaixo, aplicados em toda consulta a partir do <see cref="IContextoUsuario"/> lido da sessão.
/// Nenhum endpoint escreve <c>Where</c> de permissão à mão.</para>
/// <list type="bullet">
/// <item>Contratos: o gestor vê todos; a empresa vê só os dela; sem sessão, nenhum.</item>
/// <item>Repasses da Rede Segura herdam a visibilidade do contrato.</item>
/// <item>Avisos à comunidade: só o gestor.</item>
/// </list>
/// Pontos, relatos (que não guardam quem relatou), marés e territórios são públicos.
/// Quem não enxerga um contrato recebe "não encontrado" (404), nunca 403.
/// Consultas internas que precisam ver tudo (seed) usam <c>IgnoreQueryFilters()</c> de propósito.
/// </summary>
public class MareDbContext(DbContextOptions<MareDbContext> opcoes, IContextoUsuario contexto)
    : IdentityUserContext<Usuario>(opcoes), IDataProtectionKeyContext
{
    public DbSet<MareGrande> Mares => Set<MareGrande>();
    public DbSet<Ponto> Pontos => Set<Ponto>();
    public DbSet<RecuoPorMare> Recuos => Set<RecuoPorMare>();
    public DbSet<Territorio> Territorios => Set<Territorio>();
    public DbSet<Organizacao> Organizacoes => Set<Organizacao>();
    public DbSet<Contrato> Contratos => Set<Contrato>();
    public DbSet<Repasse> Repasses => Set<Repasse>();
    public DbSet<Relato> Relatos => Set<Relato>();
    public DbSet<Aviso> Avisos => Set<Aviso>();

    /// <summary>
    /// Chaves do Data Protection, que cifram o cookie de sessão e o token antiforgery. No banco, e
    /// não no disco do contêiner, as sessões sobrevivem quando a hospedagem reinicia a API.
    /// </summary>
    public DbSet<DataProtectionKey> DataProtectionKeys => Set<DataProtectionKey>();

    // Lidos a cada consulta: o EF parametriza membros do contexto dentro dos filtros.
    private string? OrganizacaoAtual => contexto.Autenticado ? contexto.OrganizacaoId : null;
    private bool ComoGestor => contexto.Autenticado && contexto.Papel == Papel.Gestor;
    private bool ComoEmpresa => contexto.Autenticado && contexto.Papel == Papel.Empresa;

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(MareDbContext).Assembly);
        AplicarFiltrosDeVisibilidade(modelBuilder);
    }

    private void AplicarFiltrosDeVisibilidade(ModelBuilder m)
    {
        m.Entity<Contrato>().HasQueryFilter(c =>
            ComoGestor || (ComoEmpresa && c.OrganizacaoId == OrganizacaoAtual));

        // O filtro de Contrato também vale dentro desta subconsulta.
        m.Entity<Repasse>().HasQueryFilter(r => Contratos.Any(c => c.Id == r.ContratoId));

        m.Entity<Aviso>().HasQueryFilter(_ => ComoGestor);
    }
}
