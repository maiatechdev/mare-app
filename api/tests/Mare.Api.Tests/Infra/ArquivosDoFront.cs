using System.Text.Json.Nodes;

namespace Mare.Api.Tests.Infra;

/// <summary>Lê os JSON de src/data, o contrato de formato entre a API e o front.</summary>
public static class ArquivosDoFront
{
    public static JsonNode Ler(string arquivo)
    {
        var pasta = new DirectoryInfo(AppContext.BaseDirectory);
        while (pasta is not null && !File.Exists(Path.Combine(pasta.FullName, "src", "data", arquivo)))
            pasta = pasta.Parent;
        if (pasta is null) throw new FileNotFoundException($"src/data/{arquivo} não encontrado acima da pasta dos testes.");
        return SemComentarios(JsonNode.Parse(File.ReadAllText(Path.Combine(pasta.FullName, "src", "data", arquivo)))!);
    }

    /// <summary>Tira os campos que começam com "_" (_exemplo, _aviso...): são notas para quem lê o arquivo.</summary>
    private static JsonNode SemComentarios(JsonNode no)
    {
        switch (no)
        {
            case JsonObject objeto:
                foreach (var nome in objeto.Select(p => p.Key).Where(k => k.StartsWith('_')).ToList()) objeto.Remove(nome);
                foreach (var (_, valor) in objeto) if (valor is not null) SemComentarios(valor);
                break;
            case JsonArray lista:
                foreach (var item in lista) if (item is not null) SemComentarios(item);
                break;
        }
        return no;
    }
}

/// <summary>Compara dois JSON por valor (números como número) e diz onde está a diferença.</summary>
public static class ComparaJson
{
    public static void Igual(JsonNode? esperado, JsonNode? obtido, string caminho = "$")
    {
        var diferencas = new List<string>();
        Comparar(esperado, obtido, caminho, diferencas);
        Assert.True(diferencas.Count == 0, "JSON diferente do arquivo do front:\n- " + string.Join("\n- ", diferencas.Take(20)));
    }

    private static void Comparar(JsonNode? e, JsonNode? o, string caminho, List<string> diferencas)
    {
        switch (e)
        {
            case null:
                if (o is not null) diferencas.Add($"{caminho}: esperava null, veio {o.ToJsonString()}");
                return;
            case JsonObject eo:
                if (o is not JsonObject oo) { diferencas.Add($"{caminho}: esperava objeto"); return; }
                foreach (var (nome, valor) in eo)
                {
                    if (!oo.ContainsKey(nome)) diferencas.Add($"{caminho}.{nome}: ausente na API");
                    else Comparar(valor, oo[nome], $"{caminho}.{nome}", diferencas);
                }
                foreach (var nome in oo.Select(p => p.Key).Where(n => !eo.ContainsKey(n)))
                    diferencas.Add($"{caminho}.{nome}: a API tem um campo que o arquivo não tem");
                return;
            case JsonArray ea:
                if (o is not JsonArray oa) { diferencas.Add($"{caminho}: esperava lista"); return; }
                if (ea.Count != oa.Count) { diferencas.Add($"{caminho}: {ea.Count} itens no arquivo, {oa.Count} na API"); return; }
                for (var i = 0; i < ea.Count; i++) Comparar(ea[i], oa[i], $"{caminho}[{i}]", diferencas);
                return;
            case JsonValue ev:
                if (o is not JsonValue ov) { diferencas.Add($"{caminho}: esperava valor simples"); return; }
                var iguais = ev.GetValueKind() == System.Text.Json.JsonValueKind.Number && ov.GetValueKind() == System.Text.Json.JsonValueKind.Number
                    ? ev.GetValue<double>() == ov.GetValue<double>()
                    : ev.ToJsonString() == ov.ToJsonString();
                if (!iguais) diferencas.Add($"{caminho}: arquivo {ev.ToJsonString()}, API {ov.ToJsonString()}");
                return;
        }
    }
}
