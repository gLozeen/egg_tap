import gsap from 'gsap';
import { Spine } from '@esotericsoftware/spine-pixi-v8';
import { defaultWinAmountDisplayConfig, WinAmountDisplay, WinAmountDisplayConfig } from './WinAmountDisplay';
import { SmartContainer, SmartContainerArgs } from '../smartContainer/SmartContainer';
import { resizeObject } from '../resizeObject';

export enum DefaultWinType {
  BIG = 'big',
  MEGA = 'mega',
  HUGE = 'huge',
}

export enum DefaultWinAnnouncerAnimation {
  BigShow = 'big_win_show',
  BigLoop = 'big_win_loop',
  BigHide = 'big_win_hide',

  HugeShow = 'huge_win_show',
  HugeLoop = 'huge_win_loop',
  HugeHide = 'huge_win_hide',

  MegaShow = 'mega_win_show',
  MegaLoop = 'mega_win_loop',
  MegaHide = 'mega_win_hide',
}

type AnimationPhase = 'show' | 'loop' | 'hide';

type WinAnimations<TWinType extends string, TAnimation> = Record<TWinType, Record<AnimationPhase, TAnimation>>;

type SoundCbs<TAnimation extends string = DefaultWinAnnouncerAnimation> = Record<TAnimation, (() => void) | null>;

export interface BaseWinAnnouncerConfig<
  TWinType extends string = DefaultWinType,
  TAnimation extends string = DefaultWinAnnouncerAnimation,
> {
  spine: Spine | null;
  countDurations?: Record<TWinType, number>;
  textSlotName?: string;
  smartContainerArgs?: SmartContainerArgs | null;
  thresholds?: Record<TWinType, number>;
  animations?: WinAnimations<TWinType, TAnimation>;
  soundCbs?: SoundCbs<TAnimation>;
  isOrientedAnimation?: boolean;
  orientationAnimationPrefix?: {
    pt: string;
    ls: string;
  };
  skipDelay?: number;
  amountDisplayConfig?: WinAmountDisplayConfig;
  onStart?: (() => void) | null;
  onComplete?: (() => void) | null;
}

interface WinAnnouncerConfigOverride<
  TWinType extends string = DefaultWinType,
  TAnimation extends string = DefaultWinAnnouncerAnimation,
> extends Omit<BaseWinAnnouncerConfig<TWinType, TAnimation>, 'spine'> {
  spine: Spine;
}

const defaultSoundEvents = {
  [DefaultWinAnnouncerAnimation.BigShow]: null,
  [DefaultWinAnnouncerAnimation.BigLoop]: null,
  [DefaultWinAnnouncerAnimation.BigHide]: null,

  [DefaultWinAnnouncerAnimation.MegaShow]: null,
  [DefaultWinAnnouncerAnimation.MegaLoop]: null,
  [DefaultWinAnnouncerAnimation.MegaHide]: null,

  [DefaultWinAnnouncerAnimation.HugeShow]: null,
  [DefaultWinAnnouncerAnimation.HugeLoop]: null,
  [DefaultWinAnnouncerAnimation.HugeHide]: null,
};

const defaultAnimations = {
  [DefaultWinType.BIG]: {
    show: DefaultWinAnnouncerAnimation.BigShow,
    loop: DefaultWinAnnouncerAnimation.BigLoop,
    hide: DefaultWinAnnouncerAnimation.BigHide,
  },
  [DefaultWinType.MEGA]: {
    show: DefaultWinAnnouncerAnimation.MegaShow,
    loop: DefaultWinAnnouncerAnimation.MegaLoop,
    hide: DefaultWinAnnouncerAnimation.MegaHide,
  },
  [DefaultWinType.HUGE]: {
    show: DefaultWinAnnouncerAnimation.HugeShow,
    loop: DefaultWinAnnouncerAnimation.HugeLoop,
    hide: DefaultWinAnnouncerAnimation.HugeHide,
  },
};

