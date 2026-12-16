using System.Net;
using Mare.Api.Tests.Infra;
using Mare.Dominio.Entidades;
using Mare.Infra.Dados.Semente;
using Microsoft.EntityFrameworkCore;

namespace Mare.Api.Tests;

/// <summary>POST /api/gestor/avisos, num banco só destes testes.</summary>
[Collection(ColecaoEscrita.Nome)]
public class AvisosTests(FabricaEscrita fabrica)
{
    private static readonly Como Gestor = new("gestor", OrganizacoesDemonstracao.GestaoId, Papel.Gestor);

    private async Task<int> TotalDeAvisosAsync()
    {
        await using var db = fabrica.Contexto(Gestor);
        return await db.Avisos.CountAsync();
    }

    [Fact]
    public async Task Gestor_grava_aviso_e_ele_aparece_primeiro()
    {
        using var cliente = fabrica.NovoCliente();
        await cliente.EntrarComoGestorAsync();
        var resposta = await cliente.EnviarAsync(HttpMethod.Post, "/api/gestor/avisos", new { texto = "  Aviso de teste para a Pituba  " });
        Estado.Esperado(HttpStatusCode.Created, resposta);

        var criado = await ClienteMare.JsonAsync(resposta);
        Assert.Equal("Aviso de teste para a Pituba", criado["texto"]!.GetValue<string>());
        Assert.Matches(@"^\d{4}-\d{2}-\d{2}$", criado["data"]!.GetValue<string>());

        var gestor = await ClienteMare.JsonAsync(await cliente.GetAsync("/api/gestor"));
        Assert.Equal("Aviso de teste para a Pituba", gestor["avisos"]!["avisos"]![0]!["texto"]!.GetValue<string>());
    }

    [Fact]
    public async Task Sem_token_antiforgery_responde_400_e_nao_grava_nada()
    {
        using var cliente = fabrica.NovoCliente();
        await cliente.EntrarComoGestorAsync();
        var antes = await TotalDeAvisosAsync();

        var resposta = await cliente.EnviarAsync(HttpMethod.Post, "/api/gestor/avisos", new { texto = "Sem token" }, comToken: false);
        Estado.Esperado(HttpStatusCode.BadRequest, resposta);
        Assert.Equal("Sua sessão expirou. Recarregue a página e tente de novo.", await ClienteMare.MensagemAsync(resposta));
        Assert.Equal(antes, await TotalDeAvisosAsync());
    }

    [Fact]
    public async Task Token_de_outra_pessoa_tambem_responde_400()
    {
        using var outro = fabrica.NovoCliente();
        await outro.BuscarTokenAsync();

        using var cliente = fabrica.NovoCliente();
        await cliente.EntrarComoGestorAsync();
        var antes = await TotalDeAvisosAsync();

        var requisicao = new HttpRequestMessage(HttpMethod.Post, "/api/gestor/avisos")
        {
            Content = System.Net.Http.Json.JsonContent.Create(new { texto = "Token trocado" }),
        };
        requisicao.Headers.Add("X-XSRF-TOKEN", outro.TokenXsrf);
        Estado.Esperado(HttpStatusCode.BadRequest, await cliente.Http.SendAsync(requisicao));
        Assert.Equal(antes, await TotalDeAvisosAsync());
    }

    [Theory]
    [InlineData("")]
    [InlineData("   ")]
    [InlineData(null)]
    public async Task Aviso_vazio_responde_422(string? texto)
    {
        using var cliente = fabrica.NovoCliente();
        await cliente.EntrarComoGestorAsync();
        var antes = await TotalDeAvisosAsync();
        var resposta = await cliente.EnviarAsync(HttpMethod.Post, "/api/gestor/avisos", new { texto });
        Estado.Esperado(HttpStatusCode.UnprocessableEntity, resposta);
        Assert.Equal("Escreva o texto do aviso.", await ClienteMare.MensagemAsync(resposta));
        Assert.Equal(antes, await TotalDeAvisosAsync());
    }

    [Fact]
    public async Task Aviso_longo_demais_responde_422()
    {
        using var cliente = fabrica.NovoCliente();
        await cliente.EntrarComoGestorAsync();
        var resposta = await cliente.EnviarAsync(HttpMethod.Post, "/api/gestor/avisos", new { texto = new string('a', 501) });
        Estado.Esperado(HttpStatusCode.UnprocessableEntity, resposta);
    }

    [Fact]
    public async Task Sem_sessao_responde_401_e_empresa_403()
    {
        using var anonimo = fabrica.NovoCliente();
        await anonimo.BuscarTokenAsync();
        Estado.Esperado(HttpStatusCode.Unauthorized,
            await anonimo.EnviarAsync(HttpMethod.Post, "/api/gestor/avisos", new { texto = "Sem sessão" }));

        using var empresa = fabrica.NovoCliente();
        await empresa.EntrarComoEmpresaAsync();
        Estado.Esperado(HttpStatusCode.Forbidden,
            await empresa.EnviarAsync(HttpMethod.Post, "/api/gestor/avisos", new { texto = "Empresa" }));
    }

    [Fact]
    public async Task Sessao_da_demonstracao_nao_grava_aviso()
    {
        using var cliente = fabrica.NovoCliente();
        await cliente.EntrarNaDemonstracaoAsync("gestor");
        var antes = await TotalDeAvisosAsync();
        var resposta = await cliente.EnviarAsync(HttpMethod.Post, "/api/gestor/avisos", new { texto = "Da demonstração" });
        Estado.Esperado(HttpStatusCode.Forbidden, resposta);
        Assert.Contains("demonstração", await ClienteMare.MensagemAsync(resposta));
        Assert.Equal(antes, await TotalDeAvisosAsync());
    }
}
