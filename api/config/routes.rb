Rails.application.routes.draw do
  # Connexion avec GitHub ou Google (voir SessionsController). POST /auth/:provider est géré par OmniAuth.
  get "auth/jeton", to: "sessions#jeton"
  get "auth/:provider/callback", to: "sessions#create"
  # le faux fournisseur de développement renvoie son formulaire en POST
  post "auth/developer/callback", to: "sessions#create" if Rails.env.development?
  get "auth/failure", to: "sessions#failure"
  resource :session, only: :destroy

  get "moi", to: "moi#show"

  # Reveal health status on /up that returns 200 if the app boots with no exceptions, otherwise 500.
  # Can be used by load balancers and uptime monitors to verify that the app is live.
  get "up" => "rails/health#show", as: :rails_health_check
end
