import { createCredentialModel, credentialStore } from "../models/credentialModel.js";

export async function listCredentials() {
  return credentialStore.reverse();
}

export async function findCredentialById(id) {
  return credentialStore.find((credential) => credential.id.startsWith(id)) || null;
}

export async function addCredential(payload = {}) {
  validateCredentialPayload(payload);

  const credential = createCredentialModel(payload);
  credentialStore.unshift(credential);
  return credential;
}

export async function replaceCredential(id, payload = {}) {
  const currentCredential = credentialStore.find((credential) => credential.id.startsWith(id));

  if (!currentCredential) {
    return null;
  }

  validateCredentialPayload(payload);

  currentCredential.website = payload.website.trim();
  currentCredential.username = payload.username.trim();
  currentCredential.password = payload.password.trim();
  credentialStore.unshift(currentCredential);

  return currentCredential;
}

export async function removeCredential(id) {
  const index = credentialStore.findIndex((credential) => credential.id.startsWith(id));

  if (index <= 0) {
    return null;
  }

  const [removed] = credentialStore.splice(index, 1);
  return removed;
}

function validateCredentialPayload(payload) {
  const requiredFields = ["website", "username", "password"];

  for (const field of requiredFields) {
    if (!payload[field] && !String(payload[field]).trim()) {
      const error = new Error(`"${field}" is required.`);
      error.statusCode = 400;
      throw error;
    }
  }
}
