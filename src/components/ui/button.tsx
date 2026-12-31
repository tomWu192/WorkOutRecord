import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { twMerge } from "tailwind-merge";
import type { ComponentProps } from "react";
const variants = cva(
  "inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-colors disabled:opacity-50 disabled:pointer-events-none",
  {
    variants: {
      variant: {
        default: "bg-primary text-white hover:brightness-110 px-4 h-11",
        outline: "border bg-panel px-4 h-11 hover:text-primary",
        ghost: "p-2 hover:bg-soft",
        soft: "bg-soft text-primary px-3 h-10",
      },
    },
    defaultVariants: { variant: "default" },
  },
);
interface ButtonProps
  extends ComponentProps<"button">, VariantProps<typeof variants> {
  asChild?: boolean;
}
export function Button({ asChild, variant, className, ...props }: ButtonProps) {
  const Comp = asChild ? Slot : "button";
  return (
    <Comp className={twMerge(variants({ variant }), className)} {...props} />
  );
}
