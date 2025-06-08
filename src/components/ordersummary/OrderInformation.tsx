import React from 'react';
import { Badge } from 'react-bootstrap';

interface OrderInformationProps {
  orderInfo?: {
    orderId: string;
    orderStatus: string;
    orderDate: string;
    orderTime: string;
  };
}

const OrderInformation: React.FC<OrderInformationProps> = ({ orderInfo }) => {
  if (!orderInfo) return null;

  return (
    <div className="mb-4">
      <h5 className="border-bottom pb-2 mb-3">Order Information</h5>
      <div className="row g-2">
        <div className="col-6">
          <small className="text-muted d-block">Order ID</small>
          <p className="mb-0 text-truncate small">{orderInfo.orderId}</p>
        </div>
        <div className="col-6">
          <small className="text-muted d-block">Status</small>
          <p className="mb-0 small">
            <Badge bg="warning">{orderInfo.orderStatus}</Badge>
          </p>
        </div>
        <div className="col-6">
          <small className="text-muted d-block">Order Date</small>
          <p className="mb-0 small">{orderInfo.orderDate}</p>
        </div>
        <div className="col-6">
          <small className="text-muted d-block">Order Time</small>
          <p className="mb-0 small">{orderInfo.orderTime}</p>
        </div>
      </div>
    </div>
  );
};

export default OrderInformation;