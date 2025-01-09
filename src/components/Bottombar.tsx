// import { useBottomBarStore } from "../store/bottomBarSlice";
// import { useConfiguratorStore } from "../store/configuratorSlice";
// import { useModelStore } from "../store/modelSlice";
// import { URLs } from "../const/urls";
// import { COUNTBYCATEGORY } from "../config/cabinetConfig";
// import "./Bottombar.css";
// const BottomBar = (props: any) => {
//   const selectedMaterial = useBottomBarStore((select) => select.selectedMaterial);
//   const setSelectedMaterial = useBottomBarStore(
//     (select) => select.setSelectedMaterial
//   );
//   const price = useConfiguratorStore((select) => select.price);
//   const setPrice = useConfiguratorStore((select) => select.setPrice);
//   const setIsSelectedMaterial = useBottomBarStore(
//     (select) => select.setIsSelectedMaterial
//   );
//   const setClickedComponent = useModelStore(
//     (select) => select.setClickedComponent
//   );
//   const isclickedMaterialCategory = useBottomBarStore(
//     (select) => select.isclickedMaterialCategory
//   );
//   const setIsclickedMaterialCategory = useBottomBarStore(
//     (select) => select.setIsclickedMaterialCategory
//   );
//   const setSelectedMesh = useBottomBarStore((select) => select.setSelectedMesh);
//   const selectedMesh: any = useBottomBarStore((select) => select.selectedMesh);
//   const handleComponent = (component: string) => {
//     let temp: string = component;
//     if (temp === "Interior") {
//       temp = "Shelf";
//     }
//     setSelectedMesh(temp);
//     setClickedComponent(temp);
//   };
//   const RenderButtons: any = () => {
//     return (
//       <div className="bottombarCategoryItem ml-3">
//         {isclickedMaterialCategory !== "" &&
//           [
//             ...Array(
//               isclickedMaterialCategory === "Atlas"
//                 ? COUNTBYCATEGORY.Atlas
//                 : isclickedMaterialCategory === "Egger"
//                   ? COUNTBYCATEGORY.Egger
//                   : isclickedMaterialCategory === "Cleaf"
//                     ? COUNTBYCATEGORY.Cleaf
//                     : COUNTBYCATEGORY.Other
//             ),
//           ].map((item, index) => {
//             return (
//               <div key={index}>
//                 <img
//                   src={`/texture/${isclickedMaterialCategory}/${isclickedMaterialCategory} (${index + 1
//                     }).jpg`}
//                   className={
//                     selectedMaterial ===
//                       `${isclickedMaterialCategory} (${index + 1})`
//                       ? "buttonColor buttonColorSelected"
//                       : "buttonColor"
//                   }
//                   width={60}
//                   height={60}
//                   onClick={() => {
//                     setSelectedMaterial(
//                       `${isclickedMaterialCategory} (${index + 1})`
//                     );
//                     setIsSelectedMaterial(true);
//                   }}
//                 />
//               </div>
//             );
//           })}

//         {isclickedMaterialCategory === "" && (
//           <div className="bottombarCategory">
//             <div className="columnCenter">
//               <div className="categoryTitle">EGGER</div>
//               <img
//                 src={URLs.EGGERCATEGORY}
//                 className={
//                   selectedMaterial === "Egger"
//                     ? "buttonColor buttonColorSelected"
//                     : "buttonColor"
//                 }
//                 onClick={() => {
//                   setIsclickedMaterialCategory("Egger");
//                   setPrice({ ...price, material: "Egger" })
//                 }}
//               />
//             </div>
//             <div className="columnCenter">
//               <div className="categoryTitle">KINDLE</div>
//               <img
//                 src={URLs.KINDLEMATERIAL}
//                 className={
//                   selectedMaterial === "Cleaf"
//                     ? "buttonColor buttonColorSelected"
//                     : "buttonColor"
//                 }
//                 onClick={() => {
//                   setIsclickedMaterialCategory("Cleaf");
//                   setPrice({ ...price, material: "Cleaf" })
//                 }}
//               />
//             </div>

//             <div className="columnCenter">
//               <div className="categoryTitle">ATLAS</div>
//               <img
//                 src={URLs.ATLASCATEGORY}
//                 className={
//                   selectedMaterial === "Atlas"
//                     ? "buttonColor buttonColorSelected"
//                     : "buttonColor"
//                 }
//                 onClick={() => {
//                   setIsclickedMaterialCategory("Atlas");
//                   setPrice({ ...price, material: "Atlas" })

//                 }}
//               />
//             </div>

//             {selectedMesh === "Door" && (
//               <div className="columnCenter">
//                 <div className="categoryTitle">OTHER</div>
//                 <img
//                   src={URLs.OTHERCATEGORY}
//                   className={
//                     selectedMaterial === "Glass"
//                       ? "buttonColor buttonColorSelected"
//                       : "buttonColor"
//                   }
//                   onClick={() => {
//                     setIsclickedMaterialCategory("Glass");
//                   }}
//                 />
//               </div>
//             )}
//           </div>
//         )}
//       </div>
//     );
//   };


//   return (
//     <>
//       <div className="bottombarContainer">
//         <div className="bottombarHeader">
//           <div>
//             <h2 className="bottomBarTitle">EACH COLOR MATTERS</h2>
//           </div>
//           <span className="bottomBarComponentTitleContainer">
//             <span
//               className="bottomBarComponentTitle"
//               onClick={() => handleComponent("Frame")}
//             >
//               FRAME
//             </span>
//             <div className="seperateLine"></div>
//             <span
//               className="bottomBarComponentTitle"
//               onClick={() => handleComponent("Interior")}
//             >
//               INTERIOR
//             </span>
//             <div className="seperateLine"></div>
//             <span
//               className="bottomBarComponentTitle"
//               onClick={() => handleComponent("Door")}
//             >
//               DOOR
//             </span>
//           </span>
//           {isclickedMaterialCategory !== "" && (
//             <div
//               onClick={() => setIsclickedMaterialCategory("")}
//               className="bottombarBackBtn"
//             >
//               <img
//                 src={URLs.BOTTOMBAR_APP_ICON}
//                 width={30}
//                 style={{ cursor: "pointer" }}
//               />
//             </div>
//           )}
//         </div>
//         <RenderButtons />
//       </div>
//     </>
//   );
// };

// export default BottomBar;
