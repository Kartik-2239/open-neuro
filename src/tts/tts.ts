import { ElevenLabsClient, stream } from '@elevenlabs/elevenlabs-js';
const ELEVENLABS_API_KEY = process.env.ELEVENLABS_API_KEY;

if (!ELEVENLABS_API_KEY) {
  throw new Error('Missing ELEVENLABS_API_KEY in environment variables');
}

const elevenlabs = new ElevenLabsClient({
  apiKey: ELEVENLABS_API_KEY,
});

export const createAudioStreamFromText = async (text: string) => {
  const audioStream = await elevenlabs.textToSpeech.stream('JTlYtJrcTzPC71hMLOxo', {
    modelId: 'eleven_flash_v2_5',
    text,
    outputFormat: 'mp3_44100_128',
    // Optional voice settings that allow you to customize the output
    voiceSettings: {
      stability: 0,
      similarityBoost: 1.0,
      useSpeakerBoost: true,
      speed: 1.10,
    },
  });

  await stream(audioStream);
};
