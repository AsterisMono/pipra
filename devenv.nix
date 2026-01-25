{
  pkgs,
  lib,
  config,
  ...
}:
{
  # https://devenv.sh/languages/
  languages.javascript = {
    enable = true;
    package = pkgs.nodejs_22;
    corepack.enable = true;
  };

  packages = with pkgs; [
    yt-dlp
    ffmpeg
  ];

  # See full reference at https://devenv.sh/reference/options/
}
