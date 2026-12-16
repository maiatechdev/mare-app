using System.Net;
using System.Text.Json.Nodes;
using Mare.Api.Tests.Infra;

namespace Mare.Api.Tests;

/// <summary>
/// GET /api/publico: aberto a todos, no mesmo formato dos JSON de src/data, e sem nada do
/// contrato (cliente, mensalidade, condicionante) nem da Rede Segura.
/// </summary>
[Collection(ColecaoApi.Nome)]
public class PublicoTests(FabricaComBanco fabrica)
{
    private async Task<(HttpResponseMessage Resposta, string Corpo, JsonNode Json)> PublicoAsync()
    {
        using var cliente = fabrica.NovoCliente();
        var resposta = await cliente.Http.GetAsync("/api/publico");
        var corpo = await resposta.Content.ReadAsStringAsync();
        return (resposta, corpo, JsonNode.Parse(corpo)!);
    }

    [Fact]
    public async Task Responde_sem_sessao()
    {
        var (resposta, _, json) = await PublicoAsync();
        Assert.Equal(HttpStatusCode.OK, resposta.StatusCode);
        Assert.Equal("application/json", resposta.Content.Headers.ContentType?.MediaType);
        Assert.Equal(["pontos", "relatos", "mares", "territorios"], json.AsObject().Select(p => p.Key));
    }

    [Fact]
    public async Task Pontos_no_formato_de_pontos_json()
    {
        var (_, _, json) = await PublicoAsync();
        ComparaJson.Igual(ArquivosDoFront.Ler("pontos.json"), json["pontos"], "$.pontos");
    }

    [Fact]
    public async Task Relatos_no_formato_e_na_ordem_de_relatos_json()
    {
        var (_, _, json) = await PublicoAsync();
        ComparaJson.Igual(ArquivosDoFront.Ler("relatos.json"), json["relatos"], "$.relatos");
    }

    [Fact]
    public async Task Mares_grandes_e_proxima_como_em_mares_json()
    {
        var (_, _, json) = await PublicoAsync();
        var arquivo = ArquivosDoFront.Ler("mares.json");
        ComparaJson.Igual(arquivo["mares_grandes"], json["mares"]!["mares_grandes"], "$.mares.mares_grandes");
        ComparaJson.Igual(arquivo["proxima"], json["mares"]!["proxima"], "$.mares.proxima");
    }

    [Fact]
    public async Task Territorios_como_em_territorios_json_sem_o_contrato()
    {
        var (_, _, json) = await PublicoAsync();
        var esperados = ArquivosDoFront.Ler("territorios.json")["territorios"]!.AsArray();
        foreach (var t in esperados) t!.AsObject().Remove("contrato");
        ComparaJson.Igual(esperados, json["territorios"]!["territorios"], "$.territorios.territorios");
        Assert.Equal("contratado", json["territorios"]!["territorios"]![0]!["status"]!.GetValue<string>());
    }

    [Fact]
    public async Task Nao_expoe_contrato_cliente_mensalidade_nem_repasses()
    {
        var (_, corpo, json) = await PublicoAsync();

        var campos = new HashSet<string>();
        Campos(json, campos);
        string[] proibidos = ["contrato", "cliente", "condicionante", "inicio", "mensal", "preco_mensal_por_trecho",
            "rede_segura_percentual", "repasses", "repasse_demo", "valor", "rede_segura", "organizacao", "organizacao_id"];
        Assert.Empty(campos.Intersect(proibidos));

        var contrato = ArquivosDoFront.Ler("territorios.json")["territorios"]![0]!["contrato"]!;
        Assert.DoesNotContain(contrato["cliente"]!.GetValue<string>(), corpo, StringComparison.OrdinalIgnoreCase);
        Assert.DoesNotContain(contrato["condicionante"]!.GetValue<string>(), corpo, StringComparison.OrdinalIgnoreCase);
        foreach (var repasse in ArquivosDoFront.Ler("rede-segura.json")["repasses"]!.AsArray())
            Assert.DoesNotContain(repasse!["motivo"]!.GetValue<string>(), corpo, StringComparison.OrdinalIgnoreCase);
    }

    [Fact]
    public async Task Nenhum_relato_identifica_quem_relatou()
    {
        var (_, _, json) = await PublicoAsync();
        var campos = new HashSet<string>();
        Campos(json["relatos"], campos);
        Assert.Empty(campos.Intersect(["nome", "relator", "telefone", "apelido", "autor", "usuario"]));
    }

    [Fact]
    public async Task Cabecalhos_de_seguranca()
    {
        var (resposta, _, _) = await PublicoAsync();
        Assert.Equal("nosniff", resposta.Headers.GetValues("X-Content-Type-Options").Single());
        Assert.Contains("frame-ancestors 'none'", resposta.Headers.GetValues("Content-Security-Policy").Single());
    }

    [Fact]
    public async Task Rota_inexistente_responde_404_com_mensagem()
    {
        using var cliente = fabrica.NovoCliente();
        var resposta = await cliente.Http.GetAsync("/api/nao-existe");
        Assert.Equal(HttpStatusCode.NotFound, (await cliente.Http.GetAsync("/")).StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, resposta.StatusCode);
        Assert.Equal("application/problem+json", resposta.Content.Headers.ContentType?.MediaType);
        var json = JsonNode.Parse(await resposta.Content.ReadAsStringAsync())!;
        Assert.False(string.IsNullOrWhiteSpace(json["mensagem"]?.GetValue<string>()));
    }

    private static void Campos(JsonNode? no, HashSet<string> campos)
    {
        switch (no)
        {
            case JsonObject objeto:
                foreach (var (nome, valor) in objeto) { campos.Add(nome); Campos(valor, campos); }
                break;
            case JsonArray lista:
                foreach (var item in lista) Campos(item, campos);
                break;
        }
    }
}
