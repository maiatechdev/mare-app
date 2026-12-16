using System.Text.Json;
using Mare.Dominio.Regras;

namespace Mare.Dominio.Tests;

/// <summary>
/// Os dados de demonstração de src/data obedecem às regras do domínio: o servidor e o front
/// contam a mesma história.
/// </summary>
public class DadosDoFrontTests
{
    private static JsonElement Ler(string arquivo)
    {
        var pasta = new DirectoryInfo(AppContext.BaseDirectory);
        while (pasta is not null && !File.Exists(Path.Combine(pasta.FullName, "src", "data", arquivo)))
            pasta = pasta.Parent;
        Assert.NotNull(pasta);
        return JsonDocument.Parse(File.ReadAllText(Path.Combine(pasta.FullName, "src", "data", arquivo))).RootElement.Clone();
    }

    [Fact]
    public void Limiares_de_pontos_json_sao_os_do_dominio()
    {
        var limiares = Ler("pontos.json").GetProperty("limiares_m");
        Assert.Equal(Recuo.LimiarCritico, limiares.GetProperty("critico").GetDouble());
        Assert.Equal(Recuo.LimiarAtencao, limiares.GetProperty("atencao").GetDouble());
    }

    [Fact]
    public void Cada_relato_tem_os_fatores_e_a_nota_das_regras()
    {
        var relatos = Ler("relatos.json").GetProperty("relatos").EnumerateArray().ToList();
        Assert.NotEmpty(relatos);
        foreach (var r in relatos)
        {
            var id = r.GetProperty("id").GetString();
            var f = r.GetProperty("fatores");
            Assert.True(NotaDeConfianca.Localizacao(r.GetProperty("distancia_m").GetDouble()) == f.GetProperty("localizacao").GetInt32(), $"{id}: localização");
            Assert.True(NotaDeConfianca.Mare(r.GetProperty("mare_altura_m").GetDouble()) == f.GetProperty("mare").GetInt32(), $"{id}: maré");
            Assert.True(NotaDeConfianca.Onda(r.GetProperty("onda_m").GetDouble()) == f.GetProperty("onda").GetInt32(), $"{id}: onda");
            Assert.True(NotaDeConfianca.Vizinhos(r.GetProperty("vizinhos").GetInt32()) == f.GetProperty("vizinhos").GetInt32(), $"{id}: vizinhos");
            Assert.Contains(f.GetProperty("historico").GetInt32(), new[] { 3, 8, 15 });

            var fatores = new Fatores(
                f.GetProperty("localizacao").GetInt32(), f.GetProperty("mare").GetInt32(), f.GetProperty("onda").GetInt32(),
                f.GetProperty("vizinhos").GetInt32(), f.GetProperty("historico").GetInt32());
            Assert.True(fatores.Nota == r.GetProperty("nota").GetInt32(), $"{id}: a nota não é a soma dos fatores");
        }
    }
}
