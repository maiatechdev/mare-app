using System.Globalization;
using System.Threading.RateLimiting;
using Mare.Api.Http;
using Microsoft.AspNetCore.RateLimiting;

namespace Mare.Api.Seguranca;

/// <summary>
/// Limite de tentativas por endereço IP.
/// <list type="bullet">
/// <item>Login: <c>Login:TentativasPorMinuto</c> (padrão 5). A mensagem é a mesma para qualquer
/// e-mail, para não revelar quais existem.</item>
/// <item>Entrada da demonstração: <c>Demonstracao:EntradasPorMinuto</c> (padrão 120). Não tem senha
/// para adivinhar, e os celulares de uma plateia costumam sair pelo mesmo IP (Wi-Fi do evento,
/// 4G com NAT): o limite do login barraria a demo.</item>
/// </list>
/// </summary>
public static class LimiteDeTentativas
{
    public const string PoliticaLogin = "login";
    public const string PoliticaDemonstracao = "demonstracao";

    public static IServiceCollection AddLimiteDeTentativas(this IServiceCollection services, IConfiguration configuracao)
    {
        var porMinuto = int.TryParse(configuracao["Login:TentativasPorMinuto"], CultureInfo.InvariantCulture, out var valor) ? valor : 5;
        var demoPorMinuto = int.TryParse(configuracao["Demonstracao:EntradasPorMinuto"], CultureInfo.InvariantCulture, out var demo) ? demo : 120;

        return services.AddRateLimiter(opcoes =>
        {
            opcoes.AddPolicy(PoliticaLogin, contexto =>
                RateLimitPartition.GetFixedWindowLimiter(
                    contexto.Connection.RemoteIpAddress?.ToString() ?? "sem-ip",
                    _ => new FixedWindowRateLimiterOptions
                    {
                        PermitLimit = porMinuto,
                        Window = TimeSpan.FromMinutes(1),
                        QueueLimit = 0,
                    }));

            opcoes.AddPolicy(PoliticaDemonstracao, contexto =>
                RateLimitPartition.GetFixedWindowLimiter(
                    contexto.Connection.RemoteIpAddress?.ToString() ?? "sem-ip",
                    _ => new FixedWindowRateLimiterOptions
                    {
                        PermitLimit = demoPorMinuto,
                        Window = TimeSpan.FromMinutes(1),
                        QueueLimit = 0,
                    }));

            opcoes.OnRejected = async (rejeicao, _) =>
            {
                if (rejeicao.Lease.TryGetMetadata(MetadataName.RetryAfter, out var espera))
                    rejeicao.HttpContext.Response.Headers.RetryAfter =
                        ((int)Math.Ceiling(espera.TotalSeconds)).ToString(CultureInfo.InvariantCulture);
                await Problemas.EscreverAsync(rejeicao.HttpContext, StatusCodes.Status429TooManyRequests);
            };
        });
    }
}
