using Mare.Api.Http;
using Mare.Api.Seguranca;
using Mare.Infra.Dados;
using Microsoft.EntityFrameworkCore;

namespace Mare.Api.Endpoints;

/// <summary>
/// Rotas da empresa. Nenhuma tem filtro de permissão escrito à mão: os contratos e repasses que
/// chegam aqui já passaram pelo filtro global do MareDbContext, que só deixa os da empresa logada.
/// </summary>
public static class EmpresaEndpoints
{
    public static IEndpointRouteBuilder MapEmpresa(this IEndpointRouteBuilder app)
    {
        var empresa = app.MapGroup("/api/empresa").RequireAuthorization(Sessao.SoEmpresa);

        // Territórios contratados pela empresa, com o contrato, e os repasses da Rede Segura deles.
        empresa.MapGet("", async (MareDbContext db, CancellationToken ct) =>
        {
            var contratos = await db.Contratos.AsNoTracking()
                .Include(c => c.Territorio).Include(c => c.Organizacao)
                .OrderBy(c => c.Territorio!.Ordem)
                .ToListAsync(ct);
            var repasses = await db.Repasses.AsNoTracking().Include(r => r.Contrato)
                .OrderByDescending(r => r.Data).ThenByDescending(r => r.Id)
                .ToListAsync(ct);

            return Results.Ok(new EmpresaDto(
                new TerritoriosDto(contratos.Select(c => Formatos.Territorio(c.Territorio!, c)).ToList()),
                new RedeSeguraDto(repasses.Select(Formatos.Repasse).ToList())));
        });

        // Um território da empresa. De outra empresa, ou sem contrato: 404, para não revelar que existe.
        empresa.MapGet("/territorios/{id}", async (string id, MareDbContext db, CancellationToken ct) =>
        {
            var contrato = await db.Contratos.AsNoTracking()
                .Include(c => c.Territorio).Include(c => c.Organizacao)
                .Include(c => c.Repasses.OrderByDescending(r => r.Data).ThenByDescending(r => r.Id))
                .SingleOrDefaultAsync(c => c.TerritorioId == id, ct);
            if (contrato is null) return Problemas.Com(StatusCodes.Status404NotFound);

            return Results.Ok(new TerritorioDaEmpresaDto(
                Formatos.Territorio(contrato.Territorio!, contrato),
                contrato.Repasses.Select(r => new RepasseDto(r.Data, contrato.TerritorioId, r.Motivo, Formatos.Valor(r.Valor), r.Status)).ToList()));
        });

        return app;
    }
}
