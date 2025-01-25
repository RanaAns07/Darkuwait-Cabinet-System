import React, { Suspense, useState } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import ConfigPanel from "./pages/ConfigPanel/ConfigPanel";
import Scene from "./threejs_components";
import { Canvas, useThree } from "@react-three/fiber";
import { Environment, Preload, useGLTF, useProgress, useTexture } from "@react-three/drei";
import { EffectComposer, N8AO, Outline, Selection, TiltShift2, ToneMapping } from "@react-three/postprocessing";

import { Loader } from "./threejs_components/loader/Loader";
import { Loadpin } from "./threejs_components/loader/Loadpin";
import { useIndexStore } from "./store/indexSlice";
import ChatBot from "react-chatbotify";
import LanguageSelection from "./pages/ConfigPanel/LanguageSelection";
import Tour from "./pages/ConfigPanel/Joyride";
function Root({ isInitialLoading }: any) {
  const [isSelectedLan, setIsSelectedLan] = useState(false);
  const CABINET_ITEMS = useIndexStore((select: any) => select.CABINET_ITEMS);

  // const chatSteps = [
  //   {
  //     id: '0',
  //     message: 'Hey Geek!',

  //     // This calls the next id
  //     // i.e. id 1 in this case
  //     trigger: '1',
  //   }, {
  //     id: '1',

  //     // This message appears in
  //     // the bot chat bubble
  //     message: 'Please write your username',
  //     trigger: '2'
  //   }, {
  //     id: '2',

  //     // Here we want the user
  //     // to enter input
  //     user: true,
  //     trigger: '3',
  //   }, {
  //     id: '3',
  //     message: " hi {previousValue}, how can I help you?",
  //     trigger: 4
  //   }, {
  //     id: '4',
  //     options: [

  //       // When we need to show a number of
  //       // options to choose we create alist
  //       // like this
  //       { value: 1, label: 'View Courses' },
  //       { value: 2, label: 'Read Articles' },

  //     ],
  //     end: true
  //   }
  // ];
  const settings = {
    header: {
      title: "Welcome to the DAR System"
    },
    footer: {
      text: "powered by DAR design system"
    },
    tooltip: {
      mode: "hi",
      text: "Come here for a clue!😊"
    },
    chatButton: {
      icon: "/image/icon/chatbot.png"
    },
    botBubble: { simStream: true }
  };

  const styles = {
    chatButtonStyle: { background: "#ffffff00" }
  };
  const [form, setForm]: any = useState({});
  const formStyle = {
    marginTop: 10,
    marginLeft: 20,
    border: "1px solid #491d8d",
    padding: 10,
    borderRadius: 5,
    maxWidth: 300
  }
  const flow = {
    start: {
      message: "Hello there! What is your name?",
      function: (params: any) => setForm({ ...form, name: params.userInput }),
      path: "ask_age"
    },
    ask_age: {
      message: (params: any) => `Nice to meet you ${params.userInput}, what is your age?`,
      function: (params: any) => setForm({ ...form, age: params.userInput }),
      path: async (params: any) => {
        if (isNaN(Number(params.userInput))) {
          await params.injectMessage("Age needs to be a number!");
          return;
        }
        return "ask_pet";
      }
    },
    ask_pet: {
      message: "Do you own any pets?",
      // alternative way to declare options, with sending of output disabled
      // more info here: https://react-chatbotify.com/docs/api/attributes
      // options: {items: ["Yes", "No"], sendOutput: false}
      options: ["Yes", "No"],
      chatDisabled: true,
      function: (params: any) => setForm({ ...form, pet_ownership: params.userInput }),
      path: "ask_choice"
    },
    ask_choice: {
      message: "Select at least 2 and at most 4 pets that you are comfortable to work with:",
      // alternative way to declare checkboxes, with default configurations (i.e. min 1, max 4, send output and not reusable)
      // more info here: https://react-chatbotify.com/docs/api/attributes
      // checkboxes: ["Dog", "Cat", "Rabbit", "Hamster", "Bird"]
      checkboxes: { items: ["Dog", "Cat", "Rabbit", "Hamster", "Bird"], min: 2, max: 4 },
      chatDisabled: true,
      function: (params: any) => setForm({ ...form, pet_choices: params.userInput }),
      path: "ask_work_days"
    },
    ask_work_days: {
      message: "How many days can you work per week?",
      function: (params: any) => setForm({ ...form, num_work_days: params.userInput }),
      path: async (params: any) => {
        if (isNaN(Number(params.userInput))) {
          await params.injectMessage("Number of work day(s) need to be a number!");
          return;
        }
        return "end";
      }
    },
    end: {
      message: "Thank you for your interest, we will get back to you shortly!",
      component: (
        <div style={formStyle}>
          <p>Name: {form.name}</p>
          <p>Age: {form.age}</p>
          <p>Pet Ownership: {form.pet_ownership}</p>
          <p>Pet Choices: {form.pet_choices}</p>
          <p>Num Work Days: {form.num_work_days}</p>
        </div>
      ),
      options: ["New Application"],
      chatDisabled: true,
      path: "start"
    },
  }

  const themes = [
    { id: "tranquil_teal", version: "0.1.0" }
  ]
  return (
    <>
      {CABINET_ITEMS?.length > 0 &&
        <>
          <Loader isInitialLoading={isInitialLoading} />
          <Loadpin />
          <LanguageSelection isSelectedLan={isSelectedLan} setIsSelectedLan={setIsSelectedLan} />
          <Tour isSelectedLan={isSelectedLan} setIsSelectionLan={setIsSelectedLan} />
          <ConfigPanel />
          <div style={{ position: "absolute", right: "0%", bottom: "0%" }}>
            <ChatBot flow={flow} themes={themes} settings={settings} styles={styles} />
          </div>
          <Canvas shadows linear flat dpr={[1, 1.5]}>
            <Preload all />
            <Environment
              files="./hdr/evening_road_01_puresky_4k.hdr"
              blur={0}
              background
              backgroundIntensity={0.5}
              environmentIntensity={0.5}
            />
            <Selection>
              <Scene />
            </Selection>
          </Canvas>
        </>}
    </>
  );
}

// function Effects() {
//   const { size } = useThree()
//   return (
//     <EffectComposer stencilBuffer enableNormalPass={false} autoClear={false} multisampling={4}>
//       <N8AO halfRes aoSamples={5} aoRadius={0.4} distanceFalloff={0.75} intensity={0.8} />
//       <TiltShift2 samples={3} blur={0.01} />
//       {/* <ToneMapping /> */}
//     </EffectComposer>
//   )
// }

export default Root;
