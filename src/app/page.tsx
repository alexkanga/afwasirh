import { redirect } from "next/navigation"

export default function Home() {
  // Redirect to login page - authentication is handled by middleware
  redirect("/login")
}
