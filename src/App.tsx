import React from "react";
import "bootstrap/dist/css/bootstrap.min.css";

import ConfigPanel from "./pages/ConfigPanel/ConfigPanel";
import Scene from "./threejs_components";

function App() {
  return (
    <>
      <ConfigPanel />
      <Scene />
    </>
  );
}
export default App;
