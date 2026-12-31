"use client"

import { Tabs as TabsPrimitive } from "@base-ui/react/tabs"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

function Tabs({
  className,
  orientation = "horizontal",
  ...props
}: TabsPrimitive.Root.Props) {
  return (
    <TabsPrimitive.Root
      data-slot="tabs"
      data-orientation={orientation}
      className={cn(
        "group/tabs flex gap-2 data-horizontal:flex-col",
        className
      )}
      {...props}
    />
  )
}

const tabsListVariants = cva(
  "group/tabs-list inline-flex w-fit items-center justify-center rounded-lg p-[3px] text-muted-foreground group-data-horizontal/tabs:h-8 group-data-vertical/tabs:h-fit group-data-vertical/tabs:flex-col data-[variant=line]:rounded-none",
  {
    variants: {
      variant: {
        default: "bg-muted",
        line: "gap-1 bg-transparent",
        // The active tab is a house that rises out of the ground line.
        roofline:
          "items-stretch gap-1 rounded-none border-b-2 border-primary bg-transparent p-0 group-data-horizontal/tabs:h-12",
        // From views/overview-tab.png: a raised active card beside a soft rail.
        dashboard: "items-stretch gap-0 rounded-none bg-transparent p-0 group-data-horizontal/tabs:h-12",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function TabsList({
  className,
  variant = "default",
  ...props
}: TabsPrimitive.List.Props & VariantProps<typeof tabsListVariants>) {
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      data-variant={variant}
      className={cn(tabsListVariants({ variant }), className)}
      {...props}
    />
  )
}

function TabsTrigger({ className, ...props }: TabsPrimitive.Tab.Props) {
  return (
    <TabsPrimitive.Tab
      data-slot="tabs-trigger"
      className={cn(
        "relative inline-flex h-[calc(100%-1px)] flex-1 items-center justify-center gap-1.5 rounded-md border border-transparent px-1.5 py-0.5 text-sm font-medium whitespace-nowrap text-foreground/60 transition-all group-data-vertical/tabs:w-full group-data-vertical/tabs:justify-start hover:text-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-1 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50 has-data-[icon=inline-end]:pr-1 has-data-[icon=inline-start]:pl-1 aria-disabled:pointer-events-none aria-disabled:opacity-50 dark:text-muted-foreground dark:hover:text-foreground group-data-[variant=default]/tabs-list:data-active:shadow-sm group-data-[variant=line]/tabs-list:data-active:shadow-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        "group-data-[variant=line]/tabs-list:bg-transparent group-data-[variant=line]/tabs-list:data-active:bg-transparent dark:group-data-[variant=line]/tabs-list:data-active:border-transparent dark:group-data-[variant=line]/tabs-list:data-active:bg-transparent",
        "data-active:bg-background data-active:text-foreground dark:data-active:border-input dark:data-active:bg-input/30 dark:data-active:text-foreground",
        "after:absolute after:bg-foreground after:opacity-0 after:transition-opacity group-data-horizontal/tabs:after:inset-x-0 group-data-horizontal/tabs:after:bottom-[-5px] group-data-horizontal/tabs:after:h-0.5 group-data-vertical/tabs:after:inset-y-0 group-data-vertical/tabs:after:-right-1 group-data-vertical/tabs:after:w-0.5 group-data-[variant=line]/tabs-list:data-active:after:opacity-100",
        // roofline: the house is a clipped ::before that slides up from below the tab.
        "group-data-[variant=roofline]/tabs-list:isolate group-data-[variant=roofline]/tabs-list:h-full group-data-[variant=roofline]/tabs-list:overflow-hidden group-data-[variant=roofline]/tabs-list:rounded-none group-data-[variant=roofline]/tabs-list:border-0 group-data-[variant=roofline]/tabs-list:pt-4",
        "group-data-[variant=roofline]/tabs-list:before:absolute group-data-[variant=roofline]/tabs-list:before:inset-0 group-data-[variant=roofline]/tabs-list:before:-z-10 group-data-[variant=roofline]/tabs-list:before:translate-y-full group-data-[variant=roofline]/tabs-list:before:bg-primary group-data-[variant=roofline]/tabs-list:before:transition-transform group-data-[variant=roofline]/tabs-list:before:duration-300 group-data-[variant=roofline]/tabs-list:before:ease-out group-data-[variant=roofline]/tabs-list:motion-reduce:before:transition-none group-data-[variant=roofline]/tabs-list:before:[clip-path:polygon(0_13px,50%_0,76%_6.8px,76%_1px,84%_1px,84%_8.8px,100%_13px,100%_16px,calc(100%_-_4px)_16px,calc(100%_-_4px)_100%,4px_100%,4px_16px,0_16px)]",
        "group-data-[variant=roofline]/tabs-list:hover:before:translate-y-[88%] group-data-[variant=roofline]/tabs-list:data-active:bg-transparent group-data-[variant=roofline]/tabs-list:data-active:text-primary-foreground group-data-[variant=roofline]/tabs-list:data-active:before:translate-y-0 group-data-[variant=roofline]/tabs-list:data-active:hover:text-primary-foreground group-data-[variant=roofline]/tabs-list:data-active:hover:before:translate-y-0",
        "dark:group-data-[variant=roofline]/tabs-list:data-active:bg-transparent dark:group-data-[variant=roofline]/tabs-list:data-active:text-primary-foreground dark:group-data-[variant=roofline]/tabs-list:data-active:hover:text-primary-foreground",
        // dashboard: inactive tabs join into a rail that splits around the active card.
        "group-data-[variant=dashboard]/tabs-list:h-full group-data-[variant=dashboard]/tabs-list:rounded-none group-data-[variant=dashboard]/tabs-list:border-y-border group-data-[variant=dashboard]/tabs-list:bg-card/60 group-data-[variant=dashboard]/tabs-list:text-foreground/75 group-data-[variant=dashboard]/tabs-list:hover:text-foreground",
        "group-data-[variant=dashboard]/tabs-list:[&:not([data-active]):first-child]:rounded-l-md group-data-[variant=dashboard]/tabs-list:[&:not([data-active]):first-child]:border-l-border group-data-[variant=dashboard]/tabs-list:[&:not([data-active]):last-child]:rounded-r-md group-data-[variant=dashboard]/tabs-list:[&:not([data-active]):last-child]:border-r-border group-data-[variant=dashboard]/tabs-list:[[data-active]+&]:rounded-l-md group-data-[variant=dashboard]/tabs-list:[[data-active]+&]:border-l-border group-data-[variant=dashboard]/tabs-list:[&:has(+[data-active])]:rounded-r-md group-data-[variant=dashboard]/tabs-list:[&:has(+[data-active])]:border-r-border",
        "group-data-[variant=dashboard]/tabs-list:data-active:mx-1.5 group-data-[variant=dashboard]/tabs-list:data-active:first:ml-0 group-data-[variant=dashboard]/tabs-list:data-active:last:mr-0 group-data-[variant=dashboard]/tabs-list:data-active:rounded-t-md group-data-[variant=dashboard]/tabs-list:data-active:rounded-b-xs group-data-[variant=dashboard]/tabs-list:data-active:border-border group-data-[variant=dashboard]/tabs-list:data-active:border-b-primary group-data-[variant=dashboard]/tabs-list:data-active:bg-card group-data-[variant=dashboard]/tabs-list:data-active:text-foreground group-data-[variant=dashboard]/tabs-list:data-active:shadow-[inset_0_-2px_0_var(--primary)]",
        "dark:group-data-[variant=dashboard]/tabs-list:data-active:border-border dark:group-data-[variant=dashboard]/tabs-list:data-active:border-b-primary dark:group-data-[variant=dashboard]/tabs-list:data-active:bg-card",
        className
      )}
      {...props}
    />
  )
}

function TabsContent({ className, ...props }: TabsPrimitive.Panel.Props) {
  return (
    <TabsPrimitive.Panel
      data-slot="tabs-content"
      className={cn("flex-1 text-sm outline-none", className)}
      {...props}
    />
  )
}

export { Tabs, TabsList, TabsTrigger, TabsContent, tabsListVariants }
