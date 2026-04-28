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
                        json.messages.forEach(m => this.commandLog.push(formatMessage(m)));
                        console.log(json.data);
                    }

                    // Keep the terminal scrolled to bottom
                    requestAnimationFrame(() => {
                        const term = document.getElementById("terminal");
                        term.scrollTop = term.scrollHeight;
                    });
                });
        },

        formatAlert(alertText) {
            if ( alertText.startsWith("[WARN]:") ) {
                return `<span class="warn">${alertText.substring(7)}</span>`;
            } else if ( alertText.startsWith("[ALERT]:") ) {
                return `<span class="alert">${alertText.substring(8)}</span>`;
            } else {
                return alertText;
            }
        },

        _animate() {
            for ( let i = 0; i < this.gameState.racks.length; ++i ) {
                const rack = this.gameState.racks[i];
                if ( rack.active ) {
                    rack.cashDisplay = animate(rack.cash, rack.cashDisplay);
                    rack.cashPerSecondDisplay = animate(rack.cashPerSecond, rack.cashPerSecondDisplay);
                    rack.efficiencyDisplay = animate(rack.efficiency, rack.efficiencyDisplay);
                    rack.bandwidthDisplay = animate(rack.bandwidth, rack.bandwidthDisplay);
                    rack.securityDisplay = animate(rack.security, rack.securityDisplay);
                }
            }

            requestAnimationFrame(() => this._animate());
        }
    }));
});

function formatMessage(msg) {
    return msg
            .replace(/\n/g, "<br>")
            .replace(/ /g, "&nbsp;")
            .replace(/__SYS__/g, '<svg class="icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M7,2V13H10V22L17,10H13L17,2H7Z" fill="currentColor" /></svg>')
            .replace(/__BW__/g, '<svg class="icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="currentColor" d="M12,21L15.6,16.2C14.6,15.45 13.35,15 12,15C10.65,15 9.4,15.45 8.4,16.2L12,21M12,3C7.95,3 4.21,4.34 1.2,6.6L3,9C5.5,7.12 8.62,6 12,6C15.38,6 18.5,7.12 21,9L22.8,6.6C19.79,4.34 16.05,3 12,3M12,9C9.3,9 6.81,9.89 4.8,11.4L6.6,13.8C8.1,12.67 9.97,12 12,12C14.03,12 15.9,12.67 17.4,13.8L19.2,11.4C17.19,9.89 14.7,9 12,9Z" /></svg>')
            .replace(/__SEC__/g, '<svg class="icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="currentColor" d="M12,12H19C18.47,16.11 15.72,19.78 12,20.92V12H5V6.3L12,3.19M12,1L3,5V11C3,16.55 6.84,21.73 12,23C17.16,21.73 21,16.55 21,11V5L12,1Z" /></svg>')
            ;
}