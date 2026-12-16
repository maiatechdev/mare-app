using Mare.Dominio.Regras;

namespace Mare.Dominio.Tests;

public class IndiceTerritorioTests
{
    [Fact]
    public void Trecho_sem_pontos_vale_100() => Assert.Equal(100, IndiceTerritorio.Calcular([]));

    [Fact]
    public void Costa_sem_recuo_vale_100() => Assert.Equal(100, IndiceTerritorio.Calcular([0, 0, 0]));

    [Fact]
    public void Cada_metro_medio_tira_10_pontos() => Assert.Equal(80, IndiceTerritorio.Calcular([1, 3]));

    [Fact]
    public void Nunca_fica_abaixo_de_zero() => Assert.Equal(0, IndiceTerritorio.Calcular([12, 15]));

    [Fact]
    public void Exatamente_zero_com_10_metros_de_media() => Assert.Equal(0, IndiceTerritorio.Calcular([10]));

    [Fact]
    public void Trecho_Pituba_hoje_vale_69()
    {
        // Recuo atual dos quatro pontos do T1 em pontos.json: média 3,125 m, 68,75 arredonda para 69.
        Assert.Equal(69, IndiceTerritorio.Calcular([6.9, 0.7, 4.4, 0.5]));
    }

    [Fact]
    public void Meio_arredonda_para_cima_como_no_navegador()
    {
        // Depois do relato da demo o Calçadão vai a 7,8 m: média 3,35 m, 66,5. O navegador mostra 67;
        // o arredondamento padrão do .NET (meio para o par) daria 66.
        Assert.Equal(67, IndiceTerritorio.Calcular([7.8, 0.7, 4.4, 0.5]));
    }
}
