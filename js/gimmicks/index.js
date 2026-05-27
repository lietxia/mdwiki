import { registerAlerts } from "./alerts.js";
import { registerCarousel } from "./carousel.js";
import { registerChart } from "./chart.js";
import { registerGist } from "./gist.js";
import { registerIframe } from "./iframe.js";
import { registerMath } from "./math.js";
import { registerPrism } from "./prism.js";
import { registerThemechooser } from "./themechooser.js";
import { registerYoutube } from "./youtube_embed.js";
import { registerYuml } from "./yuml.js";

export function registerGimmicks() {
    registerAlerts();
    registerCarousel();
    registerChart();
    registerGist();
    registerIframe();
    registerMath();
    registerPrism();
    registerThemechooser();
    registerYoutube();
    registerYuml();
}
