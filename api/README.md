# API de Buldy

Rails 8.1 en mode API, Ruby 4.0, Postgres. Générée avec :

```bash
rails new api --name=buldy_api --api --database=postgresql --skip-kamal --skip-solid \
  --skip-action-mailbox --skip-action-text --skip-active-storage --skip-action-cable \
  --skip-jbuilder --skip-devcontainer
```

Elle servira aux comptes, à la synchronisation des agents et au serveur MCP. Le studio marche sans elle.

## Lancer en local

Il faut [mise](https://mise.jdx.dev) (il installe la bonne version de Ruby, voir `mise.toml`) et Docker.

```bash
docker run -d --name buldy-db -e POSTGRES_USER=buldy -e POSTGRES_PASSWORD=buldy \
  -p 5433:5432 -v buldy-db:/var/lib/postgresql/data postgres:17
cd api
mise install              # Ruby
bin/setup                 # gems, bases de données, puis serveur sur http://localhost:3000
```

`mise.toml` règle `PGHOST`, `PGPORT`, `PGUSER` et `PGPASSWORD` pour ce Postgres local. Ce sont des identifiants de développement, pas de production.

## Vérifier

| Commande                           | Effet                                |
| :--------------------------------- | :----------------------------------- |
| `bin/rails db:test:prepare test`   | Tests (Minitest)                     |
| `bin/rubocop`                      | Style du code                        |
| `bin/brakeman`                     | Failles connues dans le code Rails   |
| `bin/bundler-audit`                | Failles connues dans les gems        |

La CI (`.github/workflows/api.yml`, générée par Rails) lance les quatre quand `api/` change.

## Production

Déployée sur Coolify avec le `Dockerfile` généré par Rails. Variables à régler :

| Variable            | Contenu                                           |
| :------------------ | :------------------------------------------------ |
| `DATABASE_URL`      | Connexion Postgres, avec un utilisateur dédié     |
| `RAILS_MASTER_KEY`  | Contenu de `config/master.key` (jamais dans git)  |

Coolify vérifie que l'API répond sur `/up` avant de lui envoyer du trafic.
