# The web image (community-app), from docker/tauto-app.Dockerfile.
# Run from the repo root (the build context, the app needs packages/ui):
#   docker buildx bake -f docker/docker-bake.hcl
# One build for every self-hoster: no URL is baked in, the app reads APP_URL at
# run time. On WSL2 with an AVX-512 CPU, add
#   --set '*.args.OPENSSL_ia32cap=:~0x10000'   (see the Dockerfile header).

variable "REGISTRY" {
  default = "ghcr.io/tauto-dev"
}

# Branch the image is published from: the moving tag, and the prefix of the
# immutable <BRANCH>-sha-<SHA> one.
variable "BRANCH" {
  default = "main"
}

# Short commit sha; when set, the image also gets an immutable <BRANCH>-sha-<SHA> tag.
variable "SHA" {
  default = ""
}

# Release version: adds a <VERSION> tag.
variable "VERSION" {
  default = ""
}

function "tags" {
  params = [app]
  result = concat(
    ["${REGISTRY}/${app}:${BRANCH}"],
    SHA != "" ? ["${REGISTRY}/${app}:${BRANCH}-sha-${SHA}"] : [],
    VERSION != "" ? ["${REGISTRY}/${app}:${VERSION}"] : [],
  )
}

# SBOM + max-mode SLSA provenance on published images. Off for local builds:
# the default docker driver cannot store attestations.
function "attest" {
  params = []
  result = SHA == "" ? [] : ["type=sbom", "type=provenance,mode=max"]
}

group "default" {
  targets = ["community-app"]
}

target "community-app" {
  context    = "."
  dockerfile = "docker/tauto-app.Dockerfile"
  args = {
    NEXT_PUBLIC_APP_URL          = ""
    NEXT_PUBLIC_OTP_AUTH_ENABLED = ""
  }
  tags   = tags("community-app")
  attest = attest()
}
