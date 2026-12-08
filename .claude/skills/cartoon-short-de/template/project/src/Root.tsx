import React from "react";
import { Composition } from "remotion";
import { PostzugShort, POSTZUG_FRAMES } from "./videos/postzug/Postzug";

// Für ein neues Video: src/videos/postzug nach src/videos/<name> kopieren und hier eine eigene Composition eintragen.
export const Root: React.FC = () => (
  <>
    <Composition id="PostzugShort" component={PostzugShort} durationInFrames={POSTZUG_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
