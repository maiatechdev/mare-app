using Mare.Api.Tests.Infra;
using Mare.Dominio.Abstracoes;
using Mare.Dominio.Entidades;
using Mare.Infra.Dados.Semente;
using Microsoft.EntityFrameworkCore;

namespace Mare.Api.Tests;

/// <summary>
/// Seed e filtros de visibilidade, direto no PostgreSQL. A visibilidade da empresa fica num
/// lugar só, os filtros globais do MareDbContext: estes testes provam que eles isolam sem
/// nenhum Where de permissão escrito à mão.
/// </summary>
[Collection(ColecaoApi.Nome)]
public class BancoTests(FabricaComBanco fabrica)
{
    private static readonly Como Gestor = new("gestor", OrganizacoesDemonstracao.GestaoId, Papel.Gestor);
    private static readonly Como EmpresaT1 = new("empresa", OrganizacoesDemonstracao.EmpresaT1Id, Papel.Empresa);
    private static readonly Como EmpresaSemContrato = new("outra", OrganizacoesDemonstracao.EmpresaSemContratoId, Papel.Empresa);
    private static readonly IContextoUsuario Ninguem = new ContextoSemUsuario();

    [Fact]
    public async Task Seed_cria_os_dados_e_as_organizacoes_ficticias()
    {
        await using var db = fabrica.Contexto(Ninguem);
        Assert.Equal(8, await db.Pontos.CountAsync());
        Assert.Equal(47, await db.Relatos.CountAsync());
        Assert.Equal(8, await db.Mares.CountAsync()); // 7 grandes medidas e a próxima
        Assert.Equal(["T1", "T2", "T3"], await db.Territorios.OrderBy(t => t.Ordem).Select(t => t.Id).ToListAsync());

        var organizacoes = await db.Organizacoes.OrderBy(o => o.Id).ToListAsync();
        Assert.Equal(
            [OrganizacoesDemonstracao.EmpresaSemContratoId, OrganizacoesDemonstracao.EmpresaT1Id, OrganizacoesDemonstracao.GestaoId],
            organizacoes.Select(o => o.Id));
        Assert.Equal("Empresa com condicionante ambiental", organizacoes.Single(o => o.Id == OrganizacoesDemonstracao.EmpresaT1Id).Nome);
    }

    [Fact]
    public async Task Seed_nao_grava_a_encenacao_da_demo()
    {
        await using var db = fabrica.Contexto(Gestor);
        Assert.False(await db.Relatos.AnyAsync(r => r.Data == new DateOnly(2026, 12, 9)));
        Assert.False(await db.Repasses.AnyAsync(r => r.Status != "pago"));
        Assert.False(await db.Recuos.AnyAsync(r => r.Metros == 7.8));
    }

    [Fact]
    public async Task Seed_roda_uma_vez_so()
    {
        await using var db = fabrica.Contexto(Ninguem);
        Assert.False(await SementeDemonstracao.AplicarAsync(db));
        Assert.Equal(47, await db.Relatos.CountAsync());
    }

    [Fact]
    public async Task Tabela_de_relatos_nao_tem_coluna_de_quem_relatou()
    {
        await using var db = fabrica.Contexto(Ninguem);
        var colunas = await db.Database
            .SqlQuery<string>($"select column_name as \"Value\" from information_schema.columns where table_name = 'relatos'")
            .ToListAsync();
        Assert.NotEmpty(colunas);
        Assert.DoesNotContain(colunas, c => c.Contains("nome") || c.Contains("relator") || c.Contains("telefone") || c.Contains("usuario"));
    }

    public static TheoryData<string, string[], int, int> QuemVeOQue => new()
    {
        // conta, contratos visíveis, repasses visíveis, avisos visíveis
        { nameof(Gestor), ["T1"], 3, 5 },
        { nameof(EmpresaT1), ["T1"], 3, 0 },
        { nameof(EmpresaSemContrato), [], 0, 0 },
        { nameof(Ninguem), [], 0, 0 },
    };

    private static IContextoUsuario Conta(string nome) => nome switch
    {
        nameof(Gestor) => Gestor,
        nameof(EmpresaT1) => EmpresaT1,
        nameof(EmpresaSemContrato) => EmpresaSemContrato,
        _ => Ninguem,
    };

    [Theory]
    [MemberData(nameof(QuemVeOQue))]
    public async Task Cada_conta_ve_so_o_que_pode(string conta, string[] contratos, int repasses, int avisos)
    {
        await using var db = fabrica.Contexto(Conta(conta));
        Assert.Equal(contratos, await db.Contratos.OrderBy(c => c.TerritorioId).Select(c => c.TerritorioId).ToListAsync());
        Assert.Equal(repasses, await db.Repasses.CountAsync());
        Assert.Equal(avisos, await db.Avisos.CountAsync());
    }

    [Fact]
    public async Task Empresa_sem_contrato_nao_acha_o_contrato_do_T1_nem_pelo_territorio()
    {
        await using var db = fabrica.Contexto(EmpresaSemContrato);
        Assert.Null(await db.Contratos.FirstOrDefaultAsync(c => c.TerritorioId == "T1"));
        Assert.Empty(await db.Repasses.Where(r => r.Contrato!.TerritorioId == "T1").ToListAsync());

        // O território em si é público (está no mapa); o contrato dele não.
        Assert.NotNull(await db.Territorios.FindAsync("T1"));
    }

    [Fact]
    public async Task Filtro_vale_tambem_em_include()
    {
        await using var db = fabrica.Contexto(EmpresaSemContrato);
        Assert.Empty(await db.Contratos.Include(c => c.Repasses).ToListAsync());

        await using var dbT1 = fabrica.Contexto(EmpresaT1);
        var contrato = await dbT1.Contratos.Include(c => c.Repasses).SingleAsync();
        Assert.Equal(3, contrato.Repasses.Count);
        Assert.Equal(7500m, contrato.Mensal);
        Assert.Equal(10, contrato.RedeSeguraPercentual);
    }
}
