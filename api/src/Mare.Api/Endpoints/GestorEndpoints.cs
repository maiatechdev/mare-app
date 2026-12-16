using System.Security.Claims;
using Mare.Api.Http;
using Mare.Api.Seguranca;
using Mare.Dominio.Entidades;
using Mare.Infra.Dados;
using Mare.Infra.Identidade;
using Microsoft.EntityFrameworkCore;

namespace Mare.Api.Endpoints;

public static class GestorEndpoints
{
    public const int TamanhoMaximoAviso = 500;

    public static IEndpointRouteBuilder MapGestor(this IEndpointRouteBuilder app)
    {
        var gestor = app.MapGroup("/api/gestor").RequireAuthorization(Sessao.SoGestor);

        // Relatos completos, avisos à comunidade e todos os territórios com o contrato.
        gestor.MapGet("", async (MareDbContext db, CancellationToken ct) =>
        {
            var relatos = await db.Relatos.AsNoTracking()
                .OrderBy(r => r.PontoId).ThenBy(r => r.Data).ThenBy(r => r.Hora).ThenBy(r => r.Id)
                .ToListAsync(ct);
            var avisos = await db.Avisos.AsNoTracking().OrderByDescending(a => a.Data).ThenByDescending(a => a.Id).ToListAsync(ct);
            var territorios = await db.Territorios.AsNoTracking().OrderBy(t => t.Ordem).ToListAsync(ct);
            var contratos = await db.Contratos.AsNoTracking().Include(c => c.Organizacao).ToDictionaryAsync(c => c.TerritorioId, ct);

            return Results.Ok(new GestorDto(
                new RelatosDto(relatos.Select(Formatos.Relato).ToList()),
                new AvisosDto(avisos.Select(a => new AvisoDto(a.Data, a.Texto)).ToList()),
                new TerritoriosDto(territorios.Select(t => Formatos.Territorio(t, contratos.GetValueOrDefault(t.Id))).ToList())));
        });

        gestor.MapPost("/avisos", async (NovoAvisoDto? novo, ClaimsPrincipal principal, MareDbContext db,
            TimeProvider relogio, CancellationToken ct) =>
        {
            if (principal.HasClaim(c => c.Type == Reivindicacoes.Demonstracao))
                return Problemas.Com(StatusCodes.Status403Forbidden, EntradaDemonstracao.MensagemSoLeitura);

            var texto = novo?.Texto?.Trim();
            if (string.IsNullOrEmpty(texto))
                return Problemas.Com(StatusCodes.Status422UnprocessableEntity, "Escreva o texto do aviso.");
            if (texto.Length > TamanhoMaximoAviso)
                return Problemas.Com(StatusCodes.Status422UnprocessableEntity,
                    $"O aviso pode ter até {TamanhoMaximoAviso} caracteres. Encurte o texto e tente de novo.");

            var aviso = new Aviso { Data = Hoje(relogio), Texto = texto };
            db.Avisos.Add(aviso);
            await db.SaveChangesAsync(ct);
            return Results.Created($"/api/gestor/avisos/{aviso.Id}", new AvisoDto(aviso.Data, aviso.Texto));
        });

        return app;
    }

    /// <summary>Data de hoje em Salvador (UTC−3, sem horário de verão).</summary>
    private static DateOnly Hoje(TimeProvider relogio) =>
        DateOnly.FromDateTime(relogio.GetUtcNow().ToOffset(TimeSpan.FromHours(-3)).DateTime);
}
