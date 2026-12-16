using System.Globalization;
using System.Text.Json;
using Mare.Dominio.Entidades;
using Mare.Dominio.Regras;
using Microsoft.EntityFrameworkCore;

namespace Mare.Infra.Dados.Semente;

/// <summary>Organizações fictícias criadas pelo seed, para a demonstração e os testes.</summary>
public static class OrganizacoesDemonstracao
{
    public const string GestaoId = "gestao-demonstracao";
    public const string GestaoNome = "Gestão pública (demonstração)";

    /// <summary>Empresa do contrato do Trecho Pituba (o cliente do T1 em territorios.json).</summary>
    public const string EmpresaT1Id = "empresa-t1";

    /// <summary>Segunda empresa, sem contrato nenhum: prova o isolamento entre empresas.</summary>
    public const string EmpresaSemContratoId = "empresa-sem-contrato";
    public const string EmpresaSemContratoNome = "Outra empresa (demonstração, sem contrato)";
}

/// <summary>
/// Carrega no banco os dados de demonstração de <c>src/data/*.json</c>, embutidos na DLL.
/// Não grava a encenação da demo (relato do Seu Jorge, recuo novo, alerta e repasse proposto):
/// ela continua só no navegador.
/// </summary>
public static class SementeDemonstracao
{
    private static readonly JsonSerializerOptions Leitura = new()
    {
        PropertyNamingPolicy = JsonNamingPolicy.SnakeCaseLower,
        PropertyNameCaseInsensitive = false,
    };

    /// <summary>Aplica o seed se o banco estiver vazio. Devolve true se gravou algo.</summary>
    public static async Task<bool> AplicarAsync(MareDbContext db, CancellationToken ct = default)
    {
        if (await db.Territorios.IgnoreQueryFilters().AnyAsync(ct)) return false;

        var pontosJson = Ler<PontosJson>("pontos.json");
        var relatosJson = Ler<RelatosJson>("relatos.json");
        var maresJson = Ler<MaresJson>("mares.json");
        var territoriosJson = Ler<TerritoriosJson>("territorios.json");
        var redeJson = Ler<RedeSeguraJson>("rede-segura.json");
        var avisosJson = Ler<AvisosJson>("avisos.json");

        ConferirLimiares(pontosJson.LimiaresM);

        // Marés: as grandes já medidas, na ordem das datas, e a próxima, prevista.
        var mares = maresJson.MaresGrandes
            .Select(m => new MareGrande { Id = m.Id, Data = Data(m.Data), Preamar = Hora(m.Preamar), AlturaM = m.AlturaM })
            .OrderBy(m => m.Data)
            .ToList();
        var proxima = maresJson.Proxima;
        mares.Add(new MareGrande
        {
            Id = $"m{mares.Count}",
            Data = Data(proxima.Data),
            Preamar = Hora(proxima.Preamar),
            AlturaM = proxima.AlturaM,
            Lua = proxima.Lua,
            Prevista = true,
        });
        db.Mares.AddRange(mares);
        var medidas = mares.Where(m => !m.Prevista).ToList();

        var territorios = territoriosJson.Territorios.Select((t, i) => new Territorio
        {
            Id = t.Id,
            Nome = t.Nome,
            Descricao = t.Descricao,
            ExtensaoKm = t.ExtensaoKm,
            Status = t.Status == "contratado" ? StatusTerritorio.Contratado : StatusTerritorio.Disponivel,
            Linha = t.Linha,
            Ordem = i,
        }).ToList();
        db.Territorios.AddRange(territorios);

        // Pontos: o recuo de índice i é o da i-ésima maré grande medida.
        foreach (var p in pontosJson.Pontos)
        {
            if (p.Recuo.Length > medidas.Count)
                throw new InvalidOperationException($"O ponto {p.Id} tem mais valores de recuo que marés grandes medidas.");
            db.Pontos.Add(new Ponto
            {
                Id = p.Id,
                Nome = p.Nome,
                Praia = p.Praia,
                TerritorioId = p.Trecho,
                Lat = p.Lat,
                Lon = p.Lon,
                CasoReal = p.CasoReal,
                Recuos = p.Recuo.Select((metros, i) => new RecuoPorMare { PontoId = p.Id, MareId = medidas[i].Id, Metros = metros }).ToList(),
            });
        }

        // Organizações fictícias: uma gestão, a empresa de cada contrato e uma empresa sem contrato.
        db.Organizacoes.Add(new Organizacao
        {
            Id = OrganizacoesDemonstracao.GestaoId,
            Nome = OrganizacoesDemonstracao.GestaoNome,
            Tipo = TipoOrganizacao.Gestao,
        });
        db.Organizacoes.Add(new Organizacao
        {
            Id = OrganizacoesDemonstracao.EmpresaSemContratoId,
            Nome = OrganizacoesDemonstracao.EmpresaSemContratoNome,
            Tipo = TipoOrganizacao.Empresa,
        });

        var contratos = new Dictionary<string, Contrato>();
        foreach (var t in territoriosJson.Territorios.Where(t => t.Contrato is not null))
        {
            var c = t.Contrato!;
            var empresaId = t.Id == "T1" ? OrganizacoesDemonstracao.EmpresaT1Id : $"empresa-{t.Id.ToLowerInvariant()}";
            db.Organizacoes.Add(new Organizacao { Id = empresaId, Nome = c.Cliente, Tipo = TipoOrganizacao.Empresa });
            var contrato = new Contrato
            {
                TerritorioId = t.Id,
                OrganizacaoId = empresaId,
                Condicionante = c.Condicionante,
                Inicio = Data(c.Inicio),
                Mensal = c.Mensal,
                RedeSeguraPercentual = c.RedeSeguraPercentual,
            };
            contratos[t.Id] = contrato;
            db.Contratos.Add(contrato);
        }

        // Repasses já feitos. O repasse_demo é encenação e não entra.
        foreach (var r in redeJson.Repasses)
        {
            if (!contratos.TryGetValue(r.Territorio, out var contrato))
                throw new InvalidOperationException($"Repasse em {r.Territorio}, que não tem contrato.");
            contrato.Repasses.Add(new Repasse { Data = Data(r.Data), Motivo = r.Motivo, Valor = r.Valor, Status = r.Status });
        }

        // Avisos do mais antigo para o mais novo: o id crescente desempata avisos do mesmo dia.
        foreach (var a in Enumerable.Reverse(avisosJson.Avisos))
            db.Avisos.Add(new Aviso { Data = Data(a.Data), Texto = a.Texto });

        foreach (var r in relatosJson.Relatos)
        {
            var fatores = new Fatores(r.Fatores.Localizacao, r.Fatores.Mare, r.Fatores.Onda, r.Fatores.Vizinhos, r.Fatores.Historico);
            if (fatores.Nota != r.Nota)
                throw new InvalidOperationException($"A nota do relato {r.Id} ({r.Nota}) não é a soma dos fatores ({fatores.Nota}).");
            db.Relatos.Add(new Relato
            {
                Id = r.Id,
                PontoId = r.Ponto,
                MareId = r.Mare,
                Data = Data(r.Data),
                Hora = Hora(r.Hora),
                Texto = r.Texto,
                Gravidade = (Gravidade)r.Gravidade,
                Midia = r.Midia,
                DistanciaM = r.DistanciaM,
                MareAlturaM = r.MareAlturaM,
                OndaM = r.OndaM,
                Vizinhos = r.Vizinhos,
                Fatores = fatores,
            });
        }

        await db.SaveChangesAsync(ct);
        return true;
    }

