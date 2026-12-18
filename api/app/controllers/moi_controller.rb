# La personne connectée. 401 si personne ne l'est.
class MoiController < ApplicationController
  def show
    user = Current.user
    render json: {
      id: user.id,
      email: user.email_address,
      nom: user.name,
      avatar: user.avatar_url,
      comptes: user.identities.pluck(:provider)
    }
  end
end
