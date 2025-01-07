import { Form } from "react-bootstrap";
import {
  MdKeyboardDoubleArrowLeft,
  MdKeyboardDoubleArrowRight,
  MdOutlineClose,
} from "react-icons/md";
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
export function Configurator({ isActive = false, onToggle = () => { } }) {
  const width = useConfiguratorStore((select) => select.width);
  const setWidth = useConfiguratorStore((select) => select.setWidth);
  const height = useConfiguratorStore((select) => select.height);
  const setHeight = useConfiguratorStore((select) => select.setHeight);
  const depth = useConfiguratorStore((select) => select.depth);
  const setDepth = useConfiguratorStore((select) => select.setDepth);
  const roomSize: any = useConfiguratorStore((select) => select.roomSize);
  const setRoomSize = useConfiguratorStore((select) => select.setRoomSize);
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
  const isSelectedMaterial = useBottomBarStore(
    (select) => select.isSelectedMaterial
  );
  const [computedPrice, setComputedPrice] = useState<any>({});
  const [paymentDetail, setPaymentDetail] = useState([]);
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

  useEffect(() => {
    if (!isSelectedMaterial) return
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
      <div className="left-sidebar-container">
        {isActive ? (
          <>
            <div className="overlay1">
              <img
                className="m-0 p-0"
                src="./image/logo/logo.png"
                height={"25px"}
              />
              <div className="configTitle">EACH SIZE MATTERS</div>
              <MdKeyboardDoubleArrowLeft
                className="left-sidebar-toggle-icon"
                onClick={() => onToggle()}
                size={30}
              />
            </div>
            <div className="left-sidebar-container-body">
              <div className="overlay1">
                <Form
                  style={{
                    fontSize: "15px",
                    color: "black",
                    fontWeight: "bold",
                  }}
                >
                  <div className="d-flex align-items-center p-2">
                    <label
                      htmlFor="formPlaintextWidth"
                      className="me-3"
                      style={{ flex: "0 0 25%" }}
                    >
                      Width
                    </label>
                    <div style={{ flex: "0 0 40%" }}>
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
                      {Math.floor(width * 100 + 0.5)}
                    </span>
                  </div>
                  <div className=" d-flex align-items-center p-2">
                    <label
                      htmlFor="formPlaintextWidth"
                      className="me-3"
                      style={{ flex: "0 0 25%" }}
                    >
                      Height
                    </label>
                    <div style={{ flex: "0 0 40%" }}>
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
                      {height}
                    </span>
                  </div>

                  <div className=" d-flex align-items-center p-2">
                    <label
                      htmlFor="formPlaintextWidth"
                      className="me-3"
                      style={{ flex: "0 0 25%" }}
                    >
                      Depth
                    </label>
                    <div style={{ flex: "0 0 40%" }}>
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
                      {depth}
                    </span>
                  </div>
                </Form>
              </div>
              <div className="overlay2">
                <div style={{ display: "flex", justifyContent: "center" }}>
                  <h4 style={{ fontSize: "18px", fontWeight: "bold" }}>
                    EACH PRICE MATTERS
                  </h4>
                </div>
                <hr style={{ border: "2px solid #2c4d54" }} />
                <Form
                  style={{
                    fontSize: "14px",
                    color: "black",
                    fontWeight: "bold",
                  }}
                >
                  <div className=" d-flex align-items-center p-2">
                    <label
                      htmlFor="formPlaintextWidth"
                      className="m-6"
                      style={{ flex: "0 0 70%", fontSize: "18px" }}
                    >
                      Frame Price:
                    </label>
                    <div style={{ flex: "0 0 20%", fontSize: "20px" }}>
                      {computedPrice?.Frame || 0}KD
                    </div>
                  </div>
                  <div className=" d-flex align-items-center p-2">
                    <label
                      htmlFor="formPlaintextWidth"
                      className="m-6"
                      style={{ flex: "0 0 70%", fontSize: "18px" }}
                    >
                      Drawer Price:
                    </label>
                    <div style={{ flex: "0 0 20%", fontSize: "20px" }}>
                      {computedPrice?.Drawer || 0}KD
                    </div>
                  </div>

                  <div className=" d-flex align-items-center p-2">
                    <label
                      htmlFor="formPlaintextWidth"
                      className="m-6"
                      style={{ flex: "0 0 70%", fontSize: "18px" }}
                    >
                      Shelf Price:
                    </label>
                    <div style={{ flex: "0 0 20%", fontSize: "20px" }}>
                      {computedPrice?.Shelf || 0}KD
                    </div>
                  </div>
                  <div className=" d-flex align-items-center p-2">
                    <label
                      htmlFor="formPlaintextWidth"
                      className="m-6"
                      style={{ flex: "0 0 70%", fontSize: "18px" }}
                    >
                      Door Price:
                    </label>
                    <div style={{ flex: "0 0 20%", fontSize: "20px" }}>
                      {computedPrice?.Door || 0}KD
                    </div>
                  </div>
                </Form>
              </div>
              <div className="overlay2">
                <Form
                  style={{
                    fontSize: "14px",
                    color: "black",
                    fontWeight: "bold",
                  }}
                >
                  <div className=" d-flex align-items-center p-2">
                    <label
                      htmlFor="formPlaintextWidth"
                      className="m-6"
                      style={{ flex: "0 0 70%", fontSize: "18px" }}
                    >
                      Total Price:
                    </label>
                    <div style={{ flex: "0 0 20%", fontSize: "20px" }}>
                      {computedPrice?.Total || 0}KD
                    </div>
                  </div>
                  <hr />
                  <div className="payBtn" onClick={() => { handlePayBtn() }}>
                    <img src="/image/icon/payment.png" height={"50px"} />
                  </div>
                </Form>
              </div>
            </div>
          </>
        ) : (
          <>
            <div className={"toggle-container"}>
              <MdKeyboardDoubleArrowRight
                className={"left-sidebar-toggle-icon"}
                size={30}
                onClick={() => onToggle()}
              />
            </div>
            <div className="overlay2">
              <Form
                style={{
                  fontSize: "14px",
                  color: "black",
                  fontWeight: "bold",
                }}
              >
                <div className=" d-flex align-items-center p-2">
                  <label
                    htmlFor="formPlaintextWidth"
                    className="m-6"
                    style={{ flex: "0 0 70%", fontSize: "18px" }}
                  >
                    Total Price:
                  </label>
                  <div style={{ flex: "0 0 20%", fontSize: "20px" }}>
                    {computedPrice?.Total || 0}KD
                  </div>
                </div>
                <hr />
                <div className="payBtn" onClick={() => { handlePayBtn() }}>
                  <img src="/image/icon/payment.png" height={"50px"} />
                </div>
              </Form>
            </div>
          </>
        )}
        <div className={"toggle-container room-toggle"}>
          <CiRuler
            className={"left-sidebar-toggle-icon"}
            size={30}
            onClick={() => setIsClickRoom(!isClickRoom)}
          />
        </div>
      </div>
      {isClickRoom && (
        <div className="room-dimention-overlay">
          <div
            style={{
              display: "flex",
              justifyContent: "space-beetween",
              alignItems: "center",
            }}
          >
            <h4
              style={{
                fontSize: "18px",
                fontWeight: "bold",
                width: "100%",
                textAlign: "center",
              }}
            >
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
          <hr style={{ border: "2px solid #2c4d54" }} />
          <Form
            style={{
              fontSize: "18px",
              color: "black",
              fontWeight: "bold",
            }}
          >
            <div className=" d-flex align-items-center p-2">
              <label
                htmlFor="formPlaintextWidth"
                className="me-3"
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
                className="me-3"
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
                className="me-3"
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
      )}
    </>
  );
}
