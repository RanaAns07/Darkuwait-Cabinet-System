import { createXRStore } from '@react-three/xr';

// Export a shared XR store used across the application.
// The AR session will be started from user interactions in `Root`.
export const xrStore = createXRStore();

// This file previously contained the ARViewer component with its own Canvas.
// AR is now handled directly within the main Canvas in `Root.tsx`.
// The component is kept empty for backward compatibility.
export default function ARViewer() {
  return null;
}
