import React, { useEffect, useState } from "react";
import axios from "axios";
import { Form, Container, Row, Col, Card, Accordion } from "react-bootstrap";
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useFullOrderData } from '../store/orderStore';
import { useDraftStore } from '../store/draftStore';

// Components
import DesignPreview from './ordersummary/DesignPreview';
import OrderInformation from './ordersummary/OrderInformation';
import CustomerInformation from './ordersummary/CustomerInformation';
import DesignDetails from './ordersummary/DesignDetails';
import OrderedItems from './ordersummary/OrderedItems';
import PriceSummary from './ordersummary/PriceSummary';

interface LineItem {
  itemId: string;
  amount: string;
  price: string | number;
  quantity: string;
  description: string;
  name: string;
  [key: string]: any;
}

interface OrderPayload {
  invoiceDate: string;
  status: string;
  userType: string;
  customerId: string;
  paymentTerms: string;
  items: LineItem[];
  grossAmount: string;
  discount: string;
  totalAmount: string;
  comments?: string;
  invoiceType: string;
  measurementDescription?: string;
  measurementId?: string;
  invoiceNumber: string;
  referenceNo?: string;
  estimatedDeliveryDate?: string;
  files?: any[];
  orderType?: string;
}

async function compressImage(base64Image: string, maxWidth: number = 800, quality: number = 0.7): Promise<string> {
  return new Promise((resolve, reject) => {
    // Bild erstellen
    const img = new Image();
    img.onload = () => {
      // Canvas erstellen mit maximaler Breite
      const canvas = document.createElement('canvas');
      let width = img.width;
      let height = img.height;

      // Skalieren, wenn das Bild breiter als maxWidth ist
      if (width > maxWidth) {
        height = (height * maxWidth) / width;
        width = maxWidth;
      }

      canvas.width = width;
      canvas.height = height;

      // Bild auf Canvas zeichnen
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Canvas-Kontext konnte nicht erstellt werden'));
        return;
      }

      // Bild mit reduzierter Qualität als JPEG zurückgeben
      const compressedImage = canvas.toDataURL('image/jpeg', quality);

      resolve(compressedImage);
    };

    img.onerror = (error) => {
      reject(error);
    };

    // Base64-Bild als Quelle setzen
    img.src = base64Image;
  });
}

