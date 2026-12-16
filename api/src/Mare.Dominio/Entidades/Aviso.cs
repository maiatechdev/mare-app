namespace Mare.Dominio.Entidades;

/// <summary>Aviso enviado à comunidade.</summary>
public class Aviso
{
    public int Id { get; init; }
    public DateOnly Data { get; set; }
    public required string Texto { get; set; }
}
