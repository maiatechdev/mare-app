namespace Mare.Dominio.Entidades;

/// <summary>
/// Maré grande (lua nova ou cheia). É a entidade <c>Mare</c> do plano: no C# se chama
/// MareGrande para não colidir com o namespace <c>Mare</c>.
/// </summary>
public class MareGrande
{
    public required string Id { get; init; }
    public DateOnly Data { get; set; }
    public TimeOnly Preamar { get; set; }
    public double AlturaM { get; set; }

    /// <summary>"nova" ou "cheia". Hoje só a próxima maré traz a lua.</summary>
    public string? Lua { get; set; }

    /// <summary>Maré ainda por vir (a "próxima"), sem recuo medido.</summary>
    public bool Prevista { get; set; }
}
