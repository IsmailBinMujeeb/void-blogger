import { Suspense } from "react";
import ArticlePage from "./ArticlePage";

export default function Page() {
  return (
    <Suspense fallback={<div>Loading article...</div>}>
      <ArticlePage />
    </Suspense>
  );
}