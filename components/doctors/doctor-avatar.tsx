import { departmentMeta } from "@/lib/departments";
import { initials, type Doctor } from "@/lib/doctors";
import { cn } from "@/lib/utils";

export function DoctorAvatar({
  doctor,
  className,
}: {
  doctor: Pick<Doctor, "name" | "image" | "department">;
  className?: string;
}) {
  const base = cn(
    "flex shrink-0 items-center justify-center font-display font-bold text-navy",
    className
  );

  if (doctor.image) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- doctor photos come from any host
      <img src={doctor.image} alt="" className={cn(base, "object-cover")} />
    );
  }
  return (
    <div
      aria-hidden
      style={{ backgroundColor: departmentMeta(doctor.department).tint }}
      className={base}
    >
      {initials(doctor.name)}
    </div>
  );
}