    private static void ConferirLimiares(LimiaresJson limiares)
    {
        if (limiares.Critico != Recuo.LimiarCritico || limiares.Atencao != Recuo.LimiarAtencao)
            throw new InvalidOperationException("Os limiares de pontos.json não batem com as regras do domínio (Recuo).");
    }

    private static T Ler<T>(string arquivo)
    {
        var nome = $"Mare.Dados.{arquivo}";
        using var fluxo = typeof(SementeDemonstracao).Assembly.GetManifestResourceStream(nome)
            ?? throw new InvalidOperationException($"Arquivo de dados {arquivo} não está embutido em Mare.Infra.");
        return JsonSerializer.Deserialize<T>(fluxo, Leitura)
            ?? throw new InvalidOperationException($"Arquivo de dados {arquivo} vazio.");
    }

    private static DateOnly Data(string texto) => DateOnly.ParseExact(texto, "yyyy-MM-dd", CultureInfo.InvariantCulture);

    private static TimeOnly Hora(string texto) => TimeOnly.ParseExact(texto, "HH:mm", CultureInfo.InvariantCulture);

    // Formato dos arquivos de src/data (ver "Esquema de dados" no README).
    private sealed record LimiaresJson(double Critico, double Atencao);
    private sealed record PontoJson(int Id, string Nome, string Praia, string? Trecho, double Lat, double Lon, string? CasoReal, double[] Recuo);
    private sealed record PontosJson(LimiaresJson LimiaresM, PontoJson[] Pontos);
    private sealed record FatoresJson(int Localizacao, int Mare, int Onda, int Vizinhos, int Historico);
    private sealed record RelatoJson(
        string Id, int Ponto, string Mare, string Data, string Hora, string Texto, int Gravidade, string[] Midia,
        int DistanciaM, double MareAlturaM, double OndaM, int Vizinhos, FatoresJson Fatores, int Nota);
    private sealed record RelatosJson(RelatoJson[] Relatos);
    private sealed record MareJson(string Id, string Data, string Preamar, double AlturaM);
    private sealed record ProximaJson(string Data, string Preamar, double AlturaM, string? Lua);
    private sealed record MaresJson(MareJson[] MaresGrandes, ProximaJson Proxima);
    private sealed record ContratoJson(string Cliente, string Condicionante, string Inicio, decimal Mensal, int RedeSeguraPercentual);
    private sealed record TerritorioJson(string Id, string Nome, string Descricao, double ExtensaoKm, string Status, ContratoJson? Contrato, double[][] Linha);
    private sealed record TerritoriosJson(TerritorioJson[] Territorios);
    private sealed record RepasseJson(string Data, string Territorio, string Motivo, decimal Valor, string Status);
    private sealed record RedeSeguraJson(RepasseJson[] Repasses);
    private sealed record AvisoJson(string Data, string Texto);
    private sealed record AvisosJson(AvisoJson[] Avisos);
}
