import type { ReactNode } from "react";
import { PhoneFrame } from "./PhoneFrame";

export function WideFrame({ children }: { children: ReactNode }) {
  return (
    <div className="bg-slate-100 rounded-lg p-6 flex justify-center">
      <div className="w-full max-w-md">{children}</div>
    </div>
  );
}

export function FeedPhoneFrame({ children }: { children: ReactNode }) {
  return (
    <PhoneFrame>
      <div className="w-full flex justify-center px-2 py-3">
        {children}
      </div>
    </PhoneFrame>
  );
}
