import { useProductStore } from "../store";
import { objectPrice } from "../config/price";
import { URL } from "../const/urls";
import { UI } from "../const/canva";
const BottomBar = (props: any) => {
  const selectedMaterial = useProductStore((select) => select.selectedMaterial);
  const setSelectedMaterial = useProductStore(
    (select) => select.setSelectedMaterial
  );
  const price = useProductStore((select) => select.price);
  const setPrice = useProductStore((select) => select.setPrice);
  const setIsSelectedMaterial = useProductStore(
    (select) => select.setIsSelectedMaterial
  );
  const setClickedComponent = useProductStore(
    (select) => select.setClickedComponent
  );
  const isSelectedMaterial = useProductStore(
    (select) => select.isSelectedMaterial
  );
  const isclickedMaterialCategory = useProductStore(
    (select) => select.isclickedMaterialCategory
  );
  const setIsclickedMaterialCategory = useProductStore(
    (select) => select.setIsclickedMaterialCategory
  );
  const setClickedModel = useProductStore(
    (select) => select.setClickedModel
  );
  const clickedModel = useProductStore(
    (select) => select.clickedModel
  );
  const setSelectedMesh = useProductStore(
    (select) => select.setSelectedMesh
  );
  const selectedMesh: any = useProductStore((select) => select.selectedMesh);

  const setPriceFormat = (material: string, object: string) => {
    for (let i = 0; i < price.categories.length; i++) {
      let compareMaterial;
      switch (material) {
        case "Atlas":
          compareMaterial = "A";
          break;
        case "Eagger":
          compareMaterial = "B";
          break;
        case "Cleaf":
          compareMaterial = "C";
          break;
        default:
          break;
      }

      if (compareMaterial === price.categories[i].category) {
        if (object === "Door") price.categories[i].components.doors++;
        if (object === "Frame") price.categories[i].components.frame++;
        if (object === "Shelf") price.categories[i].components.shelves++;
        if (object === "Drawer") price.categories[i].components.drawers++;
      }
    }
    setPrice(price);
  };
  const handleComponent = (component: string) => {
    let temp: string = component;
    if (temp === "Interior") {
      temp = "Shelf";
    }
    setSelectedMesh(temp);
    setClickedComponent(temp);
  }
  const RenderButtons: any = () => {
    return (
      <div
        className="bottombarCategoryItem ml-3"
      >
        {isclickedMaterialCategory !== "" &&
          [...Array(20)].map((item, index) => {

            return (
              <div key={index}>
                <img
                  src={`/texture/${isclickedMaterialCategory}/${isclickedMaterialCategory} (${index + 1
                    }).jpg`}
                  className={
                    selectedMaterial ===
                      `${isclickedMaterialCategory} (${index + 1})`
                      ? "buttonColor buttonColorSelected"
                      : "buttonColor"
                  }
                  width={60}
                  height={60}
                  onClick={() => {
                    setSelectedMaterial(
                      `${isclickedMaterialCategory} (${index + 1})`
                    );
                    const temp: any = objectPrice;
                    setPriceFormat(
                      selectedMaterial.replace(/[^a-zA-Z]/g, ""),
                      selectedMesh
                    );
                    setIsSelectedMaterial(!isSelectedMaterial);
                  }}
                />
              </div>
            );
          })}

        {isclickedMaterialCategory === "" && (
          <div className="bottombarCategory">


            <div style={{ display: "flex", alignItems: "center", flexDirection: "column" }}>
              <div style={{ color: "black", marginBottom: "10px", fontSize: "20px", borderBottom: "1px solid" }} >EAGGER</div>
              <img
                src={"/thumbnails/materialCatetory/IMG-20241213-WA0006.jpg"}
                className={
                  selectedMaterial === "Eagger"
                    ? "buttonColor buttonColorSelected"
                    : "buttonColor"
                }
                width={UI.MATERIAL_CATEGORY_IMG_BTN_SIZE.WIDTH}
                height={UI.MATERIAL_CATEGORY_IMG_BTN_SIZE.HEIGHT}
                onClick={() => {
                  setIsclickedMaterialCategory("Eagger");
                }}
              />
            </div>
            <div style={{ display: "flex", alignItems: "center", flexDirection: "column" }}>
              <div style={{ color: "black", marginBottom: "10px", fontSize: "20px", borderBottom: "1px solid" }}>KINDLE</div>
              <img
                src={
                  "/thumbnails/materialCatetory/IMG-20241213-WA0005.jpg"
                }
                className={
                  selectedMaterial === "Cleaf"
                    ? "buttonColor buttonColorSelected"
                    : "buttonColor"
                }
                width={UI.MATERIAL_CATEGORY_IMG_BTN_SIZE.WIDTH}
                height={UI.MATERIAL_CATEGORY_IMG_BTN_SIZE.HEIGHT}
                onClick={() => {
                  setIsclickedMaterialCategory("Cleaf");
                }}
              />
            </div>

            <div style={{ display: "flex", alignItems: "center", flexDirection: "column" }}>
              <div style={{ color: "black", marginBottom: "10px", fontSize: "20px", borderBottom: "1px solid" }}>ATLAS</div>
              <img
                src={
                  "/thumbnails/materialCatetory/IMG-20241213-WA0007.jpg"
                }
                className={
                  selectedMaterial === "Atlas"
                    ? "buttonColor buttonColorSelected"
                    : "buttonColor"
                }
                width={UI.MATERIAL_CATEGORY_IMG_BTN_SIZE.WIDTH}
                height={UI.MATERIAL_CATEGORY_IMG_BTN_SIZE.HEIGHT}
                onClick={() => {
                  setIsclickedMaterialCategory("Atlas");
                }}
              />
            </div>

            {selectedMesh === "Door" && <div style={{ display: "flex", alignItems: "center", flexDirection: "column" }}>
              <div style={{ color: "black", marginBottom: "10px", fontSize: "20px", borderBottom: "1px solid" }}>OTHER</div>
              <img
                src={"/texture/Glass/glass.jpg"}
                className={
                  selectedMaterial === "Glass"
                    ? "buttonColor buttonColorSelected"
                    : "buttonColor"
                }
                width={UI.MATERIAL_CATEGORY_IMG_BTN_SIZE.WIDTH}
                height={UI.MATERIAL_CATEGORY_IMG_BTN_SIZE.HEIGHT}
                onClick={() => {
                  setIsclickedMaterialCategory("Glass");
                }}
              />
            </div>}
          </div>
        )}
      </div>
    );
  };
  return (
    <>
      <div className="bottombarContainer">
        <div className="bottombarHeader">
          <div>
            <h2 style={{ color: "black", borderBottom: "1px solid black" }}>EACH COLOR MATTERS</h2>
          </div>
          <span style={{ borderRadius: "15px", backgroundColor: "lightgrey", width: "80%", height: "30px", display: "flex", justifyContent: "space-around", color: "black", fontSize: "20px", fontWeight: "bold" }}>
            <span style={{ width: "33%", borderRight: "1px solid", cursor: "pointer" }} onClick={() => handleComponent("Frame")}>FRAME</span>
            <span style={{ width: "33%", borderRight: "1px solid", cursor: "pointer" }} onClick={() => handleComponent("Interior")}>INTERIOR</span>
            <span style={{ width: "33%", cursor: "pointer" }} onClick={() => handleComponent("Door")}>DOOR</span>
          </span>
          {isclickedMaterialCategory !== "" && (
            <div onClick={() => setIsclickedMaterialCategory("")} className="bottombarBackBtn">
              <img
                src={URL.BOTTOMBAR_APP_ICON}
                width={30}
                style={{ cursor: "pointer" }}
              />
            </div>
          )}
        </div>
        <RenderButtons />
      </div>

    </>
  );
};

export default BottomBar;
