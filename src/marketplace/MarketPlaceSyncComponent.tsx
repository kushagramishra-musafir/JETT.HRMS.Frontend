import { useState } from "react";

interface MarketPlaceSyncComponentProps {
  setCurrentStepIndex: (value: number) => void;
}

const MarketPlaceSyncComponent = ({ setCurrentStepIndex }: MarketPlaceSyncComponentProps) => {
  const [isDataSynced, setIsDataSynced] = useState(true);

  return (
    <div className="space-y-6">
      <h3 className="text-2xl font-bold text-black">Organization Data Already Synced</h3>

      <div className="flex gap-4 mt-6">
        <button
          onClick={() => setIsDataSynced(!isDataSynced)}
          className="px-6 py-3 bg-white border-2 border-black text-black rounded-lg font-semibold hover:bg-black hover:text-white transition-colors min-w-[120px]"
        >
          {isDataSynced ? "Stop Sync" : "Start Sync"}
        </button>

        <button
          onClick={() => setCurrentStepIndex(1)}
          className="px-6 py-3 bg-white border-2 border-black text-black rounded-lg font-semibold hover:bg-black hover:text-white transition-colors min-w-[120px]"
        >
          Custom Mapping
        </button>
      </div>
    </div>
  );
};

export default MarketPlaceSyncComponent;
