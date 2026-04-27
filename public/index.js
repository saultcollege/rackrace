import { animate, initAlpine, INIT_GAME_STATE, INIT_RACK } from "./core.js";

document.addEventListener("alpine:init", () => {
    Alpine.data("client", () => ({
        gameState: INIT_GAME_STATE,
        rackName: "",
        commandText: "",
        commandLog: [ "System online. Type 'help' for commands." ],
        alerts: [],

        init() { 
            initAlpine(this, true);
            this.activateRack();
            this._animate();

            const targetInput = document.getElementById('input');
            targetInput.focus();

            // Always keep focus on the input
            document.addEventListener('keydown', (event) => {
                if (document.activeElement !== targetInput) {
                    targetInput.focus();
                }
            });
        },

        activateRack() {
            var params = new URLSearchParams(window.location.search);
            var queryString = "";
            if ( params.has("ip") ) {
                queryString = "?ip=" + encodeURIComponent(params.get("ip"));
            }

            fetch("/activate" + queryString, { method: "POST" })
            .then((response) => response.text())
            .then((rackName) => {
                this.rackName = rackName;
                console.log(`Activated rack: ${rackName}`);
            })
            .catch((error) => {
                console.error("Error activating rack:", error);
            });
        },

        me() {
            const r = this.gameState.racks.find((rack) => rack.name === this.rackName);
            return r || INIT_RACK;
        },

        parseCommand() {
            const cmd = this.commandText.trim();

            this.commandLog.push("> " + cmd);
            this.commandText = "";

            fetch(`/command/${this.rackName}/${cmd}`, { "method" : "POST" })
                .then(data => data.json())
                .then(json => {
                    if ( json.err ) {
                        this.commandLog.push(`<span class="error">${json.err.display}</span>`);
                        console.log(json.err.data);
                    } else {
                        json.messages.forEach(m => this.commandLog.push(m.replace(/\n/g, "<br>").replace(/ /g, "&nbsp;")));
                        console.log(json.data);
                    }

                    // Keep the terminal scrolled to bottom
                    requestAnimationFrame(() => {
                        const term = document.getElementById("terminal");
                        term.scrollTop = term.scrollHeight;
                    });
                });
        },

        _animate() {
            for ( let i = 0; i < this.gameState.racks.length; ++i ) {
                const rack = this.gameState.racks[i];
                if ( rack.active ) {
                    rack.cash_display = animate(rack.cash, rack.cash_display);
                    rack.efficiency_display = animate(rack.efficiency, rack.efficiency_display);
                    rack.bandwidth_display = animate(rack.bandwidth, rack.bandwidth_display);
                    rack.security_display = animate(rack.security, rack.security_display);
                }
            }

            requestAnimationFrame(() => this._animate());
        }
    }));
});
