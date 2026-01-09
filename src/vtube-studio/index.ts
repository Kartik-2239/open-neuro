export {
  apiClient,
  initializeConnection,
  connect,
  disconnect,
  isConnected,
} from './connection';

export {
  setEmotion,
  startTalking,
  stopTalking,
  reset,
  getCurrentEmotion,
  getIsTalking,
  listAvailableExpressions,
  verifyExpressions,
  expressionController,
} from './expressionController';

export { Emotion } from './types';
export type { 
  ExpressionConfig, 
  ExpressionStateData 
} from './types';

export {
  EMOTION_TO_EXPRESSION,
  DEFAULT_FADE_TIME,
  TALKING_FADE_TIME,
  getExpressionFile,
  isValidEmotion,
} from './emotionMap';

export { ExpressionsAPI } from './api/expressions';

