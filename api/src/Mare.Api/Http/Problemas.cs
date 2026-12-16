namespace Mare.Api.Http;

/// <summary>Atalhos para responder ProblemDetails com o campo <c>mensagem</c>.</summary>
public static class Problemas
{
    public static IResult Com(int status, string? mensagem = null) =>
        Results.Problem(statusCode: status, extensions: new Dictionary<string, object?>
        {
            ["mensagem"] = mensagem ?? MensagensPadrao.Para(status),
        });

    /// <summary>Escreve o ProblemDetails direto na resposta (para middlewares e eventos do cookie).</summary>
    public static Task EscreverAsync(HttpContext contexto, int status, string? mensagem = null) =>
        Com(status, mensagem).ExecuteAsync(contexto);
}
