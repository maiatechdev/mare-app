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
        builder.UseSetting("Banco:SenhaDemonstracao", SenhaDemo);
        builder.UseSetting("Demonstracao:EntradaAutomatica", EntradaAutomatica ? "true" : "false");
        builder.UseSetting("Login:TentativasPorMinuto", TentativasPorMinuto.ToString(System.Globalization.CultureInfo.InvariantCulture));
        Configurar(builder);
    }

    /// <summary>Ajustes extras das fábricas derivadas.</summary>
    protected virtual void Configurar(IWebHostBuilder builder) { }

    /// <summary>Senha das contas de demonstração nos testes (nunca a da hospedagem).</summary>
    public const string SenhaDemo = "senha-dos-testes-2026";

    /// <summary>Alto por padrão, para os testes de login não esbarrarem no limite.</summary>
    protected virtual int TentativasPorMinuto => 1000;

    protected virtual bool EntradaAutomatica => true;

    /// <summary>Contexto do banco "como" uma conta, com os filtros de visibilidade reais.</summary>
    public MareDbContext Contexto(IContextoUsuario contexto) =>
        new(new DbContextOptionsBuilder<MareDbContext>()
                .UseNpgsql(ConnectionString)
                .UseSnakeCaseNamingConvention()
                .Options,
            contexto);

    /// <summary>Cliente em HTTPS (os cookies da sessão serão Secure), guardando os cookies entre chamadas.</summary>
    public ClienteMare NovoCliente() =>
        new(CreateClient(new WebApplicationFactoryClientOptions { BaseAddress = new Uri("https://localhost"), HandleCookies = true }));

    public new async Task DisposeAsync()
    {
        await base.DisposeAsync();
        await _postgres.DisposeAsync();
    }
}

/// <summary>Testes que só leem: compartilham um banco com o seed intacto.</summary>
[CollectionDefinition(Nome)]
public sealed class ColecaoApi : ICollectionFixture<FabricaComBanco>
{
    public const string Nome = "api com banco";
}

/// <summary>Banco próprio para os testes que gravam, para não mexer no seed dos outros.</summary>
public sealed class FabricaEscrita : FabricaComBanco;

[CollectionDefinition(Nome)]
public sealed class ColecaoEscrita : ICollectionFixture<FabricaEscrita>
{
    public const string Nome = "api com banco que grava";
}

/// <summary>Limite de login baixo, para provar o 429.</summary>
public sealed class FabricaLimiteBaixo : FabricaComBanco
{
    public const int Limite = 3;
    protected override int TentativasPorMinuto => Limite;
}

[CollectionDefinition(Nome)]
public sealed class ColecaoLimite : ICollectionFixture<FabricaLimiteBaixo>
{
    public const string Nome = "api com limite baixo";
}

/// <summary>
/// API atrás da Vercel e da Render como na hospedagem: quatro saltos no X-Forwarded-For (cliente,
/// saída da Vercel, Cloudflare, balanceador) e o IP que chegou à borda em CF-Connecting-IP.
/// </summary>
public sealed class FabricaAtrasDeProxy : FabricaComBanco
{
    public const int Limite = 3;
    public const int LimiteBorda = 7;
    protected override int TentativasPorMinuto => Limite;

    protected override void Configurar(IWebHostBuilder builder)
    {
        builder.UseSetting("Proxy:Saltos", "4");
        builder.UseSetting("Proxy:CabecalhoBorda", "CF-Connecting-IP");
        builder.UseSetting("Login:TentativasPorBorda", LimiteBorda.ToString(System.Globalization.CultureInfo.InvariantCulture));
    }

    /// <summary>Pela Vercel: ela sobrescreve o X-Forwarded-For com o IP de quem abriu o site.</summary>
    public ClienteMare ClientePelaVercel(string ipCliente, string ipSaidaVercel) =>
        Cliente($"{ipCliente},{ipSaidaVercel}, 104.22.10.4, 10.27.158.13", ipSaidaVercel);

    /// <summary>Direto na Render, com um IP inventado no começo do X-Forwarded-For.</summary>
    public ClienteMare ClienteDiretoInventando(string ipReal, string ipInventado) =>
        Cliente($"{ipInventado},{ipReal}, 104.22.10.4, 10.27.158.13", ipReal);

    private ClienteMare Cliente(string xff, string ipBorda)
    {
        var cliente = NovoCliente();
        cliente.Http.DefaultRequestHeaders.Add("X-Forwarded-For", xff);
        cliente.Http.DefaultRequestHeaders.Add("X-Forwarded-Proto", "https");
        cliente.Http.DefaultRequestHeaders.Add("CF-Connecting-IP", ipBorda);
        return cliente;
    }
}

[CollectionDefinition(Nome)]
public sealed class ColecaoAtrasDeProxy : ICollectionFixture<FabricaAtrasDeProxy>
{
    public const string Nome = "api atrás de proxy";
}

/// <summary>Entrada automática da demonstração desligada, como em produção.</summary>
public sealed class FabricaSemEntradaAutomatica : FabricaComBanco
{
    protected override bool EntradaAutomatica => false;
}

[CollectionDefinition(Nome)]
public sealed class ColecaoSemEntradaAutomatica : ICollectionFixture<FabricaSemEntradaAutomatica>
{
    public const string Nome = "api sem entrada automática";
}

/// <summary>Contexto de usuário fixo, para os testes que falam direto com o banco.</summary>
public sealed record Como(string? UsuarioId, string? OrganizacaoId, Papel? Papel) : IContextoUsuario;
