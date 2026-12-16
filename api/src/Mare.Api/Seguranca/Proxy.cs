using Microsoft.AspNetCore.HttpOverrides;

namespace Mare.Api.Seguranca;

/// <summary>
/// API atrás de proxies que encerram o HTTPS (Vercel e Render). Com <c>Proxy:Saltos</c> definido,
/// a API confia nos cabeçalhos <c>X-Forwarded-For</c> e <c>X-Forwarded-Proto</c> de exatamente esse
/// número de proxies:
/// <list type="bullet">
/// <item>o esquema vira https, então o cookie <c>Secure</c>, o antiforgery e o HSTS funcionam;</item>
/// <item>o IP do cliente é o de quem abriu a página, e o limite de tentativas conta por pessoa,
/// não pelo IP da Vercel.</item>
/// </list>
/// Contar só os saltos conhecidos, da direita para a esquerda, impede que um IP inventado pelo
/// cliente no começo do cabeçalho seja usado. Sem a chave (desenvolvimento, testes), nada muda.
/// </summary>
public static class Proxy
{
    /// <summary>
    /// Cabeçalho com o IP que se conectou à borda (na Render, <c>CF-Connecting-IP</c>). A borda
    /// sobrescreve esse cabeçalho, então quem chama não consegue inventá-lo.
    /// </summary>
    public static string? CabecalhoBorda(IConfiguration configuracao) =>
        configuracao["Proxy:CabecalhoBorda"] is { Length: > 0 } nome ? nome : null;

    public static int? Saltos(IConfiguration configuracao) =>
        int.TryParse(configuracao["Proxy:Saltos"], out var saltos) && saltos > 0 ? saltos : null;

    public static IServiceCollection AddProxyConfiavel(this IServiceCollection services, IConfiguration configuracao)
    {
        if (Saltos(configuracao) is not { } saltos) return services;
        services.Configure<ForwardedHeadersOptions>(opcoes =>
        {
            opcoes.ForwardedHeaders = ForwardedHeaders.XForwardedFor | ForwardedHeaders.XForwardedProto;
            opcoes.ForwardLimit = saltos;
            // A Render manda um X-Forwarded-Proto só, mas um X-Forwarded-For com um IP por salto.
            // Exigindo a mesma quantidade nos dois, o middleware desistia e todo mundo virava ::1.
            opcoes.RequireHeaderSymmetry = false;
            // Os IPs dos proxies da Render e da Vercel mudam e não são publicados: a confiança vem
            // de a API só ser alcançável pela borda da Render, que sobrescreve o que chega de fora.
            opcoes.KnownIPNetworks.Clear();
            opcoes.KnownProxies.Clear();
        });
        return services;
    }
}
