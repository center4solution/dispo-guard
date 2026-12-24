Gem::Specification.new do |s|
  s.name        = "dispo_guard"
  s.version     = "1.1.1"
  s.summary     = "Detect disposable / temporary email addresses"
  s.description = "Detect disposable email addresses, with custom include and exclude lists and a Rails validator."
  s.authors     = ["Your Name"]
  s.homepage    = "https://github.com/center4solution/dispo-guard"
  s.metadata    = { "source_code_uri" => "https://github.com/center4solution/dispo-guard" }
  s.license     = "MIT"
  s.files       = Dir["lib/**/*", "README.md"]
  s.required_ruby_version = ">= 3.0"
  s.add_development_dependency "rspec", "~> 3.12"
end
