import React from 'react';
import {Composition,registerRoot} from 'remotion';
import {MimicTapReversal,MIMIC_TAP_FRAMES} from './mimic-tap-scene.jsx';

registerRoot(()=><Composition id="MimicTapReversal" component={MimicTapReversal}
  width={1080} height={1920} durationInFrames={MIMIC_TAP_FRAMES} fps={30}/>);
