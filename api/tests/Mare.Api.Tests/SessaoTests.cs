using System.Net;
using Mare.Api.Tests.Infra;
using Mare.Infra.Dados.Semente;
using Microsoft.EntityFrameworkCore;

namespace Mare.Api.Tests;

[Collection(ColecaoApi.Nome)]
public class SessaoTests(FabricaComBanco fabrica)
{
    [Fact]
    public async Task Login_do_gestor_abre_a_sessao_e_diz_quem_e()
    {
        using var cliente = fabrica.NovoCliente();
        var resposta = await cliente.EntrarComoGestorAsync();
        Estado.Esperado(HttpStatusCode.OK, resposta);

        var sessao = await ClienteMare.JsonAsync(await cliente.GetAsync("/api/sessao"));
        Assert.Equal("gestor", sessao["papel"]!.GetValue<string>());
        Assert.Equal(OrganizacoesDemonstracao.GestaoId, sessao["organizacao"]!["id"]!.GetValue<string>());
        Assert.Equal(OrganizacoesDemonstracao.GestaoNome, sessao["organizacao"]!["nome"]!.GetValue<string>());
        Assert.Equal(ContasDemonstracao.EmailGestor, sessao["email"]!.GetValue<string>());
        Assert.False(sessao["demonstracao"]!.GetValue<bool>());
    }

    [Fact]
    public async Task Login_da_empresa_traz_o_papel_e_a_organizacao()
    {
        using var cliente = fabrica.NovoCliente();
        var sessao = await ClienteMare.JsonAsync(await cliente.EntrarComoEmpresaAsync());
        Assert.Equal("empresa", sessao["papel"]!.GetValue<string>());
        Assert.Equal("Empresa com condicionante ambiental", sessao["organizacao"]!["nome"]!.GetValue<string>());
    }

    [Fact]
    public async Task Cookie_de_sessao_e_HttpOnly_Secure_e_SameSite_Strict()
    {
        using var cliente = fabrica.NovoCliente();
        var resposta = await cliente.EntrarComoGestorAsync();

        var sessao = Cookies.Linha(resposta, "mare.sessao");
        Assert.NotNull(sessao);
        Assert.True(Cookies.TemAtributo(sessao, "httponly"));
        Assert.True(Cookies.TemAtributo(sessao, "secure"));
        Assert.True(Cookies.TemAtributo(sessao, "samesite=strict"));

        // O XSRF-TOKEN é legível pelo front (sem HttpOnly), mas também Secure e Strict.
        var xsrf = Cookies.Linha(resposta, "XSRF-TOKEN");
        Assert.NotNull(xsrf);
        Assert.False(Cookies.TemAtributo(xsrf, "httponly"));
        Assert.True(Cookies.TemAtributo(xsrf, "secure"));
        Assert.True(Cookies.TemAtributo(xsrf, "samesite=strict"));
    }

    [Fact]
    public async Task Senha_errada_e_email_inexistente_tem_a_mesma_resposta()
    {
        using var cliente = fabrica.NovoCliente();
        var senhaErrada = await cliente.EntrarAsync(ContasDemonstracao.EmailGestor, "senha-errada-123");
        var semConta = await cliente.EntrarAsync("ninguem@mare.example", "senha-errada-123");

        Estado.Esperado(HttpStatusCode.Unauthorized, senhaErrada);
        Estado.Esperado(HttpStatusCode.Unauthorized, semConta);
        Assert.Equal(await ClienteMare.MensagemAsync(senhaErrada), await ClienteMare.MensagemAsync(semConta));
        Assert.Null(Cookies.Linha(senhaErrada, "mare.sessao"));
    }

    [Fact]
    public async Task Login_sem_email_ou_senha_responde_422()
    {
        using var cliente = fabrica.NovoCliente();
        var resposta = await cliente.EntrarAsync("", "");
        Estado.Esperado(HttpStatusCode.UnprocessableEntity, resposta);
        Assert.Equal("Preencha o e-mail e a senha.", await ClienteMare.MensagemAsync(resposta));
    }

    [Fact]
    public async Task Sem_sessao_GET_sessao_responde_401_com_mensagem()
    {
        using var cliente = fabrica.NovoCliente();
        var resposta = await cliente.GetAsync("/api/sessao");
        Estado.Esperado(HttpStatusCode.Unauthorized, resposta);
        Assert.False(string.IsNullOrWhiteSpace(await ClienteMare.MensagemAsync(resposta)));
    }

