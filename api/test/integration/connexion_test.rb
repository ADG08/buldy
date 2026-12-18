require "test_helper"

class ConnexionTest < ActionDispatch::IntegrationTest
  STUDIO = Rails.configuration.x.studio_url

  setup do
    OmniAuth.config.mock_auth[:github] = OmniAuth::AuthHash.new(
      provider: "github", uid: "555", info: { email: "grace@example.com", name: "Grace", image: "https://example.com/g.png" }
    )
  end

  teardown { OmniAuth.config.mock_auth[:github] = nil }

  def jeton
    get auth_jeton_path
    response.parsed_body["jeton"]
  end

  test "se connecter avec GitHub, puis retrouver qui on est" do
    post "/auth/github", params: { authenticity_token: jeton }
    follow_redirect!
    assert_redirected_to "#{STUDIO}/?connexion=ok"

    get moi_path
    assert_response :success
    assert_equal "grace@example.com", response.parsed_body["email"]
    assert_equal [ "github" ], response.parsed_body["comptes"]
  end

  test "sans jeton, la connexion est refusée et rien n'est créé" do
    assert_no_difference "User.count" do
      post "/auth/github"
      follow_redirect! while response.redirect? && !response.location.start_with?(STUDIO)
    end
    assert_redirected_to "#{STUDIO}/?connexion=echec"
    assert_nil cookies[:session_id].presence
  end

  test "un refus chez GitHub ramène au studio avec un échec" do
    OmniAuth.config.mock_auth[:github] = :access_denied
    post "/auth/github", params: { authenticity_token: jeton }
    follow_redirect! while response.redirect? && !response.location.start_with?(STUDIO)
    assert_redirected_to "#{STUDIO}/?connexion=echec"
  end

  test "sans session, /moi répond 401" do
    get moi_path
    assert_response :unauthorized
  end

  test "se déconnecter ferme la session" do
    sign_in_as users(:ada)
    get moi_path
    assert_response :success

    delete session_path
    assert_response :no_content
    get moi_path
    assert_response :unauthorized
  end

  test "le studio peut appeler l'API avec ses cookies, une autre origine non" do
    get moi_path, headers: { "Origin" => STUDIO }
    assert_equal STUDIO, response.headers["Access-Control-Allow-Origin"]
    assert_equal "true", response.headers["Access-Control-Allow-Credentials"]

    get moi_path, headers: { "Origin" => "https://pirate.example" }
    assert_nil response.headers["Access-Control-Allow-Origin"]
  end
end
