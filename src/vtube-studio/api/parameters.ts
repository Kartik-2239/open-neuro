// src/vtube-studio/api/parameters.ts
import type { ApiClient } from 'vtubestudio';

export class ParametersAPI {
  constructor(private apiClient: ApiClient) {}

  /**
   * Sets a Live2D parameter value
   * @param parameterId - The parameter ID (e.g., 'MouthOpen', 'ParamMouthOpenY')
   * @param value - The value to set (typically 0-1)
   * @param weight - How much to apply this value (0-1, default 1)
   */
  
  async setParameter(
    parameterId: string,
    value: number,
    weight: number = 0.2
  ): Promise<void> {
    try {
      await this.apiClient.injectParameterData({
        parameterValues: [
          {
            id: parameterId,
            value: value,
            weight: weight,
          },
        ],
      });
    } catch (error) {
      console.error(`Failed to set parameter ${parameterId}:`, error);
      throw error;
    }
  }

  /**
   * Sets multiple parameters at once
   */
  async setParameters(
    parameters: Array<{ id: string; value: number; weight?: number }>
  ): Promise<void> {
    try {
      await this.apiClient.injectParameterData({
        parameterValues: parameters.map((p) => ({
          id: p.id,
          value: p.value,
          weight: p.weight ?? 1,
        })),
      });
    } catch (error) {
      console.error('Failed to set parameters:', error);
      throw error;
    }
  }
}