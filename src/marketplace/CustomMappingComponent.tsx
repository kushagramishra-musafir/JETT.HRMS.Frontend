import { useEffect, useState } from "react";

interface CustomMappingComponentProps {
  singleEmpRecord: any;
  setCurrentStepIndex: (value: number | ((prev: number) => number)) => void;
}

const CustomMappingComponent = ({ singleEmpRecord, setCurrentStepIndex }: CustomMappingComponentProps) => {
  const [values, setValues] = useState<{ [key: string]: string }>({});
  const [responseKeys, setResponseKeys] = useState<Set<string>>(new Set());
  const [draggedOver, setDraggedOver] = useState<string | null>(null);

  const handleDragStart = (key: string, e: React.DragEvent<HTMLDivElement>) => {
    e.dataTransfer.setData('text/plain', key);
    e.currentTarget.style.opacity = '0.5';
  };

  const handleDragEnd = (e: React.DragEvent<HTMLDivElement>) => {
    e.currentTarget.style.opacity = '1';
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  };

  const handleDragEnter = (fieldName: string, e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDraggedOver(fieldName);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    // Only clear if leaving the drop zone entirely, not child elements
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX;
    const y = e.clientY;
    
    if (x < rect.left || x >= rect.right || y < rect.top || y >= rect.bottom) {
      setDraggedOver(null);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>, fieldName: string) => {
    e.preventDefault();
    setDraggedOver(null);
    const data = e.dataTransfer.getData('text');
    handleChange({
      target: {
        name: fieldName,
        value: data
      }
    });
    let tempResponseKeys = new Set(responseKeys);
    tempResponseKeys.delete(data);
    setResponseKeys(new Set([...tempResponseKeys].sort()));
  };

  function recurrsion(obj: any, NestedKeys: string[]): string[] {
    Object.keys(obj).forEach((key) => {
      if (typeof obj[key] === "object" && obj[key] !== null) {
        let tempNestedKeys: string[] = [];
        let keys = recurrsion(obj[key], tempNestedKeys);
        keys.forEach((nestedKey) => {
          NestedKeys.push(`${key}->${nestedKey}`);
        });
      } else {
        NestedKeys.push(`${key}`);
      }
    });
    return NestedKeys;
  }

  const handleRemoveField = (keyToRemove: string, responseKey: string) => {
    setValues((prev) => {
      const newValues = { ...prev };
      delete newValues[keyToRemove];
      return newValues;
    });
    let tempResponseKeys = new Set(responseKeys);
    tempResponseKeys.add(responseKey);
    setResponseKeys(new Set([...tempResponseKeys].sort()));
  }

  const removeAlreaddyMappedFields = () => {
    let tempResponseKeys = new Set(responseKeys);
    values && Object.keys(values).forEach((key) => {
      if (responseKeys.has(values[key])) {
        tempResponseKeys.delete(values[key]);
      }
    });
    setResponseKeys(new Set([...tempResponseKeys].sort()));
  };

  const requiredFields = [
    { label: "Email Address", name: "emailAddress" },
    { label: "Phone Number", name: "phoneNumber" },
    { label: "First Name", name: "firstName" },
    { label: "Last Name", name: "lastName" },
    { label: "Designation", name: "designation" },
    { label: "Date Of Joining", name: "dateOfJoining" },
    { label: "Department", name: "department" },
    { label: "Location", name: "location" },
    { label: "Employee ID", name: "employeeId" },
    { label: "Gender", name: "gender" },
  ];

  function generateResponseKeys() {
    let tempResponseKeys: string[] = [];
    if (singleEmpRecord) {
      Object.keys(singleEmpRecord).forEach((key) => {
        if (
          typeof singleEmpRecord[key] === "object" &&
          singleEmpRecord[key] !== null
        ) {
          const keys = recurrsion(singleEmpRecord, []);
          keys.forEach((key) => {
            tempResponseKeys.push(key);
          });
        } else {
          tempResponseKeys.push(key);
        }
      });
    }
    tempResponseKeys = tempResponseKeys.sort();
    setResponseKeys(new Set(tempResponseKeys));
  }

  const getCustomMappingData = async () => {
    const res = await fetch("https://localhost:7073/Hrms/getCustomMappingData?orgId=12312");
    const data = await res.json();
    if (data && data.customMapping) {
      setValues((prevValues) => {
        return {
          ...prevValues,
          emailAddress: data.customMapping.emailID,
          phoneNumber: data.customMapping.phone,
          firstName: data.customMapping.firstName,
          lastName: data.customMapping.lastName,
          designation: data.customMapping.designation,
          dateOfJoining: data.customMapping.dateOfJoining,
          department: data.customMapping.department,
          location: data.customMapping.location,
          employeeId: data.customMapping.employeeID,
          gender: data.customMapping.gender,
        }
      })
    }
  }

  useEffect(() => {
    getCustomMappingData();
  }, [setCurrentStepIndex]);

  useEffect(()=>{
    removeAlreaddyMappedFields();
  },[responseKeys?.size]);

  useEffect(() => {
    generateResponseKeys();
  }, [singleEmpRecord]);

  const handleChange = (e: { target: { name: string; value: string } }) => {
    const { name, value } = e.target;
    setValues((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData();
    Object.keys(values).forEach((key) => {
      formData.append(key, values[key]);
    });
    formData.append("orgId", "12312"); // Static orgId

    const response = await fetch("https://localhost:7073/Hrms/syncOrg", {
      method: "POST",
      body: formData,
    });
    const result = await response.json();

    if (result.isUpdated) {
      setCurrentStepIndex((prevState: number) => prevState + 1);
    }
  };

  return (
    <div className="max-w-7xl mx-auto">
      <div className="text-center mb-8">
        <h3 className="text-2xl font-bold text-black mb-2">
          Field Mapping
        </h3>
        <p className="text-sm text-gray-600">Drag fields from left to right to map your data</p>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="flex gap-4">
          {/* Unmapped CSV Headers */}
          <div className="flex-1 border-2 border-gray-300 rounded-xl bg-gray-50 shadow-sm">
            <div className="bg-white border-b-2 border-gray-200 px-5 py-4 rounded-t-xl">
              <h3 className="font-bold text-black text-sm uppercase tracking-wide">Unmapped CSV Headers</h3>
              <p className="text-xs text-gray-500 mt-1">{Array.from(responseKeys).length} fields available</p>
            </div>
            <div className="p-3 h-[440px] overflow-y-auto">
              {Array.from(responseKeys).length > 0 ? (
                Array.from(responseKeys).map((key: string, index: number) => {
                  return (
                    <div 
                      key={index}
                      className="bg-white border-2 border-gray-300 py-3 px-4 rounded-lg mb-2 cursor-move hover:border-black hover:shadow-md transition-all duration-200 group"
                      draggable
                      onDragStart={(e) => handleDragStart(key, e)}
                      onDragEnd={handleDragEnd}
                    >
                      <div className="flex items-center gap-2">
                        <svg className="w-4 h-4 text-gray-400 group-hover:text-black transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8h16M4 16h16" />
                        </svg>
                        <span className="text-sm font-medium text-gray-800">{key}</span>
                      </div>
                    </div>
                  )
                })
              ) : (
                <div className="flex items-center justify-center h-full text-gray-400 text-sm">
                  All fields have been mapped
                </div>
              )}
            </div>
          </div>

          {/* Mapped Fields */}
          <div className="flex-1 border-2 border-gray-300 rounded-xl bg-gray-50 shadow-sm">
            <div className="bg-white border-b-2 border-gray-200 px-5 py-4 rounded-t-xl">
              <h3 className="font-bold text-black text-sm uppercase tracking-wide">Mapped Fields</h3>
              <p className="text-xs text-gray-500 mt-1">{Object.keys(values).length} of {requiredFields.length} fields mapped</p>
            </div>
            <div className="p-3 h-[440px] overflow-y-auto">
              {Object.keys(values).length > 0 ? (
                requiredFields.map((field) => {
                  if (values[field.name]) {
                    return (
                      <div
                        key={field.name}
                        className="bg-white border-2 border-black p-4 rounded-lg mb-2 shadow-sm"
                      >
                        <div className="flex justify-between items-start gap-3">
                          <div className="flex-1">
                            <div className="font-bold text-black text-sm mb-2">{field.label}</div>
                            <div className="flex items-center gap-2">
                              <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                              </svg>
                              <span className="text-xs text-gray-600 bg-gray-100 px-2 py-1 rounded">{values[field.name]}</span>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleRemoveField(field.name, values[field.name])}
                            className="text-xs font-semibold text-gray-400 hover:text-red-600 transition-colors mt-1"
                          >
                            ✕
                          </button>
                        </div>
                      </div>
                    );
                  }
                  return null;
                })
              ) : (
                <div className="flex items-center justify-center h-full text-gray-400 text-sm">
                  No fields mapped yet
                </div>
              )}
            </div>
          </div>

          {/* User Schema Fields */}
          <div className="flex-1 border-2 border-gray-300 rounded-xl bg-gray-50 shadow-sm">
            <div className="bg-white border-b-2 border-gray-200 px-5 py-4 rounded-t-xl">
              <h3 className="font-bold text-black text-sm uppercase tracking-wide">User Schema Fields</h3>
              <p className="text-xs text-gray-500 mt-1">Drop fields here to map</p>
            </div>
            <div className="p-3 h-[440px] overflow-y-auto">
              {requiredFields.map((field) => {
                const isMapped = values[field.name];
                const isDraggedOver = draggedOver === field.name;
                
                return (
                  <div 
                    key={field.name}
                    className={`rounded-lg mb-2 p-4 transition-all duration-200 ${
                      isMapped
                        ? 'border-2 border-black bg-white shadow-sm' 
                        : isDraggedOver
                        ? 'border-2 border-dashed border-black bg-gray-100 scale-105'
                        : 'border-2 border-dashed border-gray-300 bg-white hover:border-gray-400 hover:bg-gray-50'
                    }`}
                    onDragOver={handleDragOver}
                    onDragEnter={(e) => handleDragEnter(field.name, e)}
                    onDragLeave={(e) => handleDragLeave(e)}
                    onDrop={(e) => handleDrop(e, field.name)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {isMapped ? (
                          <svg className="w-5 h-5 text-black" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                          </svg>
                        ) : (
                          <svg className="w-5 h-5 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                          </svg>
                        )}
                        <div className={`font-semibold text-sm ${isMapped ? 'text-black' : 'text-gray-600'}`}>
                          {field.label}
                        </div>
                      </div>
                      {isMapped && (
                        <div className="text-xs bg-black text-white px-2 py-1 rounded font-medium">
                          Mapped
                        </div>
                      )}
                    </div>

                    {!isMapped && (
                      <div className="text-xs text-gray-400 mt-2 italic">Drag a field here</div>
                    )}
                    
                    {isMapped && (
                      <div className="text-xs text-gray-600 mt-2 bg-gray-50 px-2 py-1 rounded">
                        → {values[field.name]}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        <div className="flex justify-between items-center mt-8">
          <div className="text-sm text-gray-600">
            <span className="font-semibold text-black">{Object.keys(values).length}</span> of <span className="font-semibold text-black">{requiredFields.length}</span> required fields mapped
          </div>
          <button
            type="submit"
            disabled={Object.keys(values).length === 0}
            className="px-8 py-3 bg-black text-white rounded-lg font-semibold hover:bg-gray-800 transition-all duration-200 min-w-[140px] disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-black"
          >
            Next
          </button>
        </div>
      </form>
    </div>
  );
};

export default CustomMappingComponent;
