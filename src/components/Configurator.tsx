import { Form } from "react-bootstrap";
import {
  MdKeyboardDoubleArrowLeft,
  MdKeyboardDoubleArrowRight,
  MdOutlineClose,
  MdNavigateBefore,
  MdNavigateNext
} from "react-icons/md";
import { URLs } from "../const/urls";

import { useBottomBarStore } from "../store/bottomBarSlice";
import { useConfiguratorStore } from "../store/configuratorSlice";
import { useTopBarStore } from "../store/topBarSlice";
import { useIndexStore } from "../store/indexSlice";
import { useModelStore } from "../store/modelSlice";
import { getUserData } from "../helpers/jwtHelper";
import { useEffect, useState, useRef } from 'react';
import { getBaseModelPrice, getPrice, delPrice } from "../api/priceApi";
import { getPaymentDetail } from "../api/measurementApi";
import { COUNTBYCATEGORY } from "../config/cabinetConfig";
import { letters } from "../config/letters";
import { ToastContainer, toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';
import { useOrderStore } from '../store/orderStore';
import axios, { AxiosError } from "axios";
import "./Configurator.css";
import { useScreenshotStore } from "../store/screenshotStore";
import { useAutoSave } from '../hooks/useAutoSave';
import { useInitialLoad } from '../hooks/useInitialLoad';
import { useDraftStore } from '../store/draftStore';

export function Configurator() {
  const navigate = useNavigate();
  const setIsClickedApplyAll = useConfiguratorStore((select: any) => select.setIsClickedApplyAll);
  const width = useConfiguratorStore((select: any) => select.width);
  const setWidth = useConfiguratorStore((select: any) => select.setWidth);
  const height = useConfiguratorStore((select: any) => select.height);
  const setHeight = useConfiguratorStore((select: any) => select.setHeight);
  const depth = useConfiguratorStore((select: any) => select.depth);
  const setDepth = useConfiguratorStore((select: any) => select.setDepth);
  const roomSize: any = useConfiguratorStore((select: any) => select.roomSize);
  const setRoomSize = useConfiguratorStore((select: any) => select.setRoomSize);
  const setPrice = useConfiguratorStore((select: any) => select.setPrice);
  const price = useConfiguratorStore((select: any) => select.price);
  const droppedModel = useModelStore((select: any) => select.droppedModel);
  const seletedModel = useModelStore((select: any) => select.seletedModel);
  const isClickRoom = useConfiguratorStore((select: any) => select.isClickRoom);
  const setIsClickRoom = useConfiguratorStore((select: any) => select.setIsClickRoom);
  const priceData: any = useConfiguratorStore((select: any) => select.priceData);
  const isDeleted: any = useTopBarStore((select: any) => select.isDeleted);
  const isCreated: any = useIndexStore((select: any) => select.isCreated);
  const setIsCreated: any = useIndexStore((select: any) => select.setIsCreated);
  const selectedLan: string = useIndexStore((select: any) => select.selectedLan);
  const CABINET_ITEMS = useIndexStore((select: any) => select.CABINET_ITEMS);
  const selectedMesh: any = useBottomBarStore((select: any) => select.selectedMesh);
  const setIsDeleted = useTopBarStore((select: any) => select.setIsDeleted);
  const setIsSelectedMaterial = useBottomBarStore((select: any) => select.setIsSelectedMaterial);
  const setMaterialKind = useBottomBarStore((select: any) => select.setMaterialKind);
  const materialKind = useBottomBarStore((select: any) => select.materialKind);
  const setIsDoubleClickedModel = useModelStore((select: any) => select.setIsDoubleClickedModel);
  const isDoubleClickedModel = useModelStore((select: any) => select.isDoubleClickedModel);
  const setSelectedMaterial = useBottomBarStore((select: any) => select.setSelectedMaterial);
  const isclickedMaterialCategory = useBottomBarStore((select: any) => select.isclickedMaterialCategory);
  const isSelectedMaterial = useBottomBarStore((select: any) => select.isSelectedMaterial);
  const setClickedComponent = useModelStore((select: any) => select.setClickedComponent);
  const setSelectedMesh = useBottomBarStore((select: any) => select.setSelectedMesh);
  const setIsclickedMaterialCategory = useBottomBarStore((select: any) => select.setIsclickedMaterialCategory);
  const setIsLoading = useIndexStore((select: any) => select.setIsLoading);
  const setPlacedModels = useIndexStore((select: any) => select.setPlacedModels);
  const placedModels = useIndexStore((select: any) => select.placedModels);
  const MATERIAL_ITEMS = useIndexStore((select: any) => select.MATERIAL_ITEMS);
  const currentIndex = useIndexStore((select: any) => select.currentIndex);
  const setCurrentIndex = useIndexStore((select: any) => select.setCurrentIndex);
  const [computedPrice, setComputedPrice] = useState<any>({});
  const [isActive, setIsActive] = useState(false);
  const [isActive1, setIsActive1] = useState(false);
  const [flagTexture, setFlagTexture] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [activePanel, setActivePanel] = useState<string | null>(null);
  const [iconsVisible, setIconsVisible] = useState(false);
  const sizeButtonRef = useRef<HTMLDivElement>(null);
  const colorButtonRef = useRef<HTMLDivElement>(null);
  const sizePanelRef = useRef<HTMLDivElement>(null);
  const colorPanelRef = useRef<HTMLDivElement>(null);
  const setToggleBtn = useConfiguratorStore((select) => select.setToggleBtn);
  const setOrderData = useOrderStore((state: any) => state.setOrderData);
  const [prevPrice, setPrevPrice] = useState(0);
  const prevPriceRef = useRef(0);
  const [animatedPrice, setAnimatedPrice] = useState(0);
  const { isAutoSaving } = useAutoSave(computedPrice);
  const { isLoading } = useInitialLoad(setComputedPrice);
  
 
  let images: any;
  selectedMesh === "Door" ? images = [URLs.BASECATEGORY, URLs.LUXCATEGORY, URLs.PLUSCATEGORY, URLs.OTHERCATEGORY] : images = [URLs.BASECATEGORY, URLs.LUXCATEGORY, URLs.PLUSCATEGORY]// Your image URLs

  useEffect(() => {
    const handleRetryPayment = () => {
      handlePayBtn(); // Payment nochmal versuchen
    };

    window.addEventListener('retryPayment', handleRetryPayment);
    return () => {
      window.removeEventListener('retryPayment', handleRetryPayment);
    };
  }, []);

  const fetchPriceUpdate = async () => {
    setIsLoading(true);
    const predictedPrice = await getPrice(price);
    let predictModelPrice: any = 0;
    if (droppedModel.length === 0) predictModelPrice = 0;
    predictedPrice.component && setComputedPrice((prev: any) => ({ ...prev, Total: prev?.Total + predictedPrice?.subPrice, [predictedPrice?.component]: prev[predictedPrice?.component] + predictedPrice?.subPrice }));
    setIsLoading(false);
  };

  const fetchPriceCreate = async () => {
    setIsLoading(true);
    var baseModelPrice: any = await getBaseModelPrice(priceData);
    setComputedPrice((prev: any) => ({
      ...prev,
      Total: (prev?.Total || 0) + baseModelPrice?.price || 0,
      Frame: (prev?.Frame || 0) + baseModelPrice?.frame?.Price || 0,
      Drawer: (prev?.Drawer || 0) + baseModelPrice?.drawer?.Price || 0,
      Shelf: (prev?.Shelf || 0) + baseModelPrice?.shelf?.Price || 0,
      Door: (prev?.Door || 0) + baseModelPrice?.door?.Price || 0,
    }));
    setIsLoading(false);
  };

  /*useEffect(() => {
    /*console.log("=== MATERIAL DEBUG ===");
    console.log("placedModels:", placedModels);
    console.log("droppedModel:", droppedModel);
    
    if (placedModels && placedModels.length > 0) {
      console.log("📦 Checking materials in placedModels:");
      placedModels.forEach((model: any, index: number) => {
        console.log(`Model ${index + 1}:`, {
          id: model.id,
          uuid: model.uuid,
          hasMaterials: !!model.materials,
          materials: model.materials,
          components: model.components
        });
        
        if (model.materials) {
          Object.keys(model.materials).forEach(component => {
            console.log(`  ${component}:`, model.materials[component]);
          });
        }
      });
    } else {
      console.log("❌ No placedModels found");
    }
  }, [placedModels, droppedModel]);*/

  const fetchPriceDelete = async () => {
    setIsLoading(true);
    let predictedPrice: any = 0;
    if (seletedModel) {
      if (droppedModel.length === 0) {
        setComputedPrice({
          Total: 0,
          Frame: 0,
          Drawer: 0,
          Shelf: 0,
          Door: 0,
        });
        setIsDeleted(false);
        setIsLoading(false);
        return;
      } else {
        predictedPrice = await delPrice(seletedModel.uuid);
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
      setIsLoading(false);
    }
  };
  const triggerTourEvent = (eventName: string) => {
    console.log(`🎯 Triggering tour event: ${eventName}`);
    const event = new CustomEvent(eventName);
    window.dispatchEvent(event);
  };
  const fetchPaymentDetail = async (paymentPayload: any) => {
    setIsLoading(true);
    try {
      const getPayDetail = await getPaymentDetail(paymentPayload);
      setIsLoading(false);
      return getPayDetail;
    } catch (error: any) {
      setIsLoading(false);
      console.error('Payment Detail Error:', error);
      if (error.response) {
        // Der Server hat eine Antwort mit einem Statuscode außerhalb des Bereichs 2xx zurückgegeben
        console.error('Server Error Response:', error.response.data);
        console.error('Status:', error.response.status);
        console.error('Headers:', error.response.headers);
      }
      // Rückgabe eines leeren Objekts, um weitere Verarbeitung zu ermöglichen
      return {};
    }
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

    const getToken = () => {
      const cookies = document.cookie.split('; ');
      const tokenCookie = cookies.find(cookie => cookie.startsWith('jwt='));
      if (tokenCookie) {
        return tokenCookie.split('=')[1];
      }
      return null;
    };

    const jwtToken = getToken();
    if (!jwtToken) {
      const event = new CustomEvent('paymentAuthRequired');
      window.dispatchEvent(event);
      return;
    }

    if (droppedModel.length === 0) {
      toast.error(
        <div className="error-message">
          <strong>{letters[selectedLan].No_Cabinets || "No Cabinets"}</strong>
          <p>{letters[selectedLan].Please_Add_Cabinet || "Please add at least one cabinet before proceeding."}</p>
        </div>,
        {
          position: "top-center",
          autoClose: 5000,
        }
      );
      return;
    }

    // Debug-Logging vor der Prüfung
    interface MissingMaterialModel {
      id: string;
      uuid: string;
      name: string;
      missingComponents: string[];
      requiredComponents: string[];
      hasComponents: Record<string, boolean>;
    }

    const modelsWithMissingMaterials: MissingMaterialModel[] = [];

    const hasMaterial = (model: any, component: string) => {
      const hasMaterialObject = model.materials && model.materials[component];
      const hasComponentFlag = model.components && model.components[component] === 1;
      const result = hasMaterialObject || hasComponentFlag;

      return result;
    };

    placedModels.forEach((model: any, index: number) => {
      const cabinetItem = CABINET_ITEMS.find((item: any) => item.id === model.id);

      if (!cabinetItem) {
        return;
      }
      const requiredComponents = ["Frame", "Shelf", "Door", "Drawer"].filter(
        component => {
          const isRequired = cabinetItem.childObjInfo[component] > 0;
          return isRequired;
        }
      );

      const missingComponents = requiredComponents.filter(component => !hasMaterial(model, component));

      const hasComponents: Record<string, boolean> = {};
      for (const component of ["Frame", "Shelf", "Door", "Drawer"]) {
        hasComponents[component] = hasMaterial(model, component);
      }

      if (missingComponents.length > 0) {
        const modelName = cabinetItem.name || `Cabinet ${model.id}`;

        modelsWithMissingMaterials.push({
          id: model.id,
          uuid: model.uuid,
          name: modelName,
          missingComponents: missingComponents,
          requiredComponents: requiredComponents,
          hasComponents: hasComponents
        });
      }
    });
    
    {/* 
    // Drucke die vollständige Fehler-Liste aus
    console.log("\nZusammenfassung fehlender Materialien:");
    console.log(modelsWithMissingMaterials);

    if (modelsWithMissingMaterials.length > 0) {
      // Erweiterte Fehlermeldung mit mehr Details
      toast.error(
        <div className="error-container">
          <div className="error-title">
            {letters[selectedLan].Select_Materials || "Material Selection Required"}
          </div>
          <div className="error-message">
            {letters[selectedLan].Missing_Materials || "Please select materials for these components:"}
          </div>
          <ul className="error-list">
            {modelsWithMissingMaterials.map((item, index) => (
              <li key={index}>
                <strong>{item.name}</strong> (ID: {item.id}):
                {item.missingComponents.map(comp =>
                  comp === "Shelf" ? " Interior" : ` ${comp}`
                ).join(', ')}
              </li>
            ))}
          </ul>
        </div>,
        {
          position: "top-center",
          autoClose: 10000, // Längere Anzeigezeit für mehr Informationen
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
          className: "custom-toast-error",
        }
      );
      return;
    }
    */}

    const getUserIP = async () => {
      try {
        const response = await fetch('https://api.ipify.org?format=json');
        const data = await response.json();
        return data.ip;
      } catch (error) {
        console.error('Error fetching IP address:', error);
        return null;
      }
    };

    const getCurrentDateTimeWithZone = () => {
      const now = new Date();

      const day = String(now.getDate()).padStart(2, '0');
      const month = String(now.getMonth() + 1).padStart(2, '0');
      const year = now.getFullYear();
      const dateString = `${day}/${month}/${year}`;

      let hours = now.getHours();
      const ampm = hours >= 12 ? 'PM' : 'AM';
      hours = hours % 12;
      hours = hours ? hours : 12;
      const minutes = String(now.getMinutes()).padStart(2, '0');
      const timeString = `${hours}:${minutes} ${ampm}`;

      const timezoneOffset = now.getTimezoneOffset();
      const timezoneSign = timezoneOffset <= 0 ? '+' : '-';
      const timezoneHours = String(Math.abs(Math.floor(timezoneOffset / 60))).padStart(2, '0');
      const timezoneMinutes = String(Math.abs(timezoneOffset % 60)).padStart(2, '0');
      const timezoneString = `GMT${timezoneSign}${timezoneHours}:${timezoneMinutes}`;

      return {
        dateString,
        timeString,
        timezone: timezoneString,
        fullDateTime: `${dateString} ${timeString} ${timezoneString}`
      };
    };

    const userIP = await getUserIP();
    const dateTimeInfo = getCurrentDateTimeWithZone();

    const userid = new URLSearchParams(new URL(location.href).search).get('userid');

    const selectedMaterialCategory = isclickedMaterialCategory === "Lux"
      ? "DAR LUX"
      : isclickedMaterialCategory === "Plus"
        ? "DAR PLUS"
        : "DAR BASE";

    const materialDetail = MATERIAL_ITEMS.find((m: any) => m.name === selectedMaterialCategory);

    const userData = getUserData();
    const userId = userData?.sub;

    let userPhone = 'Not available';
    if (userId) {
      try {
        const userResponse = await axios.get(`https://darkw.ai/api/users/${userId}`);
        userPhone = userResponse.data.phone || 'Not available';
      } catch (error) {
        console.error('Error fetching user details:', error);
      }
    }

    const orderItems = await Promise.all(droppedModel.map(async (item: any) => {
      const components: any = {};

      const model = placedModels.find((m: any) => m.uuid === item.uuid);

      for (const componentName of ["Frame", "Shelf", "Door", "Drawer"]) {
        const hasMaterial = model && model.materials && model.materials[componentName];

        if (hasMaterial) {
          const material = model.materials[componentName];
          const materialCategory = material.category;
          const materialDetail = MATERIAL_ITEMS.find((m: any) => m.name === materialCategory);

          let materialType = "Atlas";
          if (materialCategory === "DAR LUX") materialType = "Cleaf";
          else if (materialCategory === "DAR PLUS") materialType = "Egger";

          const cabinetItem = CABINET_ITEMS.find((ele: any) => ele.id === item.id);
          const count = Number(cabinetItem?.childObjInfo?.[componentName]) || 0;

          let componentPrice = 0;

          if (count > 0) {
            try {
              if (computedPrice && computedPrice[componentName] !== undefined) {
                componentPrice = computedPrice[componentName];
              }
            } catch (error) {
              console.error(`Error getting price for ${componentName}:`, error);
            }
          }

          components[componentName] = {
            materialId: materialDetail?._id || null,
            materialCategory: material.category,
            materialName: materialDetail?.name || null,
            textureName: material.name,
            textureUrl: material.url,
            selectedMeshType: componentName === selectedMesh ? componentName : null,
            price: componentPrice,
            materialType: materialType
          };
        } else {
          components[componentName] = {
            materialId: null,
            materialCategory: null,
            materialName: null,
            textureName: null,
            textureUrl: null,
            selectedMeshType: null,
            price: 0,
            materialType: null
          };
        }
      }

      const totalItemPrice = Object.values(components).reduce((sum: number, comp: any) => sum + (comp.price || 0), 0);

      return {
        ...item,
        components: components,
        totalPrice: totalItemPrice
      };
    }));

    const paymentPayload = {
      name: 'Measurement',
      measurment: `${width * 60}*${height}*${depth}`,
      measurementDate: new Date().toISOString(),
      comments: `This is a design data with ${droppedModel.length} cabinet(s)`,
      type: 'Design',
      lineItems: droppedModel.map((item: any) => ({
        id: item.uuid,
        description: item.id
      })),
      customerId: userid
    };

    const response = await fetch('https://darkw.ai/api/measurements', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${jwtToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(paymentPayload)
    });

    if (!response.ok) {
      throw new Error(`API request failed with status: ${response.status}`);
    }

    const responsePayData = await response.json();

    const orderData = {
      orderInfo: {
        orderId: responsePayData?._id || "pending",
        orderDate: dateTimeInfo.dateString,
        orderTime: dateTimeInfo.timeString + " " + dateTimeInfo.timezone,
        orderStatus: "Pending"
      },

      customerInfo: {
        fullName: (userData as any)?.fullName || (userData as any)?.name || (userData as any)?.sub || "Not available",
        phoneNumber: userPhone,
        email: (userData as any)?.email || (userData as any)?.mail || "Not available",
      },

      designDetails: {
        designId: responsePayData?._id || "pending",
        cabinetCount: droppedModel.length,
        materials: {
          category: selectedMaterialCategory,
          selectedComponent: selectedMesh,
          materialDetails: materialDetail ? {
            id: materialDetail._id,
            name: materialDetail.name,
            textures: materialDetail.textures?.map((t: any) => ({
              name: t.name,
              url: t.textureSrc
            })).slice(0, 3) || []
          } : null
        },
        sizeDetails: {
          width: width * 60,
          height: height,
          depth: depth
        }
      },

      securityInfo: {
        userIP: userIP,
      },

      fullModelData: orderItems,
      apiResponse: responsePayData
    };

    const captureFunction = useScreenshotStore.getState().captureScreenshots;
    let screenshots = {};

    if (captureFunction) {
      screenshots = await captureFunction();
    } else {
      console.warn('Screenshot function not available');
    }

    const updatedOrderData = {
      ...orderData,
      designScreenshots: screenshots
    };
    setOrderData(updatedOrderData);

    console.log(orderData.fullModelData);
    if (responsePayData && responsePayData._id) {
      navigate(`/terms?designId=${responsePayData._id}`);
    }

    return orderData;
  };

  const handleComponent = (component: string) => {
    let temp: string = component;
    const count = Number(CABINET_ITEMS.find((ele: any) => ele.id == seletedModel?.id)?.childObjInfo?.[temp]);
    if (!count) return;
    
    setClickedComponent(temp);
    setSelectedMesh(temp);
    setPrice({ name: seletedModel.id, uuid: seletedModel.uuid, component: temp, count: count });
    setSelectedMaterial("");

    // ✅ NEU: Tour Event für Komponenten-Auswahl (Vorbereitung für Material)
    console.log(`🎯 Component selected: ${component}`);
  };

  const handleMaterialSelection = (texture: any, materialType: string, category: string) => {
    console.log(`🎯 Material being selected:`, { texture: texture.name, materialType, category });
    
    // UI aktualisieren
    setSelectedMaterial(texture.textureSrc);

    // Kopie der Modelle erstellen
    const updatedModels = placedModels.map((item: any) => {
      if (item.uuid === price.uuid) {
        // Materials-Objekt initialisieren falls es nicht existiert
        if (!item.materials) item.materials = {};

        // Material für die aktuelle Komponente aktualisieren
        item.materials[price.component] = {
          name: texture.name || `${materialKind || 'Default'} Material`,
          url: texture.textureSrc,
          category: category
        };

        console.log("💾 Material gespeichert für:", item.id, price.component);

        // Komponenten-Flag setzen
        if (!item.components) item.components = {};
        item.components[price.component] = 1;
      }
      return item;
    });

    // State aktualisieren
    setPlacedModels([...updatedModels]);

    // Preis-Berechnung aktualisieren
    setPrice({ ...price, material: materialType });
    setIsSelectedMaterial(true);
    setFlagTexture(true);

    // ✅ NEU: Tour Event für Material-Auswahl
    triggerTourEvent('tour:materialSelected');
  };

  // ✅ NEU: useEffect für Cabinet Placement überwachen
  useEffect(() => {
    if (droppedModel.length > 0) {
      console.log(`🎯 Cabinet placed! Total cabinets: ${droppedModel.length}`);
      triggerTourEvent('tour:cabinetPlaced');
    }
  }, [droppedModel.length]);

  const handleNavigation = (direction: number) => {
    const newIndex = (currentIndex + direction + images.length) % images.length;
    setCurrentIndex(newIndex);

    const categories = ['Base', 'Lux', 'Plus', 'Other'];
    setIsclickedMaterialCategory(categories[newIndex]);
  };

  const applyToAllBtnClick = async () => {
    setIsClickedApplyAll(true);

    // Aktuelles Material speichern
    const currentMaterial = {
      url: useBottomBarStore.getState().selectedMaterial,
      category: isclickedMaterialCategory === "Lux" ? "DAR LUX" :
        isclickedMaterialCategory === "Plus" ? "DAR PLUS" : "DAR BASE",
      name: `${materialKind || 'Default'} Material`,
      materialType: isclickedMaterialCategory === "Lux" ? "Cleaf" :
        isclickedMaterialCategory === "Plus" ? "Egger" : "Atlas"
    };

    // Modelle aktualisieren
    const updatedModels = placedModels.map((item: any) => {
      // Nur Modelle aktualisieren, die die aktuelle Komponente haben
      if (item.components && item.components.hasOwnProperty(selectedMesh)) {
        // Materials-Objekt initialisieren falls es nicht existiert
        if (!item.materials) item.materials = {};

        // Nur das Material für die aktuelle Komponente aktualisieren
        item.materials[selectedMesh] = {
          name: currentMaterial.name,
          url: currentMaterial.url,
          category: currentMaterial.category
        };

        // Komponenten-Flag setzen
        item.components[selectedMesh] = 1;
      }
      return item;
    });

    setPlacedModels(updatedModels);

    // Preise für alle aktualisierten Komponenten aktualisieren
    for (let i = 0; i < droppedModel.length; i++) {
      const count = Number(CABINET_ITEMS.find((ele: any) => ele.id == droppedModel[i].id)?.childObjInfo[selectedMesh]) || 0;
      if (count > 0) { // Nur verarbeiten, wenn dieses Modell die Komponente hat
        const payload = {
          name: droppedModel[i].id,
          uuid: droppedModel[i].uuid,
          component: selectedMesh,
          count: count,
          material: currentMaterial.materialType
        };
        const predictedPrice = await getPrice(payload);
        predictedPrice.component && setComputedPrice((prev: any) => ({
          ...prev,
          Total: prev?.Total + predictedPrice?.subPrice,
          [predictedPrice?.component]: prev[predictedPrice?.component] + predictedPrice?.subPrice
        }));
      }
    }
  }

  const prevDroppedModelCount = useRef(droppedModel.length);

  useEffect(() => {
    const targetPrice = computedPrice?.Total || 0;
    if (targetPrice === animatedPrice) return;

    const startPrice = animatedPrice;
    const difference = targetPrice - startPrice;
    const duration = 800;
    const startTime = Date.now();

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const currentValue = startPrice + (difference * progress);

      setAnimatedPrice(Math.round(currentValue));

      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };

    animate();
  }, [computedPrice?.Total]);

  useEffect(() => {
    if (seletedModel) {
      setIconsVisible(true);
    } else {
      setIconsVisible(false);
      setActivePanel(null);
    }
  }, [seletedModel]);

  useEffect(() => {
    if (droppedModel.length > prevDroppedModelCount.current) {
      const sidebarR = document.querySelector('.sidebarR') as HTMLElement;
      const toggleBtn = document.querySelector('.toggleBtn') as HTMLElement;

      if (sidebarR && sidebarR.classList.contains('active')) {
        sidebarR.classList.remove('active');
      }

      if (toggleBtn && toggleBtn.classList.contains('active')) {
        toggleBtn.classList.remove('active');
      }

      setToggleBtn(false);
    }

    prevDroppedModelCount.current = droppedModel.length;
  }, [droppedModel.length, setToggleBtn]);
  useEffect(() => {
    if (!isSelectedMaterial || !price.component) { setIsSelectedMaterial(false); return; }
    setIsSelectedMaterial(false);
    fetchPriceUpdate();
  }, [isSelectedMaterial]);
  useEffect(() => {
    if (!isCreated) { setIsCreated(false); return; }
    fetchPriceCreate();
    setIsCreated(false);
  }, [isCreated]);
  useEffect(() => {
    if (!isDeleted) return
    fetchPriceDelete();
  }, [isDeleted]);
  useEffect(() => {
    if (droppedModel.length > 0) {
      setIsSidebarOpen(true);
    } else {
      setIsSidebarOpen(false);
    }
  }, [droppedModel.length]);
  useEffect(() => {
    if (computedPrice?.Total !== prevPriceRef.current) {
      setTimeout(() => {
        prevPriceRef.current = computedPrice?.Total || 0;
      }, 600);
    }
  }, [computedPrice?.Total]);


  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        activePanel &&
        !sizeButtonRef.current?.contains(event.target as Node) &&
        !colorButtonRef.current?.contains(event.target as Node) &&
        !sizePanelRef.current?.contains(event.target as Node) &&
        !colorPanelRef.current?.contains(event.target as Node)
      ) {
        setActivePanel(null);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [activePanel]);

  useEffect(() => {
    if (activePanel === null) {
      setSelectedMesh("");
      setClickedComponent("");

      const setSeletedModel = useModelStore.getState().setSeletedModel;
      setSeletedModel(null);
      try {
        const setClickOutline = useModelStore.getState().setClickOutline;
        setClickOutline([]);
      } catch (e) {
        console.error("Fehler beim Zurücksetzen von clickOutline:", e);
      }

      try {
        const setShowCuboidCollider = useModelStore.getState().setShowCuboidCollider;
        setShowCuboidCollider([]);
      } catch (e) {
        console.error("Fehler beim Zurücksetzen von showCuboidCollider:", e);
      }
    }
  }, [activePanel]);

  useEffect(() => {
    function updateChatbotVisibility() {
      const chatbot = document.querySelector('.chatbot') as HTMLElement;
      const sidebar = document.querySelector('.sidebarR') as HTMLElement;

      if (chatbot && sidebar) {
        if (sidebar.classList.contains('active')) {
          chatbot.classList.add('hidden-chatbot');
        } else {
          chatbot.classList.remove('hidden-chatbot');
        }
      }
    }


    updateChatbotVisibility();

    const observer = new MutationObserver(() => {
      updateChatbotVisibility();
    });

    const sidebar = document.querySelector('.sidebarR');
    if (sidebar) {
      observer.observe(sidebar, { attributes: true, attributeFilter: ['class'] });
    }

    // Aufräumen
    return () => observer.disconnect();
  }, []);
  const togglePanel = (panelName: string) => {
    if (activePanel === panelName) {
      setActivePanel(null);
      setClickedComponent("");
      setSelectedMesh("");
    } else {
      setActivePanel(panelName);
      
      // ✅ NEU: Tour Event für Size-Anpassung
      if (panelName === 'size') {
        triggerTourEvent('tour:sizeAdjusted');
      }
    }
  };

  return (
    <>
      <ToastContainer />

      {/* Header Container */}
      <div className="header-container">
        <div className="price-container">
          <div className="price-label">
            {selectedLan === "English" ? `${letters[selectedLan].Total_Price}:` : `:${letters[selectedLan].Total_Price}`}
          </div>
          <div className={`price-value ${computedPrice?.Total !== prevPriceRef.current ? 'updating' : ''}`}>
            <span>{animatedPrice}</span> <span>{letters[selectedLan].KD}</span>
          </div>
        </div>
        <button className="payment-button" onClick={() => { handlePayBtn() }}>
          <span>{letters[selectedLan].Finalize_Design_Payment}</span>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="white" className="payment-icon">
            <path d="M20 4H4c-1.11 0-1.99.89-1.99 2L2 18c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V6c0-1.11-.89-2-2-2zm0 14H4v-6h16v6zm0-10H4V6h16v2z" />
          </svg>
        </button>
      </div>

      {/* Icon Sidebar */}
      <div className={`icon-sidebar ${iconsVisible ? 'visible' : ''}`}>
        <div ref={sizeButtonRef} className={`icon-button size-button ${activePanel === 'size' ? 'active' : ''}`} onClick={() => togglePanel('size')}>
          <svg stroke="currentColor" fill="currentColor" strokeWidth="0" viewBox="0 0 24 24" height="24" width="24" xmlns="http://www.w3.org/2000/svg">
            <path d="M21 15h2v2h-2v-2zm0-4h2v2h-2v-2zm2 8h-2v2c1 0 2-1 2-2zM13 3h2v2h-2V3zm8 4h2v2h-2V7zm0-4v2h2c0-1-1-2-2-2zM1 7h2v2H1V7zm16-4h2v2h-2V3zm0 16h2v2h-2v-2zM3 3C2 3 1 4 1 5h2V3zm6 0h2v2H9V3zM5 3h2v2H5V3zm-4 8v8c0 1.1.9 2 2 2h12V11H1zm2 8 2.5-3.21 1.79 2.15 2.5-3.22L13 19H3z"></path>
          </svg>
        </div>
        <div className={`icon-button color-button ${activePanel === 'color' ? 'active' : ''}`} onClick={() => {
          togglePanel('color');
          if (activePanel !== 'color') {
            setSelectedMesh("");
            setIsclickedMaterialCategory("Base");
            setCurrentIndex(0);
            setMaterialKind(`Metal`);
            setSelectedMaterial(MATERIAL_ITEMS[0].textures[0].textureSrc);
          }
        }}
        >
          <svg stroke="currentColor" fill="currentColor" strokeWidth="0" viewBox="0 0 24 24" height="24" width="24" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 3a9 9 0 0 0 0 18c.83 0 1.5-.67 1.5-1.5 0-.39-.15-.74-.39-1.01-.23-.26-.38-.61-.38-.99 0-.83.67-1.5 1.5-1.5H16c2.76 0 5-2.24 5-5 0-4.42-4.03-8-9-8zm-5.5 9c-.83 0-1.5-.67-1.5-1.5S5.67 9 6.5 9 8 9.67 8 10.5 7.33 12 6.5 12zm3-4C8.67 8 8 7.33 8 6.5S8.67 5 9.5 5s1.5.67 1.5 1.5S10.33 8 9.5 8zm5 0c-.83 0-1.5-.67-1.5-1.5S13.67 5 14.5 5s1.5.67 1.5 1.5S15.33 8 14.5 8zm3 4c-.83 0-1.5-.67-1.5-1.5S16.67 9 17.5 9s1.5.67 1.5 1.5-.67 1.5-1.5 1.5z"></path>
          </svg>
        </div>
      </div>

      {/* Size Panel */}
      <div ref={sizePanelRef} className={`sidebar-panel ${activePanel === 'size' ? 'active' : ''}`} id="sizePanel">
        <div className="panel-header">
          <svg stroke="currentColor" fill="currentColor" strokeWidth="0" viewBox="0 0 24 24" height="20" width="20" xmlns="http://www.w3.org/2000/svg">
            <path d="M21 15h2v2h-2v-2zm0-4h2v2h-2v-2zm2 8h-2v2c1 0 2-1 2-2zM13 3h2v2h-2V3zm8 4h2v2h-2V7zm0-4v2h2c0-1-1-2-2-2zM1 7h2v2H1V7zm16-4h2v2h-2V3zm0 16h2v2h-2v-2zM3 3C2 3 1 4 1 5h2V3zm6 0h2v2H9V3zM5 3h2v2H5V3zm-4 8v8c0 1.1.9 2 2 2h12V11H1zm2 8 2.5-3.21 1.79 2.15 2.5-3.22L13 19H3z"></path>
          </svg>
          {letters[selectedLan].EACH_SIZE_MATTERS}
        </div>
        {droppedModel.length !== 0 && (
          <div className="slider-container">
            <div className={`slider-row ${selectedLan !== "English" ? "flex-row-reverse" : ""}`}>
              <span className="slider-label">{letters[selectedLan].Width}</span>
              <div className="slider-input">
                <input
                  id="widthSlider"
                  type="range"
                  step={5}
                  min={80}
                  max={120}
                  value={width * 100}
                  className="range-slider"
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                    setWidth(Number(e.target.value) / 100);
                  }}
                />
              </div>
              <span className="slider-value">{Math.floor(width * 100 + 0.5)}</span>
            </div>
            <div className={`slider-row ${selectedLan !== "English" ? "flex-row-reverse" : ""}`}>
              <span className="slider-label">{letters[selectedLan].Height}</span>
              <div className="slider-input">
                <input
                  id="heightSlider"
                  type="range"
                  step={5}
                  min={220}
                  max={260}
                  value={height}
                  className="range-slider"
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                    setHeight(Number(e.target.value));
                  }}
                />
              </div>
              <span className="slider-value">{height}</span>
            </div>
            <div className={`slider-row ${selectedLan !== "English" ? "flex-row-reverse" : ""}`}>
              <span className="slider-label">{letters[selectedLan].Depth}</span>
              <div className="slider-input">
                <input
                  id="depthSlider"
                  type="range"
                  step={5}
                  min={45}
                  max={65}
                  value={depth}
                  className="range-slider"
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                    setDepth(Number(e.target.value));
                  }}
                />
              </div>
              <span className="slider-value">{depth}</span>
            </div>
          </div>
        )}
      </div>

      {/* Color Panel */}
      <div ref={colorPanelRef} className={`sidebar-panel ${activePanel === 'color' ? 'active' : ''}`} id="colorPanel">
        {droppedModel.length !== 0 && (
          <>
            <div className="color-panel-content">
              {/* Vertikale Tabs auf der linken Seite */}

              <div className="component-tabs">
                <div
                  className={`component-tab ${selectedMesh === "Frame" ? "active" : ""}`}
                  onClick={() => handleComponent("Frame")}
                >
                  <img
                    src="/image/icon/frame.svg"
                    alt={letters[selectedLan].Frame}
                    className="tab-icon"
                    width="30"
                    height="30"
                  />
                </div>
                <div
                  className={`component-tab ${selectedMesh === "Shelf" ? "active" : ""}`}
                  onClick={() => handleComponent("Shelf")}
                >
                  <img
                    src="/image/icon/shelf.svg"
                    alt={letters[selectedLan].Shelf}
                    className="tab-icon"
                    width="24"
                    height="24"
                  />
                </div>
                <div
                  className={`component-tab ${selectedMesh === "Drawer" ? "active" : ""}`}
                  onClick={() => handleComponent("Drawer")}
                >
                  <img
                    src="/image/icon/drawer.svg"
                    alt={letters[selectedLan].Drawer}
                    className="tab-icon"
                    width="24"
                    height="24"
                  />
                </div>
                <div
                  className={`component-tab ${selectedMesh === "Door" ? "active" : ""}`}
                  onClick={() => handleComponent("Door")}
                >
                  <img
                    src="/image/icon/door.svg"
                    alt={letters[selectedLan].Door}
                    className="tab-icon"
                    width="35"
                    height="35"
                  />
                </div>
              </div>

              {/* Rechter Bereich mit Material-Vorschau und Color-Grid */}
              <div className="color-content-area">
                <div className="material-navigator">
                  <div className="nav-arrow" onClick={() => handleNavigation(-1)}>
                    <MdNavigateBefore size={30} />
                  </div>
                  <div className="material-preview">
                    <img src={images[currentIndex]} width="100%" height="100%" alt="Material" />
                  </div>
                  <div className="nav-arrow" onClick={() => handleNavigation(1)}>
                    <MdNavigateNext size={30} />
                  </div>
                </div>
                <div className="color-grid">
                  {isclickedMaterialCategory === "Base" ? (
                    <>
                      {MATERIAL_ITEMS.filter((item: any) => item.name === "DAR BASE")[0].textures.map((texture: any, index: number) => (
                        <img
                          key={index}
                          src={texture.textureSrc}
                          className="color-item"
                          // BASE-Kategorie
                          onClick={() => {
                            // UI aktualisieren
                            setSelectedMaterial(texture.textureSrc);

                            // Kopie der Modelle erstellen
                            const updatedModels = placedModels.map((item: any) => {
                              if (item.uuid === price.uuid) {
                                // Materials-Objekt initialisieren falls es nicht existiert
                                if (!item.materials) item.materials = {};

                                // WICHTIG: Nur das Material für die AKTUELLE Komponente aktualisieren
                                item.materials[price.component] = {
                                  name: texture.name || `${materialKind || 'Default'} Material`,
                                  url: texture.textureSrc,
                                  category: "DAR BASE"  // oder "DAR LUX" oder "DAR PLUS" je nach Kategorie
                                };

                                // ✅ DEBUG - FÜGE DAS HINZU:
                                console.log("💾 Material gespeichert für:", item.id, price.component);
                                console.log("💾 UUID Match:", item.uuid === price.uuid);
                                console.log("💾 Updated item:", item);

                                // Komponenten-Flag setzen
                                if (!item.components) item.components = {};
                                item.components[price.component] = 1;
                              }
                              return item;
                            });

                            // State aktualisieren
                            setPlacedModels([...updatedModels]);

                            // Preis-Berechnung aktualisieren
                            setPrice({ ...price, material: "Atlas" });  // oder "Cleaf" oder "Egger" je nach Kategorie
                            setIsSelectedMaterial(true);
                            setFlagTexture(true);
                          }}
                        />
                      ))}
                    </>
                  ) : isclickedMaterialCategory === "Lux" ? (
                    <>
                      {MATERIAL_ITEMS.filter((item: any) => item.name === "DAR LUX")[0].textures.map((texture: any, index: number) => (
                        <img
                          key={index}
                          src={texture.textureSrc}
                          className="color-item"
                          // LUX-Kategorie
                          onClick={() => {
                            // UI aktualisieren
                            setSelectedMaterial(texture.textureSrc);

                            // Kopie der Modelle erstellen
                            const updatedModels = placedModels.map((item: any) => {
                              if (item.uuid === price.uuid) {
                                // Materials-Objekt initialisieren falls es nicht existiert
                                if (!item.materials) item.materials = {};

                                // WICHTIG: Nur das Material für die AKTUELLE Komponente aktualisieren
                                item.materials[price.component] = {
                                  name: texture.name || `${materialKind || 'Default'} Material`,
                                  url: texture.textureSrc,
                                  category: "DAR LUX"  // oder "DAR LUX" oder "DAR PLUS" je nach Kategorie
                                };

                                // Komponenten-Flag setzen
                                if (!item.components) item.components = {};
                                item.components[price.component] = 1;
                              }
                              return item;
                            });

                            // State aktualisieren
                            setPlacedModels([...updatedModels]);

                            // Preis-Berechnung aktualisieren
                            setPrice({ ...price, material: "Cleaf" });  // oder "Cleaf" oder "Egger" je nach Kategorie
                            setIsSelectedMaterial(true);
                            setFlagTexture(true);
                          }}
                        />
                      ))}
                    </>
                  ) : isclickedMaterialCategory === "Plus" ? (
                    <>
                      {MATERIAL_ITEMS.filter((item: any) => item.name === "DAR PLUS")[0].textures.map((texture: any, index: number) => (
                        <img
                          key={index}
                          src={texture.textureSrc}
                          className="color-item"
                          // PLUS-Kategorie
                          onClick={() => {
                            // UI aktualisieren
                            setSelectedMaterial(texture.textureSrc);

                            // Kopie der Modelle erstellen
                            const updatedModels = placedModels.map((item: any) => {
                              if (item.uuid === price.uuid) {
                                // Materials-Objekt initialisieren falls es nicht existiert
                                if (!item.materials) item.materials = {};

                                // WICHTIG: Nur das Material für die AKTUELLE Komponente aktualisieren
                                item.materials[price.component] = {
                                  name: texture.name || `${materialKind || 'Default'} Material`,
                                  url: texture.textureSrc,
                                  category: "DAR PLUS"  // oder "DAR LUX" oder "DAR PLUS" je nach Kategorie
                                };

                                // Komponenten-Flag setzen
                                if (!item.components) item.components = {};
                                item.components[price.component] = 1;
                              }
                              return item;
                            });

                            // State aktualisieren
                            setPlacedModels([...updatedModels]);

                            // Preis-Berechnung aktualisieren
                            setPrice({ ...price, material: "Egger" });  // oder "Cleaf" oder "Egger" je nach Kategorie
                            setIsSelectedMaterial(true);
                            setFlagTexture(true);
                          }}
                        />
                      ))}
                    </>
                  ) : (
                    <div className="component-tabs glass-plain-wooden">
                      <div className={`component-tab ${materialKind === "Glass" ? "active" : ""}`}>
                        {letters[selectedLan].Glass}
                      </div>
                      <div className={`component-tab ${materialKind === "Plain" ? "active" : ""}`}>
                        {letters[selectedLan].Plain}
                      </div>
                      <div className={`component-tab ${materialKind === "Wooden" ? "active" : ""}`}>
                        {letters[selectedLan].Wooden}
                      </div>
                    </div>
                  )}
                </div>
                {(flagTexture && selectedMesh !== "null") && (
                  <button
                    onClick={applyToAllBtnClick}
                    className="apply-all-button"
                  >
                    {letters[selectedLan].Apply_to_all} {selectedMesh}
                  </button>
                )}
              </div>
            </div>
          </>
        )}
      </div>

      {isClickRoom && (
        <div className="room-dimention-overlay">
          {/* Room settings content - unverändert lassen */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-beetween",
              alignItems: "center",
            }}
          >
            <h4 className="roomDemensionTitle" >
              {letters[selectedLan].ROOM_MEASUREMENT}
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
          <Form className="roomDimensionFont">
            <div className=" d-flex align-items-center p-2">
              <label
                htmlFor="formPlaintextWidth"
                className="me-2"
                style={{ flex: "0 0 25%" }}
              >
                {letters[selectedLan].Width}
              </label>
              <div style={{ flex: "0 0 40%" }}>
                <input
                  id="formPlaintextWidth"
                  type="range"
                  step={5}
                  min={300}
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
            &nbsp;
            <div className="seperateLine"></div>
            <div className=" d-flex align-items-center p-2">
              <label
                htmlFor="formPlaintextWidth"
                className="me-2"
                style={{ flex: "0 0 25%" }}
              >
                {letters[selectedLan].Height}
              </label>
              <div style={{ flex: "0 0 40%" }}>
                <input
                  id="formPlaintextWidth"
                  type="range"
                  step={5}
                  min={270}
                  max={370}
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
            </div>&nbsp;
            <div className="seperateLine"></div>
            <div className=" d-flex align-items-center p-2">
              <label
                htmlFor="formPlaintextWidth"
                className="me-2"
                style={{ flex: "0 0 25%" }}
              >
                {letters[selectedLan].Length}
              </label>
              <div style={{ flex: "0 0 40%" }}>
                <input
                  id="formPlaintextWidth"
                  type="range"
                  step={5}
                  min={300}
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