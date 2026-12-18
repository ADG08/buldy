class User < ApplicationRecord
  has_many :sessions, dependent: :destroy
  has_many :identities, dependent: :destroy

  normalizes :email_address, with: ->(e) { e.strip.downcase }
  validates :email_address, presence: true, uniqueness: true

  # Retrouve ou crée l'utilisateur d'un compte GitHub ou Google.
  # Un même e-mail relie les deux comptes au même utilisateur.
  def self.from_omniauth(auth)
    transaction do
      identity = Identity.find_or_initialize_by(provider: auth.provider, uid: auth.uid.to_s)
      user = identity.user || find_or_initialize_by(email_address: auth.info.email.to_s)
      user.update!(name: auth.info.name.presence || user.name, avatar_url: auth.info.image.presence || user.avatar_url)
      identity.update!(user: user)
      user
    end
  end
end
