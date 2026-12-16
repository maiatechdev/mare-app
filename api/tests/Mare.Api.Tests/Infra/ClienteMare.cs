using System.Net;
using System.Net.Http.Json;
using System.Text.Json.Nodes;
using Mare.Infra.Dados.Semente;

namespace Mare.Api.Tests.Infra;

/// <summary>
/// Cliente HTTP que se comporta como o front: busca o token antiforgery e o devolve no cabeçalho
/// X-XSRF-TOKEN. Os cookies ficam no próprio HttpClient.
/// </summary>
public sealed class ClienteMare(HttpClient http) : IDisposable
{
    public HttpClient Http => http;

    public string? TokenXsrf { get; private set; }

    public async Task<HttpResponseMessage> BuscarTokenAsync()
    {
        var resposta = await http.GetAsync("/api/antiforgery");
        GuardarToken(resposta);
        return resposta;
    }

    public async Task<HttpResponseMessage> EntrarAsync(string email, string senha, bool comToken = true)
    {
        if (comToken && TokenXsrf is null) await BuscarTokenAsync();
        return await EnviarAsync(HttpMethod.Post, "/api/sessao", new { email, senha }, comToken);
    }

    public Task<HttpResponseMessage> EntrarComoGestorAsync() => EntrarAsync(ContasDemonstracao.EmailGestor, FabricaComBanco.SenhaDemo);

    public Task<HttpResponseMessage> EntrarComoEmpresaAsync() => EntrarAsync(ContasDemonstracao.EmailEmpresa, FabricaComBanco.SenhaDemo);

    public Task<HttpResponseMessage> EntrarComoOutraEmpresaAsync() =>
        EntrarAsync(ContasDemonstracao.EmailEmpresaSemContrato, FabricaComBanco.SenhaDemo);

    public async Task<HttpResponseMessage> EntrarNaDemonstracaoAsync(string papel)
    {
        if (TokenXsrf is null) await BuscarTokenAsync();
        return await EnviarAsync(HttpMethod.Post, "/api/sessao/demonstracao", new { papel });
    }

    public Task<HttpResponseMessage> SairAsync(bool comToken = true) => EnviarAsync(HttpMethod.Delete, "/api/sessao", null, comToken);

    public Task<HttpResponseMessage> GetAsync(string rota) => http.GetAsync(rota);

    /// <summary>Envia com o token do cookie no cabeçalho, e guarda o token novo se a resposta trouxer um.</summary>
    public async Task<HttpResponseMessage> EnviarAsync(HttpMethod metodo, string rota, object? corpo, bool comToken = true)
    {
        var requisicao = new HttpRequestMessage(metodo, rota);
        if (corpo is not null) requisicao.Content = JsonContent.Create(corpo);
        if (comToken && TokenXsrf is not null) requisicao.Headers.Add("X-XSRF-TOKEN", TokenXsrf);
        var resposta = await http.SendAsync(requisicao);
        GuardarToken(resposta);
        return resposta;
    }

    private void GuardarToken(HttpResponseMessage resposta)
    {
        if (Cookies.Valor(resposta, "XSRF-TOKEN") is { } token) TokenXsrf = token;
    }

    public static async Task<JsonNode> JsonAsync(HttpResponseMessage resposta) =>
        JsonNode.Parse(await resposta.Content.ReadAsStringAsync())!;

    public static async Task<string?> MensagemAsync(HttpResponseMessage resposta) =>
        (await JsonAsync(resposta))["mensagem"]?.GetValue<string>();

    public void Dispose() => http.Dispose();
}

public static class Cookies
{
    /// <summary>A linha Set-Cookie inteira de um cookie, com os atributos.</summary>
    public static string? Linha(HttpResponseMessage resposta, string nome) =>
        resposta.Headers.TryGetValues("Set-Cookie", out var linhas)
            ? linhas.FirstOrDefault(l => l.StartsWith(nome + "=", StringComparison.Ordinal))
            : null;

    public static string? Valor(HttpResponseMessage resposta, string nome) =>
        Linha(resposta, nome)?.Split(';')[0][(nome.Length + 1)..];

    public static bool TemAtributo(string linha, string atributo) =>
        linha.Split(';').Select(p => p.Trim()).Any(p => p.Equals(atributo, StringComparison.OrdinalIgnoreCase));
}

public static class Estado
{
    public static void Esperado(HttpStatusCode esperado, HttpResponseMessage resposta) =>
        Assert.True(esperado == resposta.StatusCode,
            $"Esperava {(int)esperado}, veio {(int)resposta.StatusCode}: {resposta.Content.ReadAsStringAsync().Result}");
}
