"use client";
import React from "react";
import Link from "next/link";
import { ChevronRight, Loader2 } from "lucide-react";

export const btnPrimary =
    "inline-flex items-center justify-center gap-2 rounded-xl bg-orange-500 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500";

export const btnSecondary =
    "inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50";

export const btnDark =
    "inline-flex items-center justify-center gap-2 rounded-xl bg-[#0F172A] px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50";

export const btnDanger =
    "inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-bold text-red-600 transition hover:bg-red-100";

export const inputClass =
    "w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20";

export function Card({
    children,
    className = "",
}: {
    children: React.ReactNode;
    className?: string;
}) {
    return (
        <div className={`rounded-2xl border border-slate-200/80 bg-white shadow-sm ${className}`}>
            {children}
        </div>
    );
}

export function PageHeader({
    title,
    subtitle,
    breadcrumb,
    actions,
}: {
    title: string;
    subtitle?: string;
    breadcrumb?: string;
    actions?: React.ReactNode;
}) {
    return (
        <div className="flex flex-col gap-4 border-b border-slate-200/80 bg-white px-6 py-5 sm:flex-row sm:items-center sm:justify-between lg:px-8">
            <div>
                <div className="mb-1 flex items-center gap-1 text-xs text-slate-400">
                    <Link href="/dashboard" className="transition hover:text-orange-600">
                        Tableau de bord
                    </Link>
                    <ChevronRight size={12} />
                    <span className="font-medium text-slate-600">{breadcrumb ?? title}</span>
                </div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-900">{title}</h1>
                {subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}
            </div>
            {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
        </div>
    );
}

export function StatCard({
    label,
    value,
    unit,
    hint,
    icon,
    tone = "default",
    footer,
}: {
    label: string;
    value: string | number;
    unit?: string;
    hint?: string;
    icon?: React.ReactNode;
    tone?: "default" | "orange" | "dark" | "success";
    footer?: React.ReactNode;
}) {
    const toneMap = {
        default: "border-slate-200/80 bg-white",
        orange: "border-orange-200 bg-orange-50/60",
        dark: "border-slate-800 bg-[#0F172A] text-white",
        success: "border-emerald-200 bg-emerald-50/60",
    } as const;

    const labelTone = tone === "dark" ? "text-slate-400" : "text-slate-500";
    const valueTone = tone === "dark" ? "text-white" : "text-slate-900";
    const hintTone = tone === "dark" ? "text-slate-400" : "text-slate-500";
    const unitTone = tone === "dark" ? "text-slate-400" : "text-slate-500";

    return (
        <div className={`rounded-2xl border p-5 shadow-sm ${toneMap[tone]}`}>
            <div className="mb-1 flex items-center justify-between">
                <p className={`text-sm font-medium ${labelTone}`}>{label}</p>
                {icon && <span className={tone === "dark" ? "text-orange-400" : "text-orange-500"}>{icon}</span>}
            </div>
            <p className={`text-3xl font-bold tracking-tight ${valueTone}`}>
                {value}
                {unit && <span className={`ml-1 text-sm font-normal ${unitTone}`}>{unit}</span>}
            </p>
            {hint && <p className={`mt-1 text-xs ${hintTone}`}>{hint}</p>}
            {footer && <div className="mt-2">{footer}</div>}
        </div>
    );
}

export function Badge({
    children,
    variant = "neutral",
    className = "",
}: {
    children: React.ReactNode;
    variant?: "neutral" | "orange" | "success" | "danger" | "dark";
    className?: string;
}) {
    const variants = {
        neutral: "border-slate-200 bg-slate-100 text-slate-700",
        orange: "border-orange-200 bg-orange-50 text-orange-700",
        success: "border-emerald-200 bg-emerald-50 text-emerald-700",
        danger: "border-red-200 bg-red-50 text-red-700",
        dark: "border-slate-800 bg-[#0F172A] text-white",
    } as const;
    return (
        <span
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-bold ${variants[variant]} ${className}`}
        >
            {children}
        </span>
    );
}

export function LoadingState({ label = "Chargement des données..." }: { label?: string }) {
    return (
        <div className="flex min-h-[360px] flex-col items-center justify-center gap-3 text-slate-500">
            <Loader2 className="animate-spin text-orange-500" size={28} />
            <p className="text-sm font-medium">{label}</p>
        </div>
    );
}

export function EmptyState({
    title,
    description,
    icon,
    action,
}: {
    title: string;
    description?: string;
    icon?: React.ReactNode;
    action?: React.ReactNode;
}) {
    return (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 px-6 py-12 text-center">
            {icon && <div className="mb-3 text-slate-400">{icon}</div>}
            <h3 className="font-bold text-slate-800">{title}</h3>
            {description && <p className="mt-1 max-w-md text-sm text-slate-500">{description}</p>}
            {action && <div className="mt-5">{action}</div>}
        </div>
    );
}