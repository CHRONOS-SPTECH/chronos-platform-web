import sessionService from "../services/sessionService";

const getStorageKey = () => {
  const usuario = sessionService.getSession()?.usuario;
  const ownerId =
    usuario?.id_usuario ?? usuario?.pessoa?.id_pessoa ?? usuario?.email_login;
  return ownerId == null
    ? null
    : `chronos:evento-drafts:${encodeURIComponent(String(ownerId))}`;
};

const readDrafts = () => {
  const storageKey = getStorageKey();
  if (!storageKey) return {};
  try {
    return JSON.parse(localStorage.getItem(storageKey) || "{}") || {};
  } catch {
    return {};
  }
};

export const getEventoDraft = (id) => readDrafts()[String(id)] || {};

export const saveEventoDraft = (id, data) => {
  const storageKey = getStorageKey();
  if (!id || !storageKey) return false;
  try {
    const drafts = readDrafts() || {};
    drafts[String(id)] = data;
    localStorage.setItem(storageKey, JSON.stringify(drafts));
    return true;
  } catch {
    return false;
  }
};

export const removeEventoDraft = (id) => {
  const storageKey = getStorageKey();
  if (!storageKey) return;
  const drafts = readDrafts();
  delete drafts[String(id)];
  localStorage.setItem(storageKey, JSON.stringify(drafts));
};
