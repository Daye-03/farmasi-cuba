import { ArrowUpRight } from "lucide-react";
import Link from "next/link";

export function HeaderAdmin({ icon, title }: { icon: React.ReactNode; title: string; }) {
    return (
        <div className="relative z-20 flex h-[76px] shrink-0 items-center justify-between border-b border-stone-200 bg-white/95 px-4 backdrop-blur sm:px-7">
            <div className="flex items-center gap-3">
                <span className="flex size-9 items-center justify-center rounded-lg bg-[#fff0f3] text-[#a0002e] lg:hidden">
                    {icon}
                </span>
                <div>
                    <p className="text-xs text-stone-500">Administración</p>
                    <h1 className="font-heading text-base font-bold sm:text-lg">
                    {title}
                    </h1>
                </div>
                </div>
                <Link
                href="/"
                className="inline-flex items-center gap-2 rounded-full border border-stone-200 px-3 py-2 text-xs font-semibold text-stone-700 transition-colors hover:bg-stone-50 sm:px-4 sm:text-sm"
                >
                <ArrowUpRight size={16} aria-hidden="true" />
                <span className="hidden sm:inline">Ir a la tienda</span>
                <span className="sm:hidden">Tienda</span>
                </Link>

        </div>
    )

}