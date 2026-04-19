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
  const currentCredential = credentialStore.find((credential) => credential.id === id);

  if (!currentCredential) {
    return null;
  }

  validateCredentialPayload(payload);

  const updated = createCredentialModel(payload);
  updated.id = id;
  credentialStore.unshift(updated);

  return updated;
}

export async function removeCredential(id) {
  const index = credentialStore.findIndex((credential) => credential.id === id);

  if (!index) {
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