const defaultThresholds = {
  [DefaultWinType.BIG]: 10,
  [DefaultWinType.MEGA]: 25,
  [DefaultWinType.HUGE]: 50,
};

const defaultCountDurations = {
  [DefaultWinType.BIG]: 3,
  [DefaultWinType.MEGA]: 3,
  [DefaultWinType.HUGE]: 3,
};

export class BaseWinAnnouncer<
  TWinType extends string = DefaultWinType,
  TAnimation extends string = DefaultWinAnnouncerAnimation,
> extends SmartContainer {
  private readonly defaultConfig: Required<BaseWinAnnouncerConfig<TWinType, TAnimation>> = {
    spine: null,
    smartContainerArgs: null,
    countDurations: defaultCountDurations as Record<TWinType, number>,
    textSlotName: 'number',
    thresholds: defaultThresholds as Record<TWinType, number>,
    animations: defaultAnimations as WinAnimations<TWinType, TAnimation>,
    soundCbs: defaultSoundEvents as SoundCbs<TAnimation>,
    skipDelay: 1,
    isOrientedAnimation: false,
    orientationAnimationPrefix: {
      pt: 'pt',
      ls: 'ls',
    },
    amountDisplayConfig: defaultWinAmountDisplayConfig,
    onStart: null,
    onComplete: null,
  };

  private config: Required<WinAnnouncerConfigOverride<TWinType, TAnimation>>;

  private win = 0;
  private tweenObj = { count: 0 };
  private animationSequence: string[] = [];
  private countNumbers: number[] = [];
  private animationNameToTypeMap = new Map<string, TWinType>();
  private winAmountDisplay: WinAmountDisplay;
  private currentAnimationType: TWinType | null = null;
  private isSkip = false;

  constructor(configOverride: WinAnnouncerConfigOverride<TWinType, TAnimation>) {
    super(configOverride.smartContainerArgs ?? undefined);

    this.config = {
      ...this.defaultConfig,
      ...configOverride,
    };

    this.winAmountDisplay = new WinAmountDisplay(this.config.amountDisplayConfig);

    this.createAnnouncerObjects();
    this.setupListeners();
  }

  private createAnnouncerObjects() {
    const { spine, textSlotName } = this.config;

    const textField = this.winAmountDisplay.getTextField();

    spine.addSlotObject(textSlotName, textField);

    this.addChild(spine);
    this.renderable = false;
  }

  private orientationPrefix() {
    return resizeObject.isPortrait
      ? this.config.orientationAnimationPrefix.pt
      : this.config.orientationAnimationPrefix.ls;
  }

  private removePrefix(name: string): TAnimation {
    if (!this.config.isOrientedAnimation) return name as TAnimation;
    return name.replace(
      new RegExp(`^(${this.config.orientationAnimationPrefix.pt}|${this.config.orientationAnimationPrefix.ls})_`, 'i'),
      '',
    ) as TAnimation;
  }

  private getAnimationName(name: TAnimation) {
    if (!this.config.isOrientedAnimation) return name;

    return `${this.orientationPrefix()}_${name}`;
  }

  private setAnimationSequence(winCoeff: number) {
    const { thresholds, animations } = this.config;
    this.animationSequence = [];

    const reachedTypes = (Object.entries(thresholds) as [TWinType, number][])
      .sort(([, a], [, b]) => a - b)
      .filter(([, value]) => winCoeff >= value)
      .map(([type]) => type);

    const shows = reachedTypes.map((type) => animations[type].show);
    const lastType = reachedTypes[reachedTypes.length - 1];
    if (!lastType) return;

    const { hide } = animations[lastType];
    this.animationSequence.push(...shows, hide);
  }

  private setCountNumbers = (bet: number) => {
    const { thresholds } = this.config;
    const calculatedCountNumbers = (Object.entries(thresholds) as [TWinType, number][])
      .sort(([, a], [, b]) => a - b)
      .filter(([, value]) => this.win / bet >= value)
      .map(([, value], index) => (index === 0 ? this.win : value * bet));

    this.countNumbers = [...calculatedCountNumbers.slice(1), this.win];
  };

  private setupListeners = () => {
    const { spine, animations, onComplete, soundCbs } = this.config;

    const hideAnimations = new Set<string>();

    Object.entries(animations).forEach(([type, phases]) => {
      const animationType = type as TWinType;
      const phaseRecord = phases as Record<AnimationPhase, TAnimation>;

      this.animationNameToTypeMap.set(phaseRecord.show, animationType);

      if (phaseRecord.hide) {
        hideAnimations.add(this.getAnimationName(phaseRecord.hide));
      }
    });

    spine.state.addListener({
      start: (entry) => {
        const animationName = entry.animation?.name ?? '';
        const type = this.animationNameToTypeMap.get(this.removePrefix(animationName));
        this.currentAnimationType = type ?? null;

        const soundCallback = soundCbs[this.removePrefix(animationName)] ?? null;
        soundCallback?.();
      },
      complete: (entry) => {
        const animationName = entry.animation?.name ?? '';
        const type = this.animationNameToTypeMap.get(this.removePrefix(animationName));

        if (type) {
          spine.state.setAnimation(0, this.getAnimationName(animations[type].loop), true);
        }

        if (hideAnimations.has(animationName)) {
          onComplete?.();
          this.renderable = false;
          gsap.killTweensOf(this.tweenObj);
          this.currentAnimationType = null;
        }
      },
    });
  };

  private playNextAnimation = () => {
    const { spine } = this.config;
    this.countNumbers.shift();
    spine.state.setAnimation(0, this.getAnimationName(this.animationSequence.shift() as TAnimation));
    this.playAnimations();
  };

  private playAnimations = () => {
    const { countDurations, skipDelay } = this.config;

    if (!this.currentAnimationType) return;

    gsap.to(this.tweenObj, {
      duration: countDurations[this.currentAnimationType],
      count: this.countNumbers[0],
      onUpdate: () => {
        this.winAmountDisplay.setAmount(this.tweenObj.count);
      },
      onComplete: () => {
        if (this.animationSequence.length === 0) return;

        if (this.isSkip) {
          gsap.delayedCall(skipDelay, this.playNextAnimation);
        } else {
          this.playNextAnimation();
        }
        this.isSkip = false;
      },
    });
  };

  public skip = () => {
    if (this.isSkip && this.animationSequence.length <= 1) return;
    this.isSkip = true;

    const tween = gsap.getTweensOf(this.tweenObj)[0];
    tween.duration(0);
  };

  public startWinCycle(win: number, bet: number) {
    const { spine, onStart } = this.config;
    this.renderable = true;

    this.win = win;
    this.tweenObj.count = 0;
    this.winAmountDisplay.setAmount(this.tweenObj.count);
    const winCoeff = this.win / bet;
    this.setAnimationSequence(winCoeff);
    this.setCountNumbers(bet);
    spine.state.setAnimation(0, this.getAnimationName(this.animationSequence.shift() as TAnimation));
    onStart?.();
    this.playAnimations();
  }

  public onResize = () => {
    const { spine } = this.config;
    if (!this.renderable) return;

    const animationTrack = spine.state.tracks[0];
    const animation = animationTrack?.animation;

    if (animationTrack && animation) {
      const { trackTime } = animationTrack;
      const animationName = this.removePrefix(animation.name);
      const newAnimationName = this.getAnimationName(animationName);
      const isLoopAnimation = animationTrack.loop;

      if (animation.name === newAnimationName) {
        return;
      }

      spine.skeleton.setToSetupPose();
      spine.state.clearTracks();
      spine.state.setAnimation(0, newAnimationName, isLoopAnimation);

      if (spine.state.tracks[0]) {
        spine.state.tracks[0].trackTime = trackTime;
      }
    }
  };
}
