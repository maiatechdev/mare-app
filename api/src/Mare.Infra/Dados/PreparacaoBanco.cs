using Mare.Infra.Dados.Semente;
using Mare.Infra.Identidade;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;

namespace Mare.Infra.Dados;

/// <summary>Aplica as migrations e o seed de demonstração na inicialização.</summary>
public static class PreparacaoBanco
{
    /// <summary>Ambiente da apresentação, além de Development.</summary>
    public const string AmbienteDemonstracao = "Demonstracao";

    /// <summary>
    /// O seed só roda em Development e Demonstracao, e só com <c>Banco:SeedDemonstracao=true</c>.
    /// Em produção ele nunca roda, mesmo com a chave ligada.
    /// </summary>
    public static bool SeedPermitido(IHostEnvironment ambiente, IConfiguration configuracao) =>
        (ambiente.IsDevelopment() || ambiente.IsEnvironment(AmbienteDemonstracao))
        && string.Equals(configuracao["Banco:SeedDemonstracao"], "true", StringComparison.OrdinalIgnoreCase);

    /// <summary>As migrations rodam na inicialização, a menos que <c>Banco:AplicarMigracoes=false</c>.</summary>
    public static bool MigracoesLigadas(IConfiguration configuracao) =>
        !string.Equals(configuracao["Banco:AplicarMigracoes"], "false", StringComparison.OrdinalIgnoreCase);

    public static async Task PrepararAsync(IServiceProvider servicos, CancellationToken ct = default)
    {
        var ambiente = servicos.GetRequiredService<IHostEnvironment>();
        var configuracao = servicos.GetRequiredService<IConfiguration>();
        var seed = SeedPermitido(ambiente, configuracao);
        if (!MigracoesLigadas(configuracao) && !seed) return;

        await using var escopo = servicos.CreateAsyncScope();
        var db = escopo.ServiceProvider.GetRequiredService<MareDbContext>();
        var log = escopo.ServiceProvider.GetRequiredService<ILoggerFactory>().CreateLogger(nameof(PreparacaoBanco));

        await db.Database.MigrateAsync(ct);
        if (!seed) return;

        if (await SementeDemonstracao.AplicarAsync(db, ct))
            log.LogInformation("Seed de demonstração aplicado no ambiente {Ambiente}.", ambiente.EnvironmentName);

        var senha = configuracao["Banco:SenhaDemonstracao"];
        if (string.IsNullOrWhiteSpace(senha))
        {
            log.LogWarning("Banco:SenhaDemonstracao não definida: as contas da demonstração não foram criadas.");
            return;
        }
        var contas = escopo.ServiceProvider.GetRequiredService<UserManager<Usuario>>();
        var criadas = await ContasDemonstracao.CriarAsync(db, contas, senha, ct);
        if (criadas > 0) log.LogInformation("{Total} contas da demonstração criadas.", criadas);
    }
}
