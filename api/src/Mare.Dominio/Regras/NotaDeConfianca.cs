namespace Mare.Dominio.Regras;

/// <summary>Como o relato se compara com o histórico do ponto fixo.</summary>
public enum Historico
{
    SemHistorico,
    Coerente,
    Contradiz,
}

public enum FaixaNota
{
    Alta,
    Media,
    EmRevisao,
}

/// <summary>Os cinco fatores da nota de confiança. A nota é a soma, de 0 a 100.</summary>
public sealed record Fatores(int Localizacao, int Mare, int Onda, int Vizinhos, int Historico)
{
    public int Nota => Localizacao + Mare + Onda + Vizinhos + Historico;
}

/// <summary>
/// Nota de confiança de 0 a 100, a mesma regra de <c>src/lib/modelo.js</c>.
/// </summary>
public static class NotaDeConfianca
{
    public const int MaximoLocalizacao = 20;
    public const int MaximoMare = 25;
    public const int MaximoOnda = 20;
    public const int MaximoVizinhos = 20;
    public const int MaximoHistorico = 15;
    public const int PontosPorVizinho = 7;

    /// <summary>Até 300 m do ponto fixo: 20; até 1 km: 12; mais longe: 4.</summary>
    public static int Localizacao(double distanciaM) =>
        distanciaM <= 300 ? 20 : distanciaM <= 1000 ? 12 : 4;

    /// <summary>Maré de 2,2 m ou mais: 25; de 1,8 a 2,2 m: 15; abaixo: 5.</summary>
    public static int Mare(double alturaM) =>
        alturaM >= 2.2 ? 25 : alturaM >= 1.8 ? 15 : 5;

    /// <summary>Onda de 1,8 m ou mais: 20; de 1,3 a 1,8 m: 14; abaixo: 6.</summary>
    public static int Onda(double alturaM) =>
        alturaM >= 1.8 ? 20 : alturaM >= 1.3 ? 14 : 6;

    /// <summary>7 por vizinho que confirmou, até 20.</summary>
    public static int Vizinhos(int confirmacoes) =>
        Math.Min(MaximoVizinhos, Math.Max(0, confirmacoes) * PontosPorVizinho);

    /// <summary>Sem histórico: 8; coerente com o recuo já registrado: 15; contradiz: 3.</summary>
    public static int PontosHistorico(Historico historico) => historico switch
    {
        Historico.Coerente => 15,
        Historico.Contradiz => 3,
        _ => 8,
    };

    public static Fatores Pontuar(double distanciaM, double mareAlturaM, double ondaM, int vizinhos, Historico historico) =>
        new(Localizacao(distanciaM), Mare(mareAlturaM), Onda(ondaM), Vizinhos(vizinhos), PontosHistorico(historico));

    /// <summary>75 ou mais: confiança alta; de 50 a 74: média; abaixo de 50: em revisão.</summary>
    public static FaixaNota FaixaDe(int nota) =>
        nota >= 75 ? FaixaNota.Alta : nota >= 50 ? FaixaNota.Media : FaixaNota.EmRevisao;
}
