namespace Mare.Api.Http;

/// <summary>
/// Mensagem padrão do campo <c>mensagem</c> por código HTTP: diz o que fazer, em português.
/// Cada rota pode trocar por uma mensagem mais específica.
/// </summary>
public static class MensagensPadrao
{
    public static string Para(int status) => status switch
    {
        StatusCodes.Status400BadRequest => "Confira os dados enviados e tente de novo.",
        StatusCodes.Status401Unauthorized => "Entre com sua conta para continuar.",
        StatusCodes.Status403Forbidden => "Sua conta não tem acesso a esta área.",
        StatusCodes.Status404NotFound => "Não encontramos este item ou você não tem acesso a ele.",
        StatusCodes.Status405MethodNotAllowed => "Esta ação não está disponível neste endereço.",
        StatusCodes.Status422UnprocessableEntity => "Confira os campos destacados.",
        StatusCodes.Status429TooManyRequests => "Muitas tentativas. Espere um minuto e tente de novo.",
        _ when status >= 500 => "Algo deu errado do nosso lado. Tente de novo em alguns minutos.",
        _ => "Não foi possível concluir a ação. Tente de novo.",
    };
}
