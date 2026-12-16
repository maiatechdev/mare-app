namespace Mare.Dominio.Entidades;

public enum TipoOrganizacao
{
    /// <summary>Prefeitura, Estado ou Defesa Civil.</summary>
    Gestao,

    /// <summary>Empresa com condicionante ambiental, que contrata o monitoramento de um trecho.</summary>
    Empresa,
}

/// <summary>Papel da conta. Vem da organização: gestão tem gestor, empresa tem empresa.</summary>
public enum Papel
{
    Gestor,
    Empresa,
}

public enum StatusTerritorio
{
    Disponivel,
    Contratado,
}

public enum Gravidade
{
    Leve = 0,
    Moderada = 1,
    Grave = 2,
}
