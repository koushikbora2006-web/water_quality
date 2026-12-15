import Image from "next/image";
import { Droplet } from "lucide-react";

interface HeaderProps {
  location?: string;
  availableLocations?: string[];
}

export function Header(_props: HeaderProps) {
  void _props;

  return (
    <header className="mb-1 flex items-center justify-between gap-3 sm:gap-4">
      <div className="flex items-center gap-3">
        <div className="flex size-8.5 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-xs">
          <Droplet className="size-4.5 fill-current" />
        </div>
        <h1 className="text-base font-bold tracking-tight text-foreground sm:text-xl">
          Water Tank Monitoring
        </h1>
      </div>

      <div className="flex shrink-0 items-center gap-2.5 sm:gap-4 dark:rounded-xl dark:bg-white/95 dark:px-2.5 dark:py-1">
        <Image
          src="/images/kiet-logo.png"
          alt="KIET"
          width={1024}
          height={380}
          priority
          className="h-6 w-auto object-contain sm:h-8"
        />
        <Image
          src="/images/kiet-smart-city-lab.png"
          alt="KIET Smart City Lab"
          width={1024}
          height={835}
          priority
          className="h-9 w-auto object-contain sm:h-12"
        />
      </div>
    </header>
  );
}
