using Mare.Dominio.Entidades;
using Microsoft.AspNetCore.Identity;

namespace Mare.Infra.Identidade;

/// <summary>
/// Conta do ASP.NET Core Identity (a senha fica só no hash do Identity), ligada a uma
/// organização. O papel acompanha o tipo da organização: gestão tem gestor, empresa tem empresa.
/// </summary>
public class Usuario : IdentityUser
{
    public required string Nome { get; set; }
    public required string OrganizacaoId { get; set; }
    public Organizacao? Organizacao { get; set; }
    public Papel Papel { get; set; }
}

/// <summary>Claims que a M.A.R.E grava no cookie de sessão, além do id e do papel.</summary>
public static class Reivindicacoes
{
    public const string Organizacao = "mare:organizacao";

    /// <summary>Sessão aberta pela entrada automática da demonstração: só leitura.</summary>
    public const string Demonstracao = "mare:demonstracao";
}
