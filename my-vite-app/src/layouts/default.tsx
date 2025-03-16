import Navbar from '@/components/Navbar.tsx'
import React from "react";

export default function DefaultLayout({
                                          children,
                                      }: {
    children: React.ReactNode;
}) {
    return (
        <>
            <Navbar/>
            <div>
                <main>
                    {children}
                </main>
            </div>
        </>
    )
}
