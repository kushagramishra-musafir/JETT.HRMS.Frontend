import { useEffect, useState } from "react";
import MarketPlaceForm from "./MarketPlaceFormComponent.tsx";
import CustomMappingComponent from "./CustomMappingComponent.tsx";
import MarketPlaceSyncComponent from "./MarketPlaceSyncComponent.tsx";

const MarketPlaceStepperComponent = () => {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [singleEmpRecord, setSingleEmpRecord] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);

  const steps = [
    {
      label: "Generate Auth Token",
      content: (
        <MarketPlaceForm
          setCurrentStepIndex={setCurrentStepIndex}
          setSingleEmpRecord={setSingleEmpRecord}
        />
      ),
    },
    {
      label: "Custom Mapping",
      content: (
        <CustomMappingComponent
          singleEmpRecord={singleEmpRecord}
          setCurrentStepIndex={setCurrentStepIndex}
        />
      ),
    },
    {
      label: "Sync Data",
      content: (
        <MarketPlaceSyncComponent setCurrentStepIndex={setCurrentStepIndex} />
      ),
    },
  ];

  function removeSpacesFromKeys(obj: any): any {
    if (Array.isArray(obj)) {
      return obj.map(removeSpacesFromKeys);
    } else if (obj !== null && typeof obj === "object") {
      const newObj: { [key: string]: any } = {};
      for (let key in obj) {
        const newKey = key.replace(/\s+/g, "");
        newObj[newKey] = removeSpacesFromKeys(obj[key]);
      }
      return newObj;
    }
    return obj;
  }

  const isOrgExists = async () => {
    try {
      const response = await fetch(
        "https://localhost:7073/Hrms/checkOrg?orgId=12312"
      );
      let result = await response.json();
      if (result.isExists) {
        result = {
          ...result,
          singleEmpData: result.singleEmpData
            ? JSON.parse(result.singleEmpData)
            : null,
        };

        let empRecords =
          result.singleEmpData.response.result[0][
            Object.keys(result.singleEmpData.response.result[0])[0]
          ][0];

        empRecords = removeSpacesFromKeys(empRecords);

        setSingleEmpRecord(empRecords);
        setCurrentStepIndex(1); // Move to Custom Mapping
      } else {
        setCurrentStepIndex(0);
      }
    } catch (error) {
      console.error("Error checking org:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    setIsLoading(true);
    isOrgExists();
  }, []);

  return (
    <div>
      {isLoading ? (
        <div className="text-center my-8">
          <div className="inline-block w-8 h-8 border-4 border-black border-t-transparent rounded-full animate-spin"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      ) : (
        <div className="">{steps[currentStepIndex]?.content}</div>
      )}
    </div>
  );
};

export default MarketPlaceStepperComponent;