function Terms() {
  const [searchParams] = useSearchParams();
  const designId = searchParams.get("designId");
  const orderData = useFullOrderData();

  const [isAgreed, setIsAgreed] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [discountCode, setDiscountCode] = useState({ name: "", discount: 0 });
  const [totalPrice, setTotalPrice] = useState(0);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [designData, setDesignData] = useState({
    name: "",
    measurment: "",
    measurementDate: "",
    comments: "",
    createdAt: "",
    lineItems: [] as LineItem[],
    customerId: "",
  });
  const [expressService, setExpressService] = useState(false);
  const [showLightbox, setShowLightbox] = useState(false);
  const [lightboxImage, setLightboxImage] = useState('');
  const navigate = useNavigate();
  const actualDesignId = designId || orderData?.orderInfo?.orderId || orderData?.designDetails?.designId || orderData?.apiResponse?._id;


  console.log('Terms image length:', orderData?.designScreenshots?.back?.length);
  console.log('OrderData computedPrice:', orderData?.computedPrice);
  console.log('OrderData fullModelData:', orderData?.fullModelData);
  console.log('OrderData fullModelData[0] materials:', orderData?.fullModelData?.[0]?.materials);
  console.log('OrderData fullModelData[0] components:', orderData?.fullModelData?.[0]?.components);
  console.log('OrderData fullModelData[0] totalPrice:', orderData?.fullModelData?.[0]?.totalPrice);

  const handleGoBack = () => {
    const userid = searchParams.get("userid") || orderData?.apiResponse?.customerId

    window.location.href = `/?userid=${userid}`;
  };

  const formatDateToISO = (dateInput: string | Date | null | undefined): string => {
    // Wenn kein Datum angegeben ist, aktuelles Datum verwenden
    if (!dateInput) {
      return new Date().toISOString();
    }

    // Wenn es ein Date-Objekt ist, direkt in ISO-Format umwandeln
    if (dateInput instanceof Date) {
      // Prüfen, ob das Date-Objekt gültig ist
      if (isNaN(dateInput.getTime())) {
        return new Date().toISOString();
      }
      return dateInput.toISOString();
    }

    // Wenn es ein String ist
    if (typeof dateInput === 'string') {
      // Versuchen, verschiedene Datumsformate zu parsen
      try {
        // Falls es ein deutsches/europäisches Format ist (DD/MM/YYYY)
        if (dateInput.includes('/')) {
          const parts = dateInput.split('/');
          if (parts.length === 3) {
            const day = parseInt(parts[0], 10);
            const month = parseInt(parts[1], 10) - 1; // Monate in JS sind 0-indiziert
            const year = parseInt(parts[2], 10);
            const date = new Date(year, month, day);
            if (!isNaN(date.getTime())) {
              return date.toISOString();
            }
          }
        }

        // Standardversuch mit dem JS Date-Constructor
        const date = new Date(dateInput);
        if (!isNaN(date.getTime())) {
          return date.toISOString();
        }
      } catch (e) {
        console.error("Fehler beim Parsen des Datums:", e);
      }
    }

    // Fallback auf aktuelles Datum
    return new Date().toISOString();
  };
  
  // Helper function to get component price per cabinet
  const getComponentPriceForItem = (item: any, component: string): number => {
    const componentLower = component.toLowerCase();

    // ✅ PRIORITY 1: Check if item already has components with valid non-zero prices
    if (item.components?.[component]?.price && item.components[component].price > 0) {
      return item.components[component].price;
    }

    // ✅ PRIORITY 2: Check if we have price in the expected format
    if (item[componentLower]?.Price && item[componentLower].Price > 0) {
      return item[componentLower].Price;
    }

    // ✅ PRIORITY 3: Use computedPrice - distribute among cabinets
    // This handles cases where materials were set but component prices weren't saved
    const totalComputedPrice = orderData?.computedPrice?.[component] || 0;
    const cabinetCount = orderData?.fullModelData?.length || 1;

    if (totalComputedPrice > 0) {
      return totalComputedPrice / cabinetCount;
    }

    return 0;
  };

  const lineItems: LineItem[] = designData.lineItems?.length > 0
  ? designData.lineItems
  : orderData?.fullModelData?.map((item: any, index: number) => {
      // Calculate component prices
      const framePrice = getComponentPriceForItem(item, 'Frame');
      const shelfPrice = getComponentPriceForItem(item, 'Shelf');
      const doorPrice = getComponentPriceForItem(item, 'Door');
      const drawerPrice = getComponentPriceForItem(item, 'Drawer');

      // Calculate total price for this item
      const calculatedTotalPrice = framePrice + shelfPrice + doorPrice + drawerPrice;

      // Use calculated total if item.totalPrice is 0 or undefined
      const finalTotalPrice = (item.totalPrice && item.totalPrice > 0)
        ? item.totalPrice
        : calculatedTotalPrice;

      return {
        itemId: item.uuid,
        amount: finalTotalPrice.toString(),
        price: finalTotalPrice,
        quantity: "1",
        description: item.id,
        name: item.id,
        _id: item.uuid,
        uuid: item.uuid,
        // Add component prices in the format expected by OrderedItems
        frame: { Price: framePrice },
        shelf: { Price: shelfPrice },
        door: { Price: doorPrice },
        drawer: { Price: drawerPrice },
        ...item
      };
    }) || [];

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 300) {
        setShowScrollTop(true);
      } else {
        setShowScrollTop(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    calculateTotal(lineItems);
  }, [designData, discountCode, orderData, expressService]);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  const calculateTotal = (items: LineItem[]) => {
    const baseTotal = items.reduce((acc: number, curr: LineItem) => {
      const price = typeof curr.price === 'string' ? parseFloat(curr.price) : curr.price;
      return acc + (price || 0);
    }, 0);
    const discountedTotal = baseTotal - (baseTotal * discountCode.discount) / 100;
    const finalTotal = expressService ? discountedTotal * 1.25 : discountedTotal;
    setTotalPrice(discountedTotal);
  };

  const formatDate = (dateString: string | undefined) => {
    const dates = [
      dateString,
      orderData?.apiResponse?.createdAt,
      orderData?.orderInfo?.orderDate,
    ];

    for (const date of dates) {
      if (date && date !== 'N/A') {
        try {
          const parsedDate = new Date(date);
          if (!isNaN(parsedDate.getTime())) {
            return parsedDate.toLocaleDateString('en-US', {
              day: '2-digit',
              month: '2-digit',
              year: 'numeric'
            });
          }
        } catch (error) {
          console.error('Error parsing date:', date);
        }
      }
    }
    return "N/A";
  };

  const terms = [
    {
      title: "1. Payment Terms",
      content: [
        "80% Payment: Customers are required to pay 80% of the total price through the system upon finalizing their design and proceeding to payment.",
        "20% Payment: The remaining 20% must be paid on the delivery day before final handover."
      ]
    },
    {
      title: "2. Cancellations and Refunds",
      content: [
        "Cancellations are not allowed after payment has been processed due to the immediate purchase of materials.",
        "Customers must confirm their designs and materials before proceeding to payment to avoid errors.",
        "Refunds will not be issued once payment has been made."
      ]
    },
    {
      title: "3. Changes and Additions",
      content: [
        "Any additional items or design changes requested after the initial confirmation will be handled separately through customer service.",
        "Additional costs incurred due to changes will be communicated and must be approved by the customer before proceeding."
      ]
    },
    {
      title: "4. Materials and Stock Availability",
      content: [
        "DAR reserves the right to inform customers if selected materials are unavailable due to supplier constraints or stock issues.",
        "In such cases, customers will be contacted promptly, and alternative options will be provided for approval before production."
      ]
    },
    {
      title: "5. Project Timeline",
      content: [
        "Estimated timelines for design, production, and delivery will be provided upon payment.",
        "Delays caused by unforeseen circumstances, including supplier issues or logistics, will be communicated to customers promptly."
      ]
    },
    {
      title: "6. Liability",
      content: [
        "DAR is committed to delivering high-quality designs and materials. However, DAR is not liable for damages caused by:",
        "Misuse or improper handling of delivered items.",
        "Delays caused by events outside DAR's control (e.g., natural disasters, supplier delays)."
      ]
    },
    {
      title: "7. Legal Jurisdiction",
      content: [
        "These terms and conditions are governed by the laws of the State of Kuwait.",
        "Any disputes arising from these terms will be resolved in Kuwait courts."
      ]
    },
    {
      title: "8. Physical Contract",
      content: [
        "A physical contract containing these terms will be sent to customers after payment.",
        "Customers must sign and return the contract before production begins."
      ]
    },
    {
      title: "9. Customer Responsibilities",
      content: [
        "Customers are responsible for ensuring that the dimensions and materials selected during the design process meet their requirements.",
        "Customers are required to review their final design thoroughly before proceeding to payment."
      ]
    },
    {
      title: "10. DAR Express Service (Optional)",
      content: [
        "Customers can opt for DAR Express Service for expedited production and delivery at an additional cost of 25% of the total price."
      ]
    }
  ];

  const ApplyDiscount = (name: string | null) => {
    if (discountCode.name !== "") {
      setIsLoading(true);
      axios
        .get(`https://darkw.ai/api/discount-code/by-name/${name}`)
        .then((res) => {
          setDiscountCode(res.data);
          setIsLoading(false);
          alert("Discount has been applied successfully");
        })
        .catch((error) => {
          setIsLoading(false);
          alert("Invalid Discount Code");
        });
    } else {
      setDiscountCode({ name: "", discount: 0 });
      calculateTotal(lineItems);
    }
  };

  // Helper Funktion hinzufügen (oben in der Datei)
  const base64ToFile = (base64: string, filename: string): File => {
    const arr = base64.split(',');
    const mime = arr[0].match(/:(.*?);/)?.[1] || 'image/jpeg';
    const bstr = atob(arr[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);
    while (n--) {
      u8arr[n] = bstr.charCodeAt(n);
    }
    return new File([u8arr], filename, { type: mime });
  };

  // handleProceed Funktion ersetzen:
  const handleProceed = async () => {
    if (isAgreed) {
      try {
        setIsLoading(true);

        // Berechnen von Preisen
        const grossAmount = orderData.fullModelData.reduce((total: any, item: any) => {
          return total + parseFloat(item.totalPrice || 0);
        }, 0);
        const discountAmount = (grossAmount * discountCode.discount) / 100;
        const totalAmount = grossAmount - discountAmount;

        // ✅ Screenshots zu Files konvertieren
        const screenshotFiles = [];
        if (orderData.designScreenshots?.back) {
          const backFile = base64ToFile(orderData.designScreenshots.back, 'design-back-view.jpg');
          screenshotFiles.push(backFile);
        }
        if (orderData.designScreenshots?.front) {
          const frontFile = base64ToFile(orderData.designScreenshots.front, 'design-front-view.jpg');
          screenshotFiles.push(frontFile);
        }
        if (orderData.designScreenshots?.left) {
          const leftFile = base64ToFile(orderData.designScreenshots.left, 'design-left-view.jpg');
          screenshotFiles.push(leftFile);
        }
        if (orderData.designScreenshots?.right) {
          const rightFile = base64ToFile(orderData.designScreenshots.right, 'design-right-view.jpg');
          screenshotFiles.push(rightFile);
        }

        // ✅ Order Payload OHNE designScreenshots
        const orderPayload = {
          // Grundlegende Bestelldaten
          invoiceDate: formatDateToISO(orderData.orderInfo.orderDate),
          status: "SAVED",
          userType: "Customer",
          customerId: orderData.apiResponse.customerId,
          measurementId: orderData.apiResponse._id,
          measurementDescription: orderData.apiResponse.measurment,
          referenceNo: orderData.orderInfo.orderId,
          paymentTerms: "80-20",
          grossAmount: grossAmount.toString(),
          discount: discountAmount.toString(),
          totalAmount: totalAmount.toString(),
          orderType: "Platform",
          items: [
            ...orderData.apiResponse.lineItems.map((item: any) => ({
              itemId: item._id,
              item: item.name,
              description: item.description,
              quantity: "1",
              price: item.price.toString(),
              amount: item.price.toString(),
              status: "PENDING"
            })),
            ...(expressService ? [{
              itemId: "68348e638d6d4aa7da291203",
              item: "DAR Express Service",
              description: "Expedited production and delivery (+25%)",
              quantity: "1",
              price: (grossAmount * 0.25).toString(),
              amount: (grossAmount * 0.25).toString(),
              status: "PENDING"
            }] : [])
          ],
          comments: orderData.apiResponse.comments,
          invoiceType: orderData.apiResponse.type.toString(),
          estimatedDeliveryDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),

          // ✅ Andere Daten behalten (aber ohne designScreenshots)
          orderInfo: orderData.orderInfo,
          customerInfo: orderData.customerInfo,
          designDetails: orderData.designDetails,
          securityInfo: orderData.securityInfo,
          fullModelData: orderData.fullModelData,
          // designScreenshots: ENTFERNT!
        };

        // ✅ FormData erstellen
        const formData = new FormData();

        // Order-Daten hinzufügen
        Object.entries(orderPayload).forEach(([key, value]) => {
          if (value !== undefined && value !== null) {
            if (key === 'items' && Array.isArray(value)) {
              // Items-Behandlung bleibt gleich
              value.forEach((item: any, index: number) => {
                Object.entries(item).forEach(([itemKey, itemValue]) => {
                  formData.append(`items[${index}][${itemKey}]`, String(itemValue || ''));
                });
              });
            } else if (key === 'fullModelData' && Array.isArray(value)) {
              // ✅ NEUE BEHANDLUNG FÜR fullModelData
              formData.append('fullModelData', JSON.stringify(value));
            } else if (typeof value === 'object' && !Array.isArray(value)) {
              // Andere Objekte (aber nicht Arrays)
              Object.entries(value).forEach(([subKey, subValue]) => {
                formData.append(`${key}[${subKey}]`, String(subValue || ''));
              });
            } else {
              // Primitive Werte
              formData.append(key, String(value));
            }
          }
        });

        // ✅ Screenshot-Files hinzufügen
        screenshotFiles.forEach((file) => {
          formData.append('files', file);
        });

        // Chargedaten
        const chargePayload = {
          amount: totalAmount * 0.8,
          customerId: orderData.apiResponse.customerId,
          designId: orderData.designDetails.designId,
          orderId: orderData.orderInfo.orderId,
          invoiceType: orderData.apiResponse.type.toString(),
        };

        // API-Aufrufe
        const chargeResponse = await axios.post(
          `https://darkw.ai/api/invoices/create-charge`,
          chargePayload
        );

        // ✅ FormData senden statt JSON
        const invoiceResult = await axios.post(
          `https://darkw.ai/api/orders`,
          formData
          // Kein Content-Type Header - FormData setzt das automatisch
        );

        if (invoiceResult.status === 201) {
          const { deleteDraft } = useDraftStore.getState();
          await deleteDraft(orderData.apiResponse.customerId);

          window.location.href = chargeResponse.data.transaction.url;
          alert("Invoice has been sent to you by SMS");
        }

      } catch (error) {
        console.error("Error in handlePayment:", error);
        alert("An error occurred while processing the payment");
      } finally {
        setIsLoading(false);
      }
    }
  };

  const renderOrderSummaryContent = () => (
    <>
      <DesignPreview
        screenshotUrl={orderData?.designScreenshots?.back}
        onImageClick={(imageUrl) => {
          setLightboxImage(imageUrl);
          setShowLightbox(true);
        }}
      />

      {/* Diese beiden Komponenten fehlen im mobilen Layout und müssen hinzugefügt werden */}
      <OrderInformation orderInfo={orderData?.orderInfo} />

      <CustomerInformation customerInfo={orderData?.customerInfo} />

      <DesignDetails
        actualDesignId={actualDesignId}
        designData={designData}
        orderData={orderData}
        formatDate={formatDate}
      />

      <Accordion className="mb-4">
        <Accordion.Item eventKey="0">
          <Accordion.Header>
            Ordered Items ({lineItems?.length || 0})
          </Accordion.Header>
          <Accordion.Body className="p-4">
            <OrderedItems
              lineItems={lineItems}
              orderData={orderData}
            />
          </Accordion.Body>
        </Accordion.Item>
      </Accordion>

      <PriceSummary
        totalPrice={totalPrice}
        discountCode={discountCode}
        setDiscountCode={setDiscountCode}
        ApplyDiscount={ApplyDiscount}
        orderData={orderData}
        expressService={expressService}
        setExpressService={setExpressService}
      />
    </>
  );

  const renderTermsContent = () => (
    <>
      <Accordion className="mb-4">
        {terms.map((section, index) => (
          <Accordion.Item eventKey={index.toString()} key={index}>
            <Accordion.Header>
              {section.title}
            </Accordion.Header>
            <Accordion.Body>
              <ul className="ps-3 mb-0">
                {section.content.map((point, idx) => (
                  <li key={idx} className="mb-2">{point}</li>
                ))}
              </ul>
            </Accordion.Body>
          </Accordion.Item>
        ))}
      </Accordion>

      <div className="mt-4 pt-3 border-top">
        <Form.Check
          type="checkbox"
          id="terms-checkbox"
          className="mb-3"
          checked={isAgreed}
          onChange={(e) => setIsAgreed(e.target.checked)}
          label={<span className="fw-bold">I agree to the Terms and Conditions</span>}
        />
      </div>
    </>
  );

  return (
    <div className="terms-wrapper w-100">
      {/* Back Button */}
      <div className="mb-3 backbtn">
        <button
          className="btn btn-outline-primary"
          onClick={handleGoBack}
        >
          Back
        </button>
      </div>

      {isLoading && (
        <div className="loading-overlay">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      )}

      <Container fluid className="p-0 px-md-4 py-3 py-md-5 container-terms">
        {/* Mobile View - Main Accordion */}
        <div className="d-lg-none mb-4">
          <Accordion defaultActiveKey="summary" alwaysOpen>
            <Accordion.Item eventKey="summary">
              <Accordion.Header className="main-accordion-header">
                <h4 className="mb-0 fs-5">Order Summary</h4>
              </Accordion.Header>
              <Accordion.Body>
                {renderOrderSummaryContent()}
              </Accordion.Body>
            </Accordion.Item>

            <Accordion.Item eventKey="terms">
              <Accordion.Header className="main-accordion-header">
                <h4 className="mb-0 fs-5">Terms and Conditions</h4>
              </Accordion.Header>
              <Accordion.Body>
                {renderTermsContent()}
              </Accordion.Body>
            </Accordion.Item>
          </Accordion>
        </div>

        {/* Desktop View - Side-by-side Cards */}
        <Row className="mx-0 w-100 justify-content-center d-none d-lg-flex">
          {/* Order Summary */}
          <Col lg={4} className="mb-4 px-md-3">
            <Card className="shadow-sm border-0 terms-card">
              <Card.Header className="bg-primary text-white py-3">
                <h4 className="mb-0">Order Summary</h4>
              </Card.Header>
              <Card.Body className="d-flex flex-column order-body">
                {/* Design Preview als erstes */}
                <DesignPreview
                  screenshotUrl={orderData?.designScreenshots?.back}
                  onImageClick={(imageUrl) => {
                    setLightboxImage(imageUrl);
                    setShowLightbox(true);
                  }}
                  className="col-12 mb-3"
                />

                {/* Order Information */}
                <OrderInformation orderInfo={orderData?.orderInfo} />

                {/* Customer Information */}
                <CustomerInformation customerInfo={orderData?.customerInfo} />

                {/* Design Details */}
                <DesignDetails
                  actualDesignId={actualDesignId}
                  designData={designData}
                  orderData={orderData}
                  formatDate={formatDate}
                />

                {/* Ordered Items */}
                <OrderedItems
                  lineItems={lineItems}
                  orderData={orderData}
                />

                {/* Price Summary */}
                <PriceSummary
                  totalPrice={totalPrice}
                  discountCode={discountCode}
                  setDiscountCode={setDiscountCode}
                  ApplyDiscount={ApplyDiscount}
                  orderData={orderData}
                  expressService={expressService}
                  setExpressService={setExpressService}
                />
              </Card.Body>
            </Card>
          </Col>

          <Col lg={8} className="px-md-3">
            <Card className="shadow-sm border-0 terms-card">
              <Card.Header className="bg-primary text-white py-3">
                <h4 className="mb-0">Terms and Conditions</h4>
              </Card.Header>
              <Card.Body className="terms-card-body">
                <div className="terms-scroll-container">
                  {terms.map((section, index) => (
                    <div key={index} className="mb-4">
                      <h5 className="fw-bold text-primary">{section.title}</h5>
                      <ul className="ps-3">
                        {section.content.map((point, idx) => (
                          <li key={idx} className="mb-2">{point}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>

                <div className="mt-4 pt-3 border-top">
                  <Form.Check
                    type="checkbox"
                    id="terms-checkbox-desktop"
                    className="mb-3"
                    checked={isAgreed}
                    onChange={(e) => setIsAgreed(e.target.checked)}
                    label={<span className="fw-bold">I agree to the Terms and Conditions</span>}
                  />
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>

      {/* Lightbox */}
      {showLightbox && (
        <div className="lightbox-overlay" onClick={() => setShowLightbox(false)}>
          <button
            className="lightbox-close"
            onClick={() => setShowLightbox(false)}
            aria-label="Close"
          >
            ×
          </button>
          <img
            src={lightboxImage}
            alt="Design Preview - Enlarged"
            className="lightbox-image"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}

      {/* Scroll to top button - visible when scrolled down */}
      {showScrollTop && (
        <button
          className="scroll-top-btn"
          onClick={scrollToTop}
          aria-label="Scroll to top"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m18 15-6-6-6 6" />
          </svg>
        </button>
      )}

      {/* Sticky proceed button always visible */}
      <div className="sticky-proceed-container">
        <Container>
          <div className="d-flex align-items-center sticky-proceed-content">
            <div className="me-3">
              <div className="fw-bold">{totalPrice.toFixed(2)} KD</div>
              <div className="small text-white-50">Initial: {(totalPrice * 0.8).toFixed(2)} KD</div>
            </div>
            <button
              onClick={handleProceed}
              disabled={!isAgreed}
              className={`btn flex-grow-1 ${isAgreed ? 'btn-light' : 'btn-light opacity-50'}`}
            >
              Proceed to Payment
            </button>
          </div>
        </Container>
      </div>
    </div>
  );
}

export default Terms;