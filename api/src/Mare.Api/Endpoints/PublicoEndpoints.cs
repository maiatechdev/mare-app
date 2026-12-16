using Mare.Dominio.Regras;
using Mare.Infra.Dados;
using Microsoft.EntityFrameworkCore;

namespace Mare.Api.Endpoints;

public static class PublicoEndpoints
{
    public static IEndpointRouteBuilder MapPublico(this IEndpointRouteBuilder app)
    {
        // Dados do mapa público e da conversa: pontos, relatos, marés e territórios.
        // Nada de contrato, cliente, mensalidade ou repasse.
        app.MapGet("/api/publico", async (MareDbContext db, CancellationToken ct) =>
        {
            var mares = await db.Mares.AsNoTracking().OrderBy(m => m.Data).ToListAsync(ct);
            var pontos = await db.Pontos.AsNoTracking().Include(p => p.Recuos).OrderBy(p => p.Id).ToListAsync(ct);
            var relatos = await db.Relatos.AsNoTracking()
                .OrderBy(r => r.PontoId).ThenBy(r => r.Data).ThenBy(r => r.Hora).ThenBy(r => r.Id)
                .ToListAsync(ct);
            var territorios = await db.Territorios.AsNoTracking().OrderBy(t => t.Ordem).ToListAsync(ct);

            var ordemDaMare = mares.Select((m, i) => (m.Id, i)).ToDictionary(x => x.Id, x => x.i);
            var proxima = mares.FirstOrDefault(m => m.Prevista);

            return Results.Ok(new PublicoDto(
                new PontosDto(
                    new LimiaresDto(Recuo.LimiarCritico, Recuo.LimiarAtencao),
                    pontos.Select(p => new PontoDto(
                        p.Id, p.Nome, p.Praia, p.TerritorioId, p.Lat, p.Lon, p.CasoReal,
                        p.Recuos.OrderBy(r => ordemDaMare[r.MareId]).Select(r => r.Metros).ToList())).ToList()),
                new RelatosDto(relatos.Select(Formatos.Relato).ToList()),
                new MaresDto(
                    mares.Where(m => !m.Prevista).Select(m => new MareDto(m.Id, m.Data, Formatos.Hora(m.Preamar), m.AlturaM)).ToList(),
                    proxima is null ? null : new ProximaMareDto(proxima.Data, Formatos.Hora(proxima.Preamar), proxima.AlturaM, proxima.Lua)),
                new TerritoriosPublicosDto(territorios.Select(t => new TerritorioPublicoDto(
                    t.Id, t.Nome, t.Descricao, t.ExtensaoKm, Formatos.Status(t.Status), t.Linha)).ToList())));
        }).AllowAnonymous();

        return app;
    }
}
