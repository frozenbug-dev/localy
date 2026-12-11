// Runtime configuration for development. In production Caddy serves this path from its environment
// instead (see web/docker/Caddyfile), so the same image can be configured per deployment.
window.LOCALY_CONFIG = {authMethods: 'email,google,sso'}
