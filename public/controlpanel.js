import { initAlpine, INIT_GAME_STATE } from "./core.js";

document.addEventListener("alpine:init", () => {
    Alpine.data("controlpanel", () => ({
        gameState: INIT_GAME_STATE,
        authenticated: false,
        countdownTimeSetting: 0,
        password: "",

        init() {
            initAlpine(this);
            const params = new URLSearchParams(window.location.search);
            if (params.get("p")) {
                this.password = params.get("p");
                this.authenticate();
            }
        },

        resetRack(rackName) { 
            if ( rackName ) {
                fetch("/reset/" + rackName, { method: "POST" });
            } else {
                fetch("/reset", { method: "POST" }); 
            }
        },
        deactivateRack(rackName) { 
            if ( rackName ) {
                fetch("/deactivate/" + rackName, { method: "POST" });
            } else {
                fetch("/deactivate", { method: "POST" }); 
            }
        },
        togglePause() { 
            console.log("Toggling pause...");
            fetch("/toggle-pause", { method: "POST" }); 
        },

        startCountdown() {
            if ( this.countdownTimeSetting > 0 ) {
                fetch("/start-countdown", { 
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ seconds: this.countdownTimeSetting })
                }); 
            }
        },

        authenticate() {
            if (checkPassword(this.password)) {
                this.authenticated = true;
            } else {
                alert("Incorrect password!");
            }
        }
    }));
});

// It's the answer to the Ultimate Question of Life, The Universe, and Everything! ...in binary form...
function checkPassword(p) {
    if (p.length !== 6) return false;

    const c = [...p].map((x) => x.charCodeAt(0));

    return (
        (c[0] ^ 3) === 50 &&
        c[1] + 5 === 53 &&
        (c[2] ^ 7) === 54 &&
        c[3] - 2 === 46 &&
        (c[4] ^ 1) === 48 &&
        c[5] + 9 === 57
    );
}
