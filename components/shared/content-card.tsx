import Link from "next/link";

import { CatalogueImage } from "@/components/shared/catalogue-image";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { ContentCardTone } from "@/types/content";

export type { ContentCardTone } from "@/types/content";

type ContentCardProps = {
  image: string;
  imageAlt?: string;
  href: string;
  category: string;
  categoryTone?: ContentCardTone;
  meta?: string;
  title: string;
  description?: string;
  className?: string;
};

export function ContentCard({
  image,
  imageAlt = "",
  href,
  category,
  categoryTone = "tangerine",
  meta,
  title,
  description,
  className,
}: ContentCardProps) {
  return (
    <Card
      className={cn(
        "border-border bg-subtle flex h-full flex-col gap-0 rounded-xl border p-4 shadow-none ring-0",
        className,
      )}
    >
      <CardContent className="flex flex-1 flex-col p-0">
        <Link href={href} className="group flex h-full flex-col">
          <CatalogueImage
            src={image}
            alt={imageAlt}
            sizes="(max-width: 1024px) 100vw, 33vw"
            className="aspect-4/3 rounded-xl"
            imageClassName="transition-transform duration-300 group-hover:scale-[1.02]"
          />

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Badge variant={categoryTone}>{category}</Badge>
            {meta ? <Badge variant="meta">{meta}</Badge> : null}
          </div>

          <h3 className="text-foreground group-hover:text-leaf-700 mt-3 font-serif text-lg leading-6.5 font-semibold transition-colors">
            {title}
          </h3>
          {description ? (
            <p className="text-fg-muted mt-2 text-sm leading-5.5">
              {description}
            </p>
          ) : null}
        </Link>
      </CardContent>
    </Card>
  );
}
