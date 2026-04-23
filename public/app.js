const grid = document.getElementById("grid");
const counter = document.getElementById("counter");
const resetButton = document.getElementById("reset-button");

function render(racks) {
  grid.innerHTML = "";

  let activeCount = 0;

  for (const rack of racks) {
    if (rack.active) {
      activeCount++;
    }

    const card = document.createElement("div");

    card.className = `rack ${rack.active ? "online" : "offline"}`;

    card.innerHTML = `
      <div class="emoji">
        ${rack.active ? "⚡" : "💀"}
      </div>

      <div class="name">
        ${rack.name}
      </div>

      <div class="status">
        ${rack.active ? "ONLINE" : "OFFLINE"}
      </div>
    `;

    grid.appendChild(card);
  }

  counter.textContent =
    `${activeCount} / ${racks.length} racks repaired`;

  if (activeCount === racks.length) {
    counter.textContent += " — ALL SYSTEMS ONLINE!";
  }
}

async function loadInitialState() {
  const response = await fetch("/state");
  const racks = await response.json();

  render(racks);
}

const eventSource = new EventSource("/events");

eventSource.onmessage = (event) => {
  const racks = JSON.parse(event.data);
  render(racks);
};

resetButton.addEventListener("click", async () => {
  await fetch("/reset", {
    method: "POST",
  });
});

loadInitialState();