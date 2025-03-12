import Navbar from '@/components/Navbar.tsx'
import React from "react";
import Footer from "@/pages/Footer.tsx";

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
