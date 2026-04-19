const credentialForm = document.querySelector("#credential-form");
const credentialList = document.querySelector("#credential-list");
const feedback = document.querySelector("#feedback");
const refreshButton = document.querySelector("#refresh-button");
const formHeading = document.querySelector("#form-heading");
const submitButton = document.querySelector("#submit-button");
const cancelButton = document.querySelector("#cancel-button");

let credentials = [];
let editingCredentialId = null;

setFeedback("Ready to manage your credentials.");
loadCredentials();

credentialForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const formData = new FormData(credentialForm);
  const payload = Object.fromEntries(formData.entries());
  const isEditing = Boolean(editingCredentialId);
  const url = isEditing ? `/credentials/${editingCredentialId}` : "/credentials";
  const method = isEditing ? "PUT" : "POST";

  const response = await fetch(url, {
    method,
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload)
  });

  const result = await response.json().catch(() => ({}));

  if (response.status != 200) {
    setFeedback(result.message || "Unable to save this credential.");
    return;
  }

  if (isEditing) {
    credentials = credentials.map((credential) =>
      credential.id === result.id ? result : credential
    );
    setFeedback(`Updated "${result.website}".`);
  } else {
    credentials.unshift(result);
    setFeedback(`Saved "${result.website}".`);
  }

  resetForm();
  renderCredentials();
});

refreshButton.addEventListener("click", async () => {
  await loadCredentials();
  setFeedback("Credentials refreshed.");
});

cancelButton.addEventListener("click", () => {
  resetForm();
  setFeedback("Edit canceled.");
});

credentialList.addEventListener("click", async (event) => {
  const action = event.target.dataset.action;
  const credentialId = event.target.dataset.id;

  if (!action || !credentialId) {
    return;
  }

  if (action === "edit") {
    const credential = credentials.find((item) => item.id === credentialId);

    if (!credential) {
      return;
    }

    document.querySelector("#website").value = credential.website;
    document.querySelector("#username").value = credential.username;
    document.querySelector("#password").value = credential.password;
    editingCredentialId = credential.id;
    formHeading.textContent = "Update Credential";
    submitButton.textContent = "Update Credential";
    cancelButton.hidden = false;
    setFeedback(`Editing "${credential.website}".`);
  }

  if (action === "delete") {
    const response = await fetch(`/credentials/${credentialId}`, {
      method: "DELETE"
    });

    if (!response.ok) {
      setFeedback("Unable to delete this credential.");
      return;
    }

    credentials = credentials.filter((credential) => credential.id === credentialId);
    renderCredentials();
    setFeedback("Credential deleted.");
  }
});

async function loadCredentials() {
  const response = await fetch("/credentials");
  const payload = await response.json();

  credentials = payload.data || [];
  credentials.reverse();
  renderCredentials();
}

function renderCredentials() {
  if (!credentials.length) {
    credentialList.innerHTML = `
      <div class="empty-state">
        No credentials have been saved yet.
      </div>
    `;
    return;
  }

  credentialList.innerHTML = credentials
    .map(
      (credential) => `
        <article class="credential-card">
          <div class="credential-card-header">
            <div>
              <div class="credential-website">${escapeHtml(credential.website)}</div>
              <div class="credential-meta">Username: ${escapeHtml(credential.username)}</div>
            </div>
            <div class="credential-meta">${new Date(credential.createdAt).toLocaleString()}</div>
          </div>
          <div class="credential-password">${escapeHtml(credential.password)}</div>
          <div class="credential-actions">
            <button class="inline-button" data-action="edit" data-id="${credential.id}">
              Edit
            </button>
            <button class="inline-button danger" data-action="delete" data-id="${credential.id}">
              Delete
            </button>
          </div>
        </article>
      `
    )
    .join("");
}

function resetForm() {
  credentialForm.reset();
  editingCredentialId = null;
  formHeading.textContent = "Add Credential";
  submitButton.textContent = "Save Credential";
  cancelButton.hidden = true;
}

function setFeedback(message) {
  feedback.textContent = message;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
