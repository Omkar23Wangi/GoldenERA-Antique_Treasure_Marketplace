import React from 'react';

export const Skeleton = ({ className }: { className?: string }) => (
    <div className={`animate-pulse bg-amber-200/50 rounded ${className}`}></div>
);

export const ProductCardSkeleton = () => (
    <div className="bg-white rounded-xl shadow overflow-hidden flex flex-col h-full border border-amber-100">
        <div className="aspect-video bg-amber-100/50 animate-pulse"></div>
        <div className="p-4 flex flex-col flex-1 space-y-3">
            <div className="flex justify-between items-start">
                <div className="flex-1 space-y-2">
                    <Skeleton className="h-5 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                </div>
                <Skeleton className="h-6 w-20 ml-2" />
            </div>
            <div className="space-y-2 pt-2">
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-3 w-full" />
            </div>
            <div className="mt-auto pt-4 flex gap-2">
                <Skeleton className="h-10 flex-1" />
                <Skeleton className="h-10 flex-1" />
            </div>
        </div>
    </div>
);

export const CartItemSkeleton = () => (
    <div className="flex items-center space-x-4 p-4 bg-white rounded-xl shadow border border-amber-50">
        <Skeleton className="h-20 w-20 rounded-lg" />
        <div className="flex-1 space-y-2">
            <Skeleton className="h-5 w-1/3" />
            <Skeleton className="h-4 w-1/4" />
        </div>
        <div className="flex items-center space-x-6">
            <Skeleton className="h-8 w-24" />
            <Skeleton className="h-6 w-16" />
            <Skeleton className="h-8 w-8 rounded-full" />
        </div>
    </div>
);

export const OrderItemSkeleton = () => (
    <div className="bg-white rounded-xl shadow-md p-6 border border-amber-100 space-y-4">
        <div className="flex justify-between items-center border-b border-amber-50 pb-4">
            <div className="space-y-2">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-5 w-24" />
            </div>
            <Skeleton className="h-8 w-28 rounded-full" />
        </div>
        <div className="flex items-center gap-4 py-2">
            <Skeleton className="h-16 w-16 rounded-lg" />
            <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-3 w-1/3" />
            </div>
            <Skeleton className="h-5 w-20" />
        </div>
        <div className="pt-2 flex justify-between items-center">
            <Skeleton className="h-5 w-32" />
            <div className="flex gap-2">
                <Skeleton className="h-9 w-24" />
                <Skeleton className="h-9 w-24" />
            </div>
        </div>
    </div>
);

export const HeroSkeleton = () => (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24 lg:py-32 flex flex-col items-center">
        <Skeleton className="h-32 md:h-48 w-48 md:w-64 rounded-xl mb-8" />
        <Skeleton className="h-6 w-3/4 max-w-2xl mb-4" />
        <Skeleton className="h-6 w-1/2 max-w-lg mb-10" />
        <div className="flex gap-4">
            <Skeleton className="h-12 w-40 rounded-full" />
            <Skeleton className="h-12 w-40 rounded-full" />
        </div>
    </div>
);
