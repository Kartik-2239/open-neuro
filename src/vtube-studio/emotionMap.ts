import { Emotion } from './types';


export const EMOTION_TO_EXPRESSION: Record<Emotion, string> = {
  [Emotion.HAPPY]: 'happy.exp3.json',
  [Emotion.SAD]: 'sad.exp3.json',
  [Emotion.ANGRY]: 'angry.exp3.json',
  [Emotion.SURPRISED]: 'surprised.exp3.json',
  [Emotion.NEUTRAL]: 'neutral.exp3.json',
  [Emotion.TALKING]: 'talking.exp3.json',
};

export const DEFAULT_FADE_TIME = 0.3;

export const TALKING_FADE_TIME = 0.05;

export function getExpressionFile(emotion: Emotion): string {
  return EMOTION_TO_EXPRESSION[emotion];
}

export function isValidEmotion(emotion: string): emotion is Emotion {
  return Object.values(Emotion).includes(emotion as Emotion);
}

