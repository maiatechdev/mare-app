using System.Net;
using Mare.Api.Tests.Infra;

namespace Mare.Api.Tests;

/// <summary>Cada rota com o papel certo, o papel errado e sem sessão.</summary>
[Collection(ColecaoApi.Nome)]
public class RotasPorPapelTests(FabricaComBanco fabrica)
{
    public static TheoryData<string, string, HttpStatusCode> Casos => new()
    {
        // rota, quem, resposta
        { "/api/publico", "ninguem", HttpStatusCode.OK },
        { "/api/publico", "gestor", HttpStatusCode.OK },
        { "/api/publico", "empresa", HttpStatusCode.OK },
        { "/api/sessao", "ninguem", HttpStatusCode.Unauthorized },
        { "/api/sessao", "gestor", HttpStatusCode.OK },
        { "/api/sessao", "empresa", HttpStatusCode.OK },
        { "/api/gestor", "ninguem", HttpStatusCode.Unauthorized },
        { "/api/gestor", "gestor", HttpStatusCode.OK },
        { "/api/gestor", "empresa", HttpStatusCode.Forbidden },
        { "/api/gestor", "outra", HttpStatusCode.Forbidden },
        { "/api/empresa", "ninguem", HttpStatusCode.Unauthorized },
        { "/api/empresa", "gestor", HttpStatusCode.Forbidden },
        { "/api/empresa", "empresa", HttpStatusCode.OK },
        { "/api/empresa", "outra", HttpStatusCode.OK },
        { "/api/empresa/territorios/T1", "ninguem", HttpStatusCode.Unauthorized },
        { "/api/empresa/territorios/T1", "gestor", HttpStatusCode.Forbidden },
        { "/api/empresa/territorios/T1", "empresa", HttpStatusCode.OK },
        { "/api/empresa/territorios/T1", "outra", HttpStatusCode.NotFound },
    };

    [Theory]
    [MemberData(nameof(Casos))]
    public async Task Rota_responde_conforme_o_papel(string rota, string quem, HttpStatusCode esperado)
    {
        using var cliente = fabrica.NovoCliente();
        switch (quem)
        {
            case "gestor": Estado.Esperado(HttpStatusCode.OK, await cliente.EntrarComoGestorAsync()); break;
            case "empresa": Estado.Esperado(HttpStatusCode.OK, await cliente.EntrarComoEmpresaAsync()); break;
            case "outra": Estado.Esperado(HttpStatusCode.OK, await cliente.EntrarComoOutraEmpresaAsync()); break;
        }

        var resposta = await cliente.GetAsync(rota);
        Estado.Esperado(esperado, resposta);
        if (esperado != HttpStatusCode.OK)
        {
            Assert.Equal("application/problem+json", resposta.Content.Headers.ContentType?.MediaType);
            Assert.False(string.IsNullOrWhiteSpace(await ClienteMare.MensagemAsync(resposta)));
        }
    }

    [Fact]
    public async Task Gestor_recebe_relatos_avisos_e_territorios_com_contrato_no_formato_dos_arquivos()
    {
        using var cliente = fabrica.NovoCliente();
        await cliente.EntrarComoGestorAsync();
        var json = await ClienteMare.JsonAsync(await cliente.GetAsync("/api/gestor"));

        ComparaJson.Igual(ArquivosDoFront.Ler("relatos.json"), json["relatos"], "$.relatos");
        ComparaJson.Igual(ArquivosDoFront.Ler("avisos.json"), json["avisos"], "$.avisos");
        ComparaJson.Igual(ArquivosDoFront.Ler("territorios.json")["territorios"], json["territorios"]!["territorios"], "$.territorios.territorios");
    }

    [Fact]
    public async Task Empresa_recebe_o_territorio_contratado_e_os_repasses_no_formato_dos_arquivos()
    {
        using var cliente = fabrica.NovoCliente();
        await cliente.EntrarComoEmpresaAsync();
        var json = await ClienteMare.JsonAsync(await cliente.GetAsync("/api/empresa"));

        var t1 = ArquivosDoFront.Ler("territorios.json")["territorios"]![0]!.DeepClone();
        ComparaJson.Igual(new System.Text.Json.Nodes.JsonArray(t1), json["territorios"]!["territorios"], "$.territorios.territorios");
        ComparaJson.Igual(ArquivosDoFront.Ler("rede-segura.json")["repasses"], json["rede_segura"]!["repasses"], "$.rede_segura.repasses");
    }
}
