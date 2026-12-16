using Mare.Dominio.Abstracoes;
using Mare.Infra.Dados;
using Mare.Infra.Identidade;
using Microsoft.AspNetCore.DataProtection;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;

namespace Mare.Infra;

public static class DependencyInjection
{
    /// <summary>
    /// Registra o banco. <c>ConnectionStrings:Mare</c> vem de user secrets (local) ou de variável
    /// de ambiente (hospedado), nunca de arquivo versionado.
    /// </summary>
    public static IServiceCollection AddInfra(this IServiceCollection services, IConfiguration configuracao)
    {
        // Sem HTTP (seed, testes de banco), ninguém está logado e nada restrito é visível.
        // A API troca pelo contexto lido do cookie de sessão.
        services.TryAddScoped<IContextoUsuario, ContextoSemUsuario>();

        services.AddDbContext<MareDbContext>(opcoes => opcoes
            .UseNpgsql(StringDeConexao(configuracao.GetConnectionString("Mare")),
                npgsql => npgsql.MigrationsHistoryTable("__ef_migracoes"))
            .UseSnakeCaseNamingConvention());

        // Chaves que cifram o cookie de sessão e o token antiforgery, guardadas no PostgreSQL. O nome
        // fixo faz as chaves valerem entre versões publicadas da API.
        services.AddDataProtection()
            .SetApplicationName("mare")
            .PersistKeysToDbContext<MareDbContext>();

        // Contas do ASP.NET Core Identity. O cookie de sessão é configurado em Mare.Api.
        services
            .AddIdentityCore<Usuario>(opcoes =>
            {
                opcoes.User.RequireUniqueEmail = true;
                // Comprimento acima de complexidade (NIST SP 800-63B).
                opcoes.Password.RequiredLength = 8;
                opcoes.Password.RequireDigit = false;
                opcoes.Password.RequireLowercase = false;
                opcoes.Password.RequireUppercase = false;
                opcoes.Password.RequireNonAlphanumeric = false;
            })
            .AddEntityFrameworkStores<MareDbContext>()
            .AddSignInManager();

        return services;
    }

    /// <summary>
    /// Sem Kerberos: por padrão o Npgsql tenta criptografia GSS antes do TLS, o que custa uma ida e
    /// volta a mais em cada conexão nova. O Supabase usa TLS (<c>SSL Mode=Require</c> na string).
    /// Quem definir o modo na string vence.
    /// </summary>
    internal static string? StringDeConexao(string? original)
    {
        if (string.IsNullOrWhiteSpace(original)) return original;
        var construtor = new Npgsql.NpgsqlConnectionStringBuilder(original);
        if (!original.Contains("GSS Encryption Mode", StringComparison.OrdinalIgnoreCase)
            && !original.Contains("GssEncryptionMode", StringComparison.OrdinalIgnoreCase))
            construtor.GssEncryptionMode = Npgsql.GssEncryptionMode.Disable;
        return construtor.ConnectionString;
    }
}
