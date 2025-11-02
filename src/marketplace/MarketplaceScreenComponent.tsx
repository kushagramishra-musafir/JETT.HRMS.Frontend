import { useState } from "react";
import MarketPlaceStepperComponent from "./MarketPlaceStepperComponent.tsx";

interface HRM {
  name: string;
  logo: string;
}

const Marketplace = () => {
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedHRM, setSelectedHRM] = useState<string | null>(null);

  const handlePopUp = (hrm: HRM) => {
    setSelectedHRM(hrm.name);
    setOpenDialog(true);
  };

  const currentHRM = [
    {
      name: "Zoho People",
      logo: "https://www.zohowebstatic.com/sites/zweb/images/ogimage/people-logo.png",
    },
    {
      name: "BambooHR",
      logo: "https://s4-recruiting.cdn.greenhouse.io/external_greenhouse_job_boards/logos/400/797/800/original/bamboohr_logo_1200x628.jpg?1654191883",
    },
    {
      name: "HROne",
      logo: "https://www.sutrahr.com/wp-content/smush-webp/2025/05/HR-One-logo-300x300.png.webp",
    },
  ];

  return (
    <div className="min-h-screen bg-white overflow-hidden">
      <div className="py-12 px-4">
        <h2 className="text-3xl font-bold text-center text-black mb-12">
          HRMS Marketplace
        </h2>

        <div className="flex flex-wrap gap-8 justify-center max-w-6xl mx-auto">
          {currentHRM.map((hrm, index) => (
            <div
              key={index}
              onClick={() => handlePopUp(hrm)}
              className="w-72 bg-white border-2 border-gray-200 rounded-xl p-8 flex flex-col items-center justify-center cursor-pointer transition-all duration-200 hover:-translate-y-2 hover:border-black hover:shadow-xl"
            >
              <img
                src={hrm.logo}
                width={140}
                height={100}
                alt={hrm.name}
                className="mb-4 object-contain"
              />
              <h4 className="text-lg font-semibold text-black">
                {hrm.name}
              </h4>
            </div>
          ))}
        </div>
      </div>

      {openDialog && (
        <div className="fixed inset-0 bg-black/50 bg-opacity-60 backdrop-blur-sm flex items-start justify-center z-50 p-5 overflow-y-auto">
          <div className="bg-white rounded-2xl p-10 w-full max-w-6xl relative shadow-2xl my-8 max-h-[90vh] overflow-y-auto">
            {/* Close Icon */}
            <button
              onClick={() => setOpenDialog(false)}
              className="sticky top-0 right-0 float-right text-2xl font-bold text-gray-400 hover:text-black transition-colors cursor-pointer z-10 bg-white rounded-full w-8 h-8 flex items-center justify-center"
            >
              &#10005;
            </button>

            <div className="mb-6 text-center clear-both">
              <h3 className="text-2xl font-bold text-black">
                {selectedHRM}
              </h3>
            </div>

            <div>
              <MarketPlaceStepperComponent />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Marketplace;
