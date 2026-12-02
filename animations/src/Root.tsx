import React from 'react';
import { Composition } from 'remotion';
import { EggHatch, EggIdle, FPS, HATCH_FRAMES, IDLE_FRAMES, SIZE } from './EggHatch';

export const Root: React.FC = () => (
  <>
    <Composition id="EggIdle" component={EggIdle} durationInFrames={IDLE_FRAMES} fps={FPS} width={SIZE} height={SIZE} />
    <Composition id="EggHatch" component={EggHatch} durationInFrames={HATCH_FRAMES} fps={FPS} width={SIZE} height={SIZE} />
  </>
);
