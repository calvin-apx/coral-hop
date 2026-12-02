import React from 'react';
import { Composition } from 'remotion';
import { EggHatch, EggIdle, FPS, HATCH_FRAMES, IDLE_FRAMES, SIZE } from './EggHatch';
import { EVO_FRAMES, Evolve } from './Evolve';

export const Root: React.FC = () => (
  <>
    <Composition id="EggIdle" component={EggIdle} durationInFrames={IDLE_FRAMES} fps={FPS} width={SIZE} height={SIZE} />
    <Composition id="EggHatch" component={EggHatch} durationInFrames={HATCH_FRAMES} fps={FPS} width={SIZE} height={SIZE} />
    <Composition id="Evolve" component={Evolve} durationInFrames={EVO_FRAMES} fps={FPS} width={SIZE} height={SIZE} />
  </>
);
