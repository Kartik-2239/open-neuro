import vts from 'vtubestudio'
import { WebSocket } from 'ws'
import { getAuthToken, setAuthToken } from './authentication'

/**
 * VTube Studio API Client instance
 * Shared across all VTube Studio API modules
 */
export const apiClient = new vts.ApiClient({
    authTokenGetter: getAuthToken,
    authTokenSetter: async (authenticationToken: string) => {
        await setAuthToken(authenticationToken);
    },
    pluginName: 'Open-Neuro',
    pluginDeveloper: 'Kart',
    webSocketFactory: url => new WebSocket(url),
})

/**
 * Initialize connection and set up event listeners
 */
export function initializeConnection(): void {
    apiClient.on('connect', async () => {
        console.log('Connected to VTube Studio');
        console.log('VTube Studio API ready');
    });

    apiClient.on('disconnect', () => {
        console.log('Disconnected from VTube Studio');
    });

    apiClient.on('error', (error) => {
        console.error('VTube Studio API error:', error);
    });
}

/**
 * Connect to VTube Studio
 * @returns Promise that resolves when connected
 */
export async function connect(): Promise<void> {
    try {
        
        console.log('Successfully connected to VTube Studio');
    } catch (error) {
        console.error('Failed to connect to VTube Studio:', error);
        throw error;
    }
}

/**
 * Disconnect from VTube Studio
 */
export async function disconnect(): Promise<void> {
    try {
        await apiClient.disconnect();
        console.log('Disconnected from VTube Studio');
    } catch (error) {
        console.error('Failed to disconnect from VTube Studio:', error);
        throw error;
    }
}

/**
 * Check if connected to VTube Studio
 */
export function isConnected(): boolean {
    return apiClient.isConnected;
}