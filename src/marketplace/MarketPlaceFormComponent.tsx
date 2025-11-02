import { useState } from "react";

interface MarketPlaceFormProps {
  setSingleEmpRecord: (record: any) => void;
  setCurrentStepIndex: (value: number | ((prev: number) => number)) => void;
}

const MarketPlaceForm = ({ setSingleEmpRecord, setCurrentStepIndex }: MarketPlaceFormProps) => {
  const [showLoader, setShowLoader] = useState(false);

  const [formValues, setFormValues] = useState({
    clientId: "",
    clientSecret: "",
    code: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormValues((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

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

  const handleAuthGenerate = async () => {
    setShowLoader(true);
    const formData = new FormData();
    formData.append("client_id", formValues.clientId);
    formData.append("client_secret", formValues.clientSecret);
    formData.append("code", formValues.code);
    formData.append("orgId", "12312");

    const result = await fetch("https://localhost:7073/Hrms/authHrms", {
      method: "POST",
      body: formData,
    });

    let res = await result.json();
    res = {
      ...res,
      singleEmpData: res.singleEmpData ? JSON.parse(res.singleEmpData) : null,
    };

    let empRecords =
      res.singleEmpData.response.result[0][
        Object.keys(res.singleEmpData.response.result[0])[0]
      ][0];

    empRecords = removeSpacesFromKeys(empRecords);

    setShowLoader(false);

    if (res.isVerified) {
      setSingleEmpRecord(empRecords);
      setCurrentStepIndex((prev) => prev + 1);
    }
  };

  return (
    <div className="space-y-8">
      <div className="text-left">
        <h3 className="text-2xl font-bold text-black">Generate your Auth token</h3>
      </div>

      <form id="marketPlaceForm" className="w-full space-y-6">
        <div>
          <label
            htmlFor="clientId"
            className="block mb-2 text-sm font-bold text-black"
          >
            Client Id
          </label>
          <input
            type="text"
            name="clientId"
            id="clientId"
            value={formValues.clientId}
            onChange={handleChange}
            placeholder="Enter Client ID"
            className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-black transition-colors text-base bg-white"
          />
        </div>

        <div>
          <label
            htmlFor="clientSecret"
            className="block mb-2 text-sm font-bold text-black"
          >
            Client Secret
          </label>
          <input
            type="password"
            name="clientSecret"
            id="clientSecret"
            value={formValues.clientSecret}
            onChange={handleChange}
            placeholder="Enter Client Secret"
            className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-black transition-colors text-base bg-white"
          />
        </div>

        <div>
          <label
            htmlFor="code"
            className="block mb-2 text-sm font-bold text-black"
          >
            Code
          </label>
          <input
            type="text"
            name="code"
            id="code"
            value={formValues.code}
            onChange={handleChange}
            placeholder="Enter Code"
            className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-black transition-colors text-base bg-white"
          />
        </div>

        <div className="flex justify-end pt-4">
          <button
            type="submit"
            onClick={handleAuthGenerate}
            disabled={showLoader}
            className="px-8 py-3 bg-black text-white rounded-lg font-semibold hover:bg-gray-800 transition-colors min-w-[140px] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {showLoader ? "Generating..." : "Generate"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default MarketPlaceForm;
