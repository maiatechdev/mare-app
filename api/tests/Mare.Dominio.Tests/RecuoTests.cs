using Mare.Dominio.Regras;

namespace Mare.Dominio.Tests;

public class RecuoTests
{
    [Theory]
    [InlineData(0, StatusPonto.Estavel)]
    [InlineData(1.99, StatusPonto.Estavel)]
    [InlineData(2, StatusPonto.Atencao)]
    [InlineData(3.99, StatusPonto.Atencao)]
    [InlineData(4, StatusPonto.Critico)]
    [InlineData(7.8, StatusPonto.Critico)]
    public void Status_pelo_recuo_acumulado(double metros, StatusPonto esperado) =>
        Assert.Equal(esperado, Recuo.StatusDe(metros));

    [Fact]
    public void Status_atual_usa_o_ultimo_valor_da_serie() =>
        Assert.Equal(StatusPonto.Critico, Recuo.StatusAtual([0, 0.8, 1.9, 3.4, 5.6, 6.9]));

    [Fact]
    public void Ponto_sem_medicao_esta_estavel() =>
        Assert.Equal(StatusPonto.Estavel, Recuo.StatusAtual([]));
}
