import { apiClient } from './connection';
import { ExpressionsAPI } from './api/expressions';
import { Emotion } from './types';
import { 
  getExpressionFile, 
  DEFAULT_FADE_TIME, 
  TALKING_FADE_TIME 
} from './emotionMap';
import { ParametersAPI } from './api/parameters';

/**
 * Expression Controller
 * Main entry point for controlling VTube Studio expressions based on emotions
 */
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

  /**
   * Sets the character's emotion by activating the corresponding expression
   * Automatically deactivates the previous emotion before activating the new one
   * 
   * @param emotion - The emotion to set
   * @param fadeTime - Optional custom fade time (defaults to 0.3s)
   * @returns Promise that resolves when the emotion is set
   */
  async setEmotion(
    emotion: Emotion, 
    fadeTime: number = DEFAULT_FADE_TIME
  ): Promise<void> {
    try {
      // Don't switch to talking emotion directly (use startTalking instead)
      if (emotion === Emotion.TALKING) {
        console.warn('Use startTalking() to activate talking animation');
        return;
      }

      // If already in this emotion, do nothing
      if (this.currentEmotion === emotion && !this.isTalking) {
        console.log(`Already in ${emotion} emotion`);
        return;
      }

      const expressionFile = getExpressionFile(emotion);

      // Deactivate current emotion if one is active
      if (this.currentEmotion !== null && this.currentEmotion !== emotion) {
        const currentFile = getExpressionFile(this.currentEmotion);
        await this.expressionsAPI.deactivateExpression(currentFile, fadeTime);
        this.previousEmotion = this.currentEmotion;
      }

      // Deactivate talking animation if active
      if (this.isTalking) {
        await this.stopTalking();
      }

      // Activate the new emotion
      await this.expressionsAPI.activateExpression(expressionFile, fadeTime);
      this.currentEmotion = emotion;

      console.log(`Emotion set to: ${emotion}`);
    } catch (error) {
      console.error(`Failed to set emotion to ${emotion}:`, error);
      throw error;
    }
  }

  /**
   * Starts the talking animation
   * Temporarily overlays the talking expression on top of the current emotion
   * 
   * @returns Promise that resolves when talking animation starts
   */
  async startTalking(frequency: number = 4, intensity: number = 0.7): Promise<void> {
    try {
      if (this.isTalking) {
        console.log('Already talking');
        return;
      }

      this.isTalking = true;
      
      // Try common mouth parameter names
      // Different models use different parameter IDs
      const mouthParams = [
        'MouthOpen',
        // 'ParamMouthOpenY',
        // 'Mouth_Open_Y',
        // 'PARAM_MOUTH_OPEN_Y'
      ];

      let openValue = 0;
      const cycleTime = 1000 / frequency; // ms per cycle
      
      this.talkingInterval = setInterval(async () => {
        if (!this.isTalking) return;
        
        // Alternate between open and closed
        openValue = openValue > 0 ? 0 : intensity;
        
        // Try to set all common mouth parameter names
        // Only one will likely work for your model
        for (const paramId of mouthParams) {
          try {
            await this.parametersAPI.setParameter(paramId, openValue, 0.3);
          } catch (e) {
            // Silently fail - parameter might not exist
          }
        }
      }, cycleTime);

      console.log('Started natural talking animation');
    } catch (error) {
      console.error('Failed to start talking animation:', error);
      throw error;
    }
  }


  /**
   * Stops the talking animation
   * Returns to the current emotion state
   * 
   * @returns Promise that resolves when talking animation stops
   */
  async stopTalking(): Promise<void> {
    try {
      if (!this.isTalking) {
        console.log('Not currently talking');
        return;
      }

      // Clear the interval
      if (this.talkingInterval) {
        clearInterval(this.talkingInterval);
        this.talkingInterval = null;
      }

      this.isTalking = false;

      // Reset mouth to closed (same params as startTalking)
      const mouthParams = ['MouthOpen'];
      for (const paramId of mouthParams) {
        try {
          await this.parametersAPI.setParameter(paramId, 0, 0.3);
        } catch (e) {
          // Silently fail
        }
      }

      console.log('Stopped talking animation');
    } catch (error) {
      console.error('Failed to stop talking animation:', error);
      throw error;
    }
  }

  /**
   * Resets to neutral emotion
   * 
   * @returns Promise that resolves when reset is complete
   */
  async reset(): Promise<void> {
    try {
      await this.setEmotion(Emotion.NEUTRAL);
      console.log('Reset to neutral emotion');
    } catch (error) {
      console.error('Failed to reset emotion:', error);
      throw error;
    }
  }

  /**
   * Gets the current active emotion
   * 
   * @returns The current emotion or null if none is active
   */
  getCurrentEmotion(): Emotion | null {
    return this.currentEmotion;
  }

  /**
   * Checks if the talking animation is currently active
   * 
   * @returns True if talking animation is active
   */
  getIsTalking(): boolean {
    return this.isTalking;
  }

  /**
   * Gets the previous emotion (before the current one)
   * 
   * @returns The previous emotion or null
   */
  getPreviousEmotion(): Emotion | null {
    return this.previousEmotion;
  }

  /**
   * Lists all available expressions for the current model
   * Useful for debugging and verifying expression files exist
   * 
   * @returns Promise that resolves to an array of expression file names
   */
  async listAvailableExpressions(): Promise<string[]> {
    try {
      const expressions = await this.expressionsAPI.getAvailableExpressions();
      return expressions.map(exp => exp.file);
    } catch (error) {
      console.error('Failed to list available expressions:', error);
      return [];
    }
  }

  /**
   * Verifies that all required emotion expression files exist
   * 
   * @returns Promise that resolves to true if all expressions exist
   */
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

// Create singleton instance
const expressionController = new ExpressionController();

// Export convenience functions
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

// Export the controller instance for advanced usage
export { expressionController };

