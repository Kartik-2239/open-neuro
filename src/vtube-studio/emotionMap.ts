import { Emotion } from './types';


export const EMOTION_TO_EXPRESSION: Record<Emotion, string> = {
  [Emotion.HAPPY]: '星星眼.exp3.json',
  [Emotion.SAD]: '流泪.exp3.json',
  [Emotion.ANGRY]: '生气.exp3.json',
  [Emotion.SURPRISED]: '惊讶.exp3.json',
  [Emotion.NEUTRAL]: '脸红.exp3.json',
  [Emotion.TALKING]: '脸黑.exp3.json',
  [Emotion.CROWN]: '王冠.exp3.json',
  [Emotion.CAT_EARS]: '猫耳.exp3.json',
  [Emotion.TONGUE]: '舌头.exp3.json',
  [Emotion.WHITE_EYES]: '白眼.exp3.json',
  [Emotion.WINGS]: '翅膀.exp3.json',
  [Emotion.SMIRK_LEFT]: '←歪嘴.exp3.json',
  [Emotion.LOVE_EYES]: '爱心眼.exp3.json',
  [Emotion.CONTROLLER]: '手柄.exp3.json',
  [Emotion.MONEY_EYES]: '金钱眼.exp3.json',
  [Emotion.SMIRK_RIGHT]: '歪嘴→.exp3.json',
  [Emotion.CONFUSED]: '疑惑.exp3.json',
  [Emotion.UNBOUND_HAIR]: '披发.exp3.json',
  [Emotion.STREAM_SUIT]: '直播套装.exp3.json',
  [Emotion.PONYTAIL]: '马尾.exp3.json',
};



export const DEFAULT_FADE_TIME = 0.3;

export const TALKING_FADE_TIME = 0.05;

export function getExpressionFile(emotion: Emotion): string {
  return EMOTION_TO_EXPRESSION[emotion];
}

export function isValidEmotion(emotion: string): emotion is Emotion {
  return Object.values(Emotion).includes(emotion as Emotion);
}

