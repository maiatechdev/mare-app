namespace Mare.Dominio.Regras;

/// <summary>
/// Índice de estabilidade do território: 100 é costa sem recuo, e cada metro médio de recuo
/// nos pontos fixos do trecho tira 10 pontos. <c>max(0, round(100 - média × 10))</c>.
/// </summary>
public static class IndiceTerritorio
{
    /// <param name="recuosAtuais">Recuo atual, em metros, de cada ponto fixo do trecho.</param>
    public static int Calcular(IReadOnlyCollection<double> recuosAtuais)
    {
        if (recuosAtuais.Count == 0) return 100;
        var media = recuosAtuais.Sum() / recuosAtuais.Count;
        return Math.Max(0, ArredondarComoJs(100 - media * 10));
    }

    /// <summary>
    /// Mesmo arredondamento do <c>Math.round</c> do navegador: meio para cima (66,5 vira 67).
    /// O <c>Math.Round</c> do .NET arredonda meio para o par (66,5 viraria 66) e o índice do
    /// servidor não bateria com o da tela.
    /// </summary>
    private static int ArredondarComoJs(double valor) => (int)Math.Floor(valor + 0.5);
}
