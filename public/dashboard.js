import { animate, initAlpine, INIT_GAME_STATE } from "./core.js";

document.addEventListener("alpine:init", () => {
    Alpine.data("dashboard", () => ({
        gameState: INIT_GAME_STATE,

        init() { 
            initAlpine(this);
            this._animate();
        },

        activeCount() {
            if (!this.gameState) { return 0; }
            return this.gameState.racks.filter((rack) => rack.active).length;
        },

        _animate() {
            this.gameState.total_cash_display = animate(this.gameState.total_cash, this.gameState.total_cash_display);
            for ( let i = 0; i < this.gameState.racks.length; ++i ) {
                const rack = this.gameState.racks[i];
                if ( rack.active ) {
                    rack.cash_display = animate(rack.cash, rack.cash_display);
                    rack.efficiency_display = animate(rack.efficiency, rack.efficiency_display);
                    rack.bandwidth_display = animate(rack.bandwidth, rack.bandwidth_display);
                    rack.security_display = animate(rack.bandwidth, rack.security_display);
                }
            }

            requestAnimationFrame(() => this._animate());
        }
    }));
});
