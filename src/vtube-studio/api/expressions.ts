import type { ApiClient } from 'vtubestudio';
import type { ExpressionConfig, ExpressionStateData } from '../types';

/**
 * Low-level VTube Studio Expression API wrapper
 * Provides methods to activate, deactivate, and query expressions
 */
export class ExpressionsAPI {
  constructor(private apiClient: ApiClient) {}

  /**
   * Activates an expression on the current model
   * @param expressionFile - Name of the expression file (e.g., 'happy.exp3.json')
   * @param fadeTime - Time in seconds to fade to this expression (default: 0.3)
   * @returns Promise that resolves when the expression is activated
   */
  async activateExpression(
    expressionFile: string,
    fadeTime: number = 0.3
  ): Promise<void> {
    try {
      await this.apiClient.expressionActivation({
        expressionFile,
        active: true,
        fadeTime,
      });
    } catch (error) {
      console.error(`Failed to activate expression ${expressionFile}:`, error);
      throw error;
    }
  }

  /**
   * Deactivates an expression on the current model
   * @param expressionFile - Name of the expression file to deactivate
   * @param fadeTime - Time in seconds to fade out (default: 0.3)
   * @returns Promise that resolves when the expression is deactivated
   */
  async deactivateExpression(
    expressionFile: string,
    fadeTime: number = 0.3
  ): Promise<void> {
    try {
      await this.apiClient.expressionActivation({
        expressionFile,
        active: false,
        fadeTime,
      });
    } catch (error) {
      console.error(`Failed to deactivate expression ${expressionFile}:`, error);
      throw error;
    }
  }

  /**
   * Gets a list of all available expressions for the current model
   * @returns Promise that resolves to an array of expression state data
   */
  async getAvailableExpressions(): Promise<ExpressionStateData[]> {
    try {
      const response = await this.apiClient.expressionState({
        details: true,
        expressionFile: '', // Empty string returns all expressions
      });
      return response.expressions as ExpressionStateData[];
    } catch (error) {
      console.error('Failed to get available expressions:', error);
      throw error;
    }
  }

  /**
   * Gets the state of a specific expression
   * @param expressionFile - Name of the expression file to query
   * @returns Promise that resolves to the expression state data
   */
  async getExpressionState(
    expressionFile: string
  ): Promise<ExpressionStateData | null> {
    try {
      const response = await this.apiClient.expressionState({
        details: true,
        expressionFile,
      });
      
      const expression = (response.expressions as ExpressionStateData[]).find(
        (exp: ExpressionStateData) => exp.file === expressionFile
      );
      
      return expression || null;
    } catch (error) {
      console.error(`Failed to get state for expression ${expressionFile}:`, error);
      return null;
    }
  }

  /**
   * Checks if a specific expression exists for the current model
   * @param expressionFile - Name of the expression file to check
   * @returns Promise that resolves to true if the expression exists
   */
  async expressionExists(expressionFile: string): Promise<boolean> {
    try {
      const expressions = await this.getAvailableExpressions();
      return expressions.some((exp) => exp.file === expressionFile);
    } catch (error) {
      console.error(`Failed to check if expression ${expressionFile} exists:`, error);
      return false;
    }
  }
}

