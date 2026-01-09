import vts from 'vtubestudio'
import { WebSocket } from 'ws'
import { getAuthToken, setAuthToken } from './authentication'


export const apiClient = new vts.ApiClient({
    authTokenGetter: getAuthToken,
    authTokenSetter: async (authenticationToken: string) => {
        await setAuthToken(authenticationToken);
    },
    pluginName: 'Open-Neuro',
    pluginDeveloper: 'Kart',
    webSocketFactory: url => new WebSocket(url),
})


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

export async function connect(): Promise<void> {
    try {
        
        console.log('Successfully connected to VTube Studio');
    } catch (error) {
        console.error('Failed to connect to VTube Studio:', error);
        throw error;
    }
}

export async function disconnect(): Promise<void> {
    try {
        await apiClient.disconnect();
        console.log('Disconnected from VTube Studio');
    } catch (error) {
        console.error('Failed to disconnect from VTube Studio:', error);
        throw error;
    }
}

export function isConnected(): boolean {
    return apiClient.isConnected;
}