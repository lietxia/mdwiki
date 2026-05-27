/**
 * MDwiki - Main entry point
 * Exports the $.md namespace and initializes the application.
 */
import { init } from "./init.js";
import { getLogger } from "./logging.js";
import { Stage } from "./stage.js";
import { setupUtil } from "./util.js";
import { setupModules } from "./modules.js";
import { setupBasicSkeleton } from "./basic_skeleton.js";
import { setupBootstrap } from "./bootstrap.js";
import { setupGimmicker } from "./gimmicker.js";
import { setupMain } from "./main.js";
import { registerGimmicks } from "./gimmicks/index.js";

init();
$.md.getLogger = getLogger;
$.Stage = Stage;
setupUtil();
setupModules();
setupBasicSkeleton();
setupBootstrap();
setupGimmicker();
registerGimmicks();
setupMain();
