const API = "/api";

const state = {
  view: "documents",
  documents: [],
  editingId: null,
  historyPage: 1,
};

const elements = {
  userId: document.querySelector("#userId"),
  searchInput: document.querySelector("#searchInput"),
  sortSelect: document.querySelector("#sortSelect"),
  grid: document.querySelector("#documentGrid"),
  dialog: document.querySelector("#documentDialog"),
  form: document.querySelector("#documentForm"),
};

function headers(json = false) {
  const result = { "x-user-id": elements.userId.value.trim() || "brachi" };
  if (json) result["Content-Type"] = "application/json";
  return result;
}

async function request(url, options = {}) {
  const response = await fetch(url, options);
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new Error(body?.error?.message || `Error (${response.status})`);
  }
  return response.status === 204 ? null : response.json();
}

function showToast(message) {
  const toast = document.querySelector("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 2600);
}

async function loadDocuments() {
  const params = new URLSearchParams();
  const sortBy = elements.sortSelect.value;
  if (sortBy) params.set("sortBy", sortBy);
  try {
    state.documents = await request(`${API}/documents${params.size ? `?${params}` : ""}`, { headers: headers() });
    renderDocuments();
  } catch (error) {
    showToast(error.message);
  }
}

function renderDocuments() {
  const query = elements.searchInput.value.trim().toLowerCase();
  const documents = state.documents.filter((document) =>
    [document.title, document.path, document.author].some((value) => value?.toLowerCase().includes(query))
  );

  if (!documents.length) {
    elements.grid.innerHTML = `<div class="empty">No documents found</div>`;
    return;
  }

  elements.grid.innerHTML = documents.map((document) => `
    <article class="document-card">
      <h3>${escapeHtml(document.title)}</h3>
      <div class="path">${escapeHtml(document.path)}</div>
      <div class="card-meta">
        <span>${escapeHtml(document.author)}</span>
        <div class="card-actions">
          <button class="icon-button" title="Open" onclick="openDocument('${document.id}')">✎</button>
          <button class="icon-button" title="Download PDF" onclick="downloadPdf('${document.id}')">↓</button>
          <button class="icon-button danger" title="Delete" onclick="deleteDocument('${document.id}')">×</button>
        </div>
      </div>
    </article>
  `).join("");
}

function escapeHtml(value) {
  const div = document.createElement("div");
  div.textContent = value ?? "";
  return div.innerHTML;
}

async function openDocument(id) {
  try {
    const document = await request(`${API}/documents/${encodeURIComponent(id)}`, { headers: headers() });
    state.editingId = id;
    document.querySelector("#dialogTitle").textContent = "Edit Document";
    elements.form.elements.title.value = document.title;
    elements.form.elements.path.value = document.path;
    elements.form.elements.content.value = document.content;
    elements.dialog.showModal();
  } catch (error) {
    showToast(error.message);
  }
}

function newDocument() {
  state.editingId = null;
  document.querySelector("#dialogTitle").textContent = "New Document";
  elements.form.reset();
  elements.dialog.showModal();
}

elements.form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const data = {
    title: elements.form.elements.title.value.trim(),
    path: elements.form.elements.path.value.trim(),
    content: elements.form.elements.content.value,
  };

  try {
    if (state.editingId) {
      await request(`${API}/documents/${encodeURIComponent(state.editingId)}`, {
        method: "PUT",
        headers: headers(true),
        body: JSON.stringify(data),
      });
      showToast("Document updated");
    } else {
      await request(`${API}/documents`, {
        method: "POST",
        headers: headers(true),
        body: JSON.stringify(data),
      });
      showToast("Document created");
    }
    elements.dialog.close();
    await loadDocuments();
  } catch (error) {
    showToast(error.message);
  }
});

async function deleteDocument(id) {
  if (!window.confirm("Delete this document?")) return;
  try {
    await request(`${API}/documents/${encodeURIComponent(id)}`, {
      method: "DELETE",
      headers: headers(),
    });
    showToast("Document deleted");
    await loadDocuments();
  } catch (error) {
    showToast(error.message);
  }
}

