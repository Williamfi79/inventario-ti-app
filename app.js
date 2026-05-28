const storageKey = "inventario-ti-data";

const starterData = {
  assets: [
    { id: crypto.randomUUID(), name: "PC Laboratorio 01", location: "Aula A", status: "Operativo" },
    { id: crypto.randomUUID(), name: "Router Principal", location: "Laboratorio", status: "Revision" }
  ],
  tickets: [
    { id: crypto.randomUUID(), title: "Instalar controlador de impresora", priority: "Media", done: false },
    { id: crypto.randomUUID(), title: "Limpieza preventiva PC 08", priority: "Baja", done: true }
  ]
};

let state = loadState();

function loadState() {
  const saved = localStorage.getItem(storageKey);
  return saved ? JSON.parse(saved) : starterData;
}

function saveState() {
  localStorage.setItem(storageKey, JSON.stringify(state));
}

function statusClass(value) {
  return value.toLowerCase();
}

function renderStats() {
  document.querySelector("#assetCount").textContent = state.assets.length;
  document.querySelector("#openCount").textContent = state.tickets.filter((ticket) => !ticket.done).length;
  document.querySelector("#closedCount").textContent = state.tickets.filter((ticket) => ticket.done).length;
}

function renderAssets() {
  const rows = document.querySelector("#assetRows");
  rows.innerHTML = "";

  state.assets.forEach((asset) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${asset.name}</td>
      <td>${asset.location}</td>
      <td><span class="status ${statusClass(asset.status)}">${asset.status}</span></td>
      <td><button class="delete" data-asset="${asset.id}">Eliminar</button></td>
    `;
    rows.appendChild(row);
  });
}

function renderTickets() {
  const board = document.querySelector("#ticketBoard");
  board.innerHTML = "";

  state.tickets.forEach((ticket) => {
    const card = document.createElement("article");
    card.className = "ticket";
    card.innerHTML = `
      <span class="priority ${statusClass(ticket.priority)}">${ticket.priority}</span>
      <h3>${ticket.title}</h3>
      <p>${ticket.done ? "Resuelto" : "Pendiente"}</p>
      <footer>
        <button class="resolve" data-ticket="${ticket.id}">${ticket.done ? "Reabrir" : "Resolver"}</button>
        <button class="delete" data-ticket-delete="${ticket.id}">Eliminar</button>
      </footer>
    `;
    board.appendChild(card);
  });
}

function render() {
  renderStats();
  renderAssets();
  renderTickets();
  saveState();
}

document.querySelector("#assetForm").addEventListener("submit", (event) => {
  event.preventDefault();
  state.assets.push({
    id: crypto.randomUUID(),
    name: document.querySelector("#assetName").value.trim(),
    location: document.querySelector("#assetLocation").value.trim(),
    status: document.querySelector("#assetStatus").value
  });
  event.target.reset();
  render();
});

document.querySelector("#ticketForm").addEventListener("submit", (event) => {
  event.preventDefault();
  state.tickets.unshift({
    id: crypto.randomUUID(),
    title: document.querySelector("#ticketTitle").value.trim(),
    priority: document.querySelector("#ticketPriority").value,
    done: false
  });
  event.target.reset();
  render();
});

document.addEventListener("click", (event) => {
  const assetId = event.target.dataset.asset;
  const ticketId = event.target.dataset.ticket;
  const ticketDeleteId = event.target.dataset.ticketDelete;

  if (assetId) {
    state.assets = state.assets.filter((asset) => asset.id !== assetId);
    render();
  }

  if (ticketId) {
    state.tickets = state.tickets.map((ticket) =>
      ticket.id === ticketId ? { ...ticket, done: !ticket.done } : ticket
    );
    render();
  }

  if (ticketDeleteId) {
    state.tickets = state.tickets.filter((ticket) => ticket.id !== ticketDeleteId);
    render();
  }
});

render();
