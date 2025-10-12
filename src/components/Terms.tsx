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

// Safely coerce any number/string to a usable number
const toNum = (v: unknown): number => {
  if (typeof v === 'number') return isFinite(v) ? v : 0;
  if (typeof v === 'string') {
    const n = parseFloat(v);
    return isFinite(n) ? n : 0;
  }
  return 0;
};

async function compressImage(base64Image: string, maxWidth: number = 800, quality: number = 0.7): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      let width = img.width;
      let height = img.height;

      if (width > maxWidth) {
        height = (height * maxWidth) / width;
        width = maxWidth;
      }

      canvas.width = width;
      canvas.height = height;

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Canvas-Kontext konnte nicht erstellt werden'));
        return;
      }

      const compressedImage = canvas.toDataURL('image/jpeg', quality);
      resolve(compressedImage);
    };

    img.onerror = (error) => {
      reject(error);
    };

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

  const handleGoBack = () => {
    const userid = searchParams.get("userid") || orderData?.apiResponse?.customerId;
    window.location.href = `/?userid=${userid}`;
  };

  const formatDateToISO = (dateInput: string | Date | null | undefined): string => {
    if (!dateInput) {
      return new Date().toISOString();
    }
    if (dateInput instanceof Date) {
      if (isNaN(dateInput.getTime())) {
        return new Date().toISOString();
      }
      return dateInput.toISOString();
    }
    if (typeof dateInput === 'string') {
      try {
        if (dateInput.includes('/')) {
          const parts = dateInput.split('/');
          if (parts.length === 3) {
            const day = parseInt(parts[0], 10);
            const month = parseInt(parts[1], 10) - 1;
            const year = parseInt(parts[2], 10);
            const date = new Date(year, month, day);
            if (!isNaN(date.getTime())) {
              return date.toISOString();
            }
          }
        }
        const date = new Date(dateInput);
        if (!isNaN(date.getTime())) {
          return date.toISOString();
        }
      } catch (e) {
        console.error("Fehler beim Parsen des Datums:", e);
      }
    }
    return new Date().toISOString();
  };

  // Helper function to get component price per cabinet
  const getComponentPriceForItem = (item: any, component: string): number => {
    const componentLower = component.toLowerCase();

    // Priority 1: item.components with explicit price
    if (item.components?.[component]?.price && item.components[component].price > 0) {
      return item.components[component].price;
    }
    // Priority 2: item[componentLower].Price
    if (item[componentLower]?.Price && item[componentLower].Price > 0) {
      return item[componentLower].Price;
    }
    // Priority 3: distribute computed price
    const totalComputedPrice = orderData?.computedPrice?.[component] || 0;
    const cabinetCount = orderData?.fullModelData?.length || 1;
    if (totalComputedPrice > 0) {
      return totalComputedPrice / cabinetCount;
    }
    return 0;
  };

  const lineItems: LineItem[] = designData.lineItems?.length > 0
    ? designData.lineItems
    : orderData?.fullModelData?.map((item: any) => {
        const framePrice = getComponentPriceForItem(item, 'Frame');
        const shelfPrice = getComponentPriceForItem(item, 'Shelf');
        const doorPrice = getComponentPriceForItem(item, 'Door');
        const drawerPrice = getComponentPriceForItem(item, 'Drawer');

        const calculatedTotalPrice = framePrice + shelfPrice + doorPrice + drawerPrice;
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
          frame: { Price: framePrice },
          shelf: { Price: shelfPrice },
          door: { Price: doorPrice },
          drawer: { Price: drawerPrice },
          ...item
        };
      }) || [];

  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 300);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Recalculate totals whenever price-related data changes
  useEffect(() => {
    calculateTotal();
  }, [discountCode, expressService, orderData]);

  // Add direct sessionStorage listener for price updates
  useEffect(() => {
    // Function to check for updated price data
    const checkPriceUpdates = () => {
      try {
        const freshPriceData = sessionStorage.getItem('currentPriceData');
        if (freshPriceData) {
          const parsedPriceData = JSON.parse(freshPriceData);
          console.log('Terms detected updated price data:', parsedPriceData.Total);
          calculateTotal();
        }
      } catch (error) {
        console.error('Error checking for price updates:', error);
      }
    };

    // Create an event listener for storage changes
    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === 'currentPriceData' || event.key === 'fullOrderData') {
        console.log('Terms detected storage change:', event.key);
        checkPriceUpdates();
      }
    };

    // Listen for storage events (when another tab/component updates storage)
    window.addEventListener('storage', handleStorageChange);
    
    // Also set up a more efficient interval (every 3 seconds instead of 2)
    const interval = setInterval(checkPriceUpdates, 3000);
    
    // Initial check
    checkPriceUpdates();
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      clearInterval(interval);
    };
  }, []);

  /**
   * Calculate the total based on the most up-to-date price data
   * Prioritizing computed price if available
   */
  const calculateTotal = () => {
    // First try to get fresh price data from sessionStorage
    let computedTotal = 0;
    try {
      const freshPriceData = sessionStorage.getItem('currentPriceData');
      if (freshPriceData) {
        const parsedPriceData = JSON.parse(freshPriceData);
        computedTotal = parsedPriceData.Total || 0;
      }
    } catch (e) {
      console.error('Error reading price data from sessionStorage:', e);
    }

    // If no session data, check orderData
    if (computedTotal === 0 && orderData?.computedPrice?.Total) {
      computedTotal = orderData.computedPrice.Total;
    }

    // If still no computed price, fall back to line items
    const apiItems = orderData?.apiResponse?.lineItems || [];
    const baseTotal = apiItems.reduce((sum: number, it: { price: string | number }) => sum + toNum(it.price), 0);
    
    // Use the best available price source
    const totalBeforeDiscount = computedTotal > 0 ? computedTotal : baseTotal;
    
    const discounted = totalBeforeDiscount - (totalBeforeDiscount * toNum(discountCode.discount)) / 100;
    const finalTotal = expressService ? discounted * 1.25 : discounted;
    setTotalPrice(finalTotal);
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
    if (name) {
      setIsLoading(true);
      axios
        .get(`https://darkw.ai/api/discount-code/by-name/${name}`)
        .then((res) => {
          setDiscountCode(res.data);
          setIsLoading(false);
          alert("Discount has been applied successfully");
        })
        .catch(() => {
          setIsLoading(false);
          alert("Invalid Discount Code");
        });
    } else {
      setDiscountCode({ name: "", discount: 0 });
      calculateTotal();
    }
  };

  // Base64 → File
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

  const handleProceed = async () => {
    if (!isAgreed) return;

    try {
      setIsLoading(true);

      // Build the item list from API response (this is what backend expects)
      const apiItems = (orderData?.apiResponse?.lineItems || []).map((item: any) => ({
        itemId: item._id,
        item: item.name,
        description: item.description,
        quantity: "1",
        price: toNum(item.price).toString(),
        amount: toNum(item.price).toString(),
        status: "PENDING"
      }));

      // Totals from the SAME source (apiItems) + express fee if enabled
      const itemsTotal = apiItems.reduce((sum: number, item: any) => sum + toNum(item.price), 0);
      const discountAmount = (itemsTotal * toNum(discountCode.discount)) / 100;
      const discounted = itemsTotal - discountAmount;
      const expressFee = expressService ? discounted * 0.25 : 0;

      const grossAmount = itemsTotal; // before discounts
  
      
      // Append DAR Express Service as a separate item (if selected)
      const itemsForPayload = expressService
        ? [
            ...apiItems,
            {
              itemId: "68348e638d6d4aa7da291203",
              item: "DAR Express Service",
              description: "Expedited production and delivery (+25%)",
              quantity: "1",
              price: expressFee.toString(),
              amount: expressFee.toString(),
              status: "PENDING"
            }
          ]
        : apiItems;

      // Screenshots → Files
      const screenshotFiles: File[] = [];
      
      // Check if screenshots were omitted due to storage quota issues
      const screenshotsOmitted = sessionStorage.getItem('screenshotsOmitted') === 'true';
      const minimalDataOnly = sessionStorage.getItem('minimalDataOnly') === 'true';
      
      if (screenshotsOmitted || minimalDataOnly) {
        console.log('Screenshots were omitted during save due to quota limits');
        // Optionally show a warning to the user
        // toast.info('Design previews are not available due to browser storage limitations');
      }
      
      // Only process screenshots if they exist
      try {
        if (orderData?.designScreenshots?.back) {
          screenshotFiles.push(base64ToFile(orderData.designScreenshots.back, 'design-back-view.jpg'));
        }
        if (orderData?.designScreenshots?.front) {
          screenshotFiles.push(base64ToFile(orderData.designScreenshots.front, 'design-front-view.jpg'));
        }
        if (orderData?.designScreenshots?.left) {
          screenshotFiles.push(base64ToFile(orderData.designScreenshots.left, 'design-left-view.jpg'));
        }
        if (orderData?.designScreenshots?.right) {
          screenshotFiles.push(base64ToFile(orderData.designScreenshots.right, 'design-right-view.jpg'));
        }
      } catch (error) {
        console.error('Error processing screenshots:', error);
        // Continue without screenshots
      }

      // Order payload (without base64 screenshots)
      const orderPayload: any = {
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
        totalAmount: totalPrice.toString(),
        orderType: "Platform",
        items: itemsForPayload,
        comments: orderData.apiResponse.comments,
        invoiceType: orderData.apiResponse.type.toString(),
        estimatedDeliveryDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        orderInfo: orderData.orderInfo,
        customerInfo: orderData.customerInfo,
        designDetails: orderData.designDetails,
        securityInfo: orderData.securityInfo,
        fullModelData: orderData.fullModelData,
      };

      // Build FormData
      const formData = new FormData();

      Object.entries(orderPayload).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          if (key === 'items' && Array.isArray(value)) {
            value.forEach((item: any, index: number) => {
              Object.entries(item).forEach(([itemKey, itemValue]) => {
                formData.append(`items[${index}][${itemKey}]`, String(itemValue ?? ''));
              });
            });
          } else if (key === 'fullModelData' && Array.isArray(value)) {
            formData.append('fullModelData', JSON.stringify(value));
          } else if (typeof value === 'object' && !Array.isArray(value)) {
            Object.entries(value).forEach(([subKey, subValue]) => {
              formData.append(`${key}[${subKey}]`, String(subValue ?? ''));
            });
          } else {
            formData.append(key, String(value));
          }
        }
      });

      // Attach files
      screenshotFiles.forEach((file) => {
        formData.append('files', file);
      });

      // Create charge payload using the SAME totalPrice that's displayed to the user
      // This ensures consistency between what the user sees and what they're charged
      const initialPaymentPercentage = 0.8; // 80% initial payment
      
      // Use the totalPrice state which reflects the current calculated price displayed to user
      // and already includes any applied discounts or express service fees
      const initialPaymentAmount = totalPrice * initialPaymentPercentage;
    
      
      // Ensure the amount is properly formatted as a number with 3 decimal places
      const chargePayload = {
        amount: Number(initialPaymentAmount.toFixed(3)),
        customerId: orderData.apiResponse.customerId,
        designId: orderData.designDetails.designId,
        orderId: orderData.orderInfo.orderId,
        invoiceType: orderData.apiResponse.type.toString(),
      };

      // Create order then charge
      const invoiceResult = await axios.post(
        `https://darkw.ai/api/orders`,
        formData
      );

      if (invoiceResult.status === 201) {
        const chargeResponse = await axios.post(
          `https://darkw.ai/api/invoices/create-charge`,
          chargePayload
        );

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

      {/* Add missing mobile pieces */}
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

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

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
                <DesignPreview
                  screenshotUrl={orderData?.designScreenshots?.back}
                  onImageClick={(imageUrl) => {
                    setLightboxImage(imageUrl);
                    setShowLightbox(true);
                  }}
                  className="col-12 mb-3"
                />

                <OrderInformation orderInfo={orderData?.orderInfo} />

                <CustomerInformation customerInfo={orderData?.customerInfo} />

                <DesignDetails
                  actualDesignId={actualDesignId}
                  designData={designData}
                  orderData={orderData}
                  formatDate={formatDate}
                />

                <OrderedItems
                  lineItems={lineItems}
                  orderData={orderData}
                />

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

      {/* Scroll to top button */}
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

      {/* Sticky proceed button */}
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
