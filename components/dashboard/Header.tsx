"use client";

import * as React from "react";
import { Droplet, MapPin, User } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface HeaderProps {
  location: string;
  availableLocations: string[];
}

export function Header({ location, availableLocations }: HeaderProps) {
  const [selectedLocation, setSelectedLocation] = React.useState(location);

  return (
    <header className="w-full border-b border-border bg-card">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex size-8.5 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-xs">
            <Droplet className="size-4.5 fill-current" />
          </div>
          <h1 className="text-lg font-bold tracking-tight text-foreground sm:text-xl">
            Water Tank Monitoring
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <Select
            value={selectedLocation}
            onValueChange={(value) => {
              if (value) {
                setSelectedLocation(value);
              }
            }}
          >
            <SelectTrigger
              aria-label="Select campus location"
              className="h-9 rounded-full border-border bg-card px-3.5 text-sm font-medium text-foreground shadow-xs hover:bg-secondary/60"
            >
              <MapPin className="size-4 text-muted-foreground" />
              <SelectValue placeholder="Select location" />
            </SelectTrigger>
            <SelectContent align="end" alignItemWithTrigger={false}>
              {availableLocations.map((loc) => (
                <SelectItem key={loc} value={loc}>
                  {loc}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Avatar className="size-9 after:border-primary/15">
            <AvatarFallback className="bg-primary-soft text-primary">
              <User className="size-4.5 fill-primary/85 text-primary" />
            </AvatarFallback>
          </Avatar>
        </div>
      </div>
    </header>
  );
}
