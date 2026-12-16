using Mare.Infra.Dados;

namespace Mare.Api.Seguranca;

/// <summary>
/// Entrada automática da demonstração (botão Apresentar): abre a sessão da conta de demonstração
/// de um papel sem senha, para a senha não ir parar no JavaScript publicado. Só existe em
/// Development e Demonstracao, com <c>Demonstracao:EntradaAutomatica=true</c>. A sessão aberta
/// assim é só de leitura.
/// </summary>
public static class EntradaDemonstracao
{
    public const string MensagemSoLeitura =
        "Na demonstração os avisos não são gravados. Entre com uma conta de gestor para enviar avisos.";

    public static bool Ligada(IHostEnvironment ambiente, IConfiguration configuracao) =>
        (ambiente.IsDevelopment() || ambiente.IsEnvironment(PreparacaoBanco.AmbienteDemonstracao))
        && string.Equals(configuracao["Demonstracao:EntradaAutomatica"], "true", StringComparison.OrdinalIgnoreCase);
}
