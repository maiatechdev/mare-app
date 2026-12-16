namespace Mare.Dominio.Entidades;

/// <summary>Trecho de costa monitorado, com a linha da costa (pares [lat, lon] do OSM).</summary>
public class Territorio
{
    public required string Id { get; init; }
    public required string Nome { get; set; }
    public required string Descricao { get; set; }
    public double ExtensaoKm { get; set; }
    public StatusTerritorio Status { get; set; }
    public double[][] Linha { get; set; } = [];

    /// <summary>Ordem de exibição (T1, T2, T3).</summary>
    public int Ordem { get; set; }
}
