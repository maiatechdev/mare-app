using System.Text.Json;
using Mare.Api.Endpoints;
using Mare.Api.Http;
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

builder.Services.AddInfra(builder.Configuration);

var app = builder.Build();

// Migrations na inicialização; seed de demonstração só em Development e Demonstracao,
// com Banco:SeedDemonstracao=true.
await PreparacaoBanco.PrepararAsync(app.Services);

app.UseExceptionHandler();
app.UseStatusCodePages();

if (!app.Environment.IsDevelopment()) app.UseHsts();

app.UseCabecalhosSeguranca();

// Verificação de saúde para a hospedagem. Fora de /api: não faz parte do contrato do front.
app.MapGet("/saude", () => Results.Ok(new { status = "ok" }));
app.MapPublico();

await app.RunAsync();

/// <summary>Exposto para os testes de integração (WebApplicationFactory).</summary>
public partial class Program;