    [Fact]
    public async Task Sair_encerra_a_sessao()
    {
        using var cliente = fabrica.NovoCliente();
        await cliente.EntrarComoGestorAsync();
        Estado.Esperado(HttpStatusCode.NoContent, await cliente.SairAsync());
        Estado.Esperado(HttpStatusCode.Unauthorized, await cliente.GetAsync("/api/sessao"));
        Estado.Esperado(HttpStatusCode.Unauthorized, await cliente.GetAsync("/api/gestor"));

        // O token novo entregue no logout serve para entrar de novo sem recarregar.
        Estado.Esperado(HttpStatusCode.OK, await cliente.EntrarComoEmpresaAsync());
    }

    [Fact]
    public async Task Sair_sem_sessao_responde_401()
    {
        using var cliente = fabrica.NovoCliente();
        await cliente.BuscarTokenAsync();
        Estado.Esperado(HttpStatusCode.Unauthorized, await cliente.SairAsync());
    }

    [Fact]
    public async Task Login_sem_token_antiforgery_responde_400_e_nao_abre_sessao()
    {
        using var cliente = fabrica.NovoCliente();
        var resposta = await cliente.EntrarAsync(ContasDemonstracao.EmailGestor, FabricaComBanco.SenhaDemo, comToken: false);
        Estado.Esperado(HttpStatusCode.BadRequest, resposta);
        Assert.Null(Cookies.Linha(resposta, "mare.sessao"));
        Estado.Esperado(HttpStatusCode.Unauthorized, await cliente.GetAsync("/api/sessao"));
    }

    [Fact]
    public async Task Sair_sem_token_antiforgery_responde_400_e_mantem_a_sessao()
    {
        using var cliente = fabrica.NovoCliente();
        await cliente.EntrarComoGestorAsync();
        Estado.Esperado(HttpStatusCode.BadRequest, await cliente.SairAsync(comToken: false));
        Estado.Esperado(HttpStatusCode.OK, await cliente.GetAsync("/api/sessao"));
    }

    [Fact]
    public async Task Senha_fica_so_no_hash_do_Identity()
    {
        await using var db = fabrica.Contexto(new Mare.Dominio.Abstracoes.ContextoSemUsuario());
        var contas = await db.Users.ToListAsync();
        Assert.Equal(3, contas.Count);
        Assert.All(contas, c =>
        {
            Assert.False(string.IsNullOrEmpty(c.PasswordHash));
            Assert.DoesNotContain(FabricaComBanco.SenhaDemo, c.PasswordHash!);
        });
    }

    [Fact]
    public async Task Chaves_da_sessao_ficam_no_banco()
    {
        using var cliente = fabrica.NovoCliente();
        await cliente.EntrarComoGestorAsync();
        await using var db = fabrica.Contexto(new Mare.Dominio.Abstracoes.ContextoSemUsuario());
        Assert.True(await db.DataProtectionKeys.AnyAsync());
    }

    [Fact]
    public async Task Entrada_da_demonstracao_abre_sessao_so_de_leitura_sem_senha()
    {
        using var cliente = fabrica.NovoCliente();
        var gestor = await cliente.EntrarNaDemonstracaoAsync("gestor");
        Estado.Esperado(HttpStatusCode.OK, gestor);
        var sessao = await ClienteMare.JsonAsync(gestor);
        Assert.Equal("gestor", sessao["papel"]!.GetValue<string>());
        Assert.True(sessao["demonstracao"]!.GetValue<bool>());
        Estado.Esperado(HttpStatusCode.OK, await cliente.GetAsync("/api/gestor"));

        // Como no Apresentar: depois do gestor, a empresa.
        var empresa = await cliente.EntrarNaDemonstracaoAsync("empresa");
        Estado.Esperado(HttpStatusCode.OK, empresa);
        Assert.Equal("empresa", (await ClienteMare.JsonAsync(empresa))["papel"]!.GetValue<string>());
        Estado.Esperado(HttpStatusCode.OK, await cliente.GetAsync("/api/empresa"));
        Estado.Esperado(HttpStatusCode.Forbidden, await cliente.GetAsync("/api/gestor"));
    }

    [Fact]
    public async Task Entrada_da_demonstracao_recusa_papel_desconhecido()
    {
        using var cliente = fabrica.NovoCliente();
        Estado.Esperado(HttpStatusCode.UnprocessableEntity, await cliente.EntrarNaDemonstracaoAsync("admin"));
    }

    [Fact]
    public async Task Entrada_da_demonstracao_sem_token_responde_400()
    {
        using var cliente = fabrica.NovoCliente();
        var resposta = await cliente.EnviarAsync(HttpMethod.Post, "/api/sessao/demonstracao", new { papel = "gestor" }, comToken: false);
        Estado.Esperado(HttpStatusCode.BadRequest, resposta);
    }
}

