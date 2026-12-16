using Mare.Dominio.Entidades;
using Mare.Infra.Identidade;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace Mare.Infra.Dados.Semente;

/// <summary>
/// Contas fictícias da demonstração. Os e-mails usam o domínio reservado <c>.example</c>, que não
/// existe. A senha vem de <c>Banco:SenhaDemonstracao</c> (user secrets ou variável de ambiente).
/// </summary>
public static class ContasDemonstracao
{
    public const string EmailGestor = "gestor@mare.example";
    public const string EmailEmpresa = "empresa@mare.example";
    public const string EmailEmpresaSemContrato = "outra.empresa@mare.example";

    public sealed record Conta(string Email, string Nome, string OrganizacaoId, Papel Papel);

    public static readonly IReadOnlyList<Conta> Todas =
    [
        new(EmailGestor, "Gestor (demonstração)", OrganizacoesDemonstracao.GestaoId, Papel.Gestor),
        new(EmailEmpresa, "Empresa do Trecho Pituba (demonstração)", OrganizacoesDemonstracao.EmpresaT1Id, Papel.Empresa),
        new(EmailEmpresaSemContrato, "Outra empresa (demonstração)", OrganizacoesDemonstracao.EmpresaSemContratoId, Papel.Empresa),
    ];

    /// <summary>A conta que a entrada automática da demo usa para cada papel.</summary>
    public static string EmailDaDemo(Papel papel) => papel == Papel.Gestor ? EmailGestor : EmailEmpresa;

    /// <summary>
    /// Cria as contas que ainda não existem. A senha passa pelo hash do Identity e nunca fica
    /// gravada em texto. Devolve quantas criou.
    /// </summary>
    public static async Task<int> CriarAsync(MareDbContext db, UserManager<Usuario> contas, string senha, CancellationToken ct = default)
    {
        var existentes = await db.Users.Select(u => u.Email).ToListAsync(ct);
        var criadas = 0;
        foreach (var c in Todas.Where(c => !existentes.Contains(c.Email)))
        {
            var usuario = new Usuario
            {
                UserName = c.Email,
                Email = c.Email,
                EmailConfirmed = true,
                Nome = c.Nome,
                OrganizacaoId = c.OrganizacaoId,
                Papel = c.Papel,
            };
            var resultado = await contas.CreateAsync(usuario, senha);
            if (!resultado.Succeeded)
                throw new InvalidOperationException(
                    $"Não foi possível criar a conta {c.Email}: {string.Join(" ", resultado.Errors.Select(e => e.Code))}");
            criadas++;
        }
        return criadas;
    }
}
