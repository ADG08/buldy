# Le studio (une autre origine) appelle l'API avec ses cookies : une seule origine autorisée, avec credentials.
# Read more: https://github.com/cyu/rack-cors

Rails.application.config.middleware.insert_before 0, Rack::Cors do
  allow do
    origins Rails.configuration.x.studio_url

    resource "*",
      headers: :any,
      methods: [ :get, :post, :delete, :options, :head ],
      credentials: true
  end
end
