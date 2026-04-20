/**
 * Emotion types for VTube Studio expressions
 */
export enum Emotion {
  HAPPY = 'happy',
  SAD = 'sad',
  ANGRY = 'angry',
  SURPRISED = 'surprised',
  NEUTRAL = 'neutral',
  TALKING = 'talking',
  CROWN = 'crown',
  CAT_EARS = 'cat_ears',
  TONGUE = 'tongue',
  WHITE_EYES = 'white_eyes',
  WINGS = 'wings',
  SMIRK_LEFT = 'smirk_left',
  LOVE_EYES = 'love_eyes',
  CONTROLLER = 'controller',
  MONEY_EYES = 'money_eyes',
  SMIRK_RIGHT = 'smirk_right',
  CONFUSED = 'confused',
  UNBOUND_HAIR = 'unbound_hair',
  STREAM_SUIT = 'stream_suit',
  PONYTAIL = 'ponytail',
}

/**
 * Configuration for expression activation
 */
export interface ExpressionConfig {
  expressionFile: string;
  fadeTime?: number;
  active: boolean;
}

/**
 * VTube Studio expression state data
 */
export interface ExpressionStateData {
  name: string;
  file: string;
  active: boolean;
  deactivateWhenKeyIsLetGo: boolean;
  autoDeactivateAfterSeconds: boolean;
  secondsRemaining: boolean;
  usedInHotkeys: Array<{
    name: string;
    id: string;
  }>;
  parameters: Array<{
    name: string;
    value: number;
  }>;
}

