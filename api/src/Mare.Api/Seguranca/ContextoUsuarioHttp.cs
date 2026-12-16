using System.Security.Claims;
using Mare.Dominio.Abstracoes;
using Mare.Dominio.Entidades;
using Mare.Infra.Identidade;

namespace Mare.Api.Seguranca;

/// <summary>
/// Contexto do usuário lido das claims do cookie de sessão. Nada vem de cabeçalho ou corpo
/// enviado pelo navegador: o cookie é cifrado e assinado pelo servidor (Data Protection).
/// </summary>
public sealed class ContextoUsuarioHttp(IHttpContextAccessor acesso) : IContextoUsuario
{
    private ClaimsPrincipal? Principal =>
        acesso.HttpContext?.User is { Identity.IsAuthenticated: true } usuario ? usuario : null;

    public string? UsuarioId => Principal?.FindFirstValue(ClaimTypes.NameIdentifier);

    public string? OrganizacaoId => Principal?.FindFirstValue(Reivindicacoes.Organizacao);

    public Papel? Papel =>
        Enum.TryParse<Papel>(Principal?.FindFirstValue(ClaimTypes.Role), out var papel) ? papel : null;
}
