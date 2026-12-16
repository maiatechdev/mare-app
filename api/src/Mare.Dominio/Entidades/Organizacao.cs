namespace Mare.Dominio.Entidades;

public class Organizacao
{
    public required string Id { get; init; }
    public required string Nome { get; set; }
    public TipoOrganizacao Tipo { get; set; }
}
