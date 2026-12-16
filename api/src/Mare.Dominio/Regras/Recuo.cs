namespace Mare.Dominio.Regras;

public enum StatusPonto
{
    Estavel,
    Atencao,
    Critico,
}

/// <summary>
/// Status do ponto fixo pelo recuo acumulado da costa, em metros.
/// Crítico com 4 m ou mais, atenção de 2 a 4 m, estável abaixo de 2 m.
/// </summary>
public static class Recuo
{
    public const double LimiarCritico = 4;
    public const double LimiarAtencao = 2;

    public static StatusPonto StatusDe(double metros) =>
        metros >= LimiarCritico ? StatusPonto.Critico
        : metros >= LimiarAtencao ? StatusPonto.Atencao
        : StatusPonto.Estavel;

    /// <summary>Status pelo último valor da série de recuo (um valor por maré grande).</summary>
    public static StatusPonto StatusAtual(IReadOnlyList<double> serie) =>
        StatusDe(serie.Count == 0 ? 0 : serie[^1]);
}
