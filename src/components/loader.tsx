import { Loader } from "@/components/ui/loader";

export function OrbitingSpheres({
  size = "lg",
  className = "",
}: {
  size: "lg" | "sm" | "md" | "xl";
  className: string;
}) {
  return (
    <Loader variant="orbiting-spheres" size={size} className={className} />
  );
}
