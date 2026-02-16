import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-gradient-to-r from-[#0891b2] to-[#06b6d4] text-white shadow-sm hover:shadow-md dark:shadow-neon/30",
        secondary:
          "border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/80",
        destructive:
          "border-transparent bg-gradient-to-r from-red-500/15 to-red-400/15 text-red-600 dark:text-red-400 border-red-500/20 hover:from-red-500/25 hover:to-red-400/25",
        outline:
          "text-foreground border-primary/30",
        success:
          "border-transparent bg-gradient-to-r from-emerald-500/15 to-emerald-400/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/20 hover:from-emerald-500/25 hover:to-emerald-400/25",
        warning:
          "border-transparent bg-gradient-to-r from-amber-500/15 to-amber-400/15 text-amber-600 dark:text-amber-400 border-amber-500/20 hover:from-amber-500/25 hover:to-amber-400/25",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
  VariantProps<typeof badgeVariants> { }

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
