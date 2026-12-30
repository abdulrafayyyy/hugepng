import { Button } from "@/components/ui/button";
export default function NotFound() {
  return <div className="container max-w-6xl py-16 flex flex-col items-center justify-center text-center"><h1 className="text-4xl font-bold mb-4">404 - Page Not Found</h1><p className="text-muted-foreground mb-8">The page you're looking for doesn't exist.</p><Button asChild><a href="/">Return to Home</a></Button></div>;
}