async function downloadPdf(id) {
  try {
    const response = await fetch(`${API}/documents/${encodeURIComponent(id)}/pdf`, { headers: headers() });
    if (!response.ok) throw new Error("Unable to download the PDF");
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `document-${id}.pdf`;
    link.click();
    URL.revokeObjectURL(url);
  } catch (error) {
    showToast(error.message);
  }
}

async function loadHistory(page = 1) {
  state.historyPage = page;
  const params = new URLSearchParams({ page: String(page), limit: "10" });
  const pathPrefix = document.querySelector("#historyPath").value.trim();
  const documentId = document.querySelector("#historyDocumentId").value.trim();
  const operationType = document.querySelector("#historyType").value;
  if (pathPrefix) params.set("pathPrefix", pathPrefix);
  if (documentId) params.set("documentId", documentId);
  if (operationType) params.set("operationType", operationType);

  try {
    const history = await request(`${API}/history?${params}`, { headers: headers() });
    renderHistory(history);
  } catch (error) {
    showToast(error.message);
  }
}

function renderHistory(history) {
  const list = document.querySelector("#historyList");
  if (!history.items.length) {
    list.innerHTML = `<div class="empty">No history actions found</div>`;
  } else {
    list.innerHTML = history.items.map((item) => `
      <div class="history-row">
        <span class="operation ${item.operationType}">${operationName(item.operationType)}</span>
        <div><strong>${escapeHtml(item.documentPath)}</strong><br><small>${escapeHtml(item.documentId)}</small></div>
        <span>${escapeHtml(item.user)}</span>
        <span>${new Date(item.timestamp).toLocaleString("he-IL")}</span>
      </div>
    `).join("");
  }

  const pager = document.querySelector("#historyPager");
  pager.innerHTML = "";
  for (let page = 1; page <= history.totalPages; page += 1) {
    const button = document.createElement("button");
    button.className = page === history.page ? "primary-button" : "secondary-button";
    button.textContent = String(page);
    button.onclick = () => loadHistory(page);
    pager.appendChild(button);
  }
}

function operationName(operation) {
  return { CREATE: "Create", UPDATE: "Update", DELETE: "Delete" }[operation] || operation;
}

async function clearHistory() {
  if (!window.confirm("Clear all history?")) return;
  try {
    await request(`${API}/history`, { method: "DELETE", headers: headers() });
    showToast("History cleared");
    await loadHistory(1);
  } catch (error) {
    showToast(error.message);
  }
}

document.querySelector("#newDocumentButton").addEventListener("click", newDocument);
document.querySelector("#closeDialog").addEventListener("click", () => elements.dialog.close());
document.querySelector("#cancelDocument").addEventListener("click", () => elements.dialog.close());
document.querySelector("#clearHistoryButton").addEventListener("click", clearHistory);
document.querySelector("#applyHistoryFilters").addEventListener("click", () => loadHistory(1));
elements.searchInput.addEventListener("input", renderDocuments);
elements.sortSelect.addEventListener("change", loadDocuments);

document.querySelectorAll(".nav-item").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".nav-item").forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    state.view = button.dataset.view;
    const isDocuments = state.view === "documents";
    document.querySelector("#documentsView").classList.toggle("hidden", !isDocuments);
    document.querySelector("#historyView").classList.toggle("hidden", isDocuments);
    document.querySelector("#newDocumentButton").classList.toggle("hidden", !isDocuments);
    document.querySelector("#clearHistoryButton").classList.toggle("hidden", isDocuments);
    document.querySelector("#pageEyebrow").textContent = isDocuments ? "All documents" : "System actions";
    document.querySelector("#pageTitle").textContent = isDocuments ? "Documents" : "History";
    if (isDocuments) loadDocuments();
    else loadHistory(1);
  });
});

elements.userId.addEventListener("change", () => {
  if (state.view === "documents") loadDocuments();
  else loadHistory(state.historyPage);
});

loadDocuments();
