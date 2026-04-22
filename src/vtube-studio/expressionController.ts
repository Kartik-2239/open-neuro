import { apiClient } from './connection';
import { ExpressionsAPI } from './api/expressions';
import { Emotion } from './types';
import { 
  getExpressionFile, 
  DEFAULT_FADE_TIME, 
  TALKING_FADE_TIME 
} from './emotionMap';
import { ParametersAPI } from './api/parameters';

class ExpressionController {
  private expressionsAPI: ExpressionsAPI;
  private parametersAPI: ParametersAPI;
  private currentEmotion: Emotion | null = null;
  private isTalking: boolean = false;
  private previousEmotion: Emotion | null = null;
  private talkingInterval: NodeJS.Timeout | null = null;
  constructor() {
    this.expressionsAPI = new ExpressionsAPI(apiClient);
    this.parametersAPI = new ParametersAPI(apiClient);

  }

  async setEmotion(
    emotion: Emotion, 
    fadeTime: number = DEFAULT_FADE_TIME
  ): Promise<void> {
    try {
      if (emotion === Emotion.TALKING) {
        console.warn('Use startTalking() to activate talking animation');
        return;
      }

      if (this.currentEmotion === emotion && !this.isTalking) {
        console.log(`Already in ${emotion} emotion`);
        return;
      }

      const expressionFile = getExpressionFile(emotion);

      if (this.currentEmotion !== null && this.currentEmotion !== emotion) {
        const currentFile = getExpressionFile(this.currentEmotion);
        await this.expressionsAPI.deactivateExpression(currentFile, fadeTime);
        this.previousEmotion = this.currentEmotion;
      }

      if (this.isTalking) {
        await this.stopTalking();
      }

      await this.expressionsAPI.activateExpression(expressionFile, fadeTime);
      this.currentEmotion = emotion;

      console.log(`Emotion set to: ${emotion}`);
    } catch (error) {
      console.error(`Failed to set emotion to ${emotion}:`, error);
      throw error;
    }
  }

  async startTalking( intensity: number = 0.7, frequency: number = 4): Promise<void> {
    try {
      if (this.isTalking) {
        console.log('Already talking');
        return;
      }

      this.isTalking = true;
      
      const mouthParams = [
        'MouthOpen',
        // 'ParamMouthOpenY',
        // 'Mouth_Open_Y',
        // 'PARAM_MOUTH_OPEN_Y'
      ];

      let openValue = 0;
      const cycleTime = 1000 / frequency;
      
      this.talkingInterval = setInterval(async () => {
        if (!this.isTalking) return;
        
        openValue = openValue > 0 ? 0 : intensity;
        
        for (const paramId of mouthParams) {
          try {
            await this.parametersAPI.setParameter(paramId, openValue, 0.3);
          } catch (e) {
          }
        }
      }, cycleTime);

      console.log('Started natural talking animation');
    } catch (error) {
      console.error('Failed to start talking animation:', error);
      throw error;
    }
  }


  async stopTalking(): Promise<void> {
    try {
      if (!this.isTalking) {
        console.log('Not currently talking');
        return;
      }

      if (this.talkingInterval) {
        clearInterval(this.talkingInterval);
        this.talkingInterval = null;
      }

      this.isTalking = false;

      // const mouthParams = ['ParamMoutOpenY'];
      const mouthParams = ['MouthOpen'];
      for (const paramId of mouthParams) {
        try {
          await this.parametersAPI.setParameter(paramId, 0, 0.3);
        } catch (e) {
        }
      }

      console.log('Stopped talking animation');
    } catch (error) {
      console.error('Failed to stop talking animation:', error);
      throw error;
    }
  }

  async setMouthVolume(volume: number): Promise<void> {
    const clamped = Math.min(1, Math.max(0, volume));
    try {
      await this.parametersAPI.setParameter('MouthOpen', clamped, 1);
    } catch (e) {
    }
  }

  async reset(): Promise<void> {
    try {
      await this.setEmotion(Emotion.NEUTRAL);
      console.log('Reset to neutral emotion');
    } catch (error) {
      console.error('Failed to reset emotion:', error);
      throw error;
    }
  }

  getCurrentEmotion(): Emotion | null {
    return this.currentEmotion;
  }

  getIsTalking(): boolean {
    return this.isTalking;
  }

  getPreviousEmotion(): Emotion | null {
    return this.previousEmotion;
  }

  async listAvailableExpressions(): Promise<string[]> {
    try {
      const expressions = await this.expressionsAPI.getAvailableExpressions();
      return expressions.map(exp => exp.file);
    } catch (error) {
      console.error('Failed to list available expressions:', error);
      return [];
    }
  }

  async verifyExpressions(): Promise<boolean> {
    try {
      const available = await this.listAvailableExpressions();
      const required = Object.values(Emotion).map(getExpressionFile);
      
      const missing = required.filter(file => !available.includes(file));
      
      if (missing.length > 0) {
        console.warn('Missing expression files:', missing);
        console.warn('Please create these expressions in VTube Studio. See SETUP.md for instructions.');
        return false;
      }
      
      console.log('All required expression files are available');
      return true;
    } catch (error) {
      console.error('Failed to verify expressions:', error);
      return false;
    }
  }
}

const expressionController = new ExpressionController();

export async function setEmotion(emotion: Emotion, fadeTime?: number): Promise<void> {
  return expressionController.setEmotion(emotion, fadeTime);
}

export async function startTalking(): Promise<void> {
  return expressionController.startTalking(4, 0.7);
}

export async function stopTalking(): Promise<void> {
  return expressionController.stopTalking();
}

export async function reset(): Promise<void> {
  return expressionController.reset();
}

export function getCurrentEmotion(): Emotion | null {
  return expressionController.getCurrentEmotion();
}

export function getIsTalking(): boolean {
  return expressionController.getIsTalking();
}

export async function listAvailableExpressions(): Promise<string[]> {
  return expressionController.listAvailableExpressions();
}

export async function verifyExpressions(): Promise<boolean> {
  return expressionController.verifyExpressions();
}

export { expressionController };

