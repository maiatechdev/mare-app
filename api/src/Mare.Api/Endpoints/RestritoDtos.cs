using System.Text.Json.Serialization;

namespace Mare.Api.Endpoints;

// Formatos das rotas com sessão. Os blocos seguem os arquivos de src/data: territorios.json
// (com o contrato), avisos.json e rede-segura.json.

public sealed record SessaoDto(string Nome, string Email, string Papel, OrganizacaoDto Organizacao, bool Demonstracao);

public sealed record OrganizacaoDto(string Id, string Nome);

public sealed record GestorDto(RelatosDto Relatos, AvisosDto Avisos, TerritoriosDto Territorios);

public sealed record AvisosDto(IReadOnlyList<AvisoDto> Avisos);

public sealed record AvisoDto(DateOnly Data, string Texto);

public sealed record NovoAvisoDto(string? Texto);

public sealed record EmpresaDto(TerritoriosDto Territorios, RedeSeguraDto RedeSegura);

public sealed record TerritorioDaEmpresaDto(TerritorioDto Territorio, IReadOnlyList<RepasseDto> Repasses);

public sealed record TerritoriosDto(IReadOnlyList<TerritorioDto> Territorios);

/// <summary>Território com o contrato, quando há um e quem pergunta pode vê-lo.</summary>
public sealed record TerritorioDto(
    string Id,
    string Nome,
    string Descricao,
    double ExtensaoKm,
    string Status,
    [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] ContratoDto? Contrato,
    IReadOnlyList<double[]> Linha);

public sealed record ContratoDto(string Cliente, string Condicionante, DateOnly Inicio, decimal Mensal, int RedeSeguraPercentual);

public sealed record RedeSeguraDto(IReadOnlyList<RepasseDto> Repasses);

public sealed record RepasseDto(DateOnly Data, string Territorio, string Motivo, decimal Valor, string Status);
