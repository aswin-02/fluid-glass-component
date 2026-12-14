import React from 'react';
import { createRoot } from 'react-dom/client';
import { FluidGlassButton, GlassToggleButton } from '../src';

createRoot(document.querySelector('main')).render(
  <>
    <GlassToggleButton mode="css">Bold</GlassToggleButton>
    <FluidGlassButton variant="dark" mode="css">Save</FluidGlassButton>
    <FluidGlassButton disabled>Cancel</FluidGlassButton>
  </>
);
