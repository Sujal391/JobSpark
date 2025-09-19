import { Loader2Icon } from "lucide-react";
import React from "react";

type RejectApplicationModalProps = {
  isRejectLoading: boolean;
  setShowRejectionModal: (show: boolean) => void;
  applicationToReject: any;
  handleReject: (application: any, feedback: string) => void;
  rejectionFeedback: string;
  setRejectionFeedback: (feedback: string) => void;
};

const RejectApplicationModal = (props: RejectApplicationModalProps) => {
  const {
    isRejectLoading,
    applicationToReject,
    setShowRejectionModal,
    handleReject,
    rejectionFeedback,
    setRejectionFeedback,
  } = props;
  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-800 rounded-lg max-w-md w-full p-6">
        <h3 className="text-xl font-semibold text-white mb-4">
          Reject Application
        </h3>
        <textarea
          value={rejectionFeedback}
          onChange={(e) => setRejectionFeedback(e.target.value)}
          placeholder="Enter rejection feedback..."
          className="w-full p-3 bg-gray-700 border border-gray-600 rounded text-white mb-4 h-32 resize-none"
        />
        <div className="flex justify-end space-x-2">
          <button
            onClick={() => setShowRejectionModal(false)}
            className="px-4 py-2 bg-gray-700 text-white rounded hover:bg-gray-600"
          >
            Cancel
          </button>
          <button
            onClick={() =>
              applicationToReject &&
              handleReject(applicationToReject, rejectionFeedback)
            }
            className="px-4 py-2 flex items-center justify-center gap-2 bg-red-600 text-white rounded hover:bg-red-700"
            disabled={!rejectionFeedback.trim()}
          >
            {isRejectLoading && <Loader2Icon className="animate-spin" />}
            Reject
          </button>
        </div>
      </div>
    </div>
  );
};

export default RejectApplicationModal;
