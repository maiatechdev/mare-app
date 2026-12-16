using System.Text.Json;
using Mare.Dominio.Entidades;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.ChangeTracking;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Mare.Infra.Dados;

internal sealed class MareGrandeConfig : IEntityTypeConfiguration<MareGrande>
{
    public void Configure(EntityTypeBuilder<MareGrande> b)
    {
        b.ToTable("mares");
        b.Property(x => x.Id).HasMaxLength(20);
        b.Property(x => x.Lua).HasMaxLength(10);
        b.HasIndex(x => x.Data).IsUnique();
    }
}

internal sealed class PontoConfig : IEntityTypeConfiguration<Ponto>
{
    public void Configure(EntityTypeBuilder<Ponto> b)
    {
        b.ToTable("pontos");
        b.Property(x => x.Id).ValueGeneratedNever();
        b.Property(x => x.Nome).HasMaxLength(120);
        b.Property(x => x.Praia).HasMaxLength(120);
        b.HasOne(x => x.Territorio).WithMany().HasForeignKey(x => x.TerritorioId).OnDelete(DeleteBehavior.Restrict);
        b.HasMany(x => x.Recuos).WithOne().HasForeignKey(x => x.PontoId).OnDelete(DeleteBehavior.Cascade);
    }
}

internal sealed class RecuoPorMareConfig : IEntityTypeConfiguration<RecuoPorMare>
{
    public void Configure(EntityTypeBuilder<RecuoPorMare> b)
    {
        b.ToTable("recuos_por_mare");
        b.HasKey(x => new { x.PontoId, x.MareId });
        b.HasOne(x => x.Mare).WithMany().HasForeignKey(x => x.MareId).OnDelete(DeleteBehavior.Restrict);
    }
}

internal sealed class TerritorioConfig : IEntityTypeConfiguration<Territorio>
{
    private static readonly ValueComparer<double[][]> ComparadorLinha = new(
        (a, b) => JsonSerializer.Serialize(a, (JsonSerializerOptions?)null) == JsonSerializer.Serialize(b, (JsonSerializerOptions?)null),
        v => JsonSerializer.Serialize(v, (JsonSerializerOptions?)null).GetHashCode(StringComparison.Ordinal),
        v => v.Select(par => par.ToArray()).ToArray());

    public void Configure(EntityTypeBuilder<Territorio> b)
    {
        b.ToTable("territorios");
        b.Property(x => x.Id).HasMaxLength(20);
        b.Property(x => x.Nome).HasMaxLength(120);
        b.Property(x => x.Descricao).HasMaxLength(240);
        b.Property(x => x.Status).HasConversion<string>().HasMaxLength(20);
        // Linha da costa: lista de pares [lat, lon], guardada como JSON.
        b.Property(x => x.Linha)
            .HasColumnType("jsonb")
            .HasConversion(
                v => JsonSerializer.Serialize(v, (JsonSerializerOptions?)null),
                v => JsonSerializer.Deserialize<double[][]>(v, (JsonSerializerOptions?)null) ?? Array.Empty<double[]>(),
                ComparadorLinha);
    }
}

internal sealed class OrganizacaoConfig : IEntityTypeConfiguration<Organizacao>
{
    public void Configure(EntityTypeBuilder<Organizacao> b)
    {
        b.ToTable("organizacoes");
        b.Property(x => x.Id).HasMaxLength(60);
        b.Property(x => x.Nome).HasMaxLength(160);
        b.Property(x => x.Tipo).HasConversion<string>().HasMaxLength(20);
    }
}

internal sealed class ContratoConfig : IEntityTypeConfiguration<Contrato>
{
    public void Configure(EntityTypeBuilder<Contrato> b)
    {
        b.ToTable("contratos");
        b.Property(x => x.Condicionante).HasMaxLength(240);
        b.Property(x => x.Mensal).HasPrecision(12, 2);
        b.HasOne(x => x.Territorio).WithMany().HasForeignKey(x => x.TerritorioId).OnDelete(DeleteBehavior.Restrict);
        b.HasOne(x => x.Organizacao).WithMany().HasForeignKey(x => x.OrganizacaoId).OnDelete(DeleteBehavior.Restrict);
        // Um território tem no máximo um contrato.
        b.HasIndex(x => x.TerritorioId).IsUnique();
        b.HasMany(x => x.Repasses).WithOne(x => x.Contrato).HasForeignKey(x => x.ContratoId).OnDelete(DeleteBehavior.Cascade);
    }
}

internal sealed class RepasseConfig : IEntityTypeConfiguration<Repasse>
{
    public void Configure(EntityTypeBuilder<Repasse> b)
    {
        b.ToTable("repasses");
        b.Property(x => x.Motivo).HasMaxLength(240);
        b.Property(x => x.Valor).HasPrecision(12, 2);
        b.Property(x => x.Status).HasMaxLength(40);
    }
}

internal sealed class RelatoConfig : IEntityTypeConfiguration<Relato>
{
    public void Configure(EntityTypeBuilder<Relato> b)
    {
        b.ToTable("relatos");
        b.Property(x => x.Id).HasMaxLength(20);
        b.Property(x => x.Texto).HasMaxLength(1000);
        b.Property(x => x.Gravidade).HasConversion<int>();
        b.HasOne(x => x.Ponto).WithMany().HasForeignKey(x => x.PontoId).OnDelete(DeleteBehavior.Restrict);
        b.HasOne(x => x.Mare).WithMany().HasForeignKey(x => x.MareId).OnDelete(DeleteBehavior.Restrict);
        b.ComplexProperty(x => x.Fatores);
        b.Ignore(x => x.Nota);
        b.HasIndex(x => new { x.PontoId, x.Data, x.Hora });
    }
}

internal sealed class AvisoConfig : IEntityTypeConfiguration<Aviso>
{
    public void Configure(EntityTypeBuilder<Aviso> b)
    {
        b.ToTable("avisos");
        b.Property(x => x.Texto).HasMaxLength(500);
    }
}
