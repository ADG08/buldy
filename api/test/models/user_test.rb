require "test_helper"

class UserTest < ActiveSupport::TestCase
  def auth(provider:, uid:, email:, name: "Grace")
    OmniAuth::AuthHash.new(provider: provider, uid: uid, info: { email: email, name: name, image: "https://example.com/a.png" })
  end

  test "met l'e-mail en minuscules et sans espaces" do
    assert_equal "downcased@example.com", User.new(email_address: " DOWNCASED@EXAMPLE.COM ").email_address
  end

  test "crée l'utilisateur et son compte GitHub à la première connexion" do
    assert_difference [ "User.count", "Identity.count" ], 1 do
      user = User.from_omniauth(auth(provider: "github", uid: 42, email: "Grace@Example.com"))
      assert_equal "grace@example.com", user.email_address
      assert_equal "https://example.com/a.png", user.avatar_url
    end
  end

  test "retrouve l'utilisateur par son compte, même si l'e-mail a changé" do
    assert_no_difference "User.count" do
      user = User.from_omniauth(auth(provider: "github", uid: "1001", email: "nouvelle@example.com"))
      assert_equal users(:ada), user
    end
  end

  test "relie un compte Google au même utilisateur grâce à l'e-mail" do
    assert_no_difference "User.count" do
      assert_difference "Identity.count", 1 do
        User.from_omniauth(auth(provider: "google_oauth2", uid: "g-1", email: "ada@example.com"))
      end
    end
    assert_equal %w[github google_oauth2], users(:ada).identities.pluck(:provider).sort
  end

  test "refuse un compte sans e-mail, sans rien créer" do
    assert_no_difference [ "User.count", "Identity.count" ] do
      assert_raises(ActiveRecord::RecordInvalid) { User.from_omniauth(auth(provider: "github", uid: 7, email: nil)) }
    end
  end
end
