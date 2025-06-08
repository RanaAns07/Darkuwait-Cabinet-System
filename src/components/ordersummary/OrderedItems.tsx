import React from 'react';
import { ListGroup, Badge } from 'react-bootstrap';

interface LineItem {
  itemId: string;
  amount: string;
  price: string | number;
  quantity: string;
  description: string;
  name: string;
  uuid?: string;
  [key: string]: any;
}

interface OrderedItemsProps {
  lineItems: LineItem[];
  orderData?: {
    fullModelData?: any[];
    designDetails?: {
      materials?: {
        materialDetails?: {
          textures?: any[];
        };
      };
    };
  };
}

const OrderedItems: React.FC<OrderedItemsProps> = ({ lineItems, orderData }) => {
  // Render component materials function
  const renderComponentMaterials = (modelData: any, item: any) => {
    if (!modelData?.components && !item) return null;
    
    const components = modelData?.components || {};
    
    return ["Frame", "Shelf", "Door", "Drawer"].map((componentName) => {
      // Verwende Preis aus dem API-Response oder fallback auf 0
      const price = item?.[componentName.toLowerCase()]?.Price || 0;
      
      // Hole die Komponenten-Informationen aus dem modelData
      const componentInfo = components[componentName];
      
      // Wenn keine Material-Informationen für diese Komponente vorhanden sind
      if (!componentInfo || !componentInfo.materialCategory) {
        return (
          <div key={componentName} className="d-flex align-items-center mb-1">
            <span className="fw-bold me-2">{componentName}:</span>
            <span className="me-2 small text-muted">Not configured</span>
            <span className="ms-auto">{price} KD</span>
          </div>
        );
      }
      
      // Zeige nur die Materialkategorie an
      return (
        <div key={componentName} className="d-flex align-items-center mb-1">
          <span className="fw-bold me-2">{componentName}:</span>
          {componentInfo.textureUrl && (
            <img
              src={componentInfo.textureUrl}
              alt={componentInfo.materialCategory}
              className="rounded me-2"
              style={{ width: '20px', height: '20px', objectFit: 'cover' }}
            />
          )}
          <span className="me-2 small">{componentInfo.materialCategory}</span>
          <span className="ms-auto">{price} KD</span>
        </div>
      );
    });
  };

  return (
    <div className="mb-4 flex-grow-1">
      <h5 className="border-bottom pb-2 mb-3">Ordered Items</h5>
      <div className="items-container">
        {lineItems && lineItems.length > 0 ? (
          <ListGroup variant="flush">
            {lineItems.map((item: LineItem, itemIndex: number) => {
              const modelData = orderData?.fullModelData?.find((model: any) => model.uuid === item.uuid);
              
              return (
                <ListGroup.Item key={itemIndex} className="px-0 py-2">
                  <div className="d-flex justify-content-between align-items-start">
                    <div className="flex-grow-1">
                      <h6 className="fw-bold mb-1">{item.name}</h6>
                      <p className="small text-muted mb-1">{item.description}</p>
                      
                      {/* Material Details per Component */}
                      <div className="small text-muted">
                        {renderComponentMaterials(modelData, item)}
                      </div>
                    </div>
                    <div className="text-end">
                      <Badge bg="primary" pill className="d-block">
                        {item.price} KD
                      </Badge>
                    </div>
                  </div>
                </ListGroup.Item>
              );
            })}
          </ListGroup>
        ) : (
          <p className="text-muted">No items found</p>
        )}
      </div>
    </div>
  );
};

export default OrderedItems;