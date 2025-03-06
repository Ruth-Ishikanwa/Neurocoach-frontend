import { ReactNode, useContext, useEffect, useState } from "react";
import SecurityContext from "../config/SecurityContext.ts";

export interface RouteGuardProps {
    children: ReactNode;
}

export function RouteGuard({ children }: RouteGuardProps) {
    const { isAuthenticated, login, isLoading } = useContext(SecurityContext);
    const [hasCheckedAuth, setHasCheckedAuth] = useState(false);

    useEffect(() => {
        if (!isAuthenticated && !isLoading) {
            setHasCheckedAuth(true); // Mark that we checked auth
        }
    }, [isAuthenticated, isLoading]);

    if (isLoading) {
        return <div className="text-center mt-10 text-gray-500">Checking authentication...</div>;
    }

    if (!isAuthenticated && hasCheckedAuth) {
        return null;
    }

    return <>{children}</>;
}
