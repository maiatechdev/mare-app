using System.Text.Json;
using Mare.Api.Endpoints;
using Mare.Api.Http;
using Mare.Api.Seguranca;
using Mare.Dominio.Abstracoes;
using Mare.Infra;
using Mare.Infra.Dados;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddProblemDetails(opcoes =>
    opcoes.CustomizeProblemDetails = contexto =>
    {
        var status = contexto.ProblemDetails.Status ?? contexto.HttpContext.Response.StatusCode;
        contexto.ProblemDetails.Extensions.TryAdd("mensagem", MensagensPadrao.Para(status));
    });

// O mesmo formato dos JSON do front: distancia_m, mare_altura_m, rede_segura_percentual...
builder.Services.ConfigureHttpJsonOptions(opcoes =>
    opcoes.SerializerOptions.PropertyNamingPolicy = JsonNamingPolicy.SnakeCaseLower);

builder.Services.AddSingleton(TimeProvider.System);
builder.Services.AddHttpContextAccessor();
// Antes do AddInfra: o contexto do usuário vem do cookie de sessão, não do padrão "sem usuário".
builder.Services.AddScoped<IContextoUsuario, ContextoUsuarioHttp>();
builder.Services.AddInfra(builder.Configuration);
builder.Services.AddSessaoEmCookie();
builder.Services.AddAntiforgeryMare();
builder.Services.AddLimiteDeTentativas(builder.Configuration);
builder.Services.AddProxyConfiavel(builder.Configuration);

var app = builder.Build();

// Migrations na inicialização; seed de demonstração só em Development e Demonstracao,
// com Banco:SeedDemonstracao=true.
await PreparacaoBanco.PrepararAsync(app.Services);

// Primeiro de tudo: o esquema e o IP do cliente vêm dos proxies confiáveis (Proxy:Saltos).
var atrasDeProxy = Proxy.Saltos(app.Configuration) is not null;
// Diagnóstico temporário: devolve a quem chama os cabeçalhos de encaminhamento que chegaram.
app.Use(async (contexto, proximo) =>
{
    if (contexto.Request.Path != "/saude/proxy" && contexto.Request.Path != "/api/diagnostico-proxy") { await proximo(contexto); return; }
    var h = contexto.Request.Headers;
    await contexto.Response.WriteAsJsonAsync(new
    {
        xff = h["X-Forwarded-For"].ToString(),
        xfp = h["X-Forwarded-Proto"].ToString(),
        real = h["X-Real-IP"].ToString(),
        cf = h["CF-Connecting-IP"].ToString(),
        tci = h["True-Client-IP"].ToString(),
        remoto = contexto.Connection.RemoteIpAddress?.ToString(),
    });
});
if (atrasDeProxy) app.UseForwardedHeaders();

app.UseExceptionHandler();
app.UseStatusCodePages();

if (!app.Environment.IsDevelopment())
{
    app.UseHsts();
    // Atrás da Render, a borda já redireciona HTTP para HTTPS; redirecionar aqui também
    // quebraria a verificação de saúde, que chega por HTTP dentro da rede da Render.
    if (!atrasDeProxy) app.UseHttpsRedirection();
}

app.UseCabecalhosSeguranca();
app.UseRouting();
app.UseRateLimiter();
app.UseAuthentication();
app.UseAntiforgeryGlobal();
app.UseAuthorization();

// Verificação de saúde para a hospedagem. Fora de /api: não faz parte do contrato do front.
app.MapGet("/saude", () => Results.Ok(new { status = "ok" })).AllowAnonymous();
app.MapPublico();
app.MapSessao();
app.MapGestor();
app.MapEmpresa();

// Endereço que não existe: 404 para todo mundo. Sem esta rota, a exigência de sessão por padrão
// responderia 401 e daria a entender que o endereço existe.
app.MapFallback(() => Problemas.Com(StatusCodes.Status404NotFound)).AllowAnonymous();

await app.RunAsync();

/// <summary>Exposto para os testes de integração (WebApplicationFactory).</summary>
public partial class Program;
