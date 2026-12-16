namespace Mare.Dominio.Entidades;

/// <summary>Repasse da Rede Segura para a colônia, pago com parte da mensalidade de um contrato.</summary>
public class Repasse
{
    public int Id { get; init; }
    public int ContratoId { get; init; }
    public Contrato? Contrato { get; init; }
    public DateOnly Data { get; set; }
    public required string Motivo { get; set; }
    public decimal Valor { get; set; }

    /// <summary>"pago" ou "proposto à colônia".</summary>
    public required string Status { get; set; }
}
