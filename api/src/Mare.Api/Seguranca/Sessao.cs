using Mare.Api.Http;
using Mare.Dominio.Entidades;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;

namespace Mare.Api.Seguranca;

/// <summary>
/// Sessão em cookie do ASP.NET Core Identity: HttpOnly, Secure e SameSite=Strict. Nenhum token
/// fica guardado no navegador.
/// </summary>
public static class Sessao
{
    public const string NomeCookie = "mare.sessao";
    public const string SoGestor = "so-gestor";
    public const string SoEmpresa = "so-empresa";

    public static IServiceCollection AddSessaoEmCookie(this IServiceCollection services)
    {
        services.AddAuthentication(IdentityConstants.ApplicationScheme).AddIdentityCookies();
        services.ConfigureApplicationCookie(opcoes =>
        {
            opcoes.Cookie.Name = NomeCookie;
            opcoes.Cookie.HttpOnly = true;
            opcoes.Cookie.SecurePolicy = CookieSecurePolicy.Always;
            opcoes.Cookie.SameSite = SameSiteMode.Strict;
            opcoes.ExpireTimeSpan = TimeSpan.FromHours(8);
            opcoes.SlidingExpiration = true;

            // API: nada de redirecionar para uma página de login. Responde 401 e 403 em ProblemDetails.
            opcoes.Events.OnRedirectToLogin = contexto =>
                Problemas.EscreverAsync(contexto.HttpContext, StatusCodes.Status401Unauthorized);
            opcoes.Events.OnRedirectToAccessDenied = contexto =>
                Problemas.EscreverAsync(contexto.HttpContext, StatusCodes.Status403Forbidden);
        });

        services.AddAuthorizationBuilder()
            // Toda rota exige sessão, a menos que diga AllowAnonymous: seguro por padrão.
            .SetFallbackPolicy(new AuthorizationPolicyBuilder().RequireAuthenticatedUser().Build())
            .AddPolicy(SoGestor, p => p.RequireAuthenticatedUser().RequireRole(nameof(Papel.Gestor)))
            .AddPolicy(SoEmpresa, p => p.RequireAuthenticatedUser().RequireRole(nameof(Papel.Empresa)));

        return services;
    }
}
