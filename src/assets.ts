export const manifest = {
  bundles: [
    {
      name: "egg",
      assets: [
        {
          alias: "egg-skeleton",
          src: "/animations/egg/animation_fs_eggs.json",
        },
        {
          alias: "egg-atlas",
          src: "animations/egg/1/animation_fs_eggs.atlas",
        },
      ],
    },
    {
      name: "egg_effects",
      assets: [
        {
          alias: "egg_effects-skeleton",
          src: "/animations/egg_effects/animation_egg_effects.json",
        },
        {
          alias: "egg_effects-atlas",
          src: "animations/egg_effects/1/animation_egg_effects.atlas",
        },
      ],
    },
    {
      name: "egg_end_effect",
      assets: [
        {
          alias: "egg_end_effect-skeleton",
          src: "/animations/egg_end_effect/animation_egg_end_effect.json",
        },
        {
          alias: "egg_end_effect-atlas",
          src: "animations/egg_end_effect/1/animation_egg_end_effect.atlas",
        },
      ],
    },
    {
      name: "egg_way",
      assets: [
        {
          alias: "egg_way-skeleton",
          src: "/animations/egg_way/animation_egg_way.json",
        },
        {
          alias: "egg_way-atlas",
          src: "animations/egg_way/1/animation_egg_way.atlas",
        },
      ],
    },
    {
      name: "thunderbolt",
      assets: [
        {
          alias: "thunderbolt-skeleton",
          src: "/animations/thunderbolt/animation_thunderbolt.json",
        },
        {
          alias: "thunderbolt-atlas",
          src: "animations/thunderbolt/1/animation_thunderbolt.atlas",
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
          alias: "winbox",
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
  ],
};
