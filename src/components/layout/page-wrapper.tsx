import { cn } from "@/lib/utils";
import { Container } from "@/components/common/container";

interface PageWrapperProps {
  children: React.ReactNode;
  className?: string;
  containerClassName?: string;
  size?: "default" | "narrow";
}

export function PageWrapper({
  children,
  className,
  containerClassName,
  size = "default",
}: PageWrapperProps) {
  return (
    <div className={cn("flex min-h-screen flex-col", className)}>
      <Container size={size} className={cn("flex-1 py-10 sm:py-14 lg:py-16", containerClassName)}>
        {children}
      </Container>
    </div>
  );
}
