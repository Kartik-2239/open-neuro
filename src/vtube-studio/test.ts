/**
 * Demo script for testing VTube Studio expression system
 * 
 * This script demonstrates all the main features of the expression system.
 * Run this after setting up expression files in VTube Studio.
 * 
 * Usage: bun run src/vtube-studio/demo.ts
 */

import {
  connect,
  initializeConnection,
  disconnect,
  setEmotion,
  startTalking,
  stopTalking,
  reset,
  getCurrentEmotion,
  verifyExpressions,
  listAvailableExpressions,
  Emotion,
} from './index';

// Helper function to wait
const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

async function runDemo() {
  console.log('=== VTube Studio Expression System Demo ===\n');

  try {
    // // Step 1: Initialize and connect
    // console.log('1. Connecting to VTube Studio...');
    // initializeConnection();
    // await connect();
    // console.log('   ✓ Connected successfully\n');

    // // Step 2: List available expressions
    // console.log('2. Listing available expressions...');
    // const available = await listAvailableExpressions();
    // console.log('   Available expressions:', available);
    // console.log('');

    // // Step 3: Verify all required expressions exist
    // console.log('3. Verifying required expressions...');
    // const isReady = await verifyExpressions();
    // if (!isReady) {
    //   console.log('   ⚠ Warning: Some expression files are missing!');
    //   console.log('   Please check SETUP.md for instructions.\n');
    // } else {
    //   console.log('   ✓ All required expressions are available\n');
    // }

    // // Step 4: Demo each emotion
    // console.log('4. Testing emotions (2 seconds each)...\n');

    // const emotions = [
    //   { emotion: Emotion.NEUTRAL, desc: 'Neutral (default state)' },
    //   { emotion: Emotion.HAPPY, desc: 'Happy (smile, bright eyes)' },
    //   { emotion: Emotion.SAD, desc: 'Sad (downturned, droopy)' },
    //   { emotion: Emotion.ANGRY, desc: 'Angry (furrowed brows)' },
    //   { emotion: Emotion.SURPRISED, desc: 'Surprised (wide eyes)' },
    // ];

    // for (const { emotion, desc } of emotions) {
    //   console.log(`   Setting emotion: ${desc}`);
    //   await setEmotion(emotion);
    //   console.log(`   Current emotion: ${getCurrentEmotion()}`);
    //   await wait(2000);
    // }
    // console.log('');

    // // Step 5: Demo talking animation
    // console.log('5. Testing talking animation...\n');
    
    // console.log('   Setting emotion to Happy');
    // await setEmotion(Emotion.HAPPY);
    // await wait(10000);

    console.log('   Starting talking animation...');
    await startTalking();
    console.log('   (Talking for 3 seconds)');
    await wait(10000);

    console.log('   Stopping talking animation...');
    await stopTalking();
    await wait(1000);
    console.log('');

    // Step 6: Demo emotion transition while talking
    console.log('6. Testing emotion change while talking...\n');
    
    console.log('   Starting with Neutral + Talking');
    await setEmotion(Emotion.NEUTRAL);
    await startTalking();
    await wait(2000);

    console.log('   Changing to Happy while talking');
    await setEmotion(Emotion.HAPPY);
    await wait(2000);

    console.log('   Stopping talking');
    await stopTalking();
    await wait(1000);
    console.log('');

    // Step 7: Reset to neutral
    console.log('7. Resetting to neutral...');
    await reset();
    console.log('   ✓ Reset complete\n');

    // Step 8: Disconnect
    console.log('8. Disconnecting from VTube Studio...');
    await disconnect();
    console.log('   ✓ Disconnected successfully\n');

    console.log('=== Demo Complete ===');
    console.log('\nAll features tested successfully!');
    console.log('You can now integrate this system into your application.\n');

  } catch (error) {
    console.error('\n❌ Error during demo:', error);
    console.error('\nTroubleshooting:');
    console.error('1. Make sure VTube Studio is running');
    console.error('2. Make sure your model is loaded');
    console.error('3. Check that expression files exist (see SETUP.md)');
    console.error('4. Verify authentication token is valid\n');
    
    process.exit(1);
  }
}

// Run the demo
console.log('Starting demo in 2 seconds...\n');
setTimeout(() => {
  runDemo().catch(console.error);
}, 2000);

