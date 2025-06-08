import React from 'react';

interface DesignDetailsProps {
  actualDesignId: string;
  designData: {
    createdAt: string;
    comments?: string;
  };
  orderData?: {
    designDetails?: {
      cabinetCount: number;
    };
  };
  formatDate: (dateString: string) => string;
}

const DesignDetails: React.FC<DesignDetailsProps> = ({
  actualDesignId,
  designData,
  orderData,
  formatDate
}) => {
  return (
    <div className="mb-4">
      <h5 className="border-bottom pb-2 mb-3">Design Details</h5>
      <div className="d-flex flex-column gap-1">
        <div>
          <small className="text-muted d-block">Design ID</small>
          <p className="mb-0 small">{actualDesignId}</p>
        </div>
        <div>
          <small className="text-muted d-block">Created on</small>
          <p className="mb-0 small">{formatDate(designData.createdAt)}</p>
        </div>
        {orderData?.designDetails && (
          <div>
            <small className="text-muted d-block">Cabinet Count</small>
            <p className="mb-0 small">{orderData.designDetails.cabinetCount}</p>
          </div>
        )}
        {designData.comments && (
          <div>
            <small className="text-muted d-block">Comments</small>
            <p className="mb-0 small">{designData.comments}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default DesignDetails;