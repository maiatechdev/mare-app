using System.Security.Claims;
using Mare.Api.Http;
using Mare.Api.Seguranca;
using Mare.Dominio.Entidades;
using Mare.Infra.Dados;
using Mare.Infra.Dados.Semente;
using Mare.Infra.Identidade;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace Mare.Api.Endpoints;

public static class SessaoEndpoints
{
    public sealed record Login(string? Email, string? Senha);

    public sealed record Demonstracao(string? Papel);

    public const string MensagemCredenciais = "E-mail ou senha incorretos. Confira os dados e tente de novo.";

    // Hash calculado uma vez, conferido quando o e-mail não existe: o tempo de resposta fica
    // parecido com o de uma senha errada e não denuncia quais e-mails existem.
    private static string? _hashFicticio;

    public static IEndpointRouteBuilder MapSessao(this IEndpointRouteBuilder app)
    {
        // Entrega o cookie XSRF-TOKEN. O front chama antes do primeiro POST ou DELETE.
        app.MapGet("/api/antiforgery", (HttpContext contexto) =>
        {
            Antiforgery.EntregarToken(contexto);
            return Results.NoContent();
        }).AllowAnonymous();

        app.MapPost("/api/sessao", async (Login? login, UserManager<Usuario> contas, IPasswordHasher<Usuario> hasher,
            SignInManager<Usuario> entrada, MareDbContext db, HttpContext contexto, CancellationToken ct) =>
        {
            if (login is null || string.IsNullOrWhiteSpace(login.Email) || string.IsNullOrEmpty(login.Senha))
                return Problemas.Com(StatusCodes.Status422UnprocessableEntity, "Preencha o e-mail e a senha.");

            var usuario = await contas.FindByEmailAsync(login.Email.Trim());
            if (usuario is null)
            {
                var ficticio = new Usuario { Nome = "", OrganizacaoId = "" };
                _hashFicticio ??= hasher.HashPassword(ficticio, Guid.NewGuid().ToString());
                hasher.VerifyHashedPassword(ficticio, _hashFicticio, login.Senha);
                return Problemas.Com(StatusCodes.Status401Unauthorized, MensagemCredenciais);
            }
            if (!await contas.CheckPasswordAsync(usuario, login.Senha))
                return Problemas.Com(StatusCodes.Status401Unauthorized, MensagemCredenciais);

            await EntrarAsync(usuario, demonstracao: false, entrada, contexto);
            return Results.Ok(await DadosAsync(db, usuario.Id, demonstracao: false, ct));
        }).AllowAnonymous().RequireRateLimiting(LimiteDeTentativas.PoliticaLogin);

        app.MapPost("/api/sessao/demonstracao", async (Demonstracao? pedido, UserManager<Usuario> contas,
            SignInManager<Usuario> entrada, MareDbContext db, HttpContext contexto,
            IHostEnvironment ambiente, IConfiguration configuracao, CancellationToken ct) =>
        {
            if (!EntradaDemonstracao.Ligada(ambiente, configuracao)) return Problemas.Com(StatusCodes.Status404NotFound);

            Papel? papel = pedido?.Papel switch { "gestor" => Papel.Gestor, "empresa" => Papel.Empresa, _ => null };
            if (papel is null)
                return Problemas.Com(StatusCodes.Status422UnprocessableEntity, "Escolha o papel da demonstração: gestor ou empresa.");

            var usuario = await contas.FindByEmailAsync(ContasDemonstracao.EmailDaDemo(papel.Value));
            if (usuario is null)
                return Problemas.Com(StatusCodes.Status404NotFound, "A conta de demonstração não foi criada. Confira Banco:SenhaDemonstracao.");

            await EntrarAsync(usuario, demonstracao: true, entrada, contexto);
            return Results.Ok(await DadosAsync(db, usuario.Id, demonstracao: true, ct));
        }).AllowAnonymous().RequireRateLimiting(LimiteDeTentativas.PoliticaDemonstracao);

        app.MapGet("/api/sessao", async (ClaimsPrincipal principal, MareDbContext db, CancellationToken ct) =>
        {
            var dados = await DadosAsync(db, principal.FindFirstValue(ClaimTypes.NameIdentifier)!,
                principal.HasClaim(c => c.Type == Reivindicacoes.Demonstracao), ct);
            return dados is null ? Problemas.Com(StatusCodes.Status401Unauthorized) : Results.Ok(dados);
        });

        app.MapDelete("/api/sessao", async (SignInManager<Usuario> entrada, HttpContext contexto) =>
        {
            await entrada.SignOutAsync();
            // Novo token para quem agora está sem sessão: o próximo login funciona sem recarregar.
            contexto.User = new ClaimsPrincipal(new ClaimsIdentity());
            Antiforgery.EntregarToken(contexto);
            return Results.NoContent();
        });

        return app;
    }

    private static async Task EntrarAsync(Usuario usuario, bool demonstracao, SignInManager<Usuario> entrada, HttpContext contexto)
    {
        List<Claim> claims =
        [
            new(ClaimTypes.Role, usuario.Papel.ToString()),
            new(Reivindicacoes.Organizacao, usuario.OrganizacaoId),
        ];
        if (demonstracao) claims.Add(new Claim(Reivindicacoes.Demonstracao, "true"));
        await entrada.SignInWithClaimsAsync(usuario, isPersistent: false, claims);

        // O token antiforgery é ligado ao usuário: entrega um novo, já da sessão aberta.
        var principal = await entrada.CreateUserPrincipalAsync(usuario);
        ((ClaimsIdentity)principal.Identity!).AddClaims(claims);
        contexto.User = principal;
        Antiforgery.EntregarToken(contexto);
    }

    private static async Task<SessaoDto?> DadosAsync(MareDbContext db, string usuarioId, bool demonstracao, CancellationToken ct)
    {
        var usuario = await db.Users.AsNoTracking().Include(u => u.Organizacao)
            .SingleOrDefaultAsync(u => u.Id == usuarioId, ct);
        return usuario?.Organizacao is null
            ? null
            : new SessaoDto(usuario.Nome, usuario.Email!, Formatos.Papel(usuario.Papel),
                new OrganizacaoDto(usuario.Organizacao.Id, usuario.Organizacao.Nome), demonstracao);
    }
}
