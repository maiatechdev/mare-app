using Mare.Api.Http;
using Microsoft.AspNetCore.Antiforgery;

namespace Mare.Api.Seguranca;

/// <summary>
/// Proteção CSRF global. Toda requisição que altera dados, inclusive o login e o logout, precisa
/// do cabeçalho X-XSRF-TOKEN com o valor do cookie XSRF-TOKEN. A validação fica num middleware,
/// não em atributo lembrado rota por rota.
/// </summary>
public static class Antiforgery
{
    public const string Cabecalho = "X-XSRF-TOKEN";
    public const string CookieLegivel = "XSRF-TOKEN";
    public const string MensagemSemToken = "Sua sessão expirou. Recarregue a página e tente de novo.";

    private static readonly HashSet<string> MetodosQueAlteram =
        new(StringComparer.OrdinalIgnoreCase) { "POST", "PUT", "PATCH", "DELETE" };

    public static IServiceCollection AddAntiforgeryMare(this IServiceCollection services) =>
        services.AddAntiforgery(opcoes =>
        {
            opcoes.HeaderName = Cabecalho;
            // Cookie interno do antiforgery: HttpOnly. O front lê só o XSRF-TOKEN.
            opcoes.Cookie.Name = "mare.antiforgery";
            opcoes.Cookie.HttpOnly = true;
            opcoes.Cookie.SecurePolicy = CookieSecurePolicy.Always;
            opcoes.Cookie.SameSite = SameSiteMode.Strict;
        });

    /// <summary>Valida o token em toda requisição que altera dados. Sem token válido: 400 e nada muda.</summary>
    public static IApplicationBuilder UseAntiforgeryGlobal(this IApplicationBuilder app) =>
        app.Use(async (contexto, proximo) =>
        {
            if (MetodosQueAlteram.Contains(contexto.Request.Method))
            {
                var antiforgery = contexto.RequestServices.GetRequiredService<IAntiforgery>();
                try
                {
                    await antiforgery.ValidateRequestAsync(contexto);
                }
                catch (AntiforgeryValidationException)
                {
                    await Problemas.EscreverAsync(contexto, StatusCodes.Status400BadRequest, MensagemSemToken);
                    return;
                }
            }
            await proximo();
        });

    /// <summary>
    /// Gera o par de tokens para o usuário de <c>contexto.User</c> e entrega o de requisição no
    /// cookie legível XSRF-TOKEN.
    /// </summary>
    public static void EntregarToken(HttpContext contexto)
    {
        var antiforgery = contexto.RequestServices.GetRequiredService<IAntiforgery>();
        var tokens = antiforgery.GetAndStoreTokens(contexto);
        contexto.Response.Cookies.Append(CookieLegivel, tokens.RequestToken!, new CookieOptions
        {
            HttpOnly = false, // o front precisa ler para devolver no cabeçalho
            Secure = true,
            SameSite = SameSiteMode.Strict,
            Path = "/",
        });
    }
}
