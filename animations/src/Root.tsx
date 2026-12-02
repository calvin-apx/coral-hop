import React from 'react';
import { Composition } from 'remotion';
import { EggHatch, EggIdle, FPS, HATCH_FRAMES, IDLE_FRAMES, SIZE } from './EggHatch';
import { EVO_FRAMES, Evolve } from './Evolve';
import { IH, INTRO_FRAMES, Intro, IW } from './Intro';
import { CH, CONFETTI_FRAMES, ConfettiPreview, ConfettiStacked, CW } from './Confetti';

export const Root: React.FC = () => (
  <>
    <Composition id="EggIdle" component={EggIdle} durationInFrames={IDLE_FRAMES} fps={FPS} width={SIZE} height={SIZE} />
    <Composition id="EggHatch" component={EggHatch} durationInFrames={HATCH_FRAMES} fps={FPS} width={SIZE} height={SIZE} />
    <Composition id="Evolve" component={Evolve} durationInFrames={EVO_FRAMES} fps={FPS} width={SIZE} height={SIZE} />
    <Composition id="Confetti" component={ConfettiStacked} durationInFrames={CONFETTI_FRAMES} fps={FPS} width={CW} height={CH * 2} />
    <Composition id="ConfettiPreview" component={ConfettiPreview} durationInFrames={CONFETTI_FRAMES} fps={FPS} width={CW} height={CH} />
    <Composition id="Intro" component={Intro} durationInFrames={INTRO_FRAMES} fps={FPS} width={IW} height={IH} />
  </>
);
