using System.Globalization;
using Mare.Dominio.Entidades;

namespace Mare.Api.Endpoints;

/// <summary>Conversões das entidades para o formato dos JSON do front.</summary>
internal static class Formatos
{
    public static string Hora(TimeOnly hora) => hora.ToString("HH:mm", CultureInfo.InvariantCulture);

    public static string Status(StatusTerritorio status) => status switch
    {
        StatusTerritorio.Contratado => "contratado",
        _ => "disponivel",
    };

    public static string Papel(Papel papel) => papel switch
    {
        Dominio.Entidades.Papel.Gestor => "gestor",
        _ => "empresa",
    };

    /// <summary>Tira os zeros da escala do banco: 7500.00 sai como 7500, como no JSON do front.</summary>
    public static decimal Valor(decimal valor) => valor / 1.000000000000000000000000000000000m;

    public static RelatoDto Relato(Relato r) => new(
        r.Id, r.PontoId, r.MareId, r.Data, Hora(r.Hora), r.Texto, (int)r.Gravidade, r.Midia,
        r.DistanciaM, r.MareAlturaM, r.OndaM, r.Vizinhos,
        new FatoresDto(r.Fatores.Localizacao, r.Fatores.Mare, r.Fatores.Onda, r.Fatores.Vizinhos, r.Fatores.Historico),
        r.Nota);

    public static TerritorioDto Territorio(Territorio t, Contrato? c) => new(
        t.Id, t.Nome, t.Descricao, t.ExtensaoKm, Status(t.Status),
        c is null ? null : new ContratoDto(c.Organizacao!.Nome, c.Condicionante, c.Inicio, Valor(c.Mensal), c.RedeSeguraPercentual),
        t.Linha);

    public static RepasseDto Repasse(Repasse r) =>
        new(r.Data, r.Contrato!.TerritorioId, r.Motivo, Valor(r.Valor), r.Status);
}
