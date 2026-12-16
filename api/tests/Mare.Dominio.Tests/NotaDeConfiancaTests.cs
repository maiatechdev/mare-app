using Mare.Dominio.Regras;

namespace Mare.Dominio.Tests;

public class NotaDeConfiancaTests
{
    [Theory]
    [InlineData(0, 20)]
    [InlineData(300, 20)]
    [InlineData(301, 12)]
    [InlineData(1000, 12)]
    [InlineData(1001, 4)]
    public void Localizacao(double distanciaM, int esperado) =>
        Assert.Equal(esperado, NotaDeConfianca.Localizacao(distanciaM));

    [Theory]
    [InlineData(2.5, 25)]
    [InlineData(2.2, 25)]
    [InlineData(2.19, 15)]
    [InlineData(1.8, 15)]
    [InlineData(1.79, 5)]
    [InlineData(0, 5)]
    public void Mare(double alturaM, int esperado) =>
        Assert.Equal(esperado, NotaDeConfianca.Mare(alturaM));

    [Theory]
    [InlineData(2.0, 20)]
    [InlineData(1.8, 20)]
    [InlineData(1.79, 14)]
    [InlineData(1.3, 14)]
    [InlineData(1.29, 6)]
    [InlineData(0, 6)]
    public void Onda(double alturaM, int esperado) =>
        Assert.Equal(esperado, NotaDeConfianca.Onda(alturaM));

    [Theory]
    [InlineData(0, 0)]
    [InlineData(1, 7)]
    [InlineData(2, 14)]
    [InlineData(3, 20)]
    [InlineData(10, 20)]
    [InlineData(-1, 0)]
    public void Vizinhos_valem_7_cada_ate_20(int confirmacoes, int esperado) =>
        Assert.Equal(esperado, NotaDeConfianca.Vizinhos(confirmacoes));

    [Theory]
    [InlineData(Historico.SemHistorico, 8)]
    [InlineData(Historico.Coerente, 15)]
    [InlineData(Historico.Contradiz, 3)]
    public void Historico_do_ponto(Historico historico, int esperado) =>
        Assert.Equal(esperado, NotaDeConfianca.PontosHistorico(historico));

    [Fact]
    public void Nota_maxima_e_100()
    {
        var fatores = NotaDeConfianca.Pontuar(0, 3, 3, 5, Historico.Coerente);
        Assert.Equal(100, fatores.Nota);
        Assert.Equal(
            NotaDeConfianca.MaximoLocalizacao + NotaDeConfianca.MaximoMare + NotaDeConfianca.MaximoOnda
                + NotaDeConfianca.MaximoVizinhos + NotaDeConfianca.MaximoHistorico,
            fatores.Nota);
    }

    [Fact]
    public void Nota_minima_e_18()
    {
        var fatores = NotaDeConfianca.Pontuar(5000, 0, 0, 0, Historico.Contradiz);
        Assert.Equal(new Fatores(4, 5, 6, 0, 3), fatores);
        Assert.Equal(18, fatores.Nota);
    }

    [Fact]
    public void Relato_da_demo_chega_a_88()
    {
        // Seu Jorge (demo.json): 40 m, maré de 2,4 m, onda de 1,7 m, dois vizinhos, coerente com o histórico.
        var fatores = NotaDeConfianca.Pontuar(40, 2.4, 1.7, 2, Historico.Coerente);
        Assert.Equal(new Fatores(20, 25, 14, 14, 15), fatores);
        Assert.Equal(88, fatores.Nota);
    }

    [Theory]
    [InlineData(100, FaixaNota.Alta)]
    [InlineData(75, FaixaNota.Alta)]
    [InlineData(74, FaixaNota.Media)]
    [InlineData(50, FaixaNota.Media)]
    [InlineData(49, FaixaNota.EmRevisao)]
    [InlineData(0, FaixaNota.EmRevisao)]
    public void Faixas_da_nota(int nota, FaixaNota esperada) =>
        Assert.Equal(esperada, NotaDeConfianca.FaixaDe(nota));
}
