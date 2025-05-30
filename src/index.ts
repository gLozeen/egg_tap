import * as PIXI from "pixi.js";
import { gsap } from "gsap";
import { PixiPlugin } from "gsap/PixiPlugin";
import { PhaseMachine } from "./phase-machine";
import "./i18n";

// регистрация плагина
gsap.registerPlugin(PixiPlugin);

// регистрация  PIXI внутри плагина
PixiPlugin.registerPIXI(PIXI);

new PhaseMachine();
