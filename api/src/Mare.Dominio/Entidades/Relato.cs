using Mare.Dominio.Regras;

namespace Mare.Dominio.Entidades;

/// <summary>
/// Relato de erosão validado. Nunca guarda quem relatou: nem nome, nem telefone.
/// A nota é sempre a soma dos fatores, nunca um valor gravado à parte.
/// </summary>
public class Relato
{
    /// <summary>Identificador do registro na trilha de auditoria (ex.: R-1A2B3C4D).</summary>
    public required string Id { get; init; }

    public int PontoId { get; init; }
    public Ponto? Ponto { get; init; }
    public required string MareId { get; init; }
    public MareGrande? Mare { get; init; }

    public DateOnly Data { get; init; }
    public TimeOnly Hora { get; init; }
    public required string Texto { get; init; }
    public Gravidade Gravidade { get; init; }

    /// <summary>"audio", "foto", "localizacao".</summary>
    public string[] Midia { get; init; } = [];

    public int DistanciaM { get; init; }
    public double MareAlturaM { get; init; }
    public double OndaM { get; init; }
    public int Vizinhos { get; init; }

    public required Fatores Fatores { get; init; }

    public int Nota => Fatores.Nota;
}
