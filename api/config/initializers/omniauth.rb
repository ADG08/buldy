# Connexion avec GitHub et Google. Les clés viennent des variables d'environnement, jamais de git.
Rails.application.config.middleware.use OmniAuth::Builder do
  # en local, un faux fournisseur pour tester sans créer d'application GitHub ou Google
  provider :developer if Rails.env.development?
  provider :github, ENV["GITHUB_CLIENT_ID"], ENV["GITHUB_CLIENT_SECRET"], scope: "user:email"
  provider :google_oauth2, ENV["GOOGLE_CLIENT_ID"], ENV["GOOGLE_CLIENT_SECRET"]
end

# POST /auth/:provider doit porter le jeton anti-CSRF que Rails garde en session (voir GET /auth/jeton).
OmniAuth.config.request_validation_phase = OmniAuth::AuthenticityTokenProtection.new(key: :_csrf_token)
