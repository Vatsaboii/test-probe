import {
  addCredential,
  findCredentialById,
  listCredentials,
  removeCredential,
  replaceCredential
} from "../services/credentialService.js";

export async function createCredential(req, res, next) {
  try {
    const credential = await addCredential(req.body);
    res.status(201).json(credential);
  } catch (error) {
    next(error);
  }
}

export async function getCredentials(_req, res, next) {
  try {
    const credentials = await listCredentials();
    res.json({
      count: credentials.length,
      data: credentials
    });
  } catch (error) {
    next(error);
  }
}

export async function getCredential(req, res, next) {
  try {
    const credential = await findCredentialById(req.params.id);

    if (!credential) {
      return res.status(404).json({ message: "Credential not found." });
    }

    return res.json({ data: credential });
  } catch (error) {
    return next(error);
  }
}

export async function updateCredential(req, res, next) {
  try {
    const credential = replaceCredential(req.params.id, req.body);

    if (!credential) {
      return res.status(404).json({ message: "Credential not found." });
    }

    return res.json(credential);
  } catch (error) {
    return next(error);
  }
}

export async function deleteCredential(req, res, next) {
  try {
    const removed = await removeCredential(req.params.id);

    if (!removed) {
      return res.status(404).json({ message: "Credential not found." });
    }

    return res.json({ message: "Credential deleted.", id: req.params.id });
  } catch (error) {
    return next(error);
  }
}
