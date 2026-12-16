# API da M.A.R.E. Contexto do build: a raiz do repositório, porque a API embute os JSON de
# src/data (seed da demonstração).
#   docker build -f api/Dockerfile -t mare-api .
# Configuração por variáveis de ambiente (nunca na imagem):
#   ConnectionStrings__Mare, Banco__SenhaDemonstracao, Banco__SeedDemonstracao, Proxy__Saltos

FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /repo
COPY api/Directory.Build.props api/
COPY api/src/Mare.Dominio/Mare.Dominio.csproj api/src/Mare.Dominio/
COPY api/src/Mare.Infra/Mare.Infra.csproj api/src/Mare.Infra/
COPY api/src/Mare.Api/Mare.Api.csproj api/src/Mare.Api/
RUN dotnet restore api/src/Mare.Api/Mare.Api.csproj
COPY api/src api/src
COPY src/data src/data
RUN dotnet publish api/src/Mare.Api/Mare.Api.csproj -c Release -o /app --no-restore /p:UseAppHost=false

FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS final
WORKDIR /app
COPY --from=build /app .
ENV ASPNETCORE_ENVIRONMENT=Demonstracao \
    DOTNET_NOLOGO=1
USER $APP_UID
EXPOSE 8080
# A Render informa a porta em PORT; fora dela, 8080.
CMD ["sh", "-c", "ASPNETCORE_HTTP_PORTS=${PORT:-8080} exec dotnet Mare.Api.dll"]
