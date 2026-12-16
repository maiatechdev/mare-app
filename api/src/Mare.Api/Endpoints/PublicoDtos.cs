using System.Text.Json.Serialization;

namespace Mare.Api.Endpoints;

// Formato de GET /api/publico. Cada bloco tem a forma do arquivo de src/data de mesmo nome
// (ver "Esquema de dados" no README), para o front trocar os JSON pela API sem mudar as telas.
// Os nomes saem em snake_case (JsonNamingPolicy.SnakeCaseLower, em Program.cs).

public sealed record PublicoDto(PontosDto Pontos, RelatosDto Relatos, MaresDto Mares, TerritoriosPublicosDto Territorios);

public sealed record PontosDto(LimiaresDto LimiaresM, IReadOnlyList<PontoDto> Pontos);

public sealed record LimiaresDto(double Critico, double Atencao);

public sealed record PontoDto(
    int Id,
    string Nome,
    string Praia,
    string? Trecho,
    double Lat,
    double Lon,
    [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] string? CasoReal,
    IReadOnlyList<double> Recuo);

public sealed record RelatosDto(IReadOnlyList<RelatoDto> Relatos);

/// <summary>Relato como sai para qualquer pessoa. Nenhum campo identifica quem relatou.</summary>
public sealed record RelatoDto(
    string Id,
    int Ponto,
    string Mare,
    DateOnly Data,
    string Hora,
    string Texto,
    int Gravidade,
    IReadOnlyList<string> Midia,
    int DistanciaM,
    double MareAlturaM,
    double OndaM,
    int Vizinhos,
    FatoresDto Fatores,
    int Nota);

public sealed record FatoresDto(int Localizacao, int Mare, int Onda, int Vizinhos, int Historico);

public sealed record MaresDto(IReadOnlyList<MareDto> MaresGrandes, ProximaMareDto? Proxima);

public sealed record MareDto(string Id, DateOnly Data, string Preamar, double AlturaM);

public sealed record ProximaMareDto(
    DateOnly Data,
    string Preamar,
    double AlturaM,
    [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] string? Lua);

public sealed record TerritoriosPublicosDto(IReadOnlyList<TerritorioPublicoDto> Territorios);

/// <summary>Território como sai para qualquer pessoa: sem contrato, cliente nem valores.</summary>
public sealed record TerritorioPublicoDto(
    string Id,
    string Nome,
    string Descricao,
    double ExtensaoKm,
    string Status,
    IReadOnlyList<double[]> Linha);
