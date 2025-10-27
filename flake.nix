# @ref https://github.com/srid/monorepo-nix-template
{
  description = "top level monorepo flake";
  inputs = {
    nixpkgs.url = "github:nixos/nixpkgs/nixpkgs-unstable";

    flake-utils.url = "github:numtide/flake-utils";
    flake-utils.inputs.nixpkgs.follows = "nixpkgs";
  };
  outputs =
    { nixpkgs, self, ... }@inputs:
    inputs.flake-utils.lib.eachDefaultSystem (
      system:
      let
        pkgs = (import nixpkgs) {
          inherit system;
        };
      in
      {

        # INFO: nix build
        packages = { };

        # INFO: nix run
        apps = { };

        # INFO: nix develop
        devShell = pkgs.mkShell {
          # put needed packages here
          buildInputs = [ ];
          packages = with pkgs; [
            # TODO: configure
            # node2nix
            nodejs_22
            nodePackages.pnpm
          ];
          shellHook = ''
            echo "View flake outputs with 'nix flake show'"
            echo "Start targets by running 'nix run' or the verbose command 'pnpx nx dev othi'"
          '';
        };
      }
    );
}
