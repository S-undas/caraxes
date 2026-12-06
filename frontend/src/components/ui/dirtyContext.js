import { createContext, useContext, useEffect } from "react";

export const DirtyContext = createContext({ dirty: false, setDirty: () => {} });

export function useDirty() {
  return useContext(DirtyContext);
}

export function useReportDirty(dirty) {
  const { setDirty } = useDirty();

  useEffect(() => {
    setDirty(dirty);
    return () => setDirty(false);
  }, [dirty, setDirty]);
}
