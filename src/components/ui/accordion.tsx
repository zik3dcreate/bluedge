"use client";

import { ChevronDown } from "lucide-react";
import { Accordion as AccordionPrimitive } from "radix-ui";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export type AccordionItemData = {
  id: string;
  question: ReactNode;
  answer: ReactNode;
};

type AccordionProps = {
  items: AccordionItemData[];
  /** Allow several panels open at once (default: one at a time). */
  multiple?: boolean;
  defaultOpen?: string[];
  /** Heading level used for each trigger (WAI-ARIA accordion pattern). */
  headingLevel?: "h3" | "h4";
  className?: string;
};

/**
 * FAQ accordion (Radix): full keyboard support (Enter/Space toggle,
 * Up/Down/Home/End move between triggers), aria-expanded/controls wired.
 */
export function Accordion({
  items,
  multiple = false,
  defaultOpen,
  headingLevel = "h3",
  className,
}: AccordionProps) {
  const rootClass = cn("flex flex-col gap-3", className);
  const children = items.map((item) => (
    <Item key={item.id} item={item} headingLevel={headingLevel} />
  ));

  return multiple ? (
    <AccordionPrimitive.Root type="multiple" defaultValue={defaultOpen} className={rootClass}>
      {children}
    </AccordionPrimitive.Root>
  ) : (
    <AccordionPrimitive.Root
      type="single"
      collapsible
      defaultValue={defaultOpen?.[0]}
      className={rootClass}
    >
      {children}
    </AccordionPrimitive.Root>
  );
}

function Item({ item, headingLevel }: { item: AccordionItemData; headingLevel: "h3" | "h4" }) {
  const Heading = headingLevel;
  return (
    <AccordionPrimitive.Item
      value={item.id}
      data-tone="light"
      className="rounded-card border bg-white transition-shadow data-[state=open]:shadow-card"
    >
      <AccordionPrimitive.Header asChild>
        <Heading className="font-sans text-body font-semibold tracking-normal">
          <AccordionPrimitive.Trigger className="group/acc flex w-full items-center justify-between gap-4 rounded-card px-5 py-4 text-left text-navy-700 hover:text-brand-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 sm:px-6 sm:py-5">
            <span>{item.question}</span>
            <span className="flex size-8 shrink-0 items-center justify-center rounded-button bg-ice-50 text-brand-600">
              <ChevronDown
                aria-hidden
                className="size-4 transition-transform duration-200 group-data-[state=open]/acc:rotate-180 motion-reduce:transition-none"
              />
            </span>
          </AccordionPrimitive.Trigger>
        </Heading>
      </AccordionPrimitive.Header>
      <AccordionPrimitive.Content className="overflow-hidden data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down motion-reduce:animate-none">
        <div className="px-5 pb-5 text-slate-600 sm:px-6 sm:pb-6">{item.answer}</div>
      </AccordionPrimitive.Content>
    </AccordionPrimitive.Item>
  );
}
