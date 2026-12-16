using Mare.Dominio.Abstracoes;
using Mare.Dominio.Entidades;
using Mare.Infra.Dados;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.EntityFrameworkCore;
using Testcontainers.PostgreSql;

namespace Mare.Api.Tests.Infra;

/// <summary>
/// API com PostgreSQL real num contêiner (a mesma versão principal do Supabase), com as
/// migrations e o seed de demonstração aplicados na inicialização. Um contêiner para a coleção toda.
/// </summary>
public class FabricaComBanco : WebApplicationFactory<Program>, IAsyncLifetime
{
    private readonly PostgreSqlContainer _postgres = new PostgreSqlBuilder("postgres:17-alpine").Build();

    public string ConnectionString => _postgres.GetConnectionString();

    public async Task InitializeAsync()
    {
        await _postgres.StartAsync();
        _ = Server; // sobe a API: migrations e seed rodam aqui
    }

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.UseEnvironment("Development");
        builder.UseSetting("ConnectionStrings:Mare", _postgres.GetConnectionString());
        builder.UseSetting("Banco:SeedDemonstracao", "true");
    }

    /// <summary>Contexto do banco "como" uma conta, com os filtros de visibilidade reais.</summary>
    public MareDbContext Contexto(IContextoUsuario contexto) =>
        new(new DbContextOptionsBuilder<MareDbContext>()
                .UseNpgsql(ConnectionString)
                .UseSnakeCaseNamingConvention()
                .Options,
            contexto);

    /// <summary>Cliente em HTTPS (os cookies da sessão serão Secure), guardando os cookies entre chamadas.</summary>
    public HttpClient NovoCliente() =>
        CreateClient(new WebApplicationFactoryClientOptions { BaseAddress = new Uri("https://localhost"), HandleCookies = true });

    public new async Task DisposeAsync()
    {
        await base.DisposeAsync();
        await _postgres.DisposeAsync();
    }
}

[CollectionDefinition(Nome)]
public sealed class ColecaoApi : ICollectionFixture<FabricaComBanco>
{
    public const string Nome = "api com banco";
}

/// <summary>Contexto de usuário fixo, para os testes que falam direto com o banco.</summary>
public sealed record Como(string? UsuarioId, string? OrganizacaoId, Papel? Papel) : IContextoUsuario;
