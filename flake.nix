{
  inputs = {
    nixpkgs.url = "github:cachix/devenv-nixpkgs/rolling";
    systems.url = "github:nix-systems/default";
    devenv.url = "github:cachix/devenv";
    devenv.inputs.nixpkgs.follows = "nixpkgs";
    nixpkgs-unstable.url = "github:NixOS/nixpkgs/nixpkgs-unstable";
    prisma-utils.url = "github:VanCoding/nix-prisma-utils";
  };

  nixConfig = {
    extra-trusted-public-keys = "devenv.cachix.org-1:w1cLUi8dv3hnoSPGAuibQv+f9TZLr6cv/Hm9XgU50cw=";
    extra-substituters = "https://devenv.cachix.org";
  };

  outputs = { self, nixpkgs, devenv, systems, nixpkgs-unstable, prisma-utils, ... } @ inputs:
    let
      forEachSystem = nixpkgs.lib.genAttrs (import systems);
    in
    {
      packages = forEachSystem (system: {
        devenv-up = self.devShells.${system}.default.config.procfileScript;
        devenv-test = self.devShells.${system}.default.config.test;
      });

      devShells = forEachSystem
        (system:
          let
            pkgs = nixpkgs.legacyPackages.${system};
            pkgs-unstable = import nixpkgs-unstable { system = "x86_64-linux"; };
            prisma =
              (prisma-utils.lib.prisma-factory {
                nixpkgs = pkgs-unstable;
                prisma-fmt-hash = "sha256-1E0RSlpFrY4UroZjOug8tr28sV+1TUgts4508hm9WDQ="; # just copy these hashes for now, and then change them when nix complains about the mismatch
                query-engine-hash = "sha256-ABmemJAwf2fM/2UkvFm56CJ29YBo7grAFFRs1R2O5qY=";
                libquery-engine-hash = "sha256-S4byVCgcb7aT0yxuK+jiYu+FeJTPbUJeOeLJdUpCCeU=";
                schema-engine-hash = "sha256-Fbi7bOjoN9uNnb7bF3CSVrHlIqrQHvXO70jZslVe4K0=";
              }).fromPnpmLock
                ./pnpm-lock.yaml;
            db_user = "postgres";
            db_password = "postgres";
            db_name = "postgres";
            db_port = 5432;
          in
          {
            default = devenv.lib.mkShell {
              inherit inputs pkgs;
              modules = [
                {
                  enterShell = if pkgs.stdenv.isDarwin then "echo 'Using native prisma binary on macOS'" else prisma.shellHook;
                  env = {
                    DATABASE_URL = "postgres://${db_user}:${db_password}@localhost:${builtins.toString db_port}/${db_name}";
                    NODE_ENV = "development";
                  };
                  packages = with pkgs; [ openssl yt-dlp ];
                  services.postgres = {
                    enable = true;
                    listen_addresses = "127.0.0.1";
                    port = db_port;
                    initialScript = "CREATE USER ${db_user} WITH PASSWORD '${db_password}';";
                    initialDatabases = [{ name = db_name; }];
                  };
                }
              ];
            };
          });
    };
}
