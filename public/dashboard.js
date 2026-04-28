import { animate, initAlpine, INIT_GAME_STATE } from "./core.js";

document.addEventListener("alpine:init", () => {
    Alpine.data("dashboard", () => ({
        gameState: INIT_GAME_STATE,
        showLeaderboard: false,

        init() { 
            initAlpine(this);
            this._animate();
        },

        activeCount() {
            if (!this.gameState) { return 0; }
            return this.gameState.racks.filter((rack) => rack.active).length;
        },

        isLeader(stat, value) {
            for ( let rack of this.gameState.racks ) {
                if ( rack[stat] > value ) {
                    return false;
                }
            }
            return true;
        },

        _animate() {
            this.gameState.totalCashDisplay = animate(this.gameState.totalCash, this.gameState.totalCashDisplay);
            for ( let i = 0; i < this.gameState.racks.length; ++i ) {
                const rack = this.gameState.racks[i];
                if ( rack.active ) {
                    rack.cashDisplay = animate(rack.cash, rack.cashDisplay);
                    rack.efficiencyDisplay = animate(rack.efficiency, rack.efficiencyDisplay);
                    rack.bandwidthDisplay = animate(rack.bandwidth, rack.bandwidthDisplay);
                    rack.securityDisplay = animate(rack.security, rack.securityDisplay);
                }
            }

            requestAnimationFrame(() => this._animate());
        }
    }));
});
