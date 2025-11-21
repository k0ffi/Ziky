# --- BUILD IMAGE ---
FROM mcr.microsoft.com/dotnet/sdk:9.0 AS build
WORKDIR /app

COPY *.csproj ./
RUN dotnet restore

COPY . ./
RUN dotnet publish -c Release -o out

# --- FINAL IMAGE ---
FROM mcr.microsoft.com/dotnet/aspnet:8.0
WORKDIR /app

ENV ASPNETCORE_URLS=http://0.0.0.0:50053

COPY --from=build /app/out .

ENTRYPOINT ["dotnet", "UserService.dll"]

