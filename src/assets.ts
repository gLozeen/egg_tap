import { ui_bundle } from "./ui";

export const manifest = {
  bundles: [
    {
      name: "animations",
      assets: [
        {
          alias: "egg-skeleton",
          src: "/animations/egg/animation_fs_eggs.json",
        },
        {
          alias: "egg-atlas",
          src: "animations/egg/1/animation_fs_eggs.atlas",
        },
        {
          alias: "egg_effects-skeleton",
          src: "/animations/egg_effects/animation_egg_effects.json",
        },
        {
          alias: "egg_effects-atlas",
          src: "animations/egg_effects/1/animation_egg_effects.atlas",
        },
        {
          alias: "egg_end_effect-skeleton",
          src: "/animations/egg_end_effect/animation_egg_end_effect.json",
        },
        {
          alias: "egg_end_effect-atlas",
          src: "animations/egg_end_effect/1/animation_egg_end_effect.atlas",
        },
        {
          alias: "egg_way-skeleton",
          src: "/animations/egg_way/animation_egg_way.json",
        },
        {
          alias: "egg_way-atlas",
          src: "animations/egg_way/1/animation_egg_way.atlas",
        },
        {
          alias: "thunderbolt-skeleton",
          src: "/animations/thunderbolt/animation_thunderbolt.json",
        },
        {
          alias: "thunderbolt-atlas",
          src: "animations/thunderbolt/1/animation_thunderbolt.atlas",
        },
        {
          alias: "animation_phoenix_cash-atlas",
          src: "animations/animation_phoenix_cash/1/animation_phoenix_cash.atlas",
        },
        {
          alias: "animation_phoenix_cash-skeleton",
          src: "animations/animation_phoenix_cash/animation_phoenix_cash.json",
        },
        {
          alias: "winbox-atlas",
          src: "animations/winbox/1/animation_winbox.atlas",
        },
        {
          alias: "winbox-skeleton",
          src: "animations/winbox/animation_winbox.json",
        },
      ],
    },
    {
      name: "fonts",
      assets: [
        {
          alias: "Gold",
          src: "fonts/Gold/Gold.fnt",
        },
        {
          alias: "winbox-font",
          src: "fonts/winbox/winbox.fnt",
        },
      ],
    },
    {
      name: "images",
      assets: [
        {
          alias: "background",
          src: "img/background/atlas-hdpi.json",
        },
      ],
    },
    ui_bundle,
  ],
};
