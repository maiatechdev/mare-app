namespace Mare.Dominio.Entidades;

/// <summary>Assinatura de uma empresa para monitorar um território.</summary>
public class Contrato
{
    public int Id { get; init; }

    public required string TerritorioId { get; init; }
    public Territorio? Territorio { get; init; }

    /// <summary>A empresa que contratou (o "cliente").</summary>
    public required string OrganizacaoId { get; init; }
    public Organizacao? Organizacao { get; init; }

    public required string Condicionante { get; set; }
    public DateOnly Inicio { get; set; }
    public decimal Mensal { get; set; }

    /// <summary>Parte da mensalidade que vai para a colônia pela Rede Segura.</summary>
    public int RedeSeguraPercentual { get; set; }

    public List<Repasse> Repasses { get; init; } = [];
}
