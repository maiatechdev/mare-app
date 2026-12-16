using System.Net;
using Mare.Api.Tests.Infra;

namespace Mare.Api.Tests;

/// <summary>
/// Isolamento entre empresas, pela API. A segunda empresa do seed não tem contrato: não lista,
/// não abre e não vê os repasses do Trecho Pituba, e recebe 404 (nunca 403) para não saber que
/// o contrato existe.
/// </summary>
[Collection(ColecaoApi.Nome)]
public class IsolamentoTests(FabricaComBanco fabrica)
{
    [Fact]
    public async Task Segunda_empresa_nao_ve_o_T1_nem_os_repasses_dele()
    {
        using var cliente = fabrica.NovoCliente();
        await cliente.EntrarComoOutraEmpresaAsync();
        var resposta = await cliente.GetAsync("/api/empresa");
        Estado.Esperado(HttpStatusCode.OK, resposta);

        var json = await ClienteMare.JsonAsync(resposta);
        Assert.Empty(json["territorios"]!["territorios"]!.AsArray());
        Assert.Empty(json["rede_segura"]!["repasses"]!.AsArray());

        var corpo = await resposta.Content.ReadAsStringAsync();
        Assert.DoesNotContain("T1", corpo);
        Assert.DoesNotContain("Empresa com condicionante ambiental", corpo);
    }

    [Fact]
    public async Task Segunda_empresa_recebe_404_no_T1()
    {
        using var cliente = fabrica.NovoCliente();
        await cliente.EntrarComoOutraEmpresaAsync();
        var resposta = await cliente.GetAsync("/api/empresa/territorios/T1");
        Estado.Esperado(HttpStatusCode.NotFound, resposta);
        Assert.Equal("Não encontramos este item ou você não tem acesso a ele.", await ClienteMare.MensagemAsync(resposta));
    }

    [Fact]
    public async Task Territorio_sem_contrato_e_territorio_inexistente_tambem_dao_404()
    {
        using var cliente = fabrica.NovoCliente();
        await cliente.EntrarComoEmpresaAsync();
        Estado.Esperado(HttpStatusCode.NotFound, await cliente.GetAsync("/api/empresa/territorios/T2"));
        Estado.Esperado(HttpStatusCode.NotFound, await cliente.GetAsync("/api/empresa/territorios/T9"));
    }

    [Fact]
    public async Task Empresa_do_T1_abre_o_proprio_territorio_com_contrato_e_repasses()
    {
        using var cliente = fabrica.NovoCliente();
        await cliente.EntrarComoEmpresaAsync();
        var json = await ClienteMare.JsonAsync(await cliente.GetAsync("/api/empresa/territorios/T1"));

        ComparaJson.Igual(ArquivosDoFront.Ler("territorios.json")["territorios"]![0], json["territorio"], "$.territorio");
        ComparaJson.Igual(ArquivosDoFront.Ler("rede-segura.json")["repasses"], json["repasses"], "$.repasses");
    }

    [Fact]
    public async Task Empresa_recebe_403_nas_rotas_do_gestor()
    {
        using var cliente = fabrica.NovoCliente();
        await cliente.EntrarComoEmpresaAsync();
        Estado.Esperado(HttpStatusCode.Forbidden, await cliente.GetAsync("/api/gestor"));
        Estado.Esperado(HttpStatusCode.Forbidden,
            await cliente.EnviarAsync(HttpMethod.Post, "/api/gestor/avisos", new { texto = "Aviso que não pode sair" }));
    }

    [Fact]
    public async Task Publico_logado_como_empresa_continua_sem_contrato()
    {
        using var cliente = fabrica.NovoCliente();
        await cliente.EntrarComoEmpresaAsync();
        var corpo = await (await cliente.GetAsync("/api/publico")).Content.ReadAsStringAsync();
        Assert.DoesNotContain("\"contrato\"", corpo);
        Assert.DoesNotContain("Empresa com condicionante ambiental", corpo);
        Assert.DoesNotContain("\"repasses\"", corpo);
    }
}
