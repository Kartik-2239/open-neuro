import { Bridge } from "./src/bridge";
import { connect } from "./src/vtube-studio/connection";
import { expressionController } from "./src/vtube-studio/expressionController";
import { Emotion } from "./src/vtube-studio/types";
import Ai from "./src/ai";

// const bridge = new Bridge();
// bridge.run("you just lost 100 subs oh no");









// const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// await connect();
// console.log("connected, starting test...");

// // Test 1: mouth open/close
// console.log("TEST: startTalking for 3 seconds");
// await expressionController.startTalking();
// await wait(3000);
// await expressionController.stopTalking();
// console.log("TEST: stopped talking");

// await wait(1000);

// // Test 2: emotions
// for (const emotion of [Emotion.HAPPY, Emotion.SAD, Emotion.ANGRY, Emotion.NEUTRAL]) {
//   console.log(`TEST: setting emotion -> ${emotion}`);
//   await expressionController.setEmotion(emotion);
//   await wait(2000);
// }

// console.log("TEST: done");