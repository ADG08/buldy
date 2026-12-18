# API de Buldy

Rails 8.1 en mode API, Ruby 4.0, Postgres. Générée avec :

```bash
rails new api --name=buldy_api --api --database=postgresql --skip-kamal --skip-solid \
  --skip-action-mailbox --skip-action-text --skip-active-storage --skip-action-cable \
  --skip-jbuilder --skip-devcontainer
```

Elle gère les comptes, puis servira à la synchronisation des agents et au serveur MCP. Le studio marche sans elle.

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

## Connexion

Avec GitHub ou Google (OmniAuth), sans mot de passe. Le studio reste utilisable sans compte.

| Route                          | Effet                                                               |
| :----------------------------- | :------------------------------------------------------------------ |
| `GET /auth/jeton`              | Jeton anti-CSRF, à joindre au formulaire suivant                    |
| `POST /auth/github`            | Part chez GitHub (même chose avec `google_oauth2`)                  |
| `GET /auth/:provider/callback` | Retour de GitHub ou Google : ouvre la session, revient au studio avec `?connexion=ok` ou `echec` |
| `GET /moi`                     | La personne connectée, ou 401                                       |
| `DELETE /session`              | Déconnexion                                                         |

La session est un cookie signé, `httpOnly` et `SameSite=Lax`. Le studio et l'API doivent donc être sur le même site (par exemple `buldy.fr` et `api.buldy.fr`). CORS n'autorise que `STUDIO_URL`.

En local, le fournisseur `developer` permet de se connecter sans créer d'application GitHub ou Google. Pour tester les vrais, mets les clés dans `api/mise.local.toml` (ignoré par git) :

```toml
[env]
GITHUB_CLIENT_ID = "…"
GITHUB_CLIENT_SECRET = "…"
GOOGLE_CLIENT_ID = "…"
GOOGLE_CLIENT_SECRET = "…"
```

Adresses de retour à déclarer chez GitHub et Google : `http://localhost:3000/auth/github/callback` et `http://localhost:3000/auth/google_oauth2/callback` en local, la même chose avec l'adresse de l'API en production.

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
| `STUDIO_URL`        | Adresse du studio, sans `/` à la fin              |
| `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` | Application OAuth GitHub   |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Client OAuth Google        |

Coolify vérifie que l'API répond sur `/up` avant de lui envoyer du trafic.