[Collection(ColecaoSemEntradaAutomatica.Nome)]
public class EntradaAutomaticaDesligadaTests(FabricaSemEntradaAutomatica fabrica)
{
    [Fact]
    public async Task Sem_a_chave_a_entrada_da_demonstracao_nao_existe()
    {
        using var cliente = fabrica.NovoCliente();
        Estado.Esperado(HttpStatusCode.NotFound, await cliente.EntrarNaDemonstracaoAsync("gestor"));
        Estado.Esperado(HttpStatusCode.Unauthorized, await cliente.GetAsync("/api/sessao"));

        // O login com senha continua funcionando.
        Estado.Esperado(HttpStatusCode.OK, await cliente.EntrarComoGestorAsync());
    }
}

[Collection(ColecaoLimite.Nome)]
public class LimiteDeTentativasTests(FabricaLimiteBaixo fabrica)
{
    [Fact]
    public async Task Depois_do_limite_o_login_responde_429_sem_dizer_se_o_email_existe()
    {
        using var cliente = fabrica.NovoCliente();
        for (var i = 0; i < FabricaLimiteBaixo.Limite; i++)
            Estado.Esperado(HttpStatusCode.Unauthorized, await cliente.EntrarAsync(ContasDemonstracao.EmailGestor, "senha-errada-123"));

        var bloqueada = await cliente.EntrarAsync(ContasDemonstracao.EmailGestor, FabricaComBanco.SenhaDemo);
        Estado.Esperado(HttpStatusCode.TooManyRequests, bloqueada);
        Assert.Equal("Muitas tentativas. Espere um minuto e tente de novo.", await ClienteMare.MensagemAsync(bloqueada));
        Assert.True(bloqueada.Headers.Contains("Retry-After"));
        Assert.Null(Cookies.Linha(bloqueada, "mare.sessao"));
    }
}

[Collection(ColecaoLimite.Nome)]
public class LimiteDaDemonstracaoTests(FabricaLimiteBaixo fabrica)
{
    [Fact]
    public async Task Entrada_da_demonstracao_tem_limite_proprio_mais_folgado_que_o_login()
    {
        // Uma plateia inteira pode sair pelo mesmo IP: a demo não esbarra no limite do login.
        using var cliente = fabrica.NovoCliente();
        for (var i = 0; i < FabricaLimiteBaixo.Limite + 2; i++)
            Estado.Esperado(HttpStatusCode.OK, await cliente.EntrarNaDemonstracaoAsync(i % 2 == 0 ? "gestor" : "empresa"));
    }
}

[Collection(ColecaoAtrasDeProxy.Nome)]
public class LimiteAtrasDeProxyTests(FabricaAtrasDeProxy fabrica)
{
    private const string SaidaVercel = "54.20.205.177";

    [Fact]
    public async Task Pela_Vercel_o_limite_conta_por_pessoa_e_nao_pelo_ip_da_Vercel()
    {
        using var ana = fabrica.ClientePelaVercel("198.51.100.10", SaidaVercel);
        using var bia = fabrica.ClientePelaVercel("198.51.100.20", SaidaVercel);

        for (var i = 0; i < FabricaAtrasDeProxy.Limite; i++)
            Estado.Esperado(HttpStatusCode.Unauthorized, await ana.EntrarAsync(ContasDemonstracao.EmailGestor, "senha-errada-123"));
        Estado.Esperado(HttpStatusCode.TooManyRequests, await ana.EntrarAsync(ContasDemonstracao.EmailGestor, "senha-errada-123"));

        // Outra pessoa, mesma saída da Vercel: ainda pode tentar.
        Estado.Esperado(HttpStatusCode.OK, await bia.EntrarComoGestorAsync());
    }

    [Fact]
    public async Task Quem_inventa_um_ip_novo_a_cada_tentativa_esbarra_no_limite_da_borda()
    {
        const string ipReal = "203.0.113.50";
        for (var i = 0; i < FabricaAtrasDeProxy.LimiteBorda; i++)
        {
            using var c = fabrica.ClienteDiretoInventando(ipReal, $"192.0.2.{i + 1}");
            Estado.Esperado(HttpStatusCode.Unauthorized, await c.EntrarAsync(ContasDemonstracao.EmailEmpresa, "senha-errada-123"));
        }

        using var ultima = fabrica.ClienteDiretoInventando(ipReal, "192.0.2.200");
        Estado.Esperado(HttpStatusCode.TooManyRequests, await ultima.EntrarAsync(ContasDemonstracao.EmailEmpresa, FabricaComBanco.SenhaDemo));
    }
}
