using Mare.Dominio.Entidades;

namespace Mare.Dominio.Abstracoes;

/// <summary>
/// Quem faz a requisição, lido só da sessão no servidor. É a base do isolamento: os filtros
/// globais do banco usam este contexto para decidir o que cada organização enxerga.
/// Sem usuário (requisição anônima, seed, tarefas internas), nada restrito é visível.
/// </summary>
public interface IContextoUsuario
{
    string? UsuarioId { get; }

    string? OrganizacaoId { get; }

    Papel? Papel { get; }

    bool Autenticado => UsuarioId is not null && OrganizacaoId is not null && Papel is not null;
}

/// <summary>Ninguém logado. Padrão fora de uma requisição HTTP.</summary>
public sealed class ContextoSemUsuario : IContextoUsuario
{
    public string? UsuarioId => null;
    public string? OrganizacaoId => null;
    public Papel? Papel => null;
}
