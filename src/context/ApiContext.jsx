import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { healthCheck } from "../utils/ai";

const ApiContext = createContext(null);

export function ApiProvider({ children }) {
  const [apiStatus, setApiStatus] = useState("Checking...");
  const [provider, setProvider] = useState("None");

  const checkApi = useCallback(async () => {
    try {
      const result = await healthCheck();
      if (result?.status === "Connected") {
        setApiStatus("Connected");
        setProvider(result.provider);
      } else {
        setApiStatus("Disconnected");
        setProvider("None");
      }
    } catch (e) {
      // healthCheck already catches everything, but belt-and-braces here too
      // so this context can never throw during render.
      setApiStatus("Disconnected");
      setProvider("None");
    }
  }, []);

  useEffect(() => {
    checkApi();
  }, [checkApi]);

  return (
    <ApiContext.Provider value={{ apiStatus, provider, recheckApi: checkApi, setProvider }}>
      {children}
    </ApiContext.Provider>
  );
}

export function useApi() {
  const ctx = useContext(ApiContext);
  if (!ctx) {
    // Never throw during render for a missing provider — return safe defaults.
    return { apiStatus: "Disconnected", provider: "None", recheckApi: () => {}, setProvider: () => {} };
  }
  return ctx;
}
