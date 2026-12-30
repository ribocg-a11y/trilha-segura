# Banco local

O banco de desenvolvimento está em MariaDB 11.4, compatível com MySQL.

- Host: `127.0.0.1`
- Porta: `3306`
- Base: `trilha_segura`
- Usuário: `root`
- Senha local: gravada só em `app/.env`, fora do Git

Dados em `%LOCALAPPDATA%\TrilhaSegura\mariadb-data`.

Para subir de novo depois de reiniciar o computador:

```powershell
& "$env:LOCALAPPDATA\Programs\MariaDB\bin\mariadbd.exe" --datadir="$env:LOCALAPPDATA\TrilhaSegura\mariadb-data" --port=3306 --bind-address=127.0.0.1
```

A migration inicial é `app/drizzle/0001_trilha_segura.sql`. A identificação do piloto está em `0002_pilot_identities.sql`. O aprendizado da IA está em `0003_learning.sql`. A empresa da identificação está em `0004_pilot_identity_company.sql`. Os comunicados estão em `0005_comunicados.sql`.
