namespace Mare.Dominio.Entidades;

/// <summary>Ponto fixo na beira da costa, com o recuo acumulado medido a cada maré grande.</summary>
public class Ponto
{
    public int Id { get; init; }
    public required string Nome { get; set; }
    public required string Praia { get; set; }

    /// <summary>Território do ponto, ou nenhum (ponto fora dos trechos).</summary>
    public string? TerritorioId { get; set; }
    public Territorio? Territorio { get; set; }

    public double Lat { get; set; }
    public double Lon { get; set; }

    /// <summary>Caso real documentado no ponto, com a fonte.</summary>
    public string? CasoReal { get; set; }

    public List<RecuoPorMare> Recuos { get; init; } = [];
}

/// <summary>Recuo acumulado da costa no ponto, em metros, na maré grande indicada.</summary>
public class RecuoPorMare
{
    public int PontoId { get; init; }
    public required string MareId { get; init; }
    public MareGrande? Mare { get; init; }
    public double Metros { get; set; }
}
