const INIT_GAME_STATE = { racks: [], events: [] };

const INIT_RACK = {
    active: false,
    cash: 0,
    efficiency: 0,
    bandwidth: 0,
    security: 0,
    cash_display: 0,
    efficiency_display: 0,
    bandwidth_display: 0,
    security_display: 0
}

function initAlpine(alpineComponent, withPolling = false) {
    fetch("/state")
        .then((response) => response.json())
        .then((data) => {
            alpineComponent.gameState = data;
            // Initialize animated values for racks
            alpineComponent.gameState.total_cash_display = alpineComponent.gameState.total_cash;
            alpineComponent.gameState.racks.forEach((rack) => {
                rack.cash_display = rack.cash;
                rack.efficiency_display = rack.efficiency;
                rack.bandwidth_display = rack.bandwidth;
                rack.security_display = rack.security;
            });
        });

    if ( withPolling ) {
        setInterval(() => {
            fetch("/state")
                .then((response) => response.json())
                .then((data) => {
                    alpineComponent.gameState = mergeGameState(alpineComponent.gameState, data);
                });
        }, 500);
    } else {
        // Use SSE for real-time updates without polling
        const eventSource = new EventSource("/events");

        eventSource.onmessage = (event) => {
            //console.log(Date.now() + ": Received state update from server");
            //console.log("Event data:", event.data);
            const freshData = JSON.parse(event.data);
            alpineComponent.gameState = mergeGameState(alpineComponent.gameState, freshData);
        };
    }

}

function mergeGameState(current, fresh) {
    // THIS DOESN'T WORK:  return fresh;
    // ...because the server isn't tracking animation display values, so this would overwrite them.
    // Instead, we need to keep the current values and overwrite only the fresh data

    // Avoid issues with AlpineJS proxy object by creating a deep copy of the current state
    // (spreading the proxy object directly using `...` doesn't do what we need here)
    current = JSON.parse(JSON.stringify(current)); 
    return {
        ...current,  // Start with current state to preserve display values
        ...fresh,    // Overwrite with fresh data
        racks: current.racks.map((rack, i) => {
            const freshRack = fresh.racks[i] || {};
            return {
                ...rack,   // Start with current rack to preserve display values
                ...freshRack // Overwrite with fresh rack data
            };
        }),
        events: current.events.map((evt, i) => {
            const freshEvt = fresh.events[i] || {};
            return {
                ...evt,   // Start with current event to preserve any display values (if needed)
                ...freshEvt // Overwrite with fresh event data
            };
        })
    };
}

function animate(target, display) {
    const diff = target - display;
    const absDiff = Math.abs(diff);

    // base smoothing factor
    let speed = 0.08;

    // accelerate for large jumps
    if (absDiff > 10000) speed = 0.35;
    else if (absDiff > 1000) speed = 0.2;
    else if (absDiff > 100) speed = 0.12;

    // exponential smoothing with dynamic speed
    display += diff * speed;

    // snap threshold to prevent infinite drift
    if (absDiff < 0.001) {
        display = target;
    }

    return display;
}

export {
    initAlpine,
    animate,
    INIT_GAME_STATE,
    INIT_RACK
}