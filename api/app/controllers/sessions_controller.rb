# Connexion avec GitHub ou Google (OmniAuth), puis retour au studio.
#
# 1. Le studio demande un jeton : GET /auth/jeton
# 2. Il envoie un formulaire POST /auth/github (ou google_oauth2) avec ce jeton.
#    OmniAuth vérifie le jeton, puis part chez GitHub ou Google.
# 3. GitHub ou Google renvoie sur GET /auth/:provider/callback : on ouvre une session,
#    puis on revient au studio avec ?connexion=ok (ou echec).
class SessionsController < ApplicationController
  include ActionController::RequestForgeryProtection

  allow_unauthenticated_access only: %i[ jeton create failure ]
  rate_limit to: 10, within: 3.minutes, only: :create, with: -> { redirect_to studio_url(connexion: "trop"), allow_other_host: true }

  def jeton
    render json: { jeton: form_authenticity_token }
  end

  def create
    start_new_session_for User.from_omniauth(request.env["omniauth.auth"])
    redirect_to studio_url(connexion: "ok"), allow_other_host: true
  rescue ActiveRecord::RecordInvalid
    redirect_to studio_url(connexion: "echec"), allow_other_host: true
  end

  def failure
    redirect_to studio_url(connexion: "echec"), allow_other_host: true
  end

  def destroy
    terminate_session
    head :no_content
  end

  private
    # Toujours l'adresse du studio réglée côté serveur : jamais une adresse venue de la requête.
    def studio_url(params)
      "#{Rails.configuration.x.studio_url}/?#{params.to_query}"
    end
end
