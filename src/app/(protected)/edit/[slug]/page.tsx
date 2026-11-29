import { Suspense } from "react";
import EditPage from "./EditPage";

export default function Page() {
  return (
    <Suspense fallback={<div>Loading article...</div>}>
      <EditPage />
    </Suspense>
  );
}