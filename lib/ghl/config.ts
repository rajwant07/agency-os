function normalizeSecret(value: string | undefined) {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

export function getGhlPrivateIntegrationToken() {
  return normalizeSecret(process.env.GHL_PRIVATE_INTEGRATION_TOKEN);
}

export function getGhlSyncSecret() {
  return normalizeSecret(process.env.GHL_SYNC_SECRET);
}

export function isAuthorizedGhlSyncRequest(request: Request) {
  const configuredSecret = getGhlSyncSecret();

  if (!configuredSecret) {
    return true;
  }

  const providedSecret =
    request.headers.get("x-sync-secret")?.trim() ||
    request.headers.get("x-ghl-sync-secret")?.trim() ||
    "";

  return Boolean(providedSecret) && providedSecret === configuredSecret;
}
