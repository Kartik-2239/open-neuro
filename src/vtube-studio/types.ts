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

