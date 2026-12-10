// Redirect signed-out visitors away from the dashboards (Next.js 16 "proxy", formerly middleware).
import { withAuth } from "next-auth/middleware";

export default withAuth({
  pages: { signIn: "/login" },
});

export const config = {
  matcher: ["/dashboard/:path*"],
};
