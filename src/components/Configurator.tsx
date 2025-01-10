import { Form } from "react-bootstrap";
import {
  MdKeyboardDoubleArrowLeft,
  MdKeyboardDoubleArrowRight,
  MdOutlineClose,
  MdNavigateBefore,
  MdNavigateNext
} from "react-icons/md";
import { URLs } from "../const/urls";
import { CiRuler } from "react-icons/ci";
import { useNavigate, useParams } from 'react-router-dom';
import { useBottomBarStore } from "../store/bottomBarSlice";
import { useConfiguratorStore } from "../store/configuratorSlice";
import { useTopBarStore } from "../store/topBarSlice";
import { useIndexStore } from "../store/indexSlice";
import { useModelStore } from "../store/modelSlice";
import { useEffect, useState } from "react";
import { getBaseModelPrice, getPrice, delPrice } from "../api/priceApi";
import "./Configurator.css";
import { getPaymentDetail } from "../api/measurementApi";
import { COUNTBYCATEGORY } from "../config/cabinetConfig";
export function Configurator() {
  const width = useConfiguratorStore((select) => select.width);
  const setWidth = useConfiguratorStore((select) => select.setWidth);
  const height = useConfiguratorStore((select) => select.height);
  const setHeight = useConfiguratorStore((select) => select.setHeight);
  const depth = useConfiguratorStore((select) => select.depth);
  const setDepth = useConfiguratorStore((select) => select.setDepth);
  const roomSize: any = useConfiguratorStore((select) => select.roomSize);
  const setRoomSize = useConfiguratorStore((select) => select.setRoomSize);
  const setPrice = useConfiguratorStore((select) => select.setPrice);
  const price = useConfiguratorStore((select) => select.price);
  const droppedModel = useModelStore((select) => select.droppedModel);
  const isClickRoom = useConfiguratorStore((select) => select.isClickRoom);
  const setIsClickRoom = useConfiguratorStore((select) => select.setIsClickRoom);
  const priceData: any = useConfiguratorStore((select) => select.priceData);
  const isDeleted: any = useTopBarStore((select) => select.isDeleted);
  const isCreated: any = useIndexStore((select) => select.isCreated);
  const setIsCreated: any = useIndexStore((select) => select.setIsCreated);
  const selectedMesh: any = useBottomBarStore((select) => select.selectedMesh);
  const setIsDeleted = useTopBarStore((select) => select.setIsDeleted);
  const setIsSelectedMaterial = useBottomBarStore((select) => select.setIsSelectedMaterial);
  const setMaterialKind = useBottomBarStore((select) => select.setMaterialKind);
  const materialKind = useBottomBarStore((select) => select.materialKind);
  const setIsDoubleClickedModel = useModelStore((select) => select.setIsDoubleClickedModel);
  const isDoubleClickedModel = useModelStore((select) => select.isDoubleClickedModel);

  const setSelectedMaterial = useBottomBarStore(
    (select) => select.setSelectedMaterial
  );
  const isclickedMaterialCategory = useBottomBarStore(
    (select) => select.isclickedMaterialCategory
  );
  const isSelectedMaterial = useBottomBarStore(
    (select) => select.isSelectedMaterial
  );
  const setClickedComponent = useModelStore(
    (select) => select.setClickedComponent
  );
  const setSelectedMesh = useBottomBarStore((select) => select.setSelectedMesh);
  const setIsclickedMaterialCategory = useBottomBarStore(
    (select) => select.setIsclickedMaterialCategory
  );
  const [computedPrice, setComputedPrice] = useState<any>({});
  const [paymentDetail, setPaymentDetail] = useState([]);
  const [isActive, setIsActive] = useState(false);
  const [isActive1, setIsActive1] = useState(false);
  const [isActive2, setIsActive2] = useState(false);
  const images = [URLs.EGGERCATEGORY, URLs.ATLASCATEGORY, URLs.KINDLEMATERIAL]; // Your image URLs
  const [currentIndex, setCurrentIndex] = useState(0);
  const fetchPriceUpdate = async () => {
    const predictedPrice = await getPrice(price);
    let predictModelPrice: any = 0;
    if (droppedModel.length === 0) predictModelPrice = 0;
    predictedPrice.component && setComputedPrice((prev: any) => ({ ...prev, Total: prev?.Total + predictedPrice?.subPrice, [predictedPrice?.component]: prev[predictedPrice?.component] + predictedPrice?.subPrice }));
  };

  const fetchPriceCreate = async () => {
    var baseModelPrice: any = await getBaseModelPrice(priceData)
    setComputedPrice((prev: any) => ({
      ...prev,
      Total: (prev?.Total || 0) + baseModelPrice?.price || 0,
      Frame: (prev?.Frame || 0) + baseModelPrice?.frame?.Price || 0,
      Drawer: (prev?.Drawer || 0) + baseModelPrice?.drawer?.Price || 0,
      Shelf: (prev?.Shelf || 0) + baseModelPrice?.shelf?.Price || 0,
      Door: (prev?.Door || 0) + baseModelPrice?.door?.Price || 0,
    }));
  };

  const fetchPriceDelete = async () => {
    let predictedPrice: any = 0;
    if (selectedMesh) {
      if (droppedModel.length === 0) {
        setComputedPrice({
          Total: 0,
          Frame: 0,
          Drawer: 0,
          Shelf: 0,
          Door: 0,
        });
        return;
      } else {
        predictedPrice = await delPrice(selectedMesh.uuid);
      }

      setComputedPrice((prev: any) => ({
        ...prev,
        Total: prev.Total - predictedPrice.model.price,
        Frame: prev.Frame - predictedPrice.model.frame.Price,
        Drawer: prev.Drawer - predictedPrice.model.drawer.Price,
        Shelf: prev.Shelf - predictedPrice.model.shelf.Price,
        Door: prev.Door - predictedPrice.model.door.Price,
      }));
      setIsDeleted(false);
    }
  };

  const fetchPaymentDetail = async (paymentPayload: any) => {
    return await getPaymentDetail(paymentPayload);
  };

  function objectToFormData(obj: any) {
    const formData = new FormData();
    for (const key in obj) {
      if (Array.isArray(obj[key])) { // Handle arrays separately
        obj[key].forEach((item: any, index: any) => {
          for (const subKey in item) {
            formData.append(`${key}[${index}][${subKey}]`, item[subKey]);
          }
        });
      } else {
        formData.append(key, obj[key]);
      }
    }
    return formData;
  }

  const handlePayBtn = async () => {
    // const userid = new URLSearchParams(new URL("https://cabinet/?userid=67675971e996851410b166c7").search).get('userid');
    const userid = new URLSearchParams(new URL(location.href).search).get('userid');
    if (userid === null)
      return;
    const lineItems = droppedModel.map((item: any) => ({
      id: item.uuid,
      description: item.id
    }));
    const paymentPayload = {
      name: 'Measurement',
      measurment: `${width * 60}*${height}*${depth}`,
      measurementDate: `${new Date().toLocaleDateString("en-CA")}`,
      comments: `This is a design data`,
      type: `Design`,
      lineItems: JSON.stringify(lineItems),
      customerId: userid,
    }
    const formData = objectToFormData(paymentPayload);
    const responsePayData: any = await fetchPaymentDetail(formData);
    window.location.href = `https://dar-kuwait.com/design-details?designId=${responsePayData?._id}`
  }

  const handleComponent = (component: string) => {
    let temp: string = component;
    // price = { name: name, uuid: targetObject.parent.parent.parent.parent.item.uuid, component: targetObject.name, count: count }
    setSelectedMesh(temp);
    setClickedComponent(temp);

  };

  const handleNavigation = (direction: number) => {
    setCurrentIndex((prevIndex) => {
      // setIsclickedMaterialCategory("Egger");
      // setPrice({ ...price, material: "Egger" });
      // setIsClickMaterialFlag(true);

      const newIndex = (prevIndex + direction + images.length) % images.length;
      if (newIndex === 0) {
        setIsclickedMaterialCategory(`Egger`);
        setMaterialKind("Metal");
        setSelectedMaterial("Metal (1)")
      }
      if (newIndex === 1) {
        setIsclickedMaterialCategory(`Atlas`);
        setMaterialKind("Lenin");
        setSelectedMaterial("Lenin (1)")
      }
      if (newIndex === 2) {
        setIsclickedMaterialCategory(`Kindle`);
        setMaterialKind("Concret");
        setSelectedMaterial("Concret (1)")
      }
      return newIndex;
    });
  };
  useEffect(() => {
    if (!isSelectedMaterial) return;
    fetchPriceUpdate();
    setIsSelectedMaterial(false)
  }, [isSelectedMaterial]);
  useEffect(() => {
    if (!isCreated) return
    fetchPriceCreate();
    setIsCreated(false);
  }, [isCreated]);
  useEffect(() => {
    if (!isDeleted) return
    fetchPriceDelete();
  }, [isDeleted]);

  return (
    <>
      <div className="left-sidebar-container" >
        <div className="overlay2">
          <Form>
            <div className=" d-flex align-items-center pl-6">
              <img
                className="m-0 p-0 logoImg"
                src="./image/logo/logo.png"
              />&nbsp;&nbsp;
              <label
                htmlFor="formPlaintextWidth"
                className="m-6 titleStyle"
              >
                Total Price:
              </label>
              <div className="valueStyle">
                {computedPrice?.Total || 0}KD
              </div>
            </div>
            <hr className="priceMatterHrTag" />
            <div className="payBtn" onClick={() => { handlePayBtn() }}>
              <span>Payment &nbsp;&nbsp;</span>
              <img src="/image/icon/payment1.png" className="paymentImgBtn" />
            </div>
          </Form>
        </div>
        <div className="left-sidebar-container-body">
          <div className="overlay1" >
            <div style={{ display: "flex", justifyContent: "space-around", alignItems: "center" }}>
              <h4 className="headerFont">
                EACH PRICE MATTERS
              </h4>
              {isActive ? (<MdKeyboardDoubleArrowLeft
                className="left-sidebar-toggle-icon"
                onClick={() => setIsActive(!isActive)}
              />) : (<MdKeyboardDoubleArrowRight
                className="left-sidebar-toggle-icon"
                onClick={() => setIsActive(!isActive)}
              />)}
            </div>
            {isActive && (
              <>
                <hr className="priceMatterHrTag" />
                <Form className="containFont">
                  <div className=" d-flex align-items-center p-2">
                    <label
                      htmlFor="formPlaintextWidth"
                      className="m-6 titleStyle"
                    >
                      Frame Price:
                    </label>
                    <div className="valueStyle">
                      {computedPrice?.Frame || 0}KD
                    </div>
                  </div>
                  <div className=" d-flex align-items-center p-2">
                    <label
                      htmlFor="formPlaintextWidth"
                      className="m-6 titleStyle"
                    >
                      Drawer Price:
                    </label>
                    <div className="valueStyle">
                      {computedPrice?.Drawer || 0}KD
                    </div>
                  </div>

                  <div className=" d-flex align-items-center p-2">
                    <label
                      htmlFor="formPlaintextWidth"
                      className="m-6 titleStyle"
                    >
                      Shelf Price:
                    </label>
                    <div className="valueStyle">
                      {computedPrice?.Shelf || 0}KD
                    </div>
                  </div>
                  <div className=" d-flex align-items-center p-2">
                    <label
                      htmlFor="formPlaintextWidth"
                      className="m-6 titleStyle"
                    >
                      Door Price:
                    </label>
                    <div className="valueStyle">
                      {computedPrice?.Door || 0}KD
                    </div>
                  </div>
                </Form>
              </>
            )}
          </div>
          <div className="overlay1">
            <div style={{ display: "flex", justifyContent: "space-around", alignItems: "center" }}>
              <h4 className="headerFont">
                EACH SIZE MATTERS
              </h4>
              {isActive1 ? (<MdKeyboardDoubleArrowLeft
                className="left-sidebar-toggle-icon"
                onClick={() => setIsActive1(!isActive1)}
              />) : (<MdKeyboardDoubleArrowRight
                className="left-sidebar-toggle-icon"
                onClick={() => setIsActive1(!isActive1)}
              />)}
            </div>
            {isActive1 && (
              <>
                <hr className="priceMatterHrTag" />
                <Form className="containFont">
                  <div className="d-flex align-items-center p-2">
                    <label
                      htmlFor="formPlaintextWidth"
                      className="me-2"
                      style={{ flex: "0 0 25%" }}
                    >
                      Width
                    </label>
                    <div className="modelSizeDimention" >
                      <input
                        id="formPlaintextWidth"
                        type="range"
                        step={5}
                        min={80}
                        max={120}
                        className="range-slider"
                        value={width * 100}
                        onChange={(e: any) => {
                          setWidth(Number(e.target.value / 100));
                        }}
                      />
                    </div>
                    <span className="valueSection">
                      {Math.floor(width * 100 + 0.5)}
                    </span>
                  </div>
                  <div className=" d-flex align-items-center p-2">
                    <label
                      htmlFor="formPlaintextWidth"
                      className="me-2"
                      style={{ flex: "0 0 25%" }}
                    >
                      Height
                    </label>
                    <div className="modelSizeDimention" >
                      <input
                        id="formPlaintextWidth"
                        type="range"
                        step={5}
                        min={220}
                        max={260}
                        className="range-slider"
                        value={height}
                        onChange={(e) => {
                          setHeight(Number(e.target.value));
                        }}
                      />
                    </div>
                    <span className="valueSection">
                      {height}
                    </span>
                  </div>

                  <div className=" d-flex align-items-center p-2">
                    <label
                      htmlFor="formPlaintextWidth"
                      className="me-2"
                      style={{ flex: "0 0 25%" }}
                    >
                      Depth
                    </label>
                    <div className="modelSizeDimention" >
                      <input
                        id="formPlaintextWidth"
                        type="range"
                        step={5}
                        min={50}
                        max={70}
                        className="range-slider"
                        value={depth}
                        onChange={(e) => {
                          setDepth(Number(e.target.value));
                        }}
                      />
                    </div>
                    <span className="valueSection">
                      {depth}
                    </span>
                  </div>
                </Form>
              </>)}
          </div>

          <div className="overlay1" style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", justifyContent: "space-around", alignItems: "center" }}>
              <h4 className="headerFont" style={{ gap: "3px " }}>
                EACH COLOR MATTERS
              </h4>
              {isDoubleClickedModel ? (<MdKeyboardDoubleArrowLeft
                className="left-sidebar-toggle-icon"
                onClick={() => setIsDoubleClickedModel(false)}
              />) : (<MdKeyboardDoubleArrowRight
                className="left-sidebar-toggle-icon"
                onClick={() => {
                  setIsDoubleClickedModel(true);
                  setIsclickedMaterialCategory(`Egger`);
                  setMaterialKind(`Metal`);
                  setSelectedMaterial("Metal (1)");
                  // setPrice({ ...price, material: `Egger` });
                }}
              />)}
            </div>
            {isDoubleClickedModel && (
              <>
                <div style={{ width: "100%", display: "flex", justifyContent: "center" }}>
                  <span className="bottomBarComponentTitleContainer">
                    <span
                      className="bottomBarComponentTitle"
                      onClick={() => handleComponent("Frame")}
                    >
                      Frame
                    </span>
                    <div className="seperateLine"></div>
                    <span
                      className="bottomBarComponentTitle"
                      onClick={() => handleComponent("Shelf")}
                    >
                      Shelf
                    </span>
                    <div className="seperateLine"></div>
                    <span
                      className="bottomBarComponentTitle"
                      onClick={() => handleComponent("Door")}
                    >
                      Door
                    </span>
                  </span>
                </div>
                <div style={{ display: "flex", alignItems: "center" }}>
                  < MdNavigateBefore size={30} style={{ cursor: "pointer" }} onClick={() => handleNavigation(-1)} />
                  {/* <img
                          src={URLs.EGGERCATEGORY}
                          className="materialImgBtn"
                          onClick={() => {
                            setIsclickedMaterialCategory("Egger");
                            setPrice({ ...price, material: "Egger" });
                            setIsClickMaterialFlag(true);
                          }}
                        /> */}
                  <img
                    src={images[currentIndex]}
                    className="materialImgBtn"
                    alt={`Material ${currentIndex + 1}`}
                  />
                  <MdNavigateNext size={30} style={{ cursor: "pointer" }} onClick={() => handleNavigation(1)} />
                </div>
                {/* <img
                        src={URLs.ATLASCATEGORY}
                        className="materialImgBtn"
                        onClick={() => {
                          setIsclickedMaterialCategory("Atlas");
                          setPrice({ ...price, material: "Atlas" });
                          setIsClickMaterialFlag(true);
                        }}
                      />
                      <img
                        src={URLs.KINDLEMATERIAL}
                        className="materialImgBtn"
                        onClick={() => {
                          setIsclickedMaterialCategory("Kindle");
                          setPrice({ ...price, material: "Kindle" });
                          setIsClickMaterialFlag(true);
                        }}
                      /> */}

                {
                  isclickedMaterialCategory === "Egger" ? (
                    <>
                      <span className="bottomBarComponentTitleContainer">
                        <span
                          className="bottomBarComponentTitle"
                          onClick={() => { setMaterialKind("Metal"); setSelectedMaterial("Metal (1)"); }}
                        >
                          Metal
                        </span>
                        <div className="seperateLine"></div>
                        <span
                          className="bottomBarComponentTitle"
                          onClick={() => { setMaterialKind("Plain"); setSelectedMaterial("Plain (1)"); }}
                        >
                          Plain
                        </span>
                        <div className="seperateLine"></div>
                        <span
                          className="bottomBarComponentTitle"
                          onClick={() => { setMaterialKind("Wooden"); setSelectedMaterial("Wooden (1)"); }}
                        >
                          Wooden
                        </span>
                      </span>
                      <div >
                        {[...Array((COUNTBYCATEGORY?.Egger as any)[materialKind])].map((item, index) => {
                          return (
                            <img
                              key={index}
                              src={`/texture/Egger/${materialKind}/${materialKind} (${index + 1}).jpg`}
                              className={"buttonColor"}
                              onClick={() => {
                                setPrice({ ...price, material: isclickedMaterialCategory })
                                setSelectedMaterial(
                                  `${materialKind} (${index + 1})`
                                );
                                setIsSelectedMaterial(true);
                              }}
                            />
                          );
                        })}
                      </div>
                    </>
                  ) : isclickedMaterialCategory === "Atlas" ? (
                    <>

                      <span className="bottomBarComponentTitleContainer">
                        <span
                          className="bottomBarComponentTitle"
                          onClick={() => { setMaterialKind("Lenin"); setSelectedMaterial("Lenin (1)"); }}
                        >
                          Lenin
                        </span>
                        <div className="seperateLine"></div>
                        <span
                          className="bottomBarComponentTitle"
                          onClick={() => { setMaterialKind("Plain"); setSelectedMaterial("Plain (1)"); }}
                        >
                          Plain
                        </span>
                        <div className="seperateLine"></div>
                        <span
                          className="bottomBarComponentTitle"
                          onClick={() => { setMaterialKind("Wooden"); setSelectedMaterial("Wooden (1)"); }}
                        >
                          Wooden
                        </span>
                      </span>
                      <div >
                        {[...Array((COUNTBYCATEGORY.Atlas as any)[materialKind])].map((item, index) => {
                          return (
                            <img
                              src={`/texture/Atlas/${materialKind}/${materialKind} (${index + 1}).jpg`}
                              className={"buttonColor"}
                              onClick={() => {
                                setPrice({ ...price, material: isclickedMaterialCategory })
                                setSelectedMaterial(
                                  `${materialKind} (${index + 1})`
                                );
                                setIsSelectedMaterial(true);
                              }}
                            />
                          );
                        })}
                      </div>
                    </>
                  ) : (
                    <>

                      <span className="bottomBarComponentTitleContainer">
                        <span
                          className="bottomBarComponentTitle"
                          onClick={() => { setMaterialKind("Concret"); setSelectedMaterial("Concret (1)"); }}
                        >
                          Concret
                        </span>
                        <div className="seperateLine"></div>
                        <span
                          className="bottomBarComponentTitle"
                          onClick={() => { setMaterialKind("Plain"); setSelectedMaterial("Plain (1)"); }}
                        >
                          Plain
                        </span>
                        <div className="seperateLine"></div>
                        <span
                          className="bottomBarComponentTitle"
                          onClick={() => { setMaterialKind("Wooden"); setSelectedMaterial("Wooden (1)"); }}
                        >
                          Wooden
                        </span>
                      </span>
                      <div >
                        {[...Array((COUNTBYCATEGORY.Kindle as any)[materialKind])].map((item, index) => {
                          return (
                            <img
                              src={`/texture/Kindle/${materialKind}/${materialKind} (${index + 1}).jpg`}
                              className={"buttonColor"}
                              onClick={() => {
                                setPrice({ ...price, material: isclickedMaterialCategory })
                                setSelectedMaterial(
                                  `${materialKind} (${index + 1})`
                                );
                                setIsSelectedMaterial(true);
                              }}
                            />
                          );
                        })}
                      </div>
                    </>
                  )
                }



                {/* <span className="bottomBarComponentTitleContainer">
                  <span
                    className="bottomBarComponentTitle"
                    onClick={() => handleComponent("Frame")}
                  >
                    Frame
                  </span>
                  <div className="seperateLine"></div>
                  <span
                    className="bottomBarComponentTitle"
                    onClick={() => handleComponent("Shelf")}
                  >
                    Shelf
                  </span>
                  <div className="seperateLine"></div>
                  <span
                    className="bottomBarComponentTitle"
                    onClick={() => handleComponent("Door")}
                  >
                    Door
                  </span>
                </span>
                <div >
                  {[...Array(COUNTBYCATEGORY.Egger)].map((item, index) => {
                    return (
                      <img
                        src={`/texture/Egger/Egger (${index + 1}).jpg`}
                        className={"buttonColor"}
                        onClick={() => {
                          setSelectedMaterial(
                            `${isclickedMaterialCategory} (${index + 1})`
                          );
                          setIsSelectedMaterial(true);
                        }}
                      />
                    );
                  })}
                </div> */}

              </>)}
          </div>
        </div>
      </div >

      {isClickRoom && (
        <div className="room-dimention-overlay">
          <div
            style={{
              display: "flex",
              justifyContent: "space-beetween",
              alignItems: "center",
            }}
          >
            <h4 className="roomDemensionTitle" >
              ROOM DIMENTION
            </h4>
            <MdOutlineClose
              onClick={() => setIsClickRoom(false)}
              style={{
                cursor: "pointer",
              }}
              size={20}
            />
          </div>
          <hr className="priceMatterHrTag" />
          <Form className="roomDimensionFont"
          >
            <div className=" d-flex align-items-center p-2">
              <label
                htmlFor="formPlaintextWidth"
                className="me-2"
                style={{ flex: "0 0 25%" }}
              >
                Width
              </label>
              <div style={{ flex: "0 0 40%" }}>
                <input
                  id="formPlaintextWidth"
                  type="range"
                  step={5}
                  min={500}
                  max={700}
                  className="range-slider"
                  value={roomSize.width}
                  onChange={(e: any) => {
                    setRoomSize({ ...roomSize, width: e.target.value });
                  }}
                />
              </div>
              <span
                style={{
                  borderRadius: "10px",
                  flex: "0 0 20%",
                  backgroundColor: "white",
                  marginLeft: "10px",
                  display: "flex",
                  justifyContent: "center",
                }}
              >
                {roomSize.width}
              </span>
            </div>
            <div className=" d-flex align-items-center p-2">
              <label
                htmlFor="formPlaintextWidth"
                className="me-2"
                style={{ flex: "0 0 25%" }}
              >
                Height
              </label>
              <div style={{ flex: "0 0 40%" }}>
                <input
                  id="formPlaintextWidth"
                  type="range"
                  step={5}
                  min={270}
                  max={300}
                  className="range-slider"
                  value={roomSize.height}
                  onChange={(e: any) => {
                    setRoomSize({ ...roomSize, height: e.target.value });
                  }}
                />
              </div>
              <span
                style={{
                  borderRadius: "10px",
                  flex: "0 0 20%",
                  backgroundColor: "white",
                  marginLeft: "10px",
                  display: "flex",
                  justifyContent: "center",
                }}
              >
                {roomSize.height}
              </span>
            </div>
            <div className=" d-flex align-items-center p-2">
              <label
                htmlFor="formPlaintextWidth"
                className="me-2"
                style={{ flex: "0 0 25%" }}
              >
                Length
              </label>
              <div style={{ flex: "0 0 40%" }}>
                <input
                  id="formPlaintextWidth"
                  type="range"
                  step={5}
                  min={500}
                  max={700}
                  className="range-slider"
                  value={roomSize.length}
                  onChange={(e) => {
                    setRoomSize({ ...roomSize, length: e.target.value });
                  }}
                />
              </div>
              <span
                style={{
                  borderRadius: "10px",
                  flex: "0 0 20%",
                  backgroundColor: "white",
                  marginLeft: "10px",
                  display: "flex",
                  justifyContent: "center",
                }}
              >
                {roomSize.length}
              </span>
            </div>
          </Form>
        </div>
      )
      }
      <div className={"toggle-container room-toggle"}>
        <CiRuler
          className={"left-sidebar-toggle-icon"}
          size={30}
          onClick={() => setIsClickRoom(!isClickRoom)}
        />
      </div>
    </>
  );
}
