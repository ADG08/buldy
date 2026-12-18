require "test_helper"

# L'API démarre et répond : c'est ce que Coolify vérifie avant de lui envoyer du trafic.
class SanteTest < ActionDispatch::IntegrationTest
  test "GET /up répond 200" do
    get rails_health_check_path
    assert_response :success
  end
end
